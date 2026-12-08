/**
 * @file useNoteList.hook.jsx
 * @module utilities/custom-hooks/note-list/useNoteList
 * @description Search, pinned-first order and multi selection for a grid of
 * note cards, shared by the Notes, Archived and Trash screens.
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import NoteCard from '../../custom-components/card/note-card/Note.card';

/**
 * @param {object[]} notes
 * @param {object} [options]
 * @param {boolean} [options.selectOnPress=false] - A tap selects the note
 *   instead of opening it in the editor.
 * @returns Search state, the notes to show, selection state and a stable
 * `renderItem` that re-renders only the cards whose selection changes.
 */
export const useNoteList = (notes, { selectOnPress = false } = {}) => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const isSelecting = selectedIds.length > 0;
  // Read through a ref so the card callbacks stay stable
  const selecting = useRef(isSelecting);
  selecting.current = isSelecting;

  const visibleNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = query
      ? notes.filter(
          note =>
            note.title?.toLowerCase().includes(query) ||
            note.content?.toLowerCase().includes(query),
        )
      : notes;
    return [...matches].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [notes, searchQuery]);

  const handlePress = useCallback(
    note => {
      if (!selecting.current && !selectOnPress) {
        navigation.navigate('NoteView', { note });
        return;
      }
      setSelectedIds(ids =>
        ids.includes(note.id)
          ? ids.filter(id => id !== note.id)
          : [...ids, note.id],
      );
    },
    [navigation, selectOnPress],
  );

  const handleLongPress = useCallback(id => {
    setSelectedIds(ids => (ids.includes(id) ? ids : [...ids, id]));
  }, []);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const renderItem = useCallback(
    ({ item }) => (
      <NoteCard
        note={item}
        isSelected={selectedIds.includes(item.id)}
        onPress={handlePress}
        onLongPress={handleLongPress}
      />
    ),
    [selectedIds, handlePress, handleLongPress],
  );

  return {
    searchQuery,
    setSearchQuery,
    visibleNotes,
    selectedIds,
    isSelecting,
    clearSelection,
    renderItem,
  };
};
