/**
 * @file InputField.utility.jsx
 * @module utilities/custom-components/input-field/InputField
 * @description Frosted-glass text input with label, icons, password toggle,
 * error state and native-driver focus, shake and fade animations.
 */

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../../styles/Themes';
import { useResponsive } from '../../custom-hooks/custom-responsive/useResponsive.hook';

const SHEEN = [`${colors.white}1F`, 'transparent'];
const SHAKE = [-8, 7, -5, 3, 0];

/**
 * Animates a value to 1 while `active` is true and back to 0 otherwise.
 *
 * @param {boolean} active
 * @param {number} [duration=220]
 */
const useTransition = (active, duration = 220) => {
  const value = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    const animation = Animated.timing(value, {
      toValue: active ? 1 : 0,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [active, duration, value]);

  return value;
};

/**
 * Memoized. Extra props (including `ref`) are passed to the TextInput.
 *
 * @param {object} props
 * @param {string} [props.label]
 * @param {string|boolean} [props.error] - A string is also shown as a message.
 * @param {boolean} [props.secureTextEntry=false] - Adds a show/hide toggle.
 * @param {boolean} [props.editable=true]
 * @param {boolean} [props.multiline=false]
 * @param {number} [props.height] - Box height before scaling. Defaults to 48;
 * with `multiline` it is the minimum height and defaults to 120.
 * @param {React.ReactNode} [props.leftIcon]
 * @param {string} [props.leftIconName] - Ionicons name.
 * @param {React.ReactNode} [props.rightIcon]
 * @param {string} [props.rightIconName] - Ionicons name.
 * @param {() => void} [props.onRightIconPress]
 * @param {number} [props.iconSize=20]
 * @param {object} [props.style] - Outer container.
 * @param {object} [props.inputStyle]
 * @param {object} [props.fieldStyle] - Shape of the glass box and its rings.
 */
const InputField = ({
  label,
  error,
  secureTextEntry = false,
  editable = true,
  multiline = false,
  height,
  leftIcon,
  leftIconName,
  rightIcon,
  rightIconName,
  onRightIconPress,
  iconSize = 20,
  style,
  inputStyle,
  fieldStyle,
  onFocus,
  onBlur,
  ...rest
}) => {
  const { moderateScale } = useResponsive();
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  const hasError = Boolean(error);
  const message = typeof error === 'string' ? error.trim() : '';

  const focus = useTransition(isFocused);
  const errorFade = useTransition(hasError);
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasError) {
      return undefined;
    }
    const animation = Animated.sequence(
      SHAKE.map(toValue =>
        Animated.timing(shake, {
          toValue,
          duration: 55,
          useNativeDriver: true,
        }),
      ),
    );
    animation.start();
    return () => animation.stop();
  }, [hasError, shake]);

  const motion = useMemo(
    () => ({
      transform: [
        { translateX: shake },
        {
          scale: focus.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.015],
          }),
        },
      ],
    }),
    [focus, shake],
  );

  const sizes = useMemo(
    () => ({
      label: { fontSize: moderateScale(typography.fontSize.label) },
      wrapper: multiline
        ? { minHeight: moderateScale(height ?? 120) }
        : { height: moderateScale(height ?? 48) },
      input: { fontSize: moderateScale(typography.fontSize.xs) },
    }),
    [moderateScale, multiline, height],
  );

  const handleFocus = useCallback(
    event => {
      setIsFocused(true);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    event => {
      setIsFocused(false);
      onBlur?.(event);
    },
    [onBlur],
  );

  const toggleHidden = useCallback(() => setIsHidden(value => !value), []);

  const accent = hasError
    ? colors.error
    : isFocused
    ? colors.primaryLight
    : colors.textMuted;

  const renderIcon = name => (
    <Ionicons name={name} size={moderateScale(iconSize)} color={accent} />
  );

  const showToggle = secureTextEntry && !rightIcon && !rightIconName;
  const left = leftIcon || (leftIconName ? renderIcon(leftIconName) : null);
  let right = rightIcon || (rightIconName ? renderIcon(rightIconName) : null);
  if (showToggle) {
    right = renderIcon(isHidden ? 'eye-off-outline' : 'eye-outline');
  }
  const onRightPress = showToggle ? toggleHidden : onRightIconPress;

  return (
    <View style={[styles.container, style]}>
      {label ? (
        <Text style={[styles.label, sizes.label, { color: accent }]}>
          {label}
        </Text>
      ) : null}

      <Animated.View style={[motion, !editable && styles.disabled]}>
        <Animated.View style={[styles.glow, fieldStyle, { opacity: focus }]} />

        <View
          style={[
            styles.glass,
            sizes.wrapper,
            multiline && styles.multilineWrapper,
            fieldStyle,
          ]}
        >
          <LinearGradient
            colors={SHEEN}
            style={styles.sheen}
            pointerEvents="none"
          />

          {left ? <View style={styles.leftIcon}>{left}</View> : null}

          <TextInput
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.primary}
            cursorColor={colors.primaryLight}
            keyboardAppearance="dark"
            {...rest}
            editable={editable}
            multiline={multiline}
            secureTextEntry={secureTextEntry && isHidden}
            onFocus={handleFocus}
            onBlur={handleBlur}
            accessibilityLabel={rest.accessibilityLabel || label}
            style={[
              styles.input,
              sizes.input,
              multiline && styles.multilineInput,
              inputStyle,
            ]}
          />

          {right ? (
            <TouchableOpacity
              style={styles.rightIcon}
              onPress={onRightPress}
              disabled={!onRightPress}
              activeOpacity={0.6}
              hitSlop={12}
            >
              {right}
            </TouchableOpacity>
          ) : null}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[styles.errorRing, fieldStyle, { opacity: errorFade }]}
        />
      </Animated.View>

      {message ? (
        <Animated.Text style={[styles.errorText, { opacity: errorFade }]}>
          {message}
        </Animated.Text>
      ) : null}
    </View>
  );
};

export default memo(InputField);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: spacing(1),
  },

  label: {
    fontFamily: typography.semiBold,
    marginBottom: spacing(0.75),
    marginLeft: spacing(0.5),
  },

  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    borderRadius: borderRadius.large,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.glassFill,
    // Clips the sheen to whatever shape the box has
    overflow: 'hidden',
    ...elevation.glass,
  },

  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '55%',
  },

  glow: {
    ...StyleSheet.absoluteFill,
    borderRadius: borderRadius.regular,
    borderWidth: 1.5,
    borderColor: colors.primary,
    boxShadow: `0px 0px 18px ${colors.primary}33`,
  },

  errorRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: borderRadius.large,
    borderWidth: 1.5,
    borderColor: colors.error,
  },

  disabled: {
    opacity: 0.5,
  },

  input: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: typography.medium,
    color: colors.textPrimary,
  },

  multilineWrapper: {
    alignItems: 'flex-start',
  },

  multilineInput: {
    alignSelf: 'stretch',
    paddingVertical: spacing(1),
    textAlignVertical: 'top',
  },

  leftIcon: {
    marginRight: spacing(1.5),
  },

  rightIcon: {
    marginLeft: spacing(1.5),
  },

  errorText: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.error,
    marginTop: spacing(0.75),
    marginLeft: spacing(0.5),
  },
});
