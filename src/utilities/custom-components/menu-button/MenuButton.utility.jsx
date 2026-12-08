/**
 * @file MenuButton.utility.jsx
 * @module Components/MenuButton
 * @description Round hamburger button whose lines tilt along with the drawer.
 */

import React, { createContext, memo, useContext, useMemo } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { colors, gap, borderRadius } from '../../../styles/Themes';

/** Animated.Value from the drawer: 0 flat lines, 1 tilted. */
export const MenuTiltContext = createContext(null);

const LINES = [0, 1, 2];

/**
 * @param {object} props
 * @param {() => void} props.onPress - Usually openDrawer.
 * @param {boolean} [props.plain] - No circle, for use inside another control.
 */
const MenuButton = ({ onPress, plain }) => {
  const progress = useContext(MenuTiltContext);

  const tilt = useMemo(
    () =>
      progress && {
        transform: [
          {
            rotate: progress.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '-60deg'],
            }),
          },
        ],
      },
    [progress],
  );

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      style={({ pressed }) => [
        styles.button,
        plain && styles.plain,
        pressed && styles.pressed,
      ]}
    >
      {({ pressed }) =>
        LINES.map(line => (
          <Animated.View
            key={line}
            style={[styles.line, pressed && styles.pressedLine, tilt]}
          />
        ))
      }
    </Pressable>
  );
};

export default memo(MenuButton);

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: gap(0.5),
    backgroundColor: colors.glassFill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },

  plain: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },

  pressed: {
    backgroundColor: colors.white,
  },

  line: {
    width: 18,
    height: 2,
    borderRadius: borderRadius.small,
    backgroundColor: colors.white,
  },

  pressedLine: {
    backgroundColor: colors.ink,
  },
});
