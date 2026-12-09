/**
 * @file EditorToolbar.utility.jsx
 * @module Components/NoteEditor/EditorToolbar
 * @description Top bar of the note editor: back, and a glass pill with pin,
 * archive and copy.
 */

import React, { memo, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../../../styles/Themes';

const COPIED_MS = 1500;

const IconButton = ({
  icon,
  label,
  color = colors.textPrimary,
  disabled,
  onPress,
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
  >
    <Ionicons
      name={icon}
      size={22}
      color={disabled ? colors.textFaint : color}
    />
  </Pressable>
);

/**
 * Memoized: pass stable callbacks.
 *
 * @param {object} props
 * @param {boolean} props.isPinned
 * @param {boolean} props.isArchived - Turns archive into unarchive.
 * @param {boolean} props.canAct - False while the note is empty.
 * @param {() => void} props.onBack
 * @param {() => void} props.onPin
 * @param {() => void} props.onArchive
 * @param {() => void} props.onCopy
 */
const EditorToolbar = ({
  isPinned,
  isArchived,
  canAct,
  onBack,
  onPin,
  onArchive,
  onCopy,
}) => {
  const insets = useSafeAreaInsets();
  const [isCopied, setIsCopied] = useState(false);

  const copy = () => {
    onCopy();
    setIsCopied(true);
    Animated.delay(COPIED_MS).start(() => setIsCopied(false));
  };

  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing(1) }]}>
      <View style={styles.pill}>
        <IconButton icon="chevron-back" label="Back" onPress={onBack} />
      </View>
      <View style={styles.pill}>
        <IconButton
          icon={isPinned ? 'pin' : 'pin-outline'}
          label={isPinned ? 'Unpin' : 'Pin'}
          color={isPinned ? colors.primary : colors.textPrimary}
          disabled={!canAct}
          onPress={onPin}
        />
        <IconButton
          icon={isArchived ? 'arrow-undo-outline' : 'archive-outline'}
          label={isArchived ? 'Unarchive' : 'Archive'}
          disabled={!canAct}
          onPress={onArchive}
        />
        <IconButton
          icon={isCopied ? 'checkmark-circle' : 'copy-outline'}
          label="Copy"
          color={isCopied ? colors.success : colors.textPrimary}
          disabled={!canAct}
          onPress={copy}
        />
      </View>
    </View>
  );
};

export default memo(EditorToolbar);

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing(2),
    paddingBottom: spacing(1),
  },

  pill: {
    flexDirection: 'row',
    borderRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.glassFill,
  },

  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pressed: {
    opacity: 0.5,
  },
});
