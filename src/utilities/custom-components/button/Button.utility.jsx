/**
 * @file Button.utility.jsx
 * @module Components/Button
 * @description Themed, responsive button with variants, sizes, optional
 * gradient and Ionicons icon, plus loading and disabled states.
 */

import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  gap,
  borderRadius,
  elevation as shadows,
} from '../../../styles/Themes';
import { useResponsive } from '../../custom-hooks/custom-responsive/useResponsive.hook';
import Loader from '../loader/Loader.utility';

const VARIANTS = {
  primary: { background: colors.primary, text: colors.white },
  secondary: { background: colors.secondary, text: colors.cream },
  tertiary: { background: colors.tertiary, text: colors.white },
  danger: { background: colors.error, text: colors.white },
  outline: {
    background: 'transparent',
    text: colors.primary,
    border: colors.primary,
  },
  ghost: { background: 'transparent', text: colors.gray },
};

const SIZES = {
  sm: { height: 40, padding: 2, fontSize: typography.fontSize.label, icon: 16 },
  md: { height: 48, padding: 3, fontSize: typography.fontSize.xs, icon: 20 },
  lg: { height: 56, padding: 4, fontSize: typography.fontSize.sm, icon: 22 },
};

const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 0 };

/**
 * Memoized: pass stable `onPress`, `style` and `gradientColors` references to
 * skip re-renders.
 */
const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  width = '100%',
  backgroundColor,
  gradientColors,
  gradientProps,
  textColor,
  iconName,
  iconSize,
  iconColor,
  iconPosition = 'left',
  elevation,
  style,
  textStyle,
  iconStyle,
}) => {
  const { moderateScale } = useResponsive();
  const preset = SIZES[size];
  const palette = VARIANTS[variant];
  const hasGradient =
    !disabled && !backgroundColor && gradientColors?.length >= 2;
  const color = disabled ? colors.textMuted : textColor || palette.text;

  const icon = iconName ? (
    <Ionicons
      name={iconName}
      size={moderateScale(iconSize || preset.icon)}
      color={iconColor || color}
      style={iconStyle}
    />
  ) : null;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.button,
        {
          width,
          minHeight: moderateScale(preset.height),
          paddingHorizontal: moderateScale(spacing(preset.padding)),
          backgroundColor: backgroundColor || palette.background,
        },
        palette.border && [styles.bordered, { borderColor: palette.border }],
        elevation && shadows[elevation],
        disabled && styles.disabled,
        style,
      ]}
    >
      {hasGradient && (
        <LinearGradient
          colors={gradientColors}
          start={GRADIENT_START}
          end={GRADIENT_END}
          style={[StyleSheet.absoluteFill, styles.gradient]}
          {...gradientProps}
        />
      )}
      {loading ? (
        <Loader size="small" color={color} />
      ) : (
        <>
          {iconPosition === 'left' && icon}
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              { color, fontSize: moderateScale(preset.fontSize) },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {iconPosition === 'right' && icon}
        </>
      )}
    </TouchableOpacity>
  );
};

export default memo(Button);

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: gap(1),
    borderRadius: borderRadius.large,
  },

  gradient: {
    borderRadius: borderRadius.large,
  },

  bordered: {
    borderWidth: 1.5,
  },

  disabled: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
  },

  title: {
    fontFamily: typography.semiBold,
  },
});
