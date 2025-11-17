import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NewLogo } from './NewLogo';
import { colors } from '../../theme/colors';
import { KebabMenu } from './KebabMenu';

interface DashboardHeaderProps {
  title: string;
  onNotificationPress?: () => void;
  menuOptions?: Array<{
    label: string;
    icon: string;
    onPress: () => void;
    destructive?: boolean;
  }>;
  showNotification?: boolean;
  showMenu?: boolean;
  greeting?: string;
  userName?: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  onNotificationPress,
  menuOptions,
  showNotification = true,
  showMenu = false,
  greeting,
  userName,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#0A1A3A" />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) + 20 }]}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <View style={styles.logoImage}>
              <NewLogo width={40} height={40} color={colors.white} />
            </View>
            <Text style={styles.appTitle}>{title}</Text>
          </View>
          {showMenu && menuOptions ? (
            <KebabMenu options={menuOptions} />
          ) : showNotification && onNotificationPress ? (
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={onNotificationPress}>
              <Ionicons name="notifications-outline" size={28} color={colors.white} />
            </TouchableOpacity>
          ) : null}
        </View>
        {greeting && userName && (
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.userName}>{userName}</Text>
          </View>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingBottom: 16,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoImage: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  appTitle: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 24,
  },
  notificationButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
  greetingContainer: {
    marginTop: 8,
  },
  greeting: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  userName: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
  },
});

