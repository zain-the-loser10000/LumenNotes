/**
 * @format
 */

import { AppRegistry } from 'react-native';
import BackgroundFetch from 'react-native-background-fetch';
import App from './App';
// A background start renders no screen, so load the store (and the backup
// service with it) here rather than relying on App to pull it in
import './src/redux/store/store.store';
import { name as appName } from './app.json';
import { closedSyncTask } from './src/utilities/backup/backup.service';
AppRegistry.registerComponent(appName, () => App);
BackgroundFetch.registerHeadlessTask(closedSyncTask);
