import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface NoticeIconProps {
  size?: number;
  color?: string;
}

export const NoticeIcon: React.FC<NoticeIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name='notifications-outline' size={size} color={color} />;
};
