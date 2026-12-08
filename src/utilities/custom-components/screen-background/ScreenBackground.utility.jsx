/**
 * @file ScreenBackground.utility.jsx
 * @module Components/ScreenBackground
 * @description Static ambient backdrop: soft royal blue, plum and indigo light
 * over the navy base. Drop it in as the first child of a screen.
 */

import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../../styles/Themes';

const glow = (position, color, alpha, reach) =>
  `radial-gradient(circle farthest-corner at ${position}, ${color}${alpha} 0%, ${color}00 ${reach})`;

const ScreenBackground = () => (
  <View pointerEvents="none" style={styles.fill} />
);

export default memo(ScreenBackground);

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: [
      glow('0% 0%', colors.drawerTop, 'A6', '55%'),
      glow('100% 38%', colors.drawerBottom, '8C', '48%'),
      glow('0% 100%', colors.drawerMid, '99', '55%'),
    ].join(', '),
  },
});
