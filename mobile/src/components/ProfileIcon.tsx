import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ProfileIconProps {
  size?: number;
  color?: string;
}

export const ProfileIcon: React.FC<ProfileIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name="person-outline" size={size} color={color} />;
};
