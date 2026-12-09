/**
 * @file RootNavigator.jsx
 * @module Navigation/RootNavigator
 * @description Root of the app: wires the Redux store, persisted state and the
 * navigation container around the app navigator.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '../redux/store/store.store';
import AppNavigator from './AppNavigator';

const RootNavigator = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <SafeAreaProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </PersistGate>
  </Provider>
);

export default RootNavigator;
