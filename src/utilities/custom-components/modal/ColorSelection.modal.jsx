/**
 * @file ColorSelection.modal.jsx
 * @module Components/Modal/ColorSelectionModal
 * @description Glass bottom sheet for picking a note color. Each choice is a
 * small folded page, the same shape the color takes on the note card.
 */

import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../styles/Themes';

/** `value: null` leaves the card to choose its own color. */
const OPTIONS = [
  { label: 'Auto', value: null },
  { label: 'Coral', value: '#E57373' },
  { label: 'Amber', value: '#FFB74D' },
  { label: 'Lemon', value: '#FFF176' },
  { label: 'Mint', value: '#A5D6A7' },
  { label: 'Aqua', value: '#80DEEA' },
  { label: 'Sky', value: '#90CAF9' },
  { label: 'Lilac', value: '#CE93D8' },
  { label: 'Rose', value: '#F48FB1' },
  { label: 'Sand', value: '#D7CCC8' },
];

const FOLD = 18;
const CUT = FOLD / Math.SQRT2;
const AUTO_FILL = colors.noteAccents.join(', ');
/** Far enough to start fully below the screen edge. */
const HIDDEN_Y = 420;

const range = (value, from, to, inputRange = [0, 1]) =>
  value.interpolate({
    inputRange,
    outputRange: [from, to],
    extrapolate: 'clamp',
  });

const Swatch = ({ label, value, isActive, onPress }) => {
  const fill = value ? `${value}, ${value}` : AUTO_FILL;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={({ pressed }) => [styles.swatch, pressed && styles.pressed]}
    >
      <View style={[styles.ring, isActive && styles.activeRing]}>
        <View
          style={[
            styles.page,
            {
              // First layer cuts the corner out of the color beneath it
              experimental_backgroundImage: `linear-gradient(225deg, ${colors.surface} 0px, ${colors.surface} ${CUT}px, transparent ${CUT}px), linear-gradient(160deg, ${fill})`,
            },
          ]}
        >
          {isActive || !value ? (
            <Ionicons
              name={isActive ? 'checkmark' : 'sparkles'}
              size={20}
              color={colors.ink}
            />
          ) : null}
          <View
            style={[
              styles.fold,
              {
                experimental_backgroundImage: `linear-gradient(225deg, transparent 50%, ${colors.white}A6 50%)`,
              },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.label, isActive && styles.activeLabel]}>
        {label}
      </Text>
    </Pressable>
  );
};

/**
 * @param {object} props
 * @param {boolean} props.isVisible
 * @param {() => void} props.onClose
 * @param {(color: string|null) => void} props.onSelectColor
 * @param {string|null} [props.currentColor]
 */
const ColorSelectionModal = ({
  isVisible,
  onClose,
  onSelectColor,
  currentColor,
}) => {
  const insets = useSafeAreaInsets();
  const [isMounted, setIsMounted] = useState(isVisible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      setIsMounted(true);
    }
    const animation = isVisible
      ? Animated.spring(progress, {
          toValue: 1,
          speed: 12,
          bounciness: 5,
          useNativeDriver: true,
        })
      : Animated.timing(progress, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        });
    animation.start(({ finished }) => {
      if (finished && !isVisible) {
        setIsMounted(false);
      }
    });
    return () => animation.stop();
  }, [isVisible, progress]);

  const motion = useMemo(
    () => ({
      sheet: { transform: [{ translateY: range(progress, HIDDEN_Y, 0) }] },
      swatches: OPTIONS.map((_, index) => {
        const start = 0.3 + index * 0.045;
        const shown = range(progress, 0, 1, [start, start + 0.3]);
        return { opacity: shown, transform: [{ scale: shown }] };
      }),
    }),
    [progress],
  );

  if (!isVisible && !isMounted) {
    return null;
  }

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.scrim, { opacity: progress }]}>
        <Pressable
          style={styles.fill}
          onPress={onClose}
          accessibilityLabel="Close color picker"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + spacing(3) },
          motion.sheet,
        ]}
      >
        <View style={styles.grabber} />
        <Text style={styles.title}>Note color</Text>
        <Text style={styles.subtitle}>It tints the folded corner</Text>

        <View style={styles.grid} accessibilityRole="radiogroup">
          {OPTIONS.map(({ label, value }, index) => (
            <Animated.View
              key={label}
              style={[styles.cell, motion.swatches[index]]}
            >
              <Swatch
                label={label}
                value={value}
                isActive={(currentColor || null) === value}
                onPress={() => onSelectColor(value)}
              />
            </Animated.View>
          ))}
        </View>
      </Animated.View>
    </Modal>
  );
};

export default memo(ColorSelectionModal);

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },

  fill: {
    flex: 1,
  },

  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing(1.25),
    paddingHorizontal: spacing(1.5),
    borderTopLeftRadius: borderRadius.xlarge,
    borderTopRightRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.secondaryLight,
    backgroundColor: `${colors.surface}F2`,
    ...elevation.glass,
  },

  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: borderRadius.small,
    backgroundColor: colors.secondaryLight,
    marginBottom: spacing(2),
  },

  title: {
    paddingHorizontal: spacing(1),
    fontFamily: typography.bold,
    fontSize: typography.fontSize.title,
    color: colors.textPrimary,
  },

  subtitle: {
    paddingHorizontal: spacing(1),
    marginBottom: spacing(2),
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.textMuted,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing(1.5),
  },

  cell: {
    width: '20%',
  },

  swatch: {
    alignItems: 'center',
  },

  pressed: {
    opacity: 0.6,
  },

  ring: {
    padding: spacing(0.5),
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: borderRadius.large,
  },

  activeRing: {
    borderColor: colors.primary,
  },

  page: {
    width: 46,
    height: 56,
    borderRadius: borderRadius.regular,
    borderTopRightRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fold: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: FOLD,
    height: FOLD,
    borderBottomLeftRadius: borderRadius.small,
  },

  label: {
    marginTop: spacing(0.5),
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  activeLabel: {
    fontFamily: typography.bold,
    color: colors.textPrimary,
  },
});
