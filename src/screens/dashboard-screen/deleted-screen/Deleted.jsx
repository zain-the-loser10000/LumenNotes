/**
 * @file Deleted.jsx
 * @module Screens/Main/DeletedNotes
 * @description Grid of the trashed notes with search, restore all, empty trash
 * and multi selection to restore or delete forever. Trashed notes never open in
 * the editor: a tap selects them.
 */

import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { colors, spacing, gap } from '../../../styles/Themes';
import { restoreNote, emptyTrash } from '../../../redux/slices/note.slices';
import Button from '../../../utilities/custom-components/button/Button.utility';
import Header from '../../../utilities/custom-components/header/header/Header.header';
import EmptyState from '../../../utilities/custom-components/empty-state/EmptyState.utility';
import Modal from '../../../utilities/custom-components/modal/Modal.utility';
import SelectionModal from '../../../utilities/custom-components/modal/Selection.modal';
import ScreenBackground from '../../../utilities/custom-components/screen-background/ScreenBackground.utility';
import ScreenHeading from '../../../utilities/custom-components/screen-heading/ScreenHeading.utility';
import { useNoteList } from '../../../utilities/custom-hooks/note-list/useNoteList.hook';

const keyExtractor = note => note.id;

const DeletedNotesScreen = ({ openDrawer }) => {
  const dispatch = useDispatch();
  const trashedNotes = useSelector(state => state.note.trashedNotes);
  const {
    searchQuery,
    setSearchQuery,
    visibleNotes,
    selectedIds,
    isSelecting,
    clearSelection,
    renderItem,
  } = useNoteList(trashedNotes, { selectOnPress: true });
  const [isConfirming, setIsConfirming] = useState(false);
  const closeConfirm = useCallback(() => setIsConfirming(false), []);

  const restoreAll = () =>
    trashedNotes.forEach(note => dispatch(restoreNote(note.id)));

  return (
    <View style={styles.container}>
      <ScreenBackground />
      <Header
        openDrawer={openDrawer}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        placeholder="Search trash"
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
            <>
              <ScreenHeading
                caption="Read-only until restored"
                title="Trash"
                count={visibleNotes.length}
              />
              {/* Both act on the whole trash, so not on search results */}
              {searchQuery ? null : (
                <View style={styles.actions}>
                  <Button
                    title="Restore all"
                    iconName="arrow-undo-outline"
                    size="sm"
                    backgroundColor={colors.glassFill}
                    textColor={colors.white}
                    disabled={isSelecting}
                    onPress={restoreAll}
                    style={styles.action}
                  />
                  <Button
                    title="Empty trash"
                    iconName="trash-bin-outline"
                    size="sm"
                    variant="outline"
                    textColor={colors.error}
                    disabled={isSelecting}
                    onPress={() => setIsConfirming(true)}
                    style={[styles.action, styles.danger]}
                  />
                </View>
              )}
            </>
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
              icon="trash-outline"
              title="Trash is empty"
              subtitle="Trashed notes wait here until you delete them"
            />
          )
        }
      />

      <SelectionModal
        source="trashedNotes"
        isVisible={isSelecting}
        selectedIds={selectedIds}
        onClose={clearSelection}
      />

      <Modal
        isOpen={isConfirming}
        onClose={closeConfirm}
        title="Empty trash"
        subtitle={`Permanently delete everything in trash (${trashedNotes.length})? This cannot be undone.`}
        buttons={[
          {
            label: 'Cancel',
            icon: 'close-outline',
            onClick: closeConfirm,
            variant: 'secondary',
          },
          {
            label: 'Delete all',
            icon: 'trash-bin-outline',
            variant: 'danger',
            onClick: () => {
              closeConfirm();
              dispatch(emptyTrash());
            },
          },
        ]}
      />
    </View>
  );
};

export default DeletedNotesScreen;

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

  actions: {
    flexDirection: 'row',
    gap: gap(1.5),
    marginBottom: spacing(2),
  },

  action: {
    flex: 1,
    width: 'auto',
  },

  danger: {
    borderColor: colors.error,
  },
});
