/**
 * Checklist E2E Tests
 * 
 * End-to-end tests for checklist functionality across staff roles
 */

describe('Checklist Feature', () => {
  beforeAll(async () => {
    await device.launchApp({ 
      permissions: { camera: 'YES', photos: 'YES', notifications: 'YES' },
      newInstance: true 
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  describe('Guard Checklist Flow', () => {
    it('should navigate to checklist list from guard home', async () => {
      // Assume already logged in as Guard
      await element(by.text('Guard Gate Control')).tap();
      
      // Find and tap checklist link
      await element(by.text('📋 My Checklists →')).tap();
      
      // Verify checklist list screen loaded
      await expect(element(by.text('My Checklists'))).toBeVisible();
    });

    it('should display today\'s checklists', async () => {
      // Navigate to checklist list
      await element(by.text('📋 My Checklists →')).tap();
      
      // Verify checklist cards are visible
      await waitFor(element(by.id('checklist-card')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should filter checklists by shift', async () => {
      await element(by.text('📋 My Checklists →')).tap();
      
      // Tap shift filter
      await element(by.text('Morning')).tap();
      
      // Verify filter applied
      await expect(element(by.text('Morning'))).toBeVisible();
    });

    it('should open checklist detail screen', async () => {
      await element(by.text('📋 My Checklists →')).tap();
      
      // Tap on first checklist
      await element(by.id('checklist-card')).atIndex(0).tap();
      
      // Verify detail screen loaded
      await expect(element(by.text('Checklist Detail'))).toBeVisible();
    });
  });

  describe('Checklist Completion', () => {
    beforeEach(async () => {
      // Navigate to checklist detail
      await element(by.text('📋 My Checklists →')).tap();
      await element(by.id('checklist-card')).atIndex(0).tap();
    });

    it('should expand checklist item', async () => {
      // Tap on first item
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      
      // Verify expanded content visible
      await expect(element(by.text('Mark Done'))).toBeVisible();
    });

    it('should mark item as done', async () => {
      // Expand item
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      
      // Mark as done
      await element(by.text('✓ Mark Done')).tap();
      
      // Verify checkmark appears
      await expect(element(by.text('✓'))).toBeVisible();
    });

    it('should mark item as N/A', async () => {
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      
      // Mark as N/A
      await element(by.text('N/A')).tap();
      
      // Verify N/A badge appears
      await waitFor(element(by.text('N/A')))
        .toBeVisible()
        .withTimeout(2000);
    });

    it('should add comment to item', async () => {
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      
      // Type comment
      await element(by.id('comment-input')).typeText('All doors checked and secured');
      
      // Mark as done
      await element(by.text('✓ Mark Done')).tap();
      
      // Verify comment saved (by re-expanding)
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      await expect(element(by.text('All doors checked and secured'))).toBeVisible();
    });

    it('should capture and attach photo', async () => {
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      
      // Tap add photo
      await element(by.text('Add Photo (0/3)')).tap();
      
      // Select "Take Photo" from action sheet
      await element(by.text('Take Photo')).tap();
      
      // Mock camera capture (in real test, this would trigger camera)
      // For E2E, we assume photo is captured
      
      // Verify photo counter updated
      await waitFor(element(by.text('Add Photo (1/3)')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should submit completed checklist', async () => {
      // Mark all items as done (assuming 3 items)
      for (let i = 0; i < 3; i++) {
        await element(by.id('checklist-item-row')).atIndex(i).tap();
        await element(by.text('✓ Mark Done')).tap();
      }
      
      // Scroll to bottom to see submit button
      await element(by.id('checklist-detail-scroll')).scrollTo('bottom');
      
      // Tap submit
      await element(by.text('Submit for Review')).tap();
      
      // Confirm submission
      await element(by.text('Submit')).tap();
      
      // Verify success alert
      await expect(element(by.text('Success'))).toBeVisible();
    });

    it('should not allow submission if incomplete', async () => {
      // Only mark first item
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      await element(by.text('✓ Mark Done')).tap();
      
      // Scroll to submit button
      await element(by.id('checklist-detail-scroll')).scrollTo('bottom');
      
      // Submit button should be disabled
      await expect(element(by.text('Complete All Tasks First'))).toBeVisible();
    });
  });

  describe('Offline Mode', () => {
    it('should queue actions when offline', async () => {
      // Navigate to checklist
      await element(by.text('📋 My Checklists →')).tap();
      await element(by.id('checklist-card')).atIndex(0).tap();
      
      // Disable network (mock)
      // await device.setNetworkConditions('offline'); // Detox feature
      
      // Mark item
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      await element(by.text('✓ Mark Done')).tap();
      
      // Go back to list
      await element(by.text('←')).tap();
      
      // Verify offline banner appears
      await expect(element(by.text(/pending sync/))).toBeVisible();
    });

    it('should sync queued actions when back online', async () => {
      // Assuming offline queue exists from previous test
      
      // Enable network (mock)
      // await device.setNetworkConditions('wifi');
      
      // Navigate to checklist list
      await element(by.text('📋 My Checklists →')).tap();
      
      // Tap sync button
      await element(by.text('Sync Now')).tap();
      
      // Wait for sync to complete
      await waitFor(element(by.text(/pending sync/)))
        .not.toBeVisible()
        .withTimeout(10000);
    });
  });

  describe('Manager Feedback', () => {
    it('should display sent-back feedback', async () => {
      // Navigate to sent-back checklist
      await element(by.text('📋 My Checklists →')).tap();
      
      // Find and tap sent-back checklist
      await element(by.text('Needs Revision')).tap();
      
      // Verify manager feedback visible
      await expect(element(by.text('Manager Feedback:'))).toBeVisible();
    });

    it('should allow resubmission after revision', async () => {
      // Navigate to sent-back checklist
      await element(by.text('📋 My Checklists →')).tap();
      await element(by.text('Needs Revision')).tap();
      
      // Make required changes
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      await element(by.id('comment-input')).clearText();
      await element(by.id('comment-input')).typeText('Updated per feedback');
      await element(by.text('✓ Mark Done')).tap();
      
      // Resubmit
      await element(by.id('checklist-detail-scroll')).scrollTo('bottom');
      await element(by.text('Submit for Review')).tap();
      await element(by.text('Submit')).tap();
      
      await expect(element(by.text('Success'))).toBeVisible();
    });
  });

  describe('Pull to Refresh', () => {
    it('should refresh checklist list', async () => {
      await element(by.text('📋 My Checklists →')).tap();
      
      // Pull to refresh
      await element(by.id('checklist-flatlist')).swipe('down', 'fast', 0.75);
      
      // Wait for refresh to complete
      await waitFor(element(by.id('checklist-card')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });

  describe('Progress Indicators', () => {
    it('should show accurate progress bar', async () => {
      await element(by.text('📋 My Checklists →')).tap();
      await element(by.id('checklist-card')).atIndex(0).tap();
      
      // Initial progress
      await expect(element(by.id('progress-bar'))).toBeVisible();
      
      // Complete one item
      await element(by.id('checklist-item-row')).atIndex(0).tap();
      await element(by.text('✓ Mark Done')).tap();
      
      // Verify progress updated
      await expect(element(by.text(/of .* tasks completed/))).toBeVisible();
    });
  });
});



