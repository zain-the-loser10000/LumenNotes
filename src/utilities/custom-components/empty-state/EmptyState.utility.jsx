/**
 * @file EmptyState.utility.jsx
 * @module Components/EmptyState
 * @description Animated placeholder for empty lists: three note cards fan out,
 * then float while sparkles twinkle, followed by a title and subtitle.
 */

import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../styles/Themes';
import { useTone } from '../../custom-hooks/tone/useTone.hook';
import { useResponsive } from '../../custom-hooks/custom-responsive/useResponsive.hook';

const TILE = [colors.primary, colors.sun];
const CARD = [colors.surfaceAlt, colors.surface];
const LINES = ['100%', '78%', '54%'];
const SPARKLES = [
  { top: 6, left: 22, size: 18, color: colors.secondaryLight },
  { top: 34, right: 10, size: 13, color: colors.primaryLight },
  { bottom: 14, left: 8, size: 11, color: colors.primary },
];

const range = (value, from, to) =>
  value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });

const loop = (value, duration) => {
  const step = toValue =>
    Animated.timing(value, {
      toValue,
      duration,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
  return Animated.loop(Animated.sequence([step(1), step(0)]));
};

/** One-shot entrance plus the idle loops; everything stops on unmount. */
const useEmptyMotion = () => {
  const enter = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animations = [
      Animated.spring(enter, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(text, {
        toValue: 1,
        delay: 220,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      loop(float, 1900),
      loop(twinkle, 1100),
    ];
    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, [enter, text, float, twinkle]);

  return useMemo(() => {
    const side = direction => ({
      transform: [
        { translateX: range(enter, 0, direction * 52) },
        { translateY: range(float, 8, 14) },
        { rotate: range(enter, '0deg', `${direction * 13}deg`) },
      ],
    });
    const sparkle = (from, to) => ({
      opacity: range(twinkle, from, to),
      transform: [{ scale: range(twinkle, from + 0.4, to + 0.4) }],
    });

    return {
      stage: { opacity: enter, transform: [{ scale: range(enter, 0.7, 1) }] },
      left: side(-1),
      right: side(1),
      front: { transform: [{ translateY: range(float, 0, -9) }] },
      sparkles: [sparkle(0.2, 1), sparkle(1, 0.2), sparkle(0.4, 0.8)],
      text: {
        opacity: text,
        transform: [{ translateY: range(text, 16, 0) }],
      },
    };
  }, [enter, text, float, twinkle]);
};

/**
 * @param {object} props
 * @param {string} props.icon - Ionicons name shown on the front card.
 * @param {string} props.title
 * @param {string} [props.subtitle]
 */
const EmptyState = ({ icon, title, subtitle }) => {
  const { moderateScale } = useResponsive();
  const motion = useEmptyMotion();
  const { ink, muted, accent } = useTone();
  const halo = useMemo(
    () => ({
      experimental_backgroundImage: `radial-gradient(circle closest-side, ${accent}4D 0%, ${accent}26 55%, ${accent}00 100%)`,
    }),
    [accent],
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.stage, motion.stage]}>
        <View style={[styles.halo, halo]} />
        <Animated.View style={[styles.card, styles.sideCard, motion.left]} />
        <Animated.View style={[styles.card, styles.sideCard, motion.right]} />

        <Animated.View style={[styles.card, motion.front]}>
          <LinearGradient colors={CARD} style={styles.face}>
            <LinearGradient colors={TILE} style={styles.tile}>
              <Ionicons name={icon} size={24} color={colors.white} />
            </LinearGradient>
            {LINES.map(width => (
              <View key={width} style={[styles.line, { width }]} />
            ))}
          </LinearGradient>
        </Animated.View>

        {SPARKLES.map(({ size, color, ...position }, index) => (
          <Animated.View
            key={size}
            style={[styles.sparkle, position, motion.sparkles[index]]}
          >
            <Ionicons name="sparkles" size={size} color={color} />
          </Animated.View>
        ))}
      </Animated.View>

      <Animated.View style={motion.text}>
        <Text
          style={[
            styles.title,
            { color: ink, fontSize: moderateScale(typography.fontSize.md) },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              { color: muted, fontSize: moderateScale(typography.fontSize.label) },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </Animated.View>
    </View>
  );
};

export default memo(EmptyState);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing(5),
  },

  stage: {
    width: 240,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(3),
  },

  halo: {
    position: 'absolute',
    width: 300,
    height: 300,
  },

  card: {
    position: 'absolute',
    width: 112,
    height: 142,
    borderRadius: borderRadius.large,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    overflow: 'hidden',
    ...elevation.glass,
  },

  sideCard: {
    backgroundColor: colors.surface,
    opacity: 0.75,
  },

  face: {
    flex: 1,
    padding: spacing(1.75),
  },

  tile: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.regular,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(1.75),
  },

  line: {
    height: 7,
    borderRadius: borderRadius.small,
    marginBottom: spacing(1),
    backgroundColor: colors.secondaryLight,
  },

  sparkle: {
    position: 'absolute',
  },

  title: {
    fontFamily: typography.bold,
    textAlign: 'center',
  },

  subtitle: {
    marginTop: spacing(1),
    fontFamily: typography.medium,
    textAlign: 'center',
  },
});
