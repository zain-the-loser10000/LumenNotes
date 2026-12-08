/**
 * @file Loader.utility.jsx
 * @module Components/Loader
 * @description "Lumen" loader: a gradient arc that grows, shrinks and spins
 * around a breathing core of light with a soft ripple. Runs entirely on the
 * native driver.
 */

import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../../../styles/Themes';

const SIZES = {
  small: { diameter: 24, stroke: 2.5, dots: 30 },
  large: { diameter: 56, stroke: 4, dots: 64 },
};
const GRADIENT = [
  colors.primaryLight,
  colors.primary,
  colors.secondary,
  colors.tertiary,
];

const CYCLE_MS = 1300;
const CYCLES = 4; // 4 cycles add up to whole turns, so the loop is seamless.
const SWEEP = 0.75; // Longest arc, in turns.
const DRIFT = 0.5; // Extra rotation per cycle, in turns.
const FADE = 0.012;

const mix = (from, to, amount) => {
  const channel = i => {
    const a = parseInt(from.slice(i, i + 2), 16);
    const b = parseInt(to.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * amount);
  };
  return `rgb(${channel(1)}, ${channel(3)}, ${channel(5)})`;
};

const gradientAt = position => {
  const scaled = position * (GRADIENT.length - 1);
  const index = Math.min(Math.floor(scaled), GRADIENT.length - 2);
  return mix(GRADIENT[index], GRADIENT[index + 1], scaled - index);
};

/**
 * Opacity keyframes of one dot within a cycle: it appears when the arc's head
 * reaches it and disappears when the tail passes it (both ease in and out).
 *
 * @param {number} position - Place of the dot along the arc, 0 to 1.
 */
const dotFrames = position => {
  const on = Math.acos(1 - 2 * position) / Math.PI / 2;
  const off = on + 0.5;
  const frames = [
    [0, on <= 0 ? 1 : 0],
    [on - FADE, 0],
    [on, 1],
    [off, 1],
    [off + FADE, 0],
    [1, off >= 1 - FADE ? 1 : 0],
  ].reduce((list, [at, value]) => {
    const last = list.length ? list[list.length - 1][0] : -1;
    if (at >= 0 && at <= 1 && at > last) {
      list.push([at, value]);
    }
    return list;
  }, []);

  return {
    inputRange: frames.map(frame => frame[0]),
    outputRange: frames.map(frame => frame[1]),
  };
};

const SPIN_FRAMES = Array.from({ length: CYCLES }, (_, cycle) => [
  [cycle, cycle * (SWEEP + DRIFT)],
  [cycle + 0.9999, cycle * (SWEEP + DRIFT) + DRIFT],
]).flat();

const SPIN = {
  inputRange: SPIN_FRAMES.map(frame => frame[0]),
  outputRange: SPIN_FRAMES.map(frame => `${frame[1] * 360}deg`),
};

/**
 * Fills its parent and centers the animation.
 *
 * @param {object} props
 * @param {'small'|'large'} [props.size='large']
 * @param {string} [props.color] - Solid color instead of the gradient.
 * @param {object} [props.style]
 */
const Loader = ({ size = 'large', color, style }) => {
  const clock = useRef(new Animated.Value(0)).current;
  const { diameter, stroke, dots } = SIZES[size] || SIZES.large;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: CYCLES,
        duration: CYCLE_MS * CYCLES,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock]);

  const motion = useMemo(() => {
    const phase = Animated.modulo(clock, 1);
    const pulse = (from, peak) =>
      phase.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [from, peak, from],
      });

    return {
      spin: clock.interpolate(SPIN),
      coreScale: pulse(0.7, 1.25),
      coreOpacity: pulse(0.55, 1),
      rippleScale: phase.interpolate({
        inputRange: [0, 1],
        outputRange: [0.35, 1.5],
      }),
      rippleOpacity: phase.interpolate({
        inputRange: [0, 0.2, 1],
        outputRange: [0, 0.45, 0],
      }),
      dots: Array.from({ length: dots }, (_, i) =>
        phase.interpolate(dotFrames(i / (dots - 1))),
      ),
    };
  }, [clock, dots]);

  const radius = (diameter - stroke) / 2;
  const core = diameter * 0.2;

  return (
    <View
      style={[styles.container, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      <View style={[styles.center, { width: diameter, height: diameter }]}>
        <Animated.View
          style={[
            styles.ripple,
            {
              width: diameter,
              height: diameter,
              borderRadius: diameter / 2,
              borderColor: color || colors.secondary,
              opacity: motion.rippleOpacity,
              transform: [{ scale: motion.rippleScale }],
            },
          ]}
        />
        <Animated.View
          style={{
            width: core,
            height: core,
            borderRadius: core / 2,
            backgroundColor: color || colors.secondaryLight,
            opacity: motion.coreOpacity,
            transform: [{ scale: motion.coreScale }],
          }}
        />
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ rotate: motion.spin }] },
          ]}
        >
          {motion.dots.map((opacity, i) => {
            const position = i / (dots - 1);
            const angle = position * SWEEP * 2 * Math.PI;
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: stroke,
                    height: stroke,
                    borderRadius: stroke / 2,
                    left: radius + radius * Math.sin(angle),
                    top: radius - radius * Math.cos(angle),
                    backgroundColor: color || gradientAt(position),
                    opacity,
                  },
                ]}
              />
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
};

export default memo(Loader);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  ripple: {
    position: 'absolute',
    borderWidth: 1,
  },

  dot: {
    position: 'absolute',
  },
});
