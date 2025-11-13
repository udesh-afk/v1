import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface PaymentIconProps {
  size?: number;
  color?: string;
}

export const PaymentIcon: React.FC<PaymentIconProps> = ({ 
  size = 24, 
  color = '#007AFF' 
}) => {
  return <Ionicons name='card-outline' size={size} color={color} />;
};
