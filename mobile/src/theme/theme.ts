// Theme matching Super Admin Panel
export const theme = {
  colors: {
    // Primary - Bright Yellow theme for Student App
    primary: '#FFD700', // Bright yellow
    primaryLight: '#FFEB3B', // Light yellow
    primaryDark: '#FFC107', // Amber yellow
    
    // Backgrounds
    background: '#FFFFFF', // Pure white
    surface: '#FFFFFF', // White for cards
    card: '#FFFFFF', // White cards
    
    // Text
    text: '#000000', // Black for titles
    textSecondary: '#666666', // Grey for secondary info
    textMuted: '#999999', // Light grey
    
    // Borders
    border: '#e0e0e0',
    divider: '#f0f0f0',
    
    // Status colors
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#f44336',
    info: '#2196F3',
    
    // Additional
    white: '#fff',
    black: '#000',
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  
  fontSize: {
    xxs: 10,
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    huge: 36,
    massive: 48,
  },

  fontWeight: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.6,
    loose: 1.8,
  },

  // Typography variants for common text patterns
  typography: {
    h1: {
      fontSize: 36,
      fontWeight: 'bold' as const,
      lineHeight: 1.2,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 30,
      fontWeight: 'bold' as const,
      lineHeight: 1.3,
      letterSpacing: -0.25,
    },
    h3: {
      fontSize: 24,
      fontWeight: 'semibold' as const,
      lineHeight: 1.4,
      letterSpacing: 0,
    },
    h4: {
      fontSize: 20,
      fontWeight: 'semibold' as const,
      lineHeight: 1.4,
      letterSpacing: 0.15,
    },
    h5: {
      fontSize: 18,
      fontWeight: 'semibold' as const,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    h6: {
      fontSize: 16,
      fontWeight: 'semibold' as const,
      lineHeight: 1.5,
      letterSpacing: 0.15,
    },
    body1: {
      fontSize: 16,
      fontWeight: 'regular' as const,
      lineHeight: 1.6,
      letterSpacing: 0.5,
    },
    body2: {
      fontSize: 14,
      fontWeight: 'regular' as const,
      lineHeight: 1.5,
      letterSpacing: 0.25,
    },
    caption: {
      fontSize: 12,
      fontWeight: 'regular' as const,
      lineHeight: 1.4,
      letterSpacing: 0.4,
    },
    overline: {
      fontSize: 12,
      fontWeight: 'medium' as const,
      lineHeight: 1.5,
      letterSpacing: 1.5,
      textTransform: 'uppercase' as const,
    },
    button: {
      fontSize: 14,
      fontWeight: 'semibold' as const,
      lineHeight: 1.5,
      letterSpacing: 1.25,
      textTransform: 'uppercase' as const,
    },
    label: {
      fontSize: 16,
      fontWeight: 'medium' as const,
      lineHeight: 1.5,
      letterSpacing: 0.5,
    },
  },
  
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 8,
    },
  },
  
  header: {
    backgroundColor: '#FFD700', // Bright yellow header
    tintColor: '#000', // Black icons/text on yellow
    titleStyle: {
      fontWeight: 'bold' as const,
      fontSize: 20,
      color: '#000', // Black text on yellow
    },
  },

  // Component-specific typography
  tabBar: {
    label: {
      fontSize: 12,
      fontWeight: 'semibold' as const,
      letterSpacing: 0.5,
    },
    activeLabel: {
      fontSize: 12,
      fontWeight: 'bold' as const,
      letterSpacing: 0.5,
    },
  },
};

export type Theme = typeof theme;




