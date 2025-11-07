import { Linking } from 'react-native';
import { useAuthStore } from '../store/auth.store';
import { tenantService } from '../services/tenant.service';
import { apiService } from '../services/api.service';
import { StorageService } from '../services/storage.service';
import { APP_CONFIG } from '../config/app.config';
import { User, Tenant } from '../types';

/**
 * Demo Deep Link Handler
 * 
 * Handles deep links in the format:
 * maphms://auth/demo?tenant=STXAV&token=TOKEN&role=warden&api=https%3A%2F%2Fstxaviers.mapservices.in%2Fv1
 * 
 * This bypasses OTP flow and directly authenticates with a demo token.
 */
export class DemoDeepLinkService {
  private static instance: DemoDeepLinkService;
  private listeners: Array<() => void> = [];

  private constructor() {}

  static getInstance(): DemoDeepLinkService {
    if (!DemoDeepLinkService.instance) {
      DemoDeepLinkService.instance = new DemoDeepLinkService();
    }
    return DemoDeepLinkService.instance;
  }

  /**
   * Parse and handle a deep link URL
   */
  async handleUrl(url: string): Promise<boolean> {
    try {
      // Parse URL
      const urlObj = new URL(url);
      
      // Only handle maphms:// protocol
      if (urlObj.protocol !== 'maphms:') {
        return false;
      }

      // Handle demo auth deep link
      if (urlObj.host === 'auth' && urlObj.pathname === '/demo') {
        const token = urlObj.searchParams.get('token');
        const tenantCode = urlObj.searchParams.get('tenant');
        const role = urlObj.searchParams.get('role');
        const apiUrl = urlObj.searchParams.get('api');
        const tenantId = urlObj.searchParams.get('tenantId');
        const tenantName = urlObj.searchParams.get('tenantName');
        const tenantDomain = urlObj.searchParams.get('tenantDomain');
        const userId = urlObj.searchParams.get('userId');
        const userName = urlObj.searchParams.get('userName');
        const userPhone = urlObj.searchParams.get('userPhone');
        const userEmail = urlObj.searchParams.get('userEmail');

        if (!token || !tenantCode || !apiUrl || !role) {
          console.warn('[DemoDeepLink] Missing required parameters:', { token: !!token, tenantCode, apiUrl: !!apiUrl, role });
          return false;
        }

        // Decode API URL
        const decodedApiUrl = decodeURIComponent(apiUrl);

        // Construct tenant object
        const tenant: Tenant = {
          id: tenantId || tenantCode,
          code: tenantCode,
          name: tenantName || tenantCode,
          domain: tenantDomain || tenantCode.toLowerCase().replace('_', '-'),
          apiUrl: decodedApiUrl,
        };

        // Construct user object
        const user: Partial<User> = {
          id: userId ? parseInt(userId, 10) : 0,
          name: userName || 'Demo User',
          phone: userPhone || '',
          email: userEmail || '',
          role: role as any,
          tenant_id: tenant.id,
        };

        // Store authentication data
        StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
        StorageService.setObject(APP_CONFIG.STORAGE_KEYS.USER_DATA, user);
        StorageService.set(APP_CONFIG.STORAGE_KEYS.USER_ROLE, role);
        if (userPhone) {
          StorageService.set(APP_CONFIG.STORAGE_KEYS.PHONE_NUMBER, userPhone);
        }

        // Set tenant and update API base URL
        tenantService.setSelectedTenant(tenant);
        apiService.updateBaseUrl();

        // Update auth store
        const authStore = useAuthStore.getState();
        authStore.setSelectedTenant(tenant);
        authStore.setState({
          isAuthenticated: true,
          user: user as User,
          token,
        });

        console.log('[DemoDeepLink] Successfully authenticated via deep link', {
          tenant: tenant.code,
          role,
        });

        return true;
      }

      return false;
    } catch (error) {
      console.error('[DemoDeepLink] Error handling URL:', error);
      return false;
    }
  }

  /**
   * Initialize deep link listener
   */
  initialize(): () => void {
    // Handle initial URL (if app was opened via deep link)
    Linking.getInitialURL()
      .then((url) => {
        if (url) {
          this.handleUrl(url);
        }
      })
      .catch((err) => {
        console.error('[DemoDeepLink] Error getting initial URL:', err);
      });

    // Listen for deep links while app is running
    const subscription = Linking.addEventListener('url', ({ url }) => {
      this.handleUrl(url);
    });

    // Return cleanup function
    return () => {
      subscription.remove();
    };
  }
}

// Export singleton instance
export const demoDeepLinkService = DemoDeepLinkService.getInstance();

