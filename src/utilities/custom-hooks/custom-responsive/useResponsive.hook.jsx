/**
 * @file useResponsive.hook.jsx
 * @module utilities/custom-hooks/custom-responsive/useResponsive
 * @description Responsive scaling helpers based on window dimensions.
 */

import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

const GUIDELINE_BASE_WIDTH = 375;
const GUIDELINE_BASE_HEIGHT = 812;

/**
 * @returns {{
 *   width: number,
 *   height: number,
 *   scale: (size: number) => number,
 *   verticalScale: (size: number) => number,
 *   moderateScale: (size: number, factor?: number) => number,
 *   wp: (percentage: number) => number,
 *   hp: (percentage: number) => number,
 * }} Helpers, memoized until the window size changes.
 */
export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const scale = size => (width / GUIDELINE_BASE_WIDTH) * size;
    const verticalScale = size => (height / GUIDELINE_BASE_HEIGHT) * size;
    const moderateScale = (size, factor = 0.5) =>
      size + (scale(size) - size) * factor;

    return {
      width,
      height,
      scale,
      verticalScale,
      moderateScale,
      wp: percentage => (width * percentage) / 100,
      hp: percentage => (height * percentage) / 100,
    };
  }, [width, height]);
};
