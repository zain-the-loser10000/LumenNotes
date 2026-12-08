/**
 * @file backup.slices.jsx
 * @module Redux/Slices/Backup
 * @description Backup and sync settings and status. Any note change marks the
 * data as waiting to be synced.
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  account: null,
  autoSync: true,
  frequency: 'daily',
  customDays: 3,
  pending: false,
  lastSyncAt: null,
  lastBackupAt: null,
  lastLocalAt: null,
  // Not persisted
  busy: null,
  error: null,
};

const backupSlice = createSlice({
  name: 'backup',
  initialState,
  reducers: {
    updateBackup: (state, { payload }) => {
      Object.assign(state, payload);
    },
  },
  extraReducers: builder => {
    builder.addMatcher(
      action => action.type.startsWith('note/'),
      state => {
        state.pending = true;
      },
    );
  },
});

export const { updateBackup } = backupSlice.actions;

export default backupSlice.reducer;
