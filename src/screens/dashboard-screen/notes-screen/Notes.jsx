/**
 * @file Notes.jsx
 * @module Screens/Main/Notes
 * @description Two column grid of the local notes, pinned first, with search,
 * multi selection and the add button.
 */

import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { colors, spacing } from '../../../styles/Themes';
import Header from '../../../utilities/custom-components/header/header/Header.header';
import EmptyState from '../../../utilities/custom-components/empty-state/EmptyState.utility';
import SelectionModal from '../../../utilities/custom-components/modal/Selection.modal';
import PopOver from '../../../utilities/custom-components/pop-over/PopOver.utility';
import ScreenBackground from '../../../utilities/custom-components/screen-background/ScreenBackground.utility';
import ScreenHeading from '../../../utilities/custom-components/screen-heading/ScreenHeading.utility';
import { useNoteList } from '../../../utilities/custom-hooks/note-list/useNoteList.hook';

const keyExtractor = note => note.id;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};

const NotesScreen = ({ openDrawer }) => {
  const navigation = useNavigation();
  const notes = useSelector(state => state.note.notes);

  const {
    searchQuery,
    setSearchQuery,
    visibleNotes,
    selectedIds,
    isSelecting,
    clearSelection,
    renderItem,
  } = useNoteList(notes);

  const createNote = useCallback(
    type => {
      navigation.navigate('CreateNote', { type, fromScreen: 'NotesScreen' });
    },
    [navigation],
  );

  const count = visibleNotes.length;

  return (
    <View style={styles.container}>
      <ScreenBackground />
      <Header
        openDrawer={openDrawer}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        placeholder="Search notes"
      />

      <FlatList
        data={visibleNotes}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={[
          styles.list,
          isSelecting && styles.listSelecting,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          count ? (
            <ScreenHeading
              caption={greeting()}
              title="My Notes"
              count={count}
            />
          ) : null
        }
        ListEmptyComponent={
          searchQuery ? (
            <EmptyState
              key="search"
              icon="search-outline"
              title="No matches"
              subtitle="Try a different word"
            />
          ) : (
            <EmptyState
              key="empty"
              icon="bulb-outline"
              title="Your ideas start here"
              subtitle="Tap + to capture your first note"
            />
          )
        }
      />

      {isSelecting ? null : <PopOver onSelect={createNote} />}

      <SelectionModal
        isVisible={isSelecting}
        selectedIds={selectedIds}
        onClose={clearSelection}
      />
    </View>
  );
};

export default NotesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  list: {
    flexGrow: 1,
    paddingHorizontal: spacing(2),
    paddingBottom: spacing(13),
  },

  listSelecting: {
    paddingBottom: spacing(45),
  },

  columns: {
    gap: spacing(2),
  },
});
