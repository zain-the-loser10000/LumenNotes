/**
 * @file ChecklistEditor.utility.jsx
 * @module Components/NoteEditor/ChecklistEditor
 * @description Editable checklist with a progress bar. Only the row being typed
 * in re-renders.
 */

import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
} from '../../../styles/Themes';

export const createChecklistItem = () => ({
  id: `${Date.now()}-${Math.random()}`,
  text: '',
  isChecked: false,
});

const Row = memo(({ item, onUpdate, onRemove, onAddAfter }) => (
  <View style={styles.row}>
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.isChecked }}
      hitSlop={8}
      onPress={() => onUpdate(item.id, { isChecked: !item.isChecked })}
    >
      <Ionicons
        name={item.isChecked ? 'checkmark-circle' : 'ellipse-outline'}
        size={22}
        color={item.isChecked ? colors.success : colors.textMuted}
      />
    </Pressable>
    <TextInput
      // A new row is empty, so it takes the keyboard as it appears
      autoFocus={!item.text}
      value={item.text}
      onChangeText={text => onUpdate(item.id, { text })}
      onSubmitEditing={() => onAddAfter(item.id)}
      submitBehavior="submit"
      returnKeyType="next"
      placeholder="List item"
      placeholderTextColor={colors.textFaint}
      cursorColor={colors.primaryLight}
      multiline
      style={[styles.input, item.isChecked && styles.checked]}
    />
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Remove item"
      hitSlop={8}
      onPress={() => onRemove(item.id)}
    >
      <Ionicons name="close" size={18} color={colors.textFaint} />
    </Pressable>
  </View>
));

/**
 * @param {object} props
 * @param {{id: string, text: string, isChecked: boolean}[]} props.items
 * @param {Function} props.onChange - The items' state setter.
 */
const ChecklistEditor = ({ items, onChange }) => {
  const update = useCallback(
    (id, changes) =>
      onChange(list =>
        list.map(item => (item.id === id ? { ...item, ...changes } : item)),
      ),
    [onChange],
  );
  const remove = useCallback(
    id => onChange(list => list.filter(item => item.id !== id)),
    [onChange],
  );
  const addAfter = useCallback(
    id =>
      onChange(list => {
        const next = [...list];
        const index = next.findIndex(item => item.id === id);
        next.splice(index + 1, 0, createChecklistItem());
        return next;
      }),
    [onChange],
  );

  const done = items.filter(item => item.isChecked).length;

  return (
    <View>
      {items.length ? (
        <View style={styles.progress}>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${(done / items.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.count}>
            {done}/{items.length}
          </Text>
        </View>
      ) : null}

      {items.map(item => (
        <Row
          key={item.id}
          item={item}
          onUpdate={update}
          onRemove={remove}
          onAddAfter={addAfter}
        />
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={() => onChange(list => [...list, createChecklistItem()])}
        style={styles.add}
      >
        <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
        <Text style={styles.addText}>Add item</Text>
      </Pressable>
    </View>
  );
};

export default memo(ChecklistEditor);

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    marginBottom: spacing(2),
  },

  track: {
    flex: 1,
    height: 4,
    borderRadius: borderRadius.small,
    backgroundColor: colors.glassFill,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: colors.success,
  },

  count: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    paddingHorizontal: spacing(1.5),
    marginBottom: spacing(1),
    borderRadius: borderRadius.large,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.glassFill,
  },

  input: {
    flex: 1,
    paddingVertical: spacing(1.25),
    paddingHorizontal: 0,
    fontFamily: typography.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },

  checked: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },

  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    padding: spacing(1.5),
  },

  addText: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.label,
    color: colors.primary,
  },
});
