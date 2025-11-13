import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface HousekeepingIconProps {
  size?: number;
  color?: string;
}

export const HousekeepingIcon: React.FC<HousekeepingIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="home-outline" size={size} color={color} />;
};

