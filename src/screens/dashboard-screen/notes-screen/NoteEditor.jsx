/**
 * @file NoteEditor.jsx
 * @module Screens/Main/Notes
 * @description One editor for new notes (`CreateNote`) and saved ones
 * (`NoteView`). Changes are saved when the screen is left or the app goes to
 * the background; an empty new note is dropped.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useDispatch } from 'react-redux';
import {
  colors,
  typography,
  spacing,
  borderRadius,
} from '../../../styles/Themes';
import {
  createNote,
  updateNote,
  toggleArchiveNote,
} from '../../../redux/slices/note.slices';
import { accentOf } from '../../../utilities/custom-components/card/note-card/Note.card';
import ScreenBackground from '../../../utilities/custom-components/screen-background/ScreenBackground.utility';
import EditorToolbar from '../../../utilities/custom-components/note-editor/EditorToolbar.utility';
import ChecklistEditor, {
  createChecklistItem,
} from '../../../utilities/custom-components/note-editor/ChecklistEditor.utility';
import TagEditor from '../../../utilities/custom-components/note-editor/TagEditor.utility';

const DATE_FORMAT = { weekday: 'long', month: 'short', day: 'numeric' };

const initialItems = (note, isChecklist) => {
  if (!isChecklist) {
    return [];
  }
  const items = note?.checklistItems ?? [];
  return items.length
    ? items.map(({ text, isChecked }) => ({
        ...createChecklistItem(),
        text,
        isChecked: Boolean(isChecked),
      }))
    : [createChecklistItem()];
};

/** The editor's state in the shape the store keeps. */
const toData = (draft, isChecklist) => ({
  title: draft.title.trim(),
  tags: draft.tags,
  isPinned: draft.isPinned,
  ...(isChecklist
    ? {
        checklistItems: draft.items
          .filter(item => item.text.trim())
          .map(({ text, isChecked }) => ({ text: text.trim(), isChecked })),
      }
    : { content: draft.content.trim() }),
});

const isBlank = data =>
  !data.title &&
  !data.content &&
  !data.checklistItems?.length &&
  !data.tags.length;

const NoteEditor = () => {
  const { note, type: newType = 'text' } = useRoute().params ?? {};
  const type = note ? note.type ?? 'text' : newType;
  const isChecklist = type === 'checklist';
  const accent = note ? accentOf(note) : colors.primary;
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [items, setItems] = useState(() => initialItems(note, isChecklist));
  const [tags, setTags] = useState(note?.tags ?? []);
  const [isPinned, setIsPinned] = useState(Boolean(note?.isPinned));
  const [date] = useState(() =>
    new Date(note?.createdAt ?? Date.now()).toLocaleDateString(
      undefined,
      DATE_FORMAT,
    ),
  );

  // Read through refs so the callbacks below stay stable while typing
  const draft = useRef(null);
  draft.current = { title, content, items, tags, isPinned };
  const noteId = useRef(note?.id);
  const saved = useRef(null);
  saved.current ??= JSON.stringify(toData(draft.current, isChecklist));

  /** Writes the draft to the store if it differs from what is there. */
  const save = useCallback(() => {
    const data = toData(draft.current, isChecklist);
    const next = JSON.stringify(data);
    if (next === saved.current) {
      return;
    }
    if (noteId.current) {
      dispatch(updateNote({ noteId: noteId.current, data }));
    } else if (!isBlank(data)) {
      noteId.current = dispatch(createNote({ type, ...data })).payload.id;
    }
    saved.current = next;
  }, [dispatch, type, isChecklist]);

  useEffect(() => {
    // Covers the back button, the system back and the swipe gesture
    const stopListening = navigation.addListener('beforeRemove', save);
    const appState = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        save();
      }
    });
    return () => {
      stopListening();
      appState.remove();
    };
  }, [navigation, save]);

  const goBack = useCallback(() => navigation.goBack(), [navigation]);
  const togglePin = useCallback(() => setIsPinned(value => !value), []);

  const toggleArchive = useCallback(() => {
    save();
    if (noteId.current) {
      dispatch(toggleArchiveNote(noteId.current));
      navigation.goBack();
    }
  }, [save, dispatch, navigation]);

  const copy = useCallback(() => {
    const data = toData(draft.current, isChecklist);
    const body = isChecklist
      ? data.checklistItems
          .map(item => `${item.isChecked ? '✓' : '○'} ${item.text}`)
          .join('\n')
      : data.content;
    const footer = data.tags.length ? `Tags: ${data.tags.join(', ')}` : '';
    Clipboard.setString(
      [data.title || 'Untitled', body, footer].filter(Boolean).join('\n\n'),
    );
  }, [isChecklist]);

  const kind = isChecklist ? 'checklist' : 'note';

  return (
    <View style={styles.container}>
      <ScreenBackground />
      {note ? (
        <View
          pointerEvents="none"
          style={[
            styles.tint,
            {
              experimental_backgroundImage: `linear-gradient(180deg, ${accent}40, ${accent}00)`,
            },
          ]}
        />
      ) : null}

      <EditorToolbar
        isPinned={isPinned}
        isArchived={Boolean(note?.isArchived)}
        canAct={!isBlank(toData(draft.current, isChecklist))}
        onBack={goBack}
        onPin={togglePin}
        onArchive={toggleArchive}
        onCopy={copy}
      />

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.caption}>
            {note ? kind.toUpperCase() : `NEW ${kind.toUpperCase()}`} · {date}
          </Text>
          <TextInput
            autoFocus={!note && !isChecklist}
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.textFaint}
            cursorColor={colors.primaryLight}
            multiline
            style={styles.title}
          />
          <View
            style={[
              styles.accent,
              {
                experimental_backgroundImage: `linear-gradient(90deg, ${accent}, ${colors.sun})`,
              },
            ]}
          />

          {isChecklist ? (
            <ChecklistEditor items={items} onChange={setItems} />
          ) : (
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Start writing…"
              placeholderTextColor={colors.textFaint}
              cursorColor={colors.primaryLight}
              multiline
              scrollEnabled={false}
              style={styles.body}
            />
          )}

          <TagEditor tags={tags} onChange={setTags} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default NoteEditor;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  tint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },

  flex: {
    flex: 1,
  },

  content: {
    paddingHorizontal: spacing(2.5),
    paddingTop: spacing(2),
    paddingBottom: spacing(8),
  },

  caption: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  title: {
    padding: 0,
    marginTop: spacing(1),
    fontFamily: typography.black,
    fontSize: typography.fontSize.xl,
    color: colors.textPrimary,
  },

  accent: {
    width: spacing(6),
    height: 4,
    marginVertical: spacing(2),
    borderRadius: borderRadius.small,
  },

  body: {
    minHeight: 240,
    padding: 0,
    fontFamily: typography.regular,
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.lg,
    color: colors.textSoft,
    textAlignVertical: 'top',
  },
});
