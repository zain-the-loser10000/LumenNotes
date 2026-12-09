/**
 * @file Modal.utility.jsx
 * @module Components/Modal
 * @description Confirmation dialog: a card that springs up with an icon badge
 * on its top edge. A `danger` button turns the whole accent red and shows the
 * loader before it runs.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal as RNModal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  gap,
  borderRadius,
  elevation,
} from '../../../styles/Themes';
import Button from '../button/Button.utility';

const BADGE = 76;
/** Redux actions are instant; this is how long the loader stays up. */
const BUSY_MS = 900;
const CARD_GRADIENT = [colors.surfaceAlt, colors.surface];
const ACCENTS = {
  danger: [colors.error, colors.navTrash],
  primary: [colors.primary, colors.primaryLight],
};

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {string} [props.icon] - Ionicons name shown in the badge.
 * @param {{label: string, icon?: string, onClick: () => void,
 *   variant?: 'danger'|'secondary'}[]} props.buttons
 */
const Modal = ({ isOpen, ...props }) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Callers reset their text while closing; the exit keeps what was shown
  const shown = useRef(props);
  if (isOpen) {
    shown.current = props;
  }

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
    }
    const animation = isOpen
      ? Animated.spring(progress, {
          toValue: 1,
          speed: 12,
          bounciness: 8,
          useNativeDriver: true,
        })
      : Animated.timing(progress, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        });
    animation.start(({ finished }) => {
      if (finished && !isOpen) {
        setIsMounted(false);
        setIsBusy(false);
      }
    });
    return () => animation.stop();
  }, [isOpen, progress]);

  if (!isOpen && !isMounted) {
    return null;
  }

  const {
    onClose,
    title,
    subtitle,
    icon = 'trash-outline',
    buttons,
  } = shown.current;
  const accent = buttons.some(button => button.variant === 'danger')
    ? ACCENTS.danger
    : ACCENTS.primary;
  // A running action can't be dismissed
  const dismiss = isBusy ? undefined : onClose;

  const runBusy = action => {
    setIsBusy(true);
    timer.current = setTimeout(action, BUSY_MS);
  };

  return (
    <RNModal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => dismiss?.()}
    >
      <View style={styles.root} pointerEvents={isOpen ? 'auto' : 'none'}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable
            accessibilityLabel="Close dialog"
            onPress={dismiss}
            style={styles.fill}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.wrapper,
            {
              opacity: progress,
              transform: [
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                  }),
                },
                {
                  scale: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.88, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient colors={CARD_GRADIENT} style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

            <View style={styles.footer}>
              {buttons.map(({ label, icon: iconName, onClick, variant }) => {
                const isDanger = variant === 'danger';
                const isSecondary = variant === 'secondary';
                return (
                  <Button
                    key={label}
                    title={label}
                    iconName={iconName}
                    size="sm"
                    onPress={isDanger ? () => runBusy(onClick) : onClick}
                    loading={isDanger && isBusy}
                    disabled={!isDanger && isBusy}
                    gradientColors={isSecondary ? undefined : accent}
                    variant={
                      isDanger
                        ? 'danger'
                        : isSecondary
                        ? 'secondary'
                        : 'primary'
                    }
                    style={styles.button}
                  />
                );
              })}
            </View>
          </LinearGradient>

          {/* Wiggles as the card lands */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.badge,
              {
                transform: [
                  {
                    rotate: progress.interpolate({
                      inputRange: [0, 0.6, 0.85, 1],
                      outputRange: ['-35deg', '14deg', '-7deg', '0deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient colors={accent} style={styles.badgeFill}>
              <Ionicons name={icon} size={28} color={colors.white} />
            </LinearGradient>
          </Animated.View>
        </Animated.View>
      </View>
    </RNModal>
  );
};

export default Modal;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },

  fill: {
    flex: 1,
  },

  wrapper: {
    width: '100%',
    maxWidth: 364,
    paddingTop: BADGE / 2,
  },

  card: {
    paddingTop: BADGE / 2 + spacing(2),
    paddingHorizontal: spacing(2.5),
    paddingBottom: spacing(2.5),
    borderRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    ...elevation.glass,
  },

  title: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  subtitle: {
    marginTop: spacing(1),
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    lineHeight: typography.lineHeight.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },

  footer: {
    flexDirection: 'row',
    gap: gap(1.5),
    marginTop: spacing(3),
  },

  button: {
    flex: 1,
    width: 'auto',
  },

  badge: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: BADGE,
    height: BADGE,
    padding: spacing(0.75),
    borderRadius: BADGE / 2,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.surfaceAlt,
  },

  badgeFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BADGE / 2,
  },
});
