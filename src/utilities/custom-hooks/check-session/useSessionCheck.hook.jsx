/**
 * @file useSessionCheck.hook.jsx
 * @module Hooks/useSessionCheck
 * @description Moves from the Splash screen to Main after a short delay.
 */

import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';

/**
 * Resets the stack to Main once the delay has passed. The timer is cleared if
 * the screen unmounts first.
 *
 * @param {number} [delay=2500] - Time in ms for the splash animations.
 */
export const useSessionCheck = (delay = 2500) => {
  const navigation = useNavigation();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, navigation]);
};
