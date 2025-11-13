import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface AttendanceIconProps {
  size?: number;
  color?: string;
}

export const AttendanceIcon: React.FC<AttendanceIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name='checkmark-circle-outline' size={size} color={color} />;
};
