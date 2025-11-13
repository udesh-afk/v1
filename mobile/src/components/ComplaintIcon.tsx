import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ComplaintIconProps {
  size?: number;
  color?: string;
}

export const ComplaintIcon: React.FC<ComplaintIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name='chatbubble-outline' size={size} color={color} />;
};
