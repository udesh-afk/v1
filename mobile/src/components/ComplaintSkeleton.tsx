import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { theme } from '../theme/theme';

interface ComplaintSkeletonProps {
  count?: number;
}

export const ComplaintSkeleton: React.FC<ComplaintSkeletonProps> = ({ count = 1 }) => {
  const renderSkeletonItem = () => (
    <SkeletonPlaceholder
      key="complaint-item"
      backgroundColor={theme.colors.surface}
      highlightColor={theme.colors.border}
      borderRadius={theme.borderRadius.lg}>
      <SkeletonPlaceholder.Item
        width="100%"
        height={160}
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
          {/* Category with icon */}
          <SkeletonPlaceholder.Item
            width="60%"
            height={20}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="80%" height={18} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>
          {/* Status badge */}
          <SkeletonPlaceholder.Item width="25%" height={20} borderRadius={theme.borderRadius.md} />
        </SkeletonPlaceholder.Item>

        {/* Priority badge */}
        <SkeletonPlaceholder.Item
          width="100%"
          height={20}
          marginTop={theme.spacing.sm}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}
          flexDirection="row"
          justifyContent="flex-end">
          <SkeletonPlaceholder.Item width="20%" height={18} borderRadius={theme.borderRadius.md} />
        </SkeletonPlaceholder.Item>

        {/* Description */}
        <SkeletonPlaceholder.Item
          width="100%"
          marginTop={theme.spacing.sm}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}>
          <SkeletonPlaceholder.Item width="100%" height={14} borderRadius={theme.borderRadius.sm} marginBottom={theme.spacing.xs} />
          <SkeletonPlaceholder.Item width="90%" height={14} borderRadius={theme.borderRadius.sm} marginBottom={theme.spacing.xs} />
          <SkeletonPlaceholder.Item width="75%" height={14} borderRadius={theme.borderRadius.sm} marginBottom={theme.spacing.xs} />
          <SkeletonPlaceholder.Item width="85%" height={14} borderRadius={theme.borderRadius.sm} />
        </SkeletonPlaceholder.Item>

        {/* Footer */}
        <SkeletonPlaceholder.Item
          width="100%"
          marginTop={theme.spacing.md}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center">
          {/* Hostel info */}
          <SkeletonPlaceholder.Item
            width="45%"
            height={16}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={14} height={14} borderRadius={7} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="70%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>
          {/* Date */}
          <SkeletonPlaceholder.Item
            width="45%"
            height={16}
            flexDirection="row"
            alignItems="center">
            <SkeletonPlaceholder.Item width={14} height={14} borderRadius={7} marginRight={theme.spacing.xs} />
            <SkeletonPlaceholder.Item width="60%" height={14} borderRadius={theme.borderRadius.sm} />
          </SkeletonPlaceholder.Item>
        </SkeletonPlaceholder.Item>

        {/* Optional resolved status */}
        <SkeletonPlaceholder.Item
          width="100%"
          marginTop={theme.spacing.sm}
          marginLeft={theme.spacing.md}
          marginRight={theme.spacing.md}
          marginBottom={theme.spacing.md}
          flexDirection="row"
          alignItems="center">
          <SkeletonPlaceholder.Item width={16} height={16} borderRadius={8} marginRight={theme.spacing.xs} />
          <SkeletonPlaceholder.Item width="50%" height={14} borderRadius={theme.borderRadius.sm} />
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
