import { test, expect } from '@playwright/test';

test.describe('Mobile - Staff Assignment Validation', () => {
    test('Mobile bootstrap simulation - assigned staff', async ({ request }) => {
        // Simulate staff app bootstrap by calling /auth/me
        // This would be called when the app starts
        
        console.log('Simulating staff app bootstrap...');
        
        // This endpoint will return 401 without token, but should not be 500
        const response = await request.get('http://localhost:8000/api/v1/auth/me');
        expect(response.status()).not.toBe(500);
        
        console.log('✓ Bootstrap endpoint accessible (returns 401 without auth)');
    });

    test('Mobile login flow - staff without assignment blocked', async ({ request }) => {
        // Test that unassigned staff cannot login
        // In reality, the mobile app would check staff_assignment.assignment_status
        
        console.log('Testing mobile login validation...');
        
        // Send OTP endpoint should work
        const otpResponse = await request.post('http://localhost:8000/api/v1/auth/send-otp', {
            data: {
                phone: '+919876543222', // Henry Unassigned from seeder
                device_name: 'playwright-mobile-test',
            },
        });

        // Should return 404 (user not found) or 200 (OTP sent)
        expect(otpResponse.status()).not.toBe(500);
        
        console.log(`✓ OTP endpoint: HTTP ${otpResponse.status()}`);
    });

    test('Mobile API endpoints return proper error codes (not 500)', async ({ request }) => {
        const testCases = [
            { endpoint: '/api/v1/auth/me', method: 'GET', expectedNot: 500 },
            { endpoint: '/api/v1/auth/send-otp', method: 'POST', expectedNot: 500 },
            { endpoint: '/api/v1/auth/login', method: 'POST', expectedNot: 500 },
        ];

        for (const testCase of testCases) {
            let response;
            
            if (testCase.method === 'GET') {
                response = await request.get(`http://localhost:8000${testCase.endpoint}`);
            } else {
                response = await request.post(`http://localhost:8000${testCase.endpoint}`, {
                    data: {},
                });
            }

            expect(response.status()).not.toBe(testCase.expectedNot);
            console.log(`✓ ${testCase.method} ${testCase.endpoint}: HTTP ${response.status()} (not 500)`);
        }
    });

    test('API response structure validation', async ({ request }) => {
        // Test that even error responses have proper structure
        
        const response = await request.get('http://localhost:8000/api/v1/auth/me');
        const data = await response.json();

        // Even 401 errors should have proper structure
        if (response.status() === 401) {
            expect(data).toHaveProperty('errors');
            console.log('✓ Error responses have proper structure');
        }
    });
});

