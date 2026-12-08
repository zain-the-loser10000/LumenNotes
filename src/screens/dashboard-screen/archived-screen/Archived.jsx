/**
 * @file Archived.jsx
 * @module Screens/Main/ArchivedNotes
 * @description Grid of the archived notes with search and multi selection to
 * unarchive, recolor or trash them.
 */

import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import { colors, spacing } from '../../../styles/Themes';
import Header from '../../../utilities/custom-components/header/header/Header.header';
import EmptyState from '../../../utilities/custom-components/empty-state/EmptyState.utility';
import SelectionModal from '../../../utilities/custom-components/modal/Selection.modal';
import ScreenBackground from '../../../utilities/custom-components/screen-background/ScreenBackground.utility';
import ScreenHeading from '../../../utilities/custom-components/screen-heading/ScreenHeading.utility';
import { useNoteList } from '../../../utilities/custom-hooks/note-list/useNoteList.hook';

const keyExtractor = note => note.id;

const ArchivedNotesScreen = ({ openDrawer }) => {
  const {
    searchQuery,
    setSearchQuery,
    visibleNotes,
    selectedIds,
    isSelecting,
    clearSelection,
    renderItem,
  } = useNoteList(useSelector(state => state.note.archivedNotes));

  return (
    <View style={styles.container}>
      <ScreenBackground />
      <Header
        openDrawer={openDrawer}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        placeholder="Search archived"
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
          visibleNotes.length ? (
            <ScreenHeading
              caption="Tucked away, not gone"
              title="Archive"
              count={visibleNotes.length}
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
              icon="archive-outline"
              title="Nothing archived"
              subtitle="Hold a note and tap Archive to keep it here"
            />
          )
        }
      />

      <SelectionModal
        source="archivedNotes"
        isVisible={isSelecting}
        selectedIds={selectedIds}
        onClose={clearSelection}
      />
    </View>
  );
};

export default ArchivedNotesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  list: {
    flexGrow: 1,
    paddingHorizontal: spacing(2),
    paddingBottom: spacing(6),
  },

  listSelecting: {
    paddingBottom: spacing(45),
  },

  columns: {
    gap: spacing(2),
  },
});
