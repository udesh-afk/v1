import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface LeaveIconProps {
  size?: number;
  color?: string;
}

export const LeaveIcon: React.FC<LeaveIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="calendar-outline" size={size} color={color} />;
};
