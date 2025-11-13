import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface LaundryIconProps {
  size?: number;
  color?: string;
}

export const LaundryIcon: React.FC<LaundryIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="shirt-outline" size={size} color={color} />;
};
