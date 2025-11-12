/**
 * Greeting Utility
 * Returns time-based greeting message
 */

export const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  // Good morning: 05:00-11:59
  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  } 
  // Good afternoon: 12:00-17:59
  else if (hour >= 12 && hour < 18) {
    return 'Good Afternoon';
  } 
  // Good evening: 18:00-21:59
  else if (hour >= 18 && hour < 22) {
    return 'Good Evening';
  }
  // Good Night: 22:00-04:59
  else {
    return 'Good Night';
  }
};
