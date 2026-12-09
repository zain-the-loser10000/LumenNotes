/**
 * @file Header.header.jsx
 * @module Components/Header
 * @description Screen header: the search bar (with the menu button inside) and
 * the avatar of the connected Google account. Fades in on mount.
 */

import React, { memo, useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import {
  typography,
  spacing,
  borderRadius,
} from '../../../../styles/Themes';
import { useTone } from '../../../custom-hooks/tone/useTone.hook';
import SearchBar from '../../search-bar/SearchBar.utility';

const PLACEHOLDER_AVATAR = require('../../../../assets/placeHolder/placeholder.png');

/**
 * @param {object} props
 * @param {() => void} props.openDrawer
 * @param {string} props.searchQuery
 * @param {(text: string) => void} props.setSearchQuery
 * @param {string} [props.placeholder]
 * @param {() => void} [props.onPress] - Avatar press.
 */
const Header = ({
  openDrawer,
  searchQuery,
  setSearchQuery,
  placeholder,
  onPress,
}) => {
  const account = useSelector(state => state.backup.account);
  const { accent, onAccent } = useTone();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.header, { opacity }]}>
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onMenuPress={openDrawer}
        placeholder={placeholder}
      />

      <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
        {account ? (
          // The photo covers the initial, which stays if there is none to load
          <View
            style={[
              styles.avatar,
              styles.initialAvatar,
              { backgroundColor: accent },
            ]}
          >
            <Text style={[styles.initial, { color: onAccent }]}>
              {(account.name || account.email).charAt(0).toUpperCase()}
            </Text>
            {account.photo ? (
              <Image source={{ uri: account.photo }} style={styles.photo} />
            ) : null}
          </View>
        ) : (
          <Image source={PLACEHOLDER_AVATAR} style={styles.avatar} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default memo(Header);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    paddingHorizontal: spacing(2),
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: spacing(1),
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.circle,
  },

  initialAvatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  initial: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.sm,
  },

  photo: {
    ...StyleSheet.absoluteFill,
  },
});
