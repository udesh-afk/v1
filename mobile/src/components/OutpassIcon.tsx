import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface OutpassIconProps {
  size?: number;
  color?: string;
}

export const OutpassIcon: React.FC<OutpassIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="exit-outline" size={size} color={color} />;
};
