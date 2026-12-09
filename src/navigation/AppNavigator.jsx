/**
 * @file AppNavigator.jsx
 * @module Navigation/AppNavigator
 * @description Native stack of the app (Splash, Main, CreateNote, NoteView)
 * and the global status bar.
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import NoteEditor from '../screens/dashboard-screen/notes-screen/NoteEditor';
import Splash from '../screens/splash-screen/Splash';
import MainLayout from './layout/Main.layout';
import ToastHost from '../utilities/custom-components/toast/Toast.utility';

const Stack = createNativeStackNavigator();

const SCREEN_OPTIONS = {
  headerShown: false,
  animation: 'fade_from_bottom',
  gestureEnabled: true,
};

// Crossfade from the splash, which stays on screen until Main is ready
const MAIN_OPTIONS = { animation: 'fade' };

const AppNavigator = () => (
  <>
    <StatusBar barStyle="dark-content" />
    <Stack.Navigator initialRouteName="Splash" screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="Splash" component={Splash} />
      <Stack.Screen name="Main" component={MainLayout} options={MAIN_OPTIONS} />
      <Stack.Screen name="CreateNote" component={NoteEditor} />
      <Stack.Screen name="NoteView" component={NoteEditor} />
    </Stack.Navigator>
    <ToastHost />
  </>
);

export default AppNavigator;
