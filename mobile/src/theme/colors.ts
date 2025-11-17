export const colors = {
  primary: '#1E56D9',
  primaryDark: '#1847B3',
  background: '#FAFAFB',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  text: '#111827',
  gray: '#6B7280',
  white: '#FFFFFF',
  black: '#000000',
  border: '#E5E7EB',
  success: '#16A34A',
  warning: '#F59E0B',
  error: '#DC2626',
  info: '#0EA5E9',
  // Staff app header theme
  staffHeaderBg: '#F0F4FF',
};

export const typography = {
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700' as const,
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
};

export type ColorKey = keyof typeof colors;


