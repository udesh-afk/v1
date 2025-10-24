import React from 'react';
import { View } from 'react-native';
import { TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BadgeIndicator } from './BadgeIndicator';
import { theme } from '../theme/theme';
import { hapticService } from '../services/haptic.service';

interface AnimatedTabIconProps {
  name: string;
  focused: boolean;
  color: string;
  size?: number;
  badgeCount?: number;
  badgeVariant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  onPress?: () => void;
}

export const AnimatedTabIcon: React.FC<AnimatedTabIconProps> = ({
  name,
  focused,
  color,
  size = 24,
  badgeCount,
  badgeVariant = 'primary',
  onPress,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePress = () => {
    // Trigger haptic feedback
    runOnJS(hapticService.onTabPress)();

    // Scale animation
    scale.value = withSpring(1.2, { damping: 10, stiffness: 300 }, () => {
      scale.value = withSpring(1);
    });

    // Opacity animation for visual feedback
    opacity.value = withTiming(0.7, { duration: 100 }, () => {
      opacity.value = withTiming(1, { duration: 100 });
    });

    // Call the original onPress
    onPress?.();
  };

  return (
    <TouchableOpacity onPress={handlePress} style={{ padding: 4 }}>
      <View style={{ position: 'relative' }}>
        <Animated.View style={animatedStyle}>
          <Ionicons
            name={name}
            size={size}
            color={color}
            style={{
              shadowColor: focused ? theme.colors.primary : 'transparent',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: focused ? 0.3 : 0,
              shadowRadius: 4,
            }}
          />
        </Animated.View>
        {badgeCount !== undefined && badgeCount > 0 && (
          <BadgeIndicator
            count={badgeCount}
            variant={badgeVariant}
            size="small"
          />
        )}
      </View>
    </TouchableOpacity>
  );
};
