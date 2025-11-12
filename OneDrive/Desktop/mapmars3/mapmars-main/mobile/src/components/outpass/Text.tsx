import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';

const COLORS = {
  primary: '#1E56D9',
  body: '#1A1C1E',
  danger: '#D91E1E',
  subtle: '#6F7380',
};

type Variant = 'title' | 'body' | 'caption';

type TextProps = RNTextProps & {
  variant?: Variant;
  color?: keyof typeof COLORS;
};

const variantStyles: Record<Variant, { fontSize: number; fontWeight: RNTextProps['style'] extends (infer T)[] ? T : RNTextProps['style'] }> = {
  title: { fontSize: 20, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  caption: { fontSize: 14, fontWeight: '400' },
};

export function Text({ variant = 'body', color = 'body', style, ...rest }: TextProps): JSX.Element {
  return <RNText style={[{ color: COLORS[color] }, variantStyles[variant], style]} {...rest} />;
}
