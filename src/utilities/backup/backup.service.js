/**
 * @file backup.service.js
 * @module utilities/backup/backup
 * @description Local backup, Google Drive backup on a schedule, and auto sync.
 * Runs outside React, so no component has to. While the app is open, changes sync
 * every 10 seconds; when it is not, Android wakes it about every 5 minutes.
 */

import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import BackgroundFetch from 'react-native-background-fetch';
import { updateBackup } from '../../redux/slices/backup.slices';
import { restoreSnapshot } from '../../redux/slices/note.slices';
import { showToast } from '../custom-components/toast/toast.service';
import {
  describeError,
  getProfile,
  readFile,
  signIn,
  signOut,
  writeFile,
} from './googleDrive.service';

/** Mirror of the latest notes, written by auto sync. */
const SYNC_FILE = 'lumen-sync.json';
/** Point-in-time copy, written on the schedule or by hand. */
const BACKUP_FILE = 'lumen-backup.json';
const LOCAL_KEY = 'lumen/local-backup';

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_DAYS = { daily: 1, weekly: 7, monthly: 30, yearly: 365 };
const OPEN_SYNC_MS = 10 * 1000;
const CLOSED_SYNC_MS = 5 * 60 * 1000;
const CLOSED_SYNC_TASK = 'lumen-sync';

let store;
let persistor;
let queue = Promise.resolve();
let markReady;
/** Resolves once the saved state is loaded. */
const ready = new Promise(resolve => {
  markReady = resolve;
});

const set = changes => store.dispatch(updateBackup(changes));

// Silent for background runs, where nobody is looking at the app
const toast = message => {
  if (AppState.currentState === 'active') {
    showToast(message);
  }
};

const toSnapshot = ({ notes, archivedNotes, trashedNotes }) => ({
  createdAt: Date.now(),
  notes,
  archivedNotes,
  trashedNotes,
});

const hasNotes = note =>
  note.notes.length + note.archivedNotes.length + note.trashedNotes.length > 0;

const isDue = ({ frequency, customDays, lastBackupAt }) => {
  if (frequency === 'off') {
    return false;
  }
  const days = PERIOD_DAYS[frequency] ?? customDays;
  return !lastBackupAt || Date.now() - lastBackupAt >= days * DAY_MS;
};

/**
 * Runs backup jobs one at a time, so uploads never overlap. Progress and failures
 * go to the store; a message returned by the job is shown as a toast.
 */
const runTask = (name, job) => {
  queue = queue.then(async () => {
    set({ busy: name, error: null });
    try {
      const message = await job();
      if (message) {
        toast(message);
      }
    } catch (error) {
      set({ error: describeError(error) });
    }
    set({ busy: null });
  });
  return queue;
};

/** Uploads whatever is waiting: unsynced changes and a due backup. */
const autoRun = async () => {
  const { backup, note } = store.getState();
  const waiting =
    (backup.autoSync && backup.pending) || (isDue(backup) && hasNotes(note));
  if (!backup.account || backup.busy || !waiting) {
    return;
  }
  const { isConnected } = await NetInfo.fetch();
  if (isConnected === false) {
    return;
  }
  await runTask('sync', async () => {
    // Read again: an earlier job in the queue may have done the work
    const state = store.getState();
    const snapshot = toSnapshot(state.note);
    let message;
    if (state.backup.autoSync && state.backup.pending) {
      await writeFile(SYNC_FILE, snapshot);
      set({
        lastSyncAt: Date.now(),
        pending: store.getState().note !== state.note,
      });
      // No toast: this runs after every edit and would repeat constantly
    }
    if (isDue(state.backup) && hasNotes(state.note)) {
      await writeFile(BACKUP_FILE, snapshot);
      set({ lastBackupAt: Date.now() });
      message = 'Notes backed up to Google Drive';
    }
    return message;
  });
};

/**
 * Android's shortest repeating job is 15 minutes, so each run books the next
 * one-off job instead. It only fires with a network connection.
 */
const scheduleClosedSync = () => {
  if (store.getState().backup.account) {
    BackgroundFetch.scheduleTask({
      taskId: CLOSED_SYNC_TASK,
      delay: CLOSED_SYNC_MS,
      periodic: false,
      requiredNetworkType: BackgroundFetch.NETWORK_TYPE_ANY,
      stopOnTerminate: false,
      enableHeadless: true,
      startOnBoot: true,
    }).catch(() => {});
  }
};

const runClosedSync = async taskId => {
  await ready;
  await autoRun();
  // A sync started by another trigger may still be uploading
  await queue;
  await persistor.flush();
  BackgroundFetch.finish(taskId);
  scheduleClosedSync();
};

/** Entry point when Android starts the JavaScript without any screen. */
export const closedSyncTask = async ({ taskId, timeout }) =>
  timeout ? BackgroundFetch.finish(taskId) : runClosedSync(taskId);

export const connect = async () => {
  await runTask('connect', async () => {
    const account = await signIn();
    if (!account) {
      return;
    }
    // Pull before the first upload, so a fresh install can't erase the cloud copy
    const [synced, backedUp] = await Promise.all([
      readFile(SYNC_FILE),
      readFile(BACKUP_FILE),
    ]);
    const [latest] = [synced, backedUp]
      .filter(Boolean)
      .sort((a, b) => b.createdAt - a.createdAt);
    if (latest) {
      store.dispatch(restoreSnapshot({ snapshot: latest, keepLocal: true }));
    }
    set({
      account,
      pending: true,
      lastSyncAt: null,
      lastBackupAt: backedUp?.createdAt ?? null,
    });
    return 'Google Drive connected successfully';
  });
  await autoRun();
};

export const disconnect = () =>
  runTask('disconnect', async () => {
    await signOut();
    set({ account: null, lastSyncAt: null, lastBackupAt: null });
    return 'Google Drive disconnected';
  });

export const setSyncOptions = changes => {
  set(changes);
  if ('autoSync' in changes) {
    toast(changes.autoSync ? 'Auto sync turned on' : 'Auto sync turned off');
  }
  autoRun();
};

export const backupOnline = () =>
  runTask('backupOnline', async () => {
    await writeFile(BACKUP_FILE, toSnapshot(store.getState().note));
    set({ lastBackupAt: Date.now() });
    return 'Notes backed up to Google Drive';
  });

export const restoreOnline = () =>
  runTask('restoreOnline', async () => {
    const snapshot =
      (await readFile(BACKUP_FILE)) ?? (await readFile(SYNC_FILE));
    if (!snapshot) {
      throw new Error('No backup found in Google Drive.');
    }
    store.dispatch(restoreSnapshot({ snapshot }));
    return 'Notes restored from Google Drive';
  });

export const backupLocal = () =>
  runTask('backupLocal', async () => {
    const snapshot = toSnapshot(store.getState().note);
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
    set({ lastLocalAt: snapshot.createdAt });
    return 'Notes backed up on this phone';
  });

export const restoreLocal = () =>
  runTask('restoreLocal', async () => {
    const saved = await AsyncStorage.getItem(LOCAL_KEY);
    if (!saved) {
      throw new Error('No backup on this phone yet.');
    }
    store.dispatch(restoreSnapshot({ snapshot: JSON.parse(saved) }));
    return 'Notes restored from this phone';
  });

/** Call once, after the persisted state is loaded. */
export const startBackupService = (appStore, appPersistor) => {
  store = appStore;
  persistor = appPersistor;
  markReady();

  // Accounts connected before the photo was saved
  const { account } = store.getState().backup;
  if (account && account.photo === undefined) {
    runTask('profile', async () => {
      const profile = await getProfile();
      if (profile) {
        set({ account: profile });
      }
    });
  }

  // JavaScript timers pause by themselves while the app is in the background
  setInterval(autoRun, OPEN_SYNC_MS);
  // Also fires right away, which covers app start
  NetInfo.addEventListener(({ isConnected }) => {
    if (isConnected) {
      autoRun();
    }
  });
  AppState.addEventListener('change', state => {
    // Deferred, so the editor's own save on leaving the app is included
    queueMicrotask(autoRun);
    // Not done at start-up: that would cancel the background run in progress
    if (state === 'background') {
      scheduleClosedSync();
    }
  });

  // The 15 minute repeat is a safety net if the 5 minute chain is ever broken
  BackgroundFetch.configure(
    {
      minimumFetchInterval: 15,
      stopOnTerminate: false,
      enableHeadless: true,
      startOnBoot: true,
      requiredNetworkType: BackgroundFetch.NETWORK_TYPE_ANY,
    },
    runClosedSync,
    BackgroundFetch.finish,
  ).catch(() => {});
};
