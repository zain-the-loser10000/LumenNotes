/**
 * @file Selection.modal.jsx
 * @module Components/Modal/SelectionModal
 * @description Bulk actions for the selected notes as a glass half wheel that
 * rolls in from the right edge, within reach of the thumb. The backdrop lets
 * touches through, so more notes can be picked while it is open.
 */

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { colors, typography, spacing, elevation } from '../../../styles/Themes';
import {
  trashNote,
  toggleArchiveNote,
  togglePinNote,
  updateNote,
  restoreNote,
  deletePermanently,
} from '../../../redux/slices/note.slices';
import { useResponsive } from '../../custom-hooks/custom-responsive/useResponsive.hook';
import ColorSelectionModal from './ColorSelection.modal';
import Modal from './Modal.utility';

const SHEEN = [colors.glassSheen, 'transparent'];
/** Width of one action, used to center it on the arc. */
const SLOT = 64;

/** Top to bottom along the arc; `angle` is measured from the left axis. */
const ACTIONS = [
  { key: 'pin', label: 'Pin', icon: 'pin-outline', angle: -63 },
  { key: 'archive', label: 'Archive', icon: 'archive-outline', angle: -21 },
  { key: 'color', label: 'Color', icon: 'color-palette-outline', angle: 21 },
  { key: 'trash', label: 'Trash', icon: 'trash-outline', angle: 63 },
];
const ARCHIVE_ACTIONS = [
  {
    key: 'archive',
    label: 'Unarchive',
    icon: 'arrow-undo-outline',
    angle: -52,
  },
  { key: 'color', label: 'Color', icon: 'color-palette-outline', angle: 0 },
  { key: 'trash', label: 'Trash', icon: 'trash-outline', angle: 52 },
];
const TRASH_ACTIONS = [
  { key: 'restore', label: 'Restore', icon: 'arrow-undo-outline', angle: -34 },
  { key: 'delete', label: 'Delete', icon: 'trash-bin-outline', angle: 34 },
];
const WHEELS = {
  notes: ACTIONS,
  archivedNotes: ARCHIVE_ACTIONS,
  trashedNotes: TRASH_ACTIONS,
};
const TINTS = {
  restore: colors.success,
  delete: colors.error,
  pin: colors.primaryLight,
  archive: colors.secondary,
  color: colors.success,
  trash: colors.error,
};

const range = (value, from, to, inputRange = [0, 1]) =>
  value.interpolate({
    inputRange,
    outputRange: [from, to],
    extrapolate: 'clamp',
  });

/**
 * Memoized: pass a stable `onClose`.
 *
 * @param {object} props
 * @param {boolean} props.isVisible
 * @param {() => void} props.onClose - Ends the selection.
 * @param {string[]} props.selectedIds
 * @param {'notes'|'archivedNotes'|'trashedNotes'} [props.source='notes'] - The
 *   list the selected notes are in; decides the actions.
 */
const SelectionModal = ({
  isVisible,
  onClose,
  selectedIds,
  source = 'notes',
}) => {
  const actions = WHEELS[source];
  const isTrash = source === 'trashedNotes';
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { moderateScale } = useResponsive();
  const currentColor = useSelector(
    state =>
      state.note[source].find(note => note.id === selectedIds[0])
        ?.backgroundColor,
  );

  const [isMounted, setIsMounted] = useState(false);
  const [isPickingColor, setIsPickingColor] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  // Keeps the number from dropping to 0 while the wheel rolls out
  const count = useRef(0);
  if (isVisible) {
    count.current = selectedIds.length;
  }

  useEffect(() => {
    if (isVisible) {
      setIsMounted(true);
    }
    const animation = isVisible
      ? Animated.spring(progress, {
          toValue: 1,
          speed: 10,
          bounciness: 6,
          useNativeDriver: true,
        })
      : Animated.timing(progress, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        });
    animation.start(({ finished }) => {
      if (finished && !isVisible) {
        setIsMounted(false);
      }
    });
    return () => animation.stop();
  }, [isVisible, progress]);

  useEffect(() => {
    if (!isVisible) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        onClose();
        return true;
      },
    );
    return () => subscription.remove();
  }, [isVisible, onClose]);

  const radius = moderateScale(148);
  const hub = radius * 0.34;

  const motion = useMemo(
    () => ({
      wheel: {
        opacity: range(progress, 0, 1, [0, 0.5]),
        transform: [
          { translateX: range(progress, radius, 0) },
          { rotate: range(progress, '80deg', '0deg') },
        ],
      },
      actions: ACTIONS.map((_, index) => {
        const start = 0.3 + index * 0.12;
        const shown = range(progress, 0, 1, [start, start + 0.34]);
        return { opacity: shown, transform: [{ scale: shown }] };
      }),
    }),
    [progress, radius],
  );

  const closeColors = useCallback(() => setIsPickingColor(false), []);
  const closeConfirm = useCallback(() => setIsConfirming(false), []);

  /** Runs one action creator for every selected note, then ends selecting. */
  const applyToAll = action => {
    selectedIds.forEach(id => dispatch(action(id)));
    onClose();
  };

  const run = {
    pin: () => applyToAll(togglePinNote),
    archive: () => applyToAll(toggleArchiveNote),
    color: () => setIsPickingColor(true),
    trash: () => setIsConfirming(true),
    restore: () => applyToAll(restoreNote),
    delete: () => setIsConfirming(true),
  };

  if (!isVisible && !isMounted) {
    return null;
  }

  const arc = radius * 0.68;
  const target =
    selectedIds.length > 1 ? `${selectedIds.length} notes` : 'this note';

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Animated.View
        pointerEvents="none"
        style={[styles.backdrop, { opacity: progress }]}
      />

      <Animated.View
        pointerEvents={isVisible ? 'box-none' : 'none'}
        style={[
          styles.wheel,
          {
            bottom: insets.bottom + spacing(3),
            width: radius,
            height: radius * 2,
            borderTopLeftRadius: radius,
            borderBottomLeftRadius: radius,
          },
          motion.wheel,
        ]}
      >
        <LinearGradient
          colors={SHEEN}
          pointerEvents="none"
          style={[
            styles.sheen,
            { borderTopLeftRadius: radius, borderBottomLeftRadius: radius },
          ]}
        />

        {actions.map(({ key, label, icon, angle }, index) => {
          const radians = (angle * Math.PI) / 180;
          return (
            <Animated.View
              key={key}
              style={[
                styles.slot,
                {
                  left: radius - arc * Math.cos(radians) - SLOT / 2,
                  top: radius + arc * Math.sin(radians) - SLOT / 2,
                },
                motion.actions[index],
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={run[key]}
                style={({ pressed }) => [
                  styles.action,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    {
                      backgroundColor: `${TINTS[key]}2E`,
                      borderColor: `${TINTS[key]}80`,
                    },
                  ]}
                >
                  <Ionicons name={icon} size={22} color={TINTS[key]} />
                </View>
                <Text style={styles.label}>{label}</Text>
              </Pressable>
            </Animated.View>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel selection"
          onPress={onClose}
          style={({ pressed }) => [
            styles.hub,
            {
              top: radius - hub,
              width: hub,
              height: hub * 2,
              borderTopLeftRadius: hub,
              borderBottomLeftRadius: hub,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.count}>{count.current}</Text>
          <Ionicons name="close" size={20} color={colors.textMuted} />
        </Pressable>
      </Animated.View>

      <ColorSelectionModal
        isVisible={isPickingColor}
        onClose={closeColors}
        currentColor={currentColor}
        onSelectColor={color => {
          closeColors();
          applyToAll(id =>
            updateNote({ noteId: id, data: { backgroundColor: color } }),
          );
        }}
      />

      <Modal
        isOpen={isConfirming}
        onClose={closeConfirm}
        title={isTrash ? 'Delete forever' : 'Move to Trash'}
        subtitle={
          isTrash
            ? `Permanently delete ${target}? This cannot be undone.`
            : `Move ${target} to trash?`
        }
        buttons={[
          {
            label: 'Cancel',
            icon: 'close-outline',
            onClick: closeConfirm,
            variant: 'secondary',
          },
          {
            label: isTrash ? 'Delete' : 'Trash',
            icon: isTrash ? 'trash-bin-outline' : 'trash-outline',
            variant: 'danger',
            onClick: () => {
              closeConfirm();
              applyToAll(isTrash ? deletePermanently : trashNote);
            },
          },
        ]}
      />
    </View>
  );
};

export default memo(SelectionModal);

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },

  wheel: {
    position: 'absolute',
    right: 0,
    transformOrigin: 'right center',
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: colors.secondaryLight,
    backgroundColor: `${colors.surfaceAlt}CC`,
    ...elevation.glass,
  },

  sheen: {
    ...StyleSheet.absoluteFill,
  },

  slot: {
    position: 'absolute',
    width: SLOT,
    height: SLOT,
  },

  action: {
    alignItems: 'center',
  },

  pressed: {
    opacity: 0.6,
  },

  icon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    marginTop: spacing(0.25),
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.caption,
    color: colors.textPrimary,
  },

  hub: {
    position: 'absolute',
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: spacing(0.5),
    backgroundColor: colors.glassSheen,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: colors.secondaryLight,
  },

  count: {
    fontFamily: typography.black,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
});
