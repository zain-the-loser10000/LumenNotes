/**
 * @file Toast.utility.jsx
 * @module Components/Toast
 * @description In-app toast: a dark petrol pill that fades in near the bottom
 * and out after a moment. Mount once; show messages with `showToast`.
 */

import React, { memo, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../styles/Themes';
import { subscribeToast } from './toast.service';

const VISIBLE_MS = 2200;

const ToastHost = () => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => subscribeToast(setToast), []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const animation = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.delay(VISIBLE_MS),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [toast, opacity]);

  if (!toast) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        { bottom: insets.bottom + spacing(2), opacity },
      ]}
    >
      <Text style={styles.text}>{toast.message}</Text>
    </Animated.View>
  );
};

export default memo(ToastHost);

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '86%',
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1.5),
    borderRadius: borderRadius.circle,
    backgroundColor: colors.tertiary,
    zIndex: 100,
    ...elevation.depth3,
  },

  text: {
    textAlign: 'center',
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.cream,
  },
});
