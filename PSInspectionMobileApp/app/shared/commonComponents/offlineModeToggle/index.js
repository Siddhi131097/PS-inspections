import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import NetInfo from '@react-native-community/netinfo';
import { syncOfflineUpdates } from '../../utils/helper/startNetworkListener';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import useManualOfflineMode from '../../hooks/useManualOfflineMode';
import Switch from '../switch';
import { useToast } from 'react-native-toast-notifications';

const createStyles = (theme) => {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 2,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderBottomWidth: 1,
      borderBottomColor: theme.dark ? theme.colors.gray2 : '#E5E7EB',
    },
    textContainer: {
      flex: 1,
      marginRight: 16,
    },
    label: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      marginBottom: 4,
    },
    subtitle: {
      ...theme.fonts.ttCommonsProLightSmall,
      color: theme.dark ? theme.colors.gray1 : theme.colors.gray2,
      marginTop: 2,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 6,
    },
    statusText: {
      ...theme.fonts.ttCommonsProLightSmall,
      fontSize: 11,
    },
    offlineStatus: {
      backgroundColor: theme.colors.error || '#EF4444',
    },
    onlineStatus: {
      backgroundColor: theme.colors.success || '#10B981',
    },
    offlineStatusText: {
      color: theme.colors.error || '#EF4444',
    },
    onlineStatusText: {
      color: theme.colors.success || '#10B981',
    },
    switchContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
};

export default function OfflineModeToggle() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const { isManualOffline, toggleManualOffline, isLoading, hasInternet } = useManualOfflineMode();
  const toast = useToast();

  const handleToggle = async (newValue) => {
    
    if (newValue) {
      if (!hasInternet) {
        toast?.show?.('No stable internet connection. Please connect to go online.', {
          type: 'warning',
          duration: 3000,
        });
        return;
      }

      const state = await NetInfo.fetch();
      const isReachable = state?.isInternetReachable;
      const connected = state?.isConnected && (isReachable === null || isReachable === undefined || isReachable === true);

      if (!connected) {
        Alert.alert(
          'No Internet Connection',
          'No internet connection available. Please continue using Offline Mode until your connection improves.',
          [{ text: 'OK' }],
        );
        return;
      }

      Alert.alert(
        'Disable Offline Mode',
        'You are about to go back online. All offline work will sync automatically. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Go Online',
            onPress: async () => {
              toggleManualOffline(false); // Disable manual offline mode
              // Trigger sync of offline updates
              try {
                if (typeof syncOfflineUpdates === 'function') {
                  await syncOfflineUpdates();
                } else {
                  console.log('[ManualOfflineMode] syncOfflineUpdates is not available');
                }
              } catch (error) {
                console.log('[ManualOfflineMode] Error syncing offline updates:', error);
                // Don't block the toggle even if sync fails
              }
            },
          },
        ],
      );
    } else {
      Alert.alert(
        'Enable Offline Mode',
        'You are about to enter Offline Mode. All changes will be stored locally and synced when you go back online. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: () => {
              toggleManualOffline(true); // Enable manual offline mode
            },
          },
        ],
      );
    }
  };

  if (isLoading) {
    return null;
  }

  const isEffectiveOffline = isManualOffline || !hasInternet;
  const switchValue = !isEffectiveOffline; // Switch ON = Online, Switch OFF = Offline

  const colors = theme.dark ? theme.colors.whiteColor : theme.colors.blackColor;
  const statusColor = isEffectiveOffline 
    ? (theme.colors.error || '#EF4444')
    : (theme.colors.success || '#10B981');

  const statusLabel = isManualOffline
    ? 'Offline Mode Active'
    : hasInternet
      ? 'Online'
      : 'No Internet';

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text variant="ttCommonsProSemiBoldMedium" style={[styles.label, { color: colors }]}>
          Offline Mode
        </Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {statusLabel}
          </Text>
        </View>
      </View>
      <View style={styles.switchContainer}>
        <Switch value={switchValue} onValueChange={handleToggle} />
      </View>
    </View>
  );
}

