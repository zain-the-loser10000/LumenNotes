/**
 * @file TabBar.utility.jsx
 * @module utilities/custom-components/tab-bar/TabBar
 * @description Segmented tab bar with an animated sliding indicator.
 */

import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useAnimatedValue,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  gap,
  borderRadius,
  elevation,
} from '../../../styles/Themes';
import { useTone } from '../../custom-hooks/tone/useTone.hook';

const PADDING = spacing(0.5);
const BORDER = 1;

/**
 * @param {Object} props
 * @param {{label: string, icon: string}[]} props.tabs
 * @param {number} props.activeTab - Index of the selected tab.
 * @param {(index: number) => void} props.onChange
 */
const TabBar = ({ tabs, activeTab, onChange }) => {
  const { accent, onAccent, muted } = useTone();
  const [width, setWidth] = useState(0);
  const slideX = useAnimatedValue(0);
  const segment = width && (width - (PADDING + BORDER) * 2) / tabs.length;

  useEffect(() => {
    const animation = Animated.timing(slideX, {
      toValue: activeTab * segment,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [activeTab, segment, slideX]);

  const onLayout = useCallback(
    event => setWidth(event.nativeEvent.layout.width),
    [],
  );

  return (
    <View
      accessibilityRole="tablist"
      onLayout={onLayout}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.slider,
          {
            width: segment,
            backgroundColor: accent,
            transform: [{ translateX: slideX }],
          },
        ]}
      />
      {tabs.map(({ label, icon }, index) => {
        const isActive = index === activeTab;
        const color = isActive ? onAccent : muted;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(index)}
            style={styles.tab}
          >
            <Ionicons name={icon} size={18} color={color} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default memo(TabBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: borderRadius.circle,
    borderWidth: BORDER,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.glassFill,
  },

  slider: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: borderRadius.circle,
    ...elevation.depth1,
  },

  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: gap(1),
    paddingVertical: spacing(1.25),
    // Above the slider, which is elevated
    zIndex: 1,
    elevation: elevation.depth1.elevation,
  },

  label: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.label,
  },
});
