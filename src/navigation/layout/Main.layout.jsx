/**
 * @file Main.layout.jsx
 * @module Navigation/MainLayout
 * @description Main view of the app: renders the screen selected in the
 * drawer (Notes, Archived, Deleted or Backup) with that screen's color mix.
 */

import React, { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import ArchivedNotes from '../../screens/dashboard-screen/archived-screen/Archived';
import DeletedNotes from '../../screens/dashboard-screen/deleted-screen/Deleted';
import NotesScreen from '../../screens/dashboard-screen/notes-screen/Notes';
import BackupScreen from '../../screens/dashboard-screen/backup-screen/Backup';
import { colors, tones } from '../../styles/Themes';
import { ToneContext } from '../../utilities/custom-hooks/tone/useTone.hook';
import CustomDrawer from '../navigator/Drawer.navigator';

const SCREENS = {
  Notes: { Screen: NotesScreen, tone: tones.notes },
  Archived: { Screen: ArchivedNotes, tone: tones.archived },
  Deleted: { Screen: DeletedNotes, tone: tones.deleted },
  'Backup & Restore': { Screen: BackupScreen, tone: tones.backup },
};

const MainLayout = () => {
  const [activeScreen, setActiveScreen] = useState('Notes');
  const isFocused = useIsFocused();
  const { Screen, tone } = SCREENS[activeScreen];

  return (
    <View style={styles.container}>
      {/* Screens opened on top (the editor) are light */}
      <StatusBar barStyle={isFocused ? tone.statusBar : 'dark-content'} />
      <ToneContext.Provider value={tone}>
        <CustomDrawer activeScreen={activeScreen} onNavigate={setActiveScreen}>
          <Screen />
        </CustomDrawer>
      </ToneContext.Provider>
    </View>
  );
};

export default MainLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
