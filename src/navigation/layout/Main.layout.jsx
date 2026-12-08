/**
 * @file Main.layout.jsx
 * @module Navigation/MainLayout
 * @description Main view of the app: renders the screen selected in the
 * drawer (Notes, Archived, Deleted or Backup).
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ArchivedNotes from '../../screens/dashboard-screen/archived-screen/Archived';
import DeletedNotes from '../../screens/dashboard-screen/deleted-screen/Deleted';
import NotesScreen from '../../screens/dashboard-screen/notes-screen/Notes';
import BackupScreen from '../../screens/dashboard-screen/backup-screen/Backup';
import { theme } from '../../styles/Themes';
import CustomDrawer from '../navigator/Drawer.navigator';

const SCREENS = {
  Notes: NotesScreen,
  Archived: ArchivedNotes,
  Deleted: DeletedNotes,
  'Backup & Restore': BackupScreen,
};

const MainLayout = () => {
  const [activeScreen, setActiveScreen] = useState('Notes');
  const ActiveScreen = SCREENS[activeScreen];

  return (
    <View style={styles.container}>
      <CustomDrawer activeScreen={activeScreen} onNavigate={setActiveScreen}>
        <ActiveScreen />
      </CustomDrawer>
    </View>
  );
};

export default MainLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.dark,
  },
});
