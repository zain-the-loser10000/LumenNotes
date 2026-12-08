/**
 * @file Drawer.navigator.jsx
 * @module Navigation/CustomDrawer
 * @description Left side drawer that wraps the active screen: gradient panel with
 * the brand header, animated menu rows and a footer action. The panel slides in first and
 * the rows follow one after another.
 */

import React, {
  cloneElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from '../../styles/Themes';
import Button from '../../utilities/custom-components/button/Button.utility';
import { MenuTiltContext } from '../../utilities/custom-components/menu-button/MenuButton.utility';
import { useResponsive } from '../../utilities/custom-hooks/custom-responsive/useResponsive.hook';
import { NavRow } from './Drawer.items';

const APP_VERSION = DeviceInfo.getVersion();
const EDGE_GAP = 100;
/** Lets the newly selected row light up before the drawer leaves. */
const SELECT_HOLD = 260;

const GRADIENT = [colors.drawerTop, colors.drawerMid, colors.drawerBottom];
const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 0.6, y: 1 };

const NOTES = {
  label: 'Notes',
  icon: 'document-text-outline',
  color: colors.primary,
};

/** Sections listed below the divider. */
const SECONDARY = [
  { label: 'Archived', icon: 'archive-outline', color: colors.navArchive },
  { label: 'Deleted', icon: 'trash-outline', color: colors.navTrash },
  { label: 'Backup & Restore', icon: 'cloud-upload-outline', color: colors.tertiary },
];

/**
 * @param {object} props
 * @param {React.ReactElement} props.children - Active screen; receives openDrawer.
 * @param {string} props.activeScreen - Label of the selected section.
 * @param {(label: string) => void} props.onNavigate
 */
const CustomDrawer = ({ children, activeScreen, onNavigate }) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width } = useResponsive();
  const panelWidth = width - EDGE_GAP;

  const [isOpen, setIsOpen] = useState(false);
  const slide = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;

  const toggleDrawer = useCallback(
    (open, hold = 0) => {
      const run = (value, delay, duration, easing) =>
        Animated.timing(value, {
          toValue: open ? 1 : 0,
          delay,
          duration,
          easing,
          useNativeDriver: true,
        });

      setIsOpen(open);
      Animated.parallel(
        open
          ? [
              run(slide, 0, 340, Easing.out(Easing.cubic)),
              run(reveal, 90, 480, Easing.linear),
              run(tilt, 0, 200),
            ]
          : [
              run(slide, hold, 280, Easing.in(Easing.quad)),
              run(reveal, hold, 160),
              // Lags so the menu button is still turning when uncovered
              run(tilt, hold + 180, 260),
            ],
      ).start();
    },
    [slide, reveal, tilt],
  );

  const openDrawer = useCallback(() => {
    // Blurs a focused input too, else it swallows the first tap in the drawer
    Keyboard.dismiss();
    toggleDrawer(true);
  }, [toggleDrawer]);
  const closeDrawer = useCallback(() => toggleDrawer(false), [toggleDrawer]);

  const shownScreen = useRef(activeScreen);

  const selectSection = useCallback(
    label => {
      if (label === shownScreen.current) {
        closeDrawer();
      } else {
        onNavigate(label);
      }
    },
    [onNavigate, closeDrawer],
  );

  // Close only once the new screen has rendered, so its cost does not eat the
  // time the selected row needs to light up
  useEffect(() => {
    if (shownScreen.current !== activeScreen) {
      shownScreen.current = activeScreen;
      toggleDrawer(false, SELECT_HOLD);
    }
  }, [activeScreen, toggleDrawer]);

  const createTextNote = useCallback(() => {
    closeDrawer();
    navigation.navigate('CreateNote', {
      type: 'text',
      fromScreen: 'NotesScreen',
    });
  }, [navigation, closeDrawer]);

  useEffect(
    () => () => {
      slide.stopAnimation();
      reveal.stopAnimation();
      tilt.stopAnimation();
    },
    [slide, reveal, tilt],
  );

  // Listen for the Android back button only while the drawer is open.
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        closeDrawer();
        return true;
      },
    );
    return () => subscription.remove();
  }, [isOpen, closeDrawer]);

  // Memoized so opening or closing the drawer does not re-render the screen.
  const screen = useMemo(
    () => cloneElement(children, { openDrawer }),
    [children, openDrawer],
  );

  const translateX = useMemo(
    () =>
      slide.interpolate({
        inputRange: [0, 1],
        // The extra 16 keeps the shadow off screen too
        outputRange: [-panelWidth - 16, 0],
      }),
    [slide, panelWidth],
  );

  return (
    <View style={styles.container}>
      <MenuTiltContext.Provider value={tilt}>{screen}</MenuTiltContext.Provider>

      <Animated.View
        pointerEvents={isOpen ? 'auto' : 'none'}
        style={[styles.backdrop, { opacity: slide }]}
      >
        <Pressable
          style={styles.fill}
          onPress={closeDrawer}
          accessibilityLabel="Close menu"
        />
      </Animated.View>

      <Animated.View
        pointerEvents={isOpen ? 'auto' : 'none'}
        accessibilityViewIsModal={isOpen}
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? 'yes' : 'no-hide-descendants'}
        style={[
          styles.panel,
          { width: panelWidth, transform: [{ translateX }] },
        ]}
      >
        <LinearGradient
          colors={GRADIENT}
          start={GRADIENT_START}
          end={GRADIENT_END}
          style={StyleSheet.absoluteFill}
        />

        <View style={{ paddingTop: insets.top }}>
          <View style={styles.headerRow}>
            <View style={styles.brand}>
              <Image
                source={require('../../assets/logo/logo-mark.png')}
                style={styles.logo}
              />
              <Text style={styles.brandName}>Lumen Notes</Text>
            </View>

            <Pressable
              onPress={closeDrawer}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closePressed,
              ]}
            >
              {({ pressed }) => (
                <Ionicons
                  name="close"
                  size={20}
                  color={pressed ? colors.ink : colors.white}
                />
              )}
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menu}
        >
          <NavRow
            item={NOTES}
            index={0}
            reveal={reveal}
            isActive={activeScreen === NOTES.label}
            onPress={selectSection}
          />

          <View style={styles.divider} />

          {SECONDARY.map((item, index) => (
            <NavRow
              key={item.label}
              item={item}
              index={index + 1}
              reveal={reveal}
              isActive={activeScreen === item.label}
              onPress={selectSection}
            />
          ))}
        </ScrollView>

        <View
          style={[styles.footer, { paddingBottom: insets.bottom + spacing(2) }]}
        >
          <Button
            title="Create new note"
            onPress={createTextNote}
            iconName="arrow-forward"
            iconPosition="right"
            backgroundColor={colors.dark}
            textColor={colors.white}
            size="sm"
            style={styles.action}
          />
          <Text style={styles.caption}>
            Lumen Notes · Version {APP_VERSION}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};

export default CustomDrawer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark,
  },

  fill: {
    flex: 1,
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    zIndex: 10,
  },

  panel: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 20,
    overflow: 'hidden',
    backgroundColor: colors.drawerMid,
    borderTopRightRadius: borderRadius.xlarge,
    borderBottomRightRadius: borderRadius.xlarge,
    ...elevation.depth3,
  },

  headerRow: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing(2.5),
    paddingRight: spacing(2),
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.25),
  },

  logo: {
    width: 30,
    height: 33,
  },

  brandName: {
    fontFamily: typography.black,
    fontSize: typography.fontSize.title,
    color: colors.white,
    letterSpacing: 0.3,
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassSheen,
  },

  closePressed: {
    backgroundColor: colors.white,
  },

  menu: {
    padding: spacing(1.2),
  },

  divider: {
    height: 1,
    marginTop: spacing(0.5),
    marginBottom: spacing(1.25),
    marginHorizontal: spacing(0.5),
    backgroundColor: colors.glassBorder,
  },

  footer: {
    paddingTop: spacing(1.5),
    paddingHorizontal: spacing(1),
  },

  action: {
    borderRadius: borderRadius.circle,
  },

  caption: {
    marginTop: spacing(1.5),
    textAlign: 'center',
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.gray,
    opacity: 0.7,
  },
});
