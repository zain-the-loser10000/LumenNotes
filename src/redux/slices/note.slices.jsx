/**
 * @file note.slices.jsx
 * @module Redux/Slices/Note
 * @description Note state: active, archived and trashed lists with their
 * create, update, pin, archive, trash, restore and delete actions.
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notes: [],
  archivedNotes: [],
  trashedNotes: [],
  loading: false,
};

const LISTS = ['notes', 'archivedNotes', 'trashedNotes'];

const generateId = () =>
  Date.now().toString() + Math.random().toString(36).slice(2, 11);

const findById = (list, id) => list.find(note => note.id === id);

/**
 * Removes a note from a list and returns it.
 *
 * @param {object[]} list - Draft list to remove from.
 * @param {string} id
 * @returns {object|undefined} The removed note, if it was in the list.
 */
const takeById = (list, id) => {
  const index = list.findIndex(note => note.id === id);
  return index === -1 ? undefined : list.splice(index, 1)[0];
};

const noteSlice = createSlice({
  name: 'note',
  initialState,
  reducers: {
    // ID and timestamp are created here to keep the reducer pure.
    createNote: {
      reducer: (state, { payload }) => {
        state.notes.unshift(payload);
      },
      prepare: data => ({
        payload: {
          id: generateId(),
          isPinned: false,
          ...data,
          isArchived: false,
          isDeleted: false,
          createdAt: new Date().toISOString(),
        },
      }),
    },

    updateNote: (state, { payload: { noteId, data } }) => {
      const note =
        findById(state.notes, noteId) ||
        findById(state.archivedNotes, noteId) ||
        findById(state.trashedNotes, noteId);
      if (note) {
        // Mutating the draft keeps the same reference when nothing changed.
        Object.assign(note, data);
      }
    },

    togglePinNote: (state, { payload: id }) => {
      const note =
        findById(state.notes, id) || findById(state.archivedNotes, id);
      if (note) {
        note.isPinned = !note.isPinned;
      }
    },

    toggleArchiveNote: (state, { payload: id }) => {
      const active = takeById(state.notes, id);
      if (active) {
        active.isArchived = true;
        active.isPinned = false;
        state.archivedNotes.unshift(active);
        return;
      }
      const archived = takeById(state.archivedNotes, id);
      if (archived) {
        archived.isArchived = false;
        state.notes.unshift(archived);
      }
    },

    trashNote: {
      reducer: (state, { payload: { id, deletedAt } }) => {
        const note =
          takeById(state.notes, id) || takeById(state.archivedNotes, id);
        if (note) {
          note.isDeleted = true;
          note.deletedAt = deletedAt;
          state.trashedNotes.unshift(note);
        }
      },
      prepare: id => ({
        payload: { id, deletedAt: new Date().toISOString() },
      }),
    },

    restoreNote: (state, { payload: id }) => {
      const note = takeById(state.trashedNotes, id);
      if (note) {
        note.isDeleted = false;
        note.isArchived = false;
        note.deletedAt = null;
        state.notes.unshift(note);
      }
    },

    deletePermanently: (state, { payload: id }) => {
      takeById(state.trashedNotes, id);
    },

    emptyTrash: state => {
      state.trashedNotes = [];
    },

    // Never loses a note. With `keepLocal` only notes this device does not have
    // are added; otherwise the backup's version of a note replaces the local one.
    restoreSnapshot: (state, { payload: { snapshot, keepLocal } }) => {
      const winners = keepLocal ? state : snapshot;
      const taken = new Set(
        LISTS.flatMap(list => (winners[list] ?? []).map(note => note.id)),
      );
      LISTS.forEach(list => {
        const incoming = snapshot[list] ?? [];
        state[list] = keepLocal
          ? [...state[list], ...incoming.filter(note => !taken.has(note.id))]
          : [...incoming, ...state[list].filter(note => !taken.has(note.id))];
      });
    },
  },
});

export const {
  createNote,
  updateNote,
  togglePinNote,
  toggleArchiveNote,
  trashNote,
  restoreNote,
  deletePermanently,
  emptyTrash,
  restoreSnapshot,
} = noteSlice.actions;

export default noteSlice.reducer;
