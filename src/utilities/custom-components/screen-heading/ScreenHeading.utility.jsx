/**
 * @file ScreenHeading.utility.jsx
 * @module Components/ScreenHeading
 * @description Large list heading: a small caption above the title and count.
 */

import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { typography, spacing } from '../../../styles/Themes';
import { useTone } from '../../custom-hooks/tone/useTone.hook';

/**
 * @param {object} props
 * @param {string} props.caption
 * @param {string} props.title
 * @param {number} [props.count]
 */
const ScreenHeading = ({ caption, title, count }) => {
  const { ink, muted, accent } = useTone();

  return (
    <View style={styles.container}>
      <Text style={[styles.caption, { color: muted }]}>{caption}</Text>
      <Text
        style={[styles.title, { color: ink }]}
        accessibilityRole="header"
      >
        {title} <Text style={[styles.count, { color: accent }]}>{count}</Text>
      </Text>
    </View>
  );
};

export default memo(ScreenHeading);

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing(1.5),
    paddingBottom: spacing(2),
  },

  caption: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
  },

  title: {
    fontFamily: typography.black,
    fontSize: typography.fontSize.lg,
  },

  count: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.xs,
  },
});
