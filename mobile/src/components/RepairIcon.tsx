import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface RepairIconProps {
  size?: number;
  color?: string;
}

export const RepairIcon: React.FC<RepairIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="construct-outline" size={size} color={color} />;
};

