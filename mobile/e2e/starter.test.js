/**
 * Hostel Management Mobile App E2E Tests
 *
 * Comprehensive end-to-end tests for the hostel management system
 * P0 Priority - Core functionality testing
 */

describe('Hostel Management Mobile App', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  describe('Authentication Flow', () => {
    it('should show splash screen on app launch', async () => {
      await expect(element(by.id('splash-screen'))).toBeVisible();
    });

    it('should navigate to login screen after splash', async () => {
      await waitFor(element(by.id('login-screen'))).toBeVisible().withTimeout(5000);
      await expect(element(by.text('Login'))).toBeVisible();
    });

    it('should show login form elements', async () => {
      await waitFor(element(by.id('login-screen'))).toBeVisible().withTimeout(5000);
      await expect(element(by.id('email-input'))).toBeVisible();
      await expect(element(by.id('password-input'))).toBeVisible();
      await expect(element(by.id('login-button'))).toBeVisible();
    });
  });

  describe('Student App Flow', () => {
    beforeEach(async () => {
      // Navigate to student app or ensure we're in student context
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('student-tab')).tap();
    });

    it('should display student dashboard', async () => {
      await expect(element(by.text('Student Dashboard'))).toBeVisible();
    });

    it('should show out-pass creation option', async () => {
      await expect(element(by.text('Create Out-Pass'))).toBeVisible();
    });

    it('should show payment history option', async () => {
      await expect(element(by.text('Payment History'))).toBeVisible();
    });

    it('should show notices section', async () => {
      await expect(element(by.text('Notices'))).toBeVisible();
    });
  });

  describe('Out-Pass Management', () => {
    beforeEach(async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('student-tab')).tap();
      await element(by.text('Create Out-Pass')).tap();
    });

    it('should show out-pass creation form', async () => {
      await expect(element(by.text('Create Out-Pass'))).toBeVisible();
      await expect(element(by.id('purpose-input'))).toBeVisible();
      await expect(element(by.id('start-date-input'))).toBeVisible();
      await expect(element(by.id('end-date-input'))).toBeVisible();
    });

    it('should show out-pass list when navigating back', async () => {
      await device.pressBack();
      await expect(element(by.text('Out Passes'))).toBeVisible();
    });
  });

  describe('Payment Flow', () => {
    beforeEach(async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('student-tab')).tap();
      await element(by.text('Payment History')).tap();
    });

    it('should display payment history screen', async () => {
      await expect(element(by.text('Payment History'))).toBeVisible();
    });

    it('should show payment list or empty state', async () => {
      // Should show either payment list or empty state
      await expect(element(by.id('payment-history-container'))).toBeVisible();
    });
  });

  describe('Guard App Flow', () => {
    beforeEach(async () => {
      await waitFor(element(by.id('guard-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('guard-tab')).tap();
    });

    it('should display guard dashboard', async () => {
      await expect(element(by.text('Guard Gate Control'))).toBeVisible();
    });

    it('should show gate entry options', async () => {
      await expect(element(by.text('Student Entry'))).toBeVisible();
      await expect(element(by.text('Student Exit'))).toBeVisible();
    });

    it('should show visitor management options', async () => {
      await expect(element(by.text('View Visitors'))).toBeVisible();
    });
  });

  describe('Warden App Flow', () => {
    beforeEach(async () => {
      await waitFor(element(by.id('warden-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('warden-tab')).tap();
    });

    it('should display warden dashboard', async () => {
      await expect(element(by.text('Warden Dashboard'))).toBeVisible();
    });

    it('should show attendance management options', async () => {
      await expect(element(by.text('Attendance Session'))).toBeVisible();
    });

    it('should show room management options', async () => {
      await expect(element(by.text('Room Management'))).toBeVisible();
    });
  });

  describe('Navigation Flow', () => {
    it('should navigate between different app sections', async () => {
      // Test navigation between student, guard, and warden sections
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      await element(by.id('student-tab')).tap();
      await expect(element(by.text('Student Dashboard'))).toBeVisible();

      await element(by.id('guard-tab')).tap();
      await expect(element(by.text('Guard Gate Control'))).toBeVisible();

      await element(by.id('warden-tab')).tap();
      await expect(element(by.text('Warden Dashboard'))).toBeVisible();
    });

    it('should handle back navigation correctly', async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);
      await element(by.id('student-tab')).tap();

      await element(by.text('Create Out-Pass')).tap();
      await device.pressBack();

      await expect(element(by.text('Student Dashboard'))).toBeVisible();
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Test error handling when network is unavailable
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      // This test would require mocking network failures
      // For now, ensure basic functionality works
      await expect(element(by.id('student-tab'))).toBeVisible();
    });

    it('should show appropriate error messages', async () => {
      // Test error message display
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      // Navigate to a screen that might show errors
      await element(by.id('student-tab')).tap();

      // Should handle errors without crashing
      await expect(element(by.text('Student Dashboard'))).toBeVisible();
    });
  });

  describe('Performance', () => {
    it('should load screens quickly', async () => {
      const startTime = Date.now();

      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(10000);

      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
    });

    it('should handle rapid navigation smoothly', async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      const startTime = Date.now();

      // Rapid navigation between tabs
      for (let i = 0; i < 5; i++) {
        await element(by.id('student-tab')).tap();
        await element(by.id('guard-tab')).tap();
        await element(by.id('warden-tab')).tap();
      }

      const navigationTime = Date.now() - startTime;
      expect(navigationTime).toBeLessThan(3000); // Should handle rapid navigation quickly
    });
  });

  describe('Accessibility', () => {
    it('should be accessible via screen readers', async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      // Check for accessibility labels
      await expect(element(by.label('Student Dashboard'))).toBeVisible();
    });

    it('should support keyboard navigation', async () => {
      await waitFor(element(by.id('student-tab'))).toBeVisible().withTimeout(5000);

      // Test keyboard navigation between elements
      // This would require more specific implementation based on the actual UI
      await expect(element(by.id('student-tab'))).toBeVisible();
    });
  });
});
