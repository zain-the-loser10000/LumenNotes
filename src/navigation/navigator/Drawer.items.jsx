/**
 * @file Drawer.items.jsx
 * @module Navigation/DrawerItems
 * @description Animated row of the drawer. Every row is memoized, so changing
 * section re-renders only the rows whose active state flips.
 */

import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, typography, spacing, borderRadius } from '../../styles/Themes';

const STAGGER = 0.15;

/** Slide and fade of one row, cut out of the drawer's shared reveal value. */
const useEntrance = (reveal, index) =>
  useMemo(() => {
    const start = index * STAGGER;
    const progress = reveal.interpolate({
      inputRange: [start, start + 0.22, start + 0.55],
      outputRange: [0, 0.75, 1],
      extrapolate: 'clamp',
    });
    return {
      opacity: progress,
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [-32, 0],
          }),
        },
      ],
    };
  }, [reveal, index]);

const RowContent = ({ item, isActive }) => (
  <>
    <View
      style={[
        styles.tile,
        { backgroundColor: isActive ? colors.whiteSoft : item.color },
      ]}
    >
      <Ionicons
        name={item.icon}
        size={16}
        color={colors.white}
      />
    </View>
    <Text style={[styles.label, isActive && styles.activeLabel]}>
      {item.label}
    </Text>
  </>
);

/**
 * Main row: springs when pressed and crossfades into a teal pill when
 * active.
 */
export const NavRow = memo(
  ({ item, index, reveal, isActive = false, onPress }) => {
    const entrance = useEntrance(reveal, index);
    const scale = useRef(new Animated.Value(1)).current;
    const fill = useRef(new Animated.Value(isActive ? 1 : 0)).current;

    useEffect(() => {
      const animation = Animated.timing(fill, {
        toValue: isActive ? 1 : 0,
        duration: 220,
        useNativeDriver: true,
      });
      animation.start();
      return () => animation.stop();
    }, [isActive, fill]);

    useEffect(() => () => scale.stopAnimation(), [scale]);

    const springTo = toValue =>
      Animated.spring(scale, {
        toValue,
        speed: 40,
        bounciness: 8,
        useNativeDriver: true,
      }).start();

    return (
      <Animated.View style={entrance}>
        <Pressable
          accessibilityRole="menuitem"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: isActive }}
          onPress={() => onPress(item.label)}
          onPressIn={() => springTo(0.96)}
          onPressOut={() => springTo(1)}
        >
          <Animated.View style={[styles.row, { transform: [{ scale }] }]}>
            <RowContent item={item} />
            <Animated.View
              pointerEvents="none"
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              style={[styles.activeLayer, { opacity: fill }]}
            >
              <RowContent item={item} isActive />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  row: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(1),
    marginBottom: spacing(1.25),
    borderRadius: borderRadius.regular,
    overflow: 'hidden',
    backgroundColor: colors.creamFaint,
  },

  activeLayer: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(1),
    backgroundColor: colors.primary,
  },

  tile: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    flex: 1,
    marginLeft: spacing(1.25),
    fontFamily: typography.bold,
    fontSize: typography.fontSize.xs,
    color: colors.cream,
  },

  activeLabel: {
    color: colors.white,
  },
});
