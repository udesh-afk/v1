import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (design reference - typically iPhone X or similar)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Width percentage - converts design width to device width
 * @param width - Width in design units
 * @returns Width in device pixels
 */
export const wp = (width: number): number => {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  return PixelRatio.roundToNearestPixel(width * scale);
};

/**
 * Height percentage - converts design height to device height
 * @param height - Height in design units
 * @returns Height in device pixels
 */
export const hp = (height: number): number => {
  const scale = SCREEN_HEIGHT / BASE_HEIGHT;
  return PixelRatio.roundToNearestPixel(height * scale);
};

/**
 * Responsive font size
 * @param size - Font size in design units
 * @returns Font size scaled to device
 */
export const rf = (size: number): number => {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  const newSize = size * scale;
  return Math.max(12, PixelRatio.roundToNearestPixel(newSize));
};

