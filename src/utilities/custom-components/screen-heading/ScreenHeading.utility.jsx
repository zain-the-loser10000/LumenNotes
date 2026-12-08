/**
 * @file ScreenHeading.utility.jsx
 * @module Components/ScreenHeading
 * @description Large list heading: a small caption above the title and count.
 */

import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography, spacing } from '../../../styles/Themes';

/**
 * @param {object} props
 * @param {string} props.caption
 * @param {string} props.title
 * @param {number} [props.count]
 */
const ScreenHeading = ({ caption, title, count }) => (
  <View style={styles.container}>
    <Text style={styles.caption}>{caption}</Text>
    <Text style={styles.title} accessibilityRole="header">
      {title} <Text style={styles.count}>{count}</Text>
    </Text>
  </View>
);

export default memo(ScreenHeading);

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing(1.5),
    paddingBottom: spacing(2),
  },

  caption: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.textMuted,
  },

  title: {
    fontFamily: typography.black,
    fontSize: typography.fontSize.lg,
    color: colors.white,
  },

  count: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.xs,
    color: colors.primaryLight,
  },
});
