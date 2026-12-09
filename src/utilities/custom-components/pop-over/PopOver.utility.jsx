/**
 * @file PopOver.utility.jsx
 * @module Components/PopOver
 * @description Floating add button with its "create new" menu. It owns the open
 * state, so opening it never re-renders the screen behind.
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
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../styles/Themes';

const GRADIENT = [colors.primaryLight, colors.primaryDark];
const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 1 };

const NOTE_TYPES = [
  {
    type: 'text',
    icon: 'document-text-outline',
    color: colors.primary,
    label: 'Text note',
    hint: 'Ideas, journal, anything',
  },
  {
    type: 'checklist',
    icon: 'checkbox-outline',
    color: colors.secondary,
    label: 'Checklist',
    hint: 'To-dos you can tick off',
  },
];

const range = (value, from, to) =>
  value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });

/**
 * Memoized: pass a stable `onSelect`.
 *
 * @param {object} props
 * @param {(type: 'text'|'checklist') => void} props.onSelect
 */
const PopOver = ({ onSelect }) => {
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  const open = useCallback(() => {
    Keyboard.dismiss();
    setIsMounted(true);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const animation = isOpen
      ? Animated.spring(progress, {
          toValue: 1,
          speed: 16,
          bounciness: 7,
          useNativeDriver: true,
        })
      : Animated.timing(progress, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        });
    animation.start(({ finished }) => {
      if (finished && !isOpen) {
        setIsMounted(false);
      }
    });
    return () => animation.stop();
  }, [isOpen, progress]);

  useEffect(() => () => press.stopAnimation(), [press]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [isOpen, close]);

  const motion = useMemo(
    () => ({
      menu: {
        opacity: progress,
        transform: [
          { translateY: range(progress, 24, 0) },
          { scale: range(progress, 0.6, 1) },
        ],
      },
      rows: NOTE_TYPES.map((_, index) => ({
        transform: [{ translateX: range(progress, 40 * (index + 1), 0) }],
      })),
      icon: { transform: [{ rotate: range(progress, '0deg', '135deg') }] },
    }),
    [progress],
  );

  const springTo = toValue =>
    Animated.spring(press, {
      toValue,
      speed: 40,
      bounciness: 10,
      useNativeDriver: true,
    }).start();

  const select = type => {
    close();
    onSelect(type);
  };

  return (
    <View style={styles.root} pointerEvents="box-none">
      {isMounted && (
        <Animated.View
          style={[styles.scrim, { opacity: progress }]}
          pointerEvents={isOpen ? 'auto' : 'none'}
        >
          <Pressable
            style={styles.fill}
            onPress={close}
            accessibilityLabel="Close menu"
          />
        </Animated.View>
      )}

      <View
        style={[styles.dock, { bottom: insets.bottom + spacing(2.5) }]}
        pointerEvents="box-none"
      >
        {isMounted && (
          <Animated.View
            style={[styles.menu, motion.menu]}
            pointerEvents={isOpen ? 'auto' : 'none'}
          >
            <Text style={styles.heading}>CREATE NEW</Text>
            {NOTE_TYPES.map((item, index) => (
              <Animated.View key={item.type} style={motion.rows[index]}>
                <Pressable
                  accessibilityRole="menuitem"
                  accessibilityLabel={item.label}
                  onPress={() => select(item.type)}
                  style={({ pressed }) => [
                    styles.row,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={[styles.tile, { backgroundColor: item.color }]}>
                    <Ionicons name={item.icon} size={22} color={colors.white} />
                  </View>
                  <View style={styles.fill}>
                    <Text style={styles.label}>{item.label}</Text>
                    <Text style={styles.hint}>{item.hint}</Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.textMuted}
                  />
                </Pressable>
              </Animated.View>
            ))}
          </Animated.View>
        )}

        <Animated.View style={[styles.glow, { transform: [{ scale: press }] }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isOpen ? 'Close menu' : 'Create new note'}
            accessibilityState={{ expanded: isOpen }}
            onPress={isOpen ? close : open}
            onPressIn={() => springTo(0.9)}
            onPressOut={() => springTo(1)}
          >
            <LinearGradient
              colors={GRADIENT}
              start={GRADIENT_START}
              end={GRADIENT_END}
              style={styles.button}
            >
              <Animated.View style={motion.icon}>
                <Ionicons name="add" size={32} color={colors.white} />
              </Animated.View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
};

export default memo(PopOver);

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
  },

  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },

  fill: {
    flex: 1,
  },

  dock: {
    position: 'absolute',
    right: spacing(2.5),
    alignItems: 'flex-end',
  },

  menu: {
    width: 250,
    padding: spacing(1),
    marginBottom: spacing(2),
    right: spacing(2.8),
    borderRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.surface,
    transformOrigin: 'bottom right',
    ...elevation.glass,
  },

  heading: {
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(0.5),
    fontFamily: typography.bold,
    fontSize: typography.fontSize.caption,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    padding: spacing(1),
    borderRadius: borderRadius.circle,
  },

  rowPressed: {
    backgroundColor: colors.glassSheen,
  },

  tile: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.regular,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },

  hint: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  glow: {
    borderRadius: borderRadius.circle,
    boxShadow: `0px 2px 18px ${colors.primary}8C`,
  },

  button: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.circle,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
