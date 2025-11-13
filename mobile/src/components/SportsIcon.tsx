import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface SportsIconProps {
  size?: number;
  color?: string;
}

export const SportsIcon: React.FC<SportsIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="football-outline" size={size} color={color} />;
};

