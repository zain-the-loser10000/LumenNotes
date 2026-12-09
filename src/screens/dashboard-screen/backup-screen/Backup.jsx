/**
 * @file Backup.jsx
 * @module Screens/Main/Backup
 * @description Two tabs: Online (Google Drive connection, auto sync, scheduled
 * backup) and Local (backup on this phone).
 */

import React, { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import {
  colors,
  typography,
  spacing,
  gap,
  borderRadius,
} from '../../../styles/Themes';
import {
  backupLocal,
  backupOnline,
  connect,
  disconnect,
  restoreLocal,
  restoreOnline,
  setSyncOptions,
} from '../../../utilities/backup/backup.service';
import Button from '../../../utilities/custom-components/button/Button.utility';
import MenuButton from '../../../utilities/custom-components/menu-button/MenuButton.utility';
import Modal from '../../../utilities/custom-components/modal/Modal.utility';
import ScreenBackground from '../../../utilities/custom-components/screen-background/ScreenBackground.utility';
import ScreenHeading from '../../../utilities/custom-components/screen-heading/ScreenHeading.utility';
import TabBar from '../../../utilities/custom-components/tab-bar/TabBar.utility';

const TABS = [
  { label: 'Online', icon: 'cloud-outline' },
  { label: 'Local', icon: 'phone-portrait-outline' },
];
const FREQUENCIES = ['off', 'daily', 'weekly', 'monthly', 'yearly', 'custom'];
const TIME_FORMAT = {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
};

const formatTime = time =>
  time ? new Date(time).toLocaleString(undefined, TIME_FORMAT) : 'Never';

const syncStatus = ({ autoSync, busy, pending, lastSyncAt }) => {
  if (!autoSync) {
    return 'Off';
  }
  if (busy === 'sync') {
    return 'Syncing…';
  }
  return pending
    ? 'Changes will sync when you are online'
    : `All notes synced · ${formatTime(lastSyncAt)}`;
};

const Card = ({ icon, title, subtitle, side, children }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <View style={styles.cardIcon}>
        <Ionicons name={icon} size={20} color={colors.primaryLight} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubtitle}>{subtitle}</Text>
      </View>
      {side}
    </View>
    {children}
  </View>
);

/** "Back up now" and "Restore" side by side. */
const BackupActions = ({
  busy,
  backupKey,
  onBackup,
  restoreKey,
  onRestore,
}) => (
  <View style={styles.row}>
    <Button
      title="Back up now"
      iconName="cloud-upload-outline"
      size="sm"
      loading={busy === backupKey}
      onPress={onBackup}
      style={styles.action}
    />
    <Button
      title="Restore"
      iconName="cloud-download-outline"
      size="sm"
      loading={busy === restoreKey}
      variant="secondary"
      onPress={onRestore}
      style={styles.action}
    />
  </View>
);

const BackupScreen = ({ openDrawer }) => {
  const insets = useSafeAreaInsets();
  const backup = useSelector(state => state.backup);
  const { account, busy, error, frequency, customDays } = backup;
  const [activeTab, setActiveTab] = useState(0);
  // The restore waiting for confirmation, if any
  const [restore, setRestore] = useState(null);
  const closeConfirm = useCallback(() => setRestore(null), []);

  const stepDays = step =>
    setSyncOptions({ customDays: Math.max(1, customDays + step) });

  return (
    <View style={styles.container}>
      <ScreenBackground />
      <View style={[styles.top, { paddingTop: insets.top + spacing(1) }]}>
        <MenuButton onPress={openDrawer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeading caption="Keep your notes safe" title="Backup & sync" />

        <View style={styles.tabs}>
          <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
        </View>

        {error ? (
          <View style={styles.error}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {activeTab === 0 ? (
          <>
            <Card
              icon="logo-google"
              title={
                account ? account.name || 'Google account' : 'Google Drive'
              }
              subtitle={
                account
                  ? account.email
                  : 'Connect to sync and back up to your own Drive'
              }
            >
              <Button
                title={account ? 'Disconnect' : 'Connect Google Drive'}
                iconName={account ? 'log-out-outline' : 'link-outline'}
                size="sm"
                loading={busy === 'connect' || busy === 'disconnect'}
                variant={account ? 'secondary' : 'primary'}
                onPress={account ? disconnect : connect}
              />
            </Card>

            {account ? (
              <>
                <Card
                  icon="sync-outline"
                  title="Auto sync"
                  subtitle={syncStatus(backup)}
                  side={
                    <Switch
                      value={backup.autoSync}
                      onValueChange={autoSync => setSyncOptions({ autoSync })}
                      trackColor={{
                        true: colors.secondary,
                        false: colors.border,
                      }}
                      thumbColor={colors.white}
                    />
                  }
                />

                <Card
                  icon="cloud-outline"
                  title="Drive backup"
                  subtitle={`Last backup: ${formatTime(backup.lastBackupAt)}`}
                >
                  <View style={styles.chips}>
                    {FREQUENCIES.map(value => (
                      <Pressable
                        key={value}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: value === frequency }}
                        onPress={() => setSyncOptions({ frequency: value })}
                        style={[
                          styles.chip,
                          value === frequency && styles.chipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            value === frequency && styles.chipTextActive,
                          ]}
                        >
                          {value}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  {frequency === 'custom' ? (
                    <View style={styles.stepper}>
                      <Pressable
                        accessibilityLabel="Fewer days"
                        hitSlop={8}
                        onPress={() => stepDays(-1)}
                      >
                        <Ionicons
                          name="remove-circle-outline"
                          size={28}
                          color={colors.primaryLight}
                        />
                      </Pressable>
                      <Text style={styles.days}>
                        Every {customDays} {customDays === 1 ? 'day' : 'days'}
                      </Text>
                      <Pressable
                        accessibilityLabel="More days"
                        hitSlop={8}
                        onPress={() => stepDays(1)}
                      >
                        <Ionicons
                          name="add-circle-outline"
                          size={28}
                          color={colors.primaryLight}
                        />
                      </Pressable>
                    </View>
                  ) : null}

                  <BackupActions
                    busy={busy}
                    backupKey="backupOnline"
                    onBackup={backupOnline}
                    restoreKey="restoreOnline"
                    onRestore={() => setRestore({ run: restoreOnline })}
                  />
                </Card>
              </>
            ) : null}
          </>
        ) : (
          <Card
            icon="phone-portrait-outline"
            title="On this phone"
            subtitle={`Last backup: ${formatTime(backup.lastLocalAt)}`}
          >
            <Text style={styles.note}>
              Lost if you uninstall the app or clear its data.
            </Text>
            <BackupActions
              busy={busy}
              backupKey="backupLocal"
              onBackup={backupLocal}
              restoreKey="restoreLocal"
              onRestore={() => setRestore({ run: restoreLocal })}
            />
          </Card>
        )}
      </ScrollView>

      <Modal
        isOpen={restore !== null}
        onClose={closeConfirm}
        icon="cloud-download-outline"
        title="Restore backup"
        subtitle="Notes in the backup replace their current versions. Newer notes stay."
        buttons={[
          {
            label: 'Cancel',
            icon: 'close-outline',
            onClick: closeConfirm,
            variant: 'secondary',
          },
          {
            label: 'Restore',
            icon: 'cloud-download-outline',
            onClick: () => {
              closeConfirm();
              restore.run();
            },
          },
        ]}
      />
    </View>
  );
};

export default BackupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  flex: {
    flex: 1,
  },

  top: {
    flexDirection: 'row',
    paddingHorizontal: spacing(2),
  },

  content: {
    paddingHorizontal: spacing(2),
    paddingBottom: spacing(6),
  },

  tabs: {
    marginBottom: spacing(2),
  },

  card: {
    gap: gap(1.5),
    padding: spacing(2),
    marginBottom: spacing(1.5),
    borderRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
    backgroundColor: colors.glassFill,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap(1.5),
  },

  cardIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.regular,
    backgroundColor: colors.primaryTint,
  },

  cardTitle: {
    fontFamily: typography.bold,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },

  cardSubtitle: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  row: {
    flexDirection: 'row',
    gap: gap(1.5),
  },

  action: {
    flex: 1,
    width: 'auto',
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: gap(1),
  },

  chip: {
    paddingHorizontal: spacing(1.75),
    paddingVertical: spacing(0.75),
    borderRadius: borderRadius.xlarge,
    borderWidth: 1,
    borderColor: colors.secondaryLight,
  },

  chipActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary,
  },

  chipTextActive: {
    color: colors.white,
  },

  chipText: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.label,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: gap(2),
  },

  days: {
    fontFamily: typography.semiBold,
    fontSize: typography.fontSize.label,
    color: colors.textPrimary,
  },

  note: {
    fontFamily: typography.medium,
    fontSize: typography.fontSize.caption,
    color: colors.textMuted,
  },

  error: {
    backgroundColor: colors.errorTint,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap(1),
    padding: spacing(1.5),
    marginBottom: spacing(1.5),
    borderRadius: borderRadius.regular,
    borderWidth: 1,
    borderColor: colors.error,
  },

  errorText: {
    flex: 1,
    fontFamily: typography.medium,
    fontSize: typography.fontSize.label,
    color: colors.textPrimary,
  },
});
