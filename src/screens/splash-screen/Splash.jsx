/**
 * @file Splash.jsx
 * @module Screens/Splash
 * @description "Aurora" splash: the brand colors drift as soft light behind the
 * logo, which springs in with ripples and a glint, followed by a letter by
 * letter title and a progress line.
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, typography, spacing, borderRadius } from '../../styles/Themes';
import { useResponsive } from '../../utilities/custom-hooks/custom-responsive/useResponsive.hook';
import { useSessionCheck } from '../../utilities/custom-hooks/check-session/useSessionCheck.hook';

const BASE = [colors.splashTop, colors.splashMid, colors.splashBottom];
const ACCENT = [colors.primaryLight, colors.secondary, colors.tertiary];
const GLINT = [`${colors.white}00`, `${colors.white}73`, `${colors.white}00`];
const TITLE = 'Lumen Notes'.split('');
const MARK_RATIO = 668 / 600;

// Center (x, y) and diameter are fractions of the screen; dx, dy are the drift.
const AURORA = [
  {
    color: colors.primaryLight,
    alpha: '80',
    x: 0,
    y: 0.1,
    d: 1.3,
    dx: 60,
    dy: 40,
  },
  {
    color: colors.primary,
    alpha: '99',
    x: 1,
    y: 0.24,
    d: 1.5,
    dx: -50,
    dy: 60,
  },
  {
    color: colors.primaryDark,
    alpha: 'B3',
    x: 0.15,
    y: 0.52,
    d: 1.5,
    dx: 70,
    dy: -30,
  },
  {
    color: colors.secondaryLight,
    alpha: '2E',
    x: 1,
    y: 0.66,
    d: 1,
    dx: -60,
    dy: -40,
  },
  {
    color: colors.secondary,
    alpha: '59',
    x: 0.9,
    y: 0.86,
    d: 1.4,
    dx: -80,
    dy: -30,
  },
  {
    color: colors.tertiary,
    alpha: '5C',
    x: 0.05,
    y: 0.94,
    d: 1.4,
    dx: 70,
    dy: -50,
  },
  {
    color: colors.tertiaryDark,
    alpha: '4D',
    x: 0.7,
    y: 1.04,
    d: 1.1,
    dx: -40,
    dy: -60,
  },
];

const timing = (value, duration, options) =>
  Animated.timing(value, {
    toValue: 1,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
    ...options,
  });

const breathe = (value, duration) => {
  const easing = Easing.inOut(Easing.sin);
  return Animated.loop(
    Animated.sequence([
      timing(value, duration, { easing }),
      timing(value, duration, { toValue: 0, easing }),
    ]),
  );
};

const range = (value, from, to) =>
  value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });

/** Creates every animated value once and runs the intro and idle loops. */
const useSplashAnimations = () => {
  const values = useRef(null);
  if (!values.current) {
    values.current = {
      sky: new Animated.Value(0),
      drift: new Animated.Value(0),
      logo: new Animated.Value(0),
      float: new Animated.Value(0),
      ripple: new Animated.Value(0),
      glint: new Animated.Value(0),
      tagline: new Animated.Value(0),
      progress: new Animated.Value(0),
      letters: TITLE.map(() => new Animated.Value(0)),
    };
  }

  useEffect(() => {
    const v = values.current;
    const animations = [
      timing(v.sky, 900),
      breathe(v.drift, 3200),
      Animated.sequence([
        Animated.delay(200),
        Animated.spring(v.logo, {
          toValue: 1,
          friction: 5,
          tension: 45,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(650),
        Animated.stagger(
          50,
          v.letters.map(letter =>
            timing(letter, 420, { easing: Easing.out(Easing.back(2)) }),
          ),
        ),
      ]),
      Animated.sequence([Animated.delay(1250), timing(v.tagline, 500)]),
      Animated.sequence([
        Animated.delay(900),
        Animated.loop(
          Animated.sequence([
            timing(v.glint, 800, { easing: Easing.inOut(Easing.quad) }),
            Animated.delay(1400),
          ]),
        ),
      ]),
      Animated.sequence([
        Animated.delay(700),
        Animated.loop(timing(v.ripple, 2200, { easing: Easing.linear })),
      ]),
      Animated.sequence([Animated.delay(900), breathe(v.float, 1600)]),
      Animated.sequence([
        Animated.delay(500),
        timing(v.progress, 1900, { easing: Easing.inOut(Easing.cubic) }),
      ]),
    ];

    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, []);

  return values.current;
};

const Splash = () => {
  const { width, height, moderateScale } = useResponsive();
  const anim = useSplashAnimations();

  useSessionCheck(2500);

  const markWidth = moderateScale(124);
  const markHeight = markWidth * MARK_RATIO;
  const stage = markWidth * 2.4;
  const trackWidth = moderateScale(140);

  const motion = useMemo(() => {
    const second = Animated.modulo(Animated.add(anim.ripple, 0.5), 1);
    const ring = phase => ({
      opacity: phase.interpolate({
        inputRange: [0, 0.15, 1],
        outputRange: [0, 0.5, 0],
      }),
      transform: [{ scale: range(phase, 0.45, 1) }],
    });

    return {
      rings: [ring(anim.ripple), ring(second)],
      halo: {
        opacity: anim.logo,
        transform: [{ scale: range(anim.float, 0.9, 1.1) }],
      },
      logo: {
        opacity: anim.logo.interpolate({
          inputRange: [0, 0.4],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }),
        transform: [
          {
            translateY: Animated.add(
              range(anim.logo, 70, 0),
              range(anim.float, 0, -10),
            ),
          },
          { scale: range(anim.logo, 0.3, 1) },
          { rotate: range(anim.logo, '-24deg', '0deg') },
        ],
      },
      glint: {
        transform: [
          { translateX: range(anim.glint, -markWidth, markWidth * 1.5) },
          { rotate: '22deg' },
        ],
      },
      letters: anim.letters.map(letter => ({
        opacity: letter,
        transform: [
          { translateY: range(letter, 26, 0) },
          { scale: range(letter, 0.6, 1) },
        ],
      })),
      tagline: {
        opacity: anim.tagline,
        transform: [{ translateY: range(anim.tagline, 12, 0) }],
      },
      progress: {
        transform: [{ translateX: range(anim.progress, -trackWidth, 0) }],
      },
    };
  }, [anim, markWidth, trackWidth]);

  return (
    <LinearGradient colors={BASE} style={styles.container}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: anim.sky }]}
      >
        {AURORA.map(({ color, alpha, x, y, d, dx, dy }) => {
          const size = width * d;
          return (
            <Animated.View
              key={color}
              style={{
                ...styles.blob,
                width: size,
                height: size,
                left: width * x - size / 2,
                top: height * y - size / 2,
                experimental_backgroundImage: `radial-gradient(circle closest-side, ${color}${alpha} 0%, ${color}00 100%)`,
                transform: [
                  { translateX: range(anim.drift, 0, dx) },
                  { translateY: range(anim.drift, 0, dy) },
                  { scale: range(anim.drift, 1, 1.15) },
                ],
              }}
            />
          );
        })}
      </Animated.View>

      <View style={styles.content}>
        <View style={[styles.center, { width: stage, height: stage * 0.8 }]}>
          <Animated.View
            style={[styles.halo, { width: stage, height: stage }, motion.halo]}
          />
          {motion.rings.map((ring, index) => (
            <Animated.View
              key={index}
              style={[
                styles.ring,
                { width: stage, height: stage, borderRadius: stage / 2 },
                ring,
              ]}
            />
          ))}
          <Animated.View
            style={[{ width: markWidth, height: markHeight }, motion.logo]}
          >
            <Animated.Image
              source={require('../../assets/logo/logo-mark.png')}
              style={{ width: markWidth, height: markHeight }}
              fadeDuration={0}
            />
            <View
              style={[
                styles.glintClip,
                {
                  borderRadius: markWidth * 0.19,
                  borderTopRightRadius: markWidth * 0.65,
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.glint,
                  { width: markWidth * 0.35, height: markHeight * 1.6 },
                  motion.glint,
                ]}
              >
                <LinearGradient
                  colors={GLINT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.fill}
                />
              </Animated.View>
            </View>
          </Animated.View>
        </View>

        <View style={styles.title} accessible accessibilityLabel="Lumen Notes">
          {TITLE.map((letter, index) => (
            <Animated.Text
              key={index}
              style={[
                styles.letter,
                index > 5 && styles.letterAccent,
                { fontSize: moderateScale(typography.fontSize.display) },
                motion.letters[index],
              ]}
            >
              {letter === ' ' ? '\u00A0' : letter}
            </Animated.Text>
          ))}
        </View>

        <Animated.View style={motion.tagline}>
          <Text
            style={[
              styles.tagline,
              { fontSize: moderateScale(typography.fontSize.label) },
            ]}
          >
            Capture your thoughts in a flash
          </Text>
        </Animated.View>

        <View style={[styles.track, { width: trackWidth }]}>
          <Animated.View style={[styles.fill, motion.progress]}>
            <LinearGradient
              colors={ACCENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.fill}
            />
          </Animated.View>
        </View>
      </View>
    </LinearGradient>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },

  blob: {
    position: 'absolute',
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  halo: {
    position: 'absolute',
    experimental_backgroundImage: `radial-gradient(circle closest-side, ${colors.primaryLight}66 0%, ${colors.primary}2E 50%, ${colors.primary}00 100%)`,
  },

  ring: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: colors.secondaryLight,
  },

  glintClip: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },

  glint: {
    position: 'absolute',
    top: '-30%',
  },

  title: {
    flexDirection: 'row',
  },

  letter: {
    fontFamily: typography.black,
    color: colors.white,
  },

  letterAccent: {
    color: colors.secondaryLight,
  },

  tagline: {
    fontFamily: typography.medium,
    color: colors.gray,
    letterSpacing: 0.4,
    marginTop: spacing(0.5),
  },

  track: {
    height: 4,
    borderRadius: borderRadius.circle,
    overflow: 'hidden',
    backgroundColor: colors.glassBorder,
    marginTop: spacing(4),
  },

  fill: {
    flex: 1,
  },
});
