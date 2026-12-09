/**
 * @file Note.card.jsx
 * @module Components/Card/NoteCard
 * @description Note card shaped like the logo's folded page: the corner is cut
 * and folded over in the note's color, which also casts a beam across the card.
 */

import React, { memo, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../../styles/Themes';
import { useResponsive } from '../../../custom-hooks/custom-responsive/useResponsive.hook';

/** Side of the folded corner. */
const FOLD = 30;
/** The same cut measured along the 225deg gradient line. */
const CUT = FOLD / Math.SQRT2;
/** Selection ring width, and where its diagonal starts on the larger box. */
const RING = 2;
const RING_CUT = CUT - RING + RING * Math.SQRT2;
const PREVIEW_ITEMS = 3;
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

/** The picked note color, else one that stays the same for this note. */
export const accentOf = ({ id, backgroundColor }) =>
  backgroundColor ||
  colors.noteAccents[id.charCodeAt(id.length - 1) % colors.noteAccents.length];

const shortDate = iso => {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
};

const Checklist = ({ items, accent }) => {
  const open = items.filter(item => !item.isChecked);
  const done = items.length - open.length;
  const preview = [...open, ...items.filter(item => item.isChecked)].slice(
    0,
    PREVIEW_ITEMS,
  );

  return (
    <>
      {preview.map((item, index) => (
        <View key={index} style={styles.checkRow}>
          <Ionicons
            name={item.isChecked ? 'checkmark-circle' : 'ellipse-outline'}
            size={17}
            color={item.isChecked ? accent : colors.textMuted}
          />
          <Text
            numberOfLines={1}
            style={[styles.checkText, item.isChecked && styles.checked]}
          >
            {item.text}
          </Text>
        </View>
      ))}

      <View style={styles.progressRow}>
        <View style={styles.track}>
          <View
            style={[
              styles.progress,
              {
                width: `${(done / items.length) * 100}%`,
                backgroundColor: accent,
              },
            ]}
          />
        </View>
        <Text style={styles.meta}>
          {done}/{items.length}
        </Text>
      </View>
    </>
  );
};

/**
 * Memoized: pass stable callbacks and only the cards that change re-render.
 *
 * @param {object} props
 * @param {object} props.note
 * @param {boolean} [props.isSelected=false]
 * @param {(note: object) => void} [props.onPress]
 * @param {(id: string) => void} [props.onLongPress]
 */
const NoteCard = ({ note, isSelected = false, onPress, onLongPress }) => {
  const { width } = useResponsive();
  const enter = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.timing(enter, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      scale.stopAnimation();
    };
  }, [enter, scale]);

  const springTo = toValue =>
    Animated.spring(scale, {
      toValue,
      speed: 30,
      bounciness: 9,
      useNativeDriver: true,
    }).start();

  const { title, content, type, tags, checklistItems, isPinned } = note;
  const accent = accentOf(note);
  const isChecklist = type === 'checklist';

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          width: (width - spacing(6)) / 2,
          opacity: enter,
          transform: [{ scale }],
        },
      ]}
    >
      {isSelected ? <View pointerEvents="none" style={styles.ring} /> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        onPress={() => onPress?.(note)}
        onLongPress={() => onLongPress?.(note.id)}
        onPressIn={() => springTo(0.95)}
        onPressOut={() => springTo(1)}
        style={[
          styles.card,
          {
            experimental_backgroundImage: `linear-gradient(225deg, transparent 0px, transparent ${CUT}px, ${accent}4D ${CUT}px, ${accent}2B 100%), linear-gradient(225deg, transparent 0px, transparent ${CUT}px, ${colors.surface} ${CUT}px, ${colors.surface} 100%)`,
          },
        ]}
      >
        <Text style={styles.title} numberOfLines={2}>
          {title || 'Untitled'}
        </Text>

        {isChecklist && checklistItems?.length ? (
          <Checklist items={checklistItems} accent={accent} />
        ) : content ? (
          <Text style={styles.content} numberOfLines={6}>
            {content}
          </Text>
        ) : null}

        {tags?.length ? (
          <View style={styles.tags}>
            {tags.slice(0, 3).map((tag, index) => (
              <Text
                key={index}
                numberOfLines={1}
                style={styles.tag}
              >
                #{tag}
              </Text>
            ))}
          </View>
        ) : null}

        <View style={styles.footer}>
          <Ionicons
            name={isChecklist ? 'checkbox-outline' : 'document-text-outline'}
            size={13}
            color={colors.textMuted}
          />
          <Text style={styles.meta}>{shortDate(note.createdAt)}</Text>
        </View>
      </Pressable>

      <View
        pointerEvents="none"
        style={[
          styles.fold,
          {
            experimental_backgroundImage: `linear-gradient(225deg, transparent 0%, transparent 50%, ${accent} 50%, ${accent}8C 100%)`,
          },
        ]}
       />

      {isPinned ? (
        <View pointerEvents="none" style={styles.pin}>
          <Ionicons name="pin" size={13} color={colors.white} />
        </View>
      ) : null}

      {isSelected ? (
        <View pointerEvents="none" style={styles.selection}>
          <Ionicons
            name="checkmark-circle"
            size={22}
            color={colors.primaryLight}
          />
        </View>
      ) : null}
    </Animated.View>
  );
};

export default memo(NoteCard);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing(2),
  },

  card: {
    padding: spacing(1.75),
    borderRadius: borderRadius.large,
    borderTopRightRadius: 0,
  },

  fold: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: FOLD,
    height: FOLD,
    borderBottomLeftRadius: borderRadius.medium,
    justifyContent: 'flex-end',
    padding: spacing(0.5),
  },

  ring: {
    position: 'absolute',
    top: -RING,
    left: -RING,
    right: -RING,
    bottom: -RING,
    borderRadius: borderRadius.large + RING,
    borderTopRightRadius: 0,
    experimental_backgroundImage: `linear-gradient(225deg, transparent 0px, transparent ${RING_CUT}px, ${colors.primaryLight} ${RING_CUT}px, ${colors.primaryLight} 100%)`,
  },

  pin: {
    position: 'absolute',
    top: -7,
    left: -7,
    width: 26,
    height: 26,
    borderRadius: borderRadius.circle,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.depth2,
  },

  selection: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: spacing(0.75),
  },

  title: {
    marginRight: FOLD - spacing(1),
    marginBottom: spacing(0.75),
    fontFamily: typography.bold,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },

  content: {
    fontFamily: typography.regular,
    fontSize: typography.fontSize.label,
    lineHeight: typography.lineHeight.sm,
    color: colors.gray,
  },

  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.75),
    marginBottom: spacing(0.5),
  },

  checkText: {
    flex: 1,
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.gray,
  },

  checked: {
    textDecorationLine: 'line-through',
    color: colors.textFaint,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    marginTop: spacing(0.5),
  },

  track: {
    flex: 1,
    height: 4,
    borderRadius: borderRadius.small,
    overflow: 'hidden',
    backgroundColor: colors.secondaryLight,
  },

  progress: {
    height: '100%',
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing(1),
    marginTop: spacing(1),
  },

  tag: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.caption,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
    marginTop: spacing(1.25),
  },

  meta: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },
});
