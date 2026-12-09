/**
 * @file TagEditor.utility.jsx
 * @module Components/NoteEditor/TagEditor
 * @description Tag chips with an inline input. Keeps the typed text to itself,
 * so the editor re-renders only when a tag is added or removed.
 */

import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
} from '../../../styles/Themes';

/**
 * @param {object} props
 * @param {string[]} props.tags
 * @param {Function} props.onChange - The tags' state setter.
 */
const TagEditor = ({ tags, onChange }) => {
  const [text, setText] = useState('');

  const add = () => {
    const tag = text.trim();
    if (tag) {
      onChange(list => (list.includes(tag) ? list : [...list, tag]));
      setText('');
    }
  };

  return (
    <View style={styles.container}>
      {tags.map(tag => (
        <Pressable
          key={tag}
          accessibilityRole="button"
          accessibilityLabel={`Remove tag ${tag}`}
          onPress={() => onChange(list => list.filter(item => item !== tag))}
          style={styles.chip}
        >
          <Text style={styles.tag}>#{tag}</Text>
          <Ionicons name="close" size={14} color={colors.textMuted} />
        </Pressable>
      ))}

      <View style={[styles.chip, styles.inputChip]}>
        <Ionicons name="pricetag-outline" size={14} color={colors.textMuted} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
          onBlur={add}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder="Add tag"
          placeholderTextColor={colors.textMuted}
          cursorColor={colors.primaryLight}
          style={styles.input}
        />
      </View>
    </View>
  );
};

export default memo(TagEditor);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing(1),
    marginTop: spacing(3),
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.75),
    height: 34,
    paddingHorizontal: spacing(1.5),
    borderRadius: borderRadius.xlarge,
    backgroundColor: colors.glassFill,
  },

  inputChip: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondaryLight,
  },

  tag: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.label,
    color: colors.primaryLight,
  },

  input: {
    minWidth: 72,
    padding: 0,
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.textPrimary,
  },
});
