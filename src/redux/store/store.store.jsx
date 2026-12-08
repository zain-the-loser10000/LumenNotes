/**
 * @file store.store.jsx
 * @module Redux/Store
 * @description Redux store with the note and backup state persisted to
 * AsyncStorage. Starts the backup service once that state is loaded.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import noteReducer from '../slices/note.slices';
import backupReducer from '../slices/backup.slices';
import { startBackupService } from '../../utilities/backup/backup.service';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['note'],
};

const backupPersistConfig = {
  key: 'backup',
  storage: AsyncStorage,
  blacklist: ['busy', 'error'],
};

const store = configureStore({
  reducer: persistReducer(
    persistConfig,
    combineReducers({
      note: noteReducer,
      backup: persistReducer(backupPersistConfig, backupReducer),
    }),
  ),
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      // Only redux-persist's own actions are non-serializable.
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

const persistor = persistStore(store, null, () =>
  startBackupService(store, persistor),
);

export { persistor, store };
