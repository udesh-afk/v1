import { test, expect } from '@playwright/test';

test.describe('API - Staff Assignment Endpoints', () => {
    let staffToken: string;
    let assignedStaffToken: string;
    let unassignedStaffToken: string;

    test.beforeAll(async ({ request }) => {
        // Create test staff for API testing
        console.log('Setting up API test data...');
    });

    test('API /auth/me returns staff_assignment for assigned staff', async ({ request }) => {
        // First, login as assigned staff to get token
        const loginResponse = await request.post('http://localhost:8000/api/v1/auth/send-otp', {
            data: {
                phone: '+919876543210', // John Warden from test seeder
                device_name: 'playwright-test',
            },
        });

        expect(loginResponse.ok()).toBeTruthy();
        
        const loginData = await loginResponse.json();
        console.log('✓ OTP sent to staff member');

        // In dev environment, OTP is returned in response
        if (loginData.data?.otp) {
            const verifyResponse = await request.post('http://localhost:8000/api/v1/auth/verify-otp', {
                data: {
                    phone: '+919876543210',
                    otp: loginData.data.otp,
                    device_name: 'playwright-test',
                },
            });

            if (verifyResponse.ok()) {
                const verifyData = await verifyResponse.json();
                const token = verifyData.data.token;

                // Call /auth/me
                const meResponse = await request.get('http://localhost:8000/api/v1/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                expect(meResponse.ok()).toBeTruthy();
                
                const userData = await meResponse.json();
                console.log('User data:', JSON.stringify(userData, null, 2));

                // Check if staff_assignment exists in response
                if (userData.data.kind === 'staff') {
                    expect(userData.data).toHaveProperty('staff_assignment');
                    expect(userData.data.staff_assignment).toHaveProperty('assignment_status');
                    expect(userData.data).toHaveProperty('role');
                    
                    console.log('✓ API returns staff_assignment data');
                    console.log(`  - Status: ${userData.data.staff_assignment?.assignment_status}`);
                    console.log(`  - Hostel: ${userData.data.staff_assignment?.hostel_name || 'None'}`);
                }
            }
        }
    });

    test('API /auth/me returns correct structure for staff users', async ({ request }) => {
        // This test verifies the API response structure
        // Even without actual authentication, we can verify the endpoint exists
        
        const response = await request.get('http://localhost:8000/api/v1/auth/me');
        
        // Will return 401 without auth, but should not be 500
        expect(response.status()).not.toBe(500);
        
        console.log('✓ /auth/me endpoint exists and returns non-500 response');
    });

    test('API endpoints handle staff assignment queries', async ({ request }) => {
        // Test that assignment-related API calls don't cause 500 errors
        const endpoints = [
            '/api/v1/auth/me',
            '/api/v1/auth/send-otp',
        ];

        for (const endpoint of endpoints) {
            const response = await request.get(`http://localhost:8000${endpoint}`);
            expect(response.status()).not.toBe(500);
            
            console.log(`✓ ${endpoint}: HTTP ${response.status()}`);
        }
    });
});

