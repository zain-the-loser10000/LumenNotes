/**
 * @file ScreenBackground.utility.jsx
 * @module Components/ScreenBackground
 * @description Static backdrop in the screen's own tone: its base color with
 * three soft glows. Drop it in as the first child of a screen.
 */

import React, { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTone } from '../../custom-hooks/tone/useTone.hook';

const GLOWS = [
  ['0% 0%', '55%'],
  ['100% 38%', '48%'],
  ['0% 100%', '55%'],
];

const glow = (position, reach, [color, alpha]) =>
  `radial-gradient(circle farthest-corner at ${position}, ${color}${alpha} 0%, ${color}00 ${reach})`;

const ScreenBackground = () => {
  const { background, glows } = useTone();
  const style = useMemo(
    () => ({
      ...styles.fill,
      backgroundColor: background,
      experimental_backgroundImage: GLOWS.map(([position, reach], index) =>
        glow(position, reach, glows[index]),
      ).join(', '),
    }),
    [background, glows],
  );

  return <View pointerEvents="none" style={style} />;
};

export default memo(ScreenBackground);

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
  },
});
