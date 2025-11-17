/**
 * Greeting Utility
 * Returns time-based greeting message
 */

export const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  // Good morning: 5 AM – 11:59 AM
  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  } 
  // Good afternoon: 12 PM – 4:59 PM
  else if (hour >= 12 && hour < 17) {
    return 'Good Afternoon';
  } 
  // Good evening: 5 PM – 8:59 PM
  else if (hour >= 17 && hour < 21) {
    return 'Good Evening';
  }
  // Good Night: 9 PM – 4:59 AM
  else {
    return 'Good Night';
  }
};
