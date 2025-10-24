import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { theme } from '../theme/theme';

interface GatePassSkeletonProps {
  count?: number;
}

export const GatePassSkeleton: React.FC<GatePassSkeletonProps> = ({ count = 1 }) => {
  const renderSkeletonItem = () => (
    <SkeletonPlaceholder
      key="gatepass-item"
      backgroundColor={theme.colors.surface}
      highlightColor={theme.colors.border}
      borderRadius={theme.borderRadius.lg}>
      <SkeletonPlaceholder.Item
        width="100%"
        height={140}
        borderRadius={theme.borderRadius.lg}
        marginBottom={theme.spacing.md}>
        {/* Header Row */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={24}
          marginTop={theme.spacing.md}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center">
          <SkeletonPlaceholder.Item width="60%" height={20} borderRadius={theme.borderRadius.sm} />
          <SkeletonPlaceholder.Item width="25%" height={20} borderRadius={theme.borderRadius.md} />
        </SkeletonPlaceholder.Item>

        {/* Details */}
        <SkeletonPlaceholder.Item
          width="100%"
          marginTop={theme.spacing.sm}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}>
          {/* First detail row */}
          <SkeletonPlaceholder.Item
            width="100%"
            height={16}
            marginBottom={theme.spacing.xs}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width={60} height={14} borderRadius={theme.borderRadius.sm} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="70%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>

          {/* Second detail row */}
          <SkeletonPlaceholder.Item
            width="100%"
            height={16}
            marginBottom={theme.spacing.xs}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width={80} height={14} borderRadius={theme.borderRadius.sm} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="60%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>

          {/* Third detail row */}
          <SkeletonPlaceholder.Item
            width="100%"
            height={16}
            marginBottom={theme.spacing.xs}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width={70} height={14} borderRadius={theme.borderRadius.sm} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="65%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>

          {/* Fourth detail row */}
          <SkeletonPlaceholder.Item
            width="100%"
            height={16}
            marginBottom={theme.spacing.md}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="55%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>
        </SkeletonPlaceholder.Item>
      </SkeletonPlaceholder.Item>
    </SkeletonPlaceholder>
  );

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.itemContainer}>
          {renderSkeletonItem()}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  itemContainer: {
    marginBottom: theme.spacing.xs,
  },
});
