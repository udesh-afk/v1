import { StorageService } from './storage.service';
import { APP_CONFIG } from '../config/app.config';

export interface Tenant {
  id: string;
  code: string;
  name: string;
  domain: string;
  apiUrl: string;
}

export interface TenantListResponse {
  tenants: Tenant[];
}

class TenantService {
  private readonly STORAGE_KEY = 'selected_tenant';
  private readonly CACHE_KEY = 'tenant_list';
  private readonly CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

  /**
   * Get sample/mock tenants for development
   */
  private getSampleTenants(): Tenant[] {
    return [
      {
        id: '1',
        code: 'demo',
        name: 'Demo College',
        domain: 'demo',
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://demo.${APP_CONFIG.API_BASE_DOMAIN}/v1`
      },
      {
        id: '2',
        code: 'test',
        name: 'Test University',
        domain: 'test',
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://test.${APP_CONFIG.API_BASE_DOMAIN}/v1`
      },
      {
        id: '3',
        code: 'sample',
        name: 'Sample Institute',
        domain: 'sample',
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://sample.${APP_CONFIG.API_BASE_DOMAIN}/v1`
      }
    ];
  }

  /**
   * Get list of available tenants
   */
  async getTenantList(): Promise<Tenant[]> {
    try {
      // Check cache first
      const cached = StorageService.getObject<{
        tenants: Tenant[];
        timestamp: number;
      }>(this.CACHE_KEY);

      if (cached && Date.now() - cached.timestamp < this.CACHE_EXPIRY_MS) {
        return cached.tenants;
      }

      // In development, use sample data first
      if (__DEV__) {
        const sampleTenants = this.getSampleTenants();
        // Cache sample data
        StorageService.setObject(this.CACHE_KEY, {
          tenants: sampleTenants,
          timestamp: Date.now()
        });
        return sampleTenants;
      }

      // Fetch from API (production)
      const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
      if (!response.ok) {
        throw new Error('Failed to fetch tenants');
      }

      const data: TenantListResponse = await response.json();
      const tenants = data.tenants.map(tenant => ({
        ...tenant,
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://${tenant.domain}.${APP_CONFIG.API_BASE_DOMAIN}/v1`
      }));

      // Cache the result
      StorageService.setObject(this.CACHE_KEY, {
        tenants,
        timestamp: Date.now()
      });

      return tenants;
    } catch (error) {
      console.error('Failed to fetch tenant list:', error);
      console.log('Using sample tenant data instead');
      
      // Return cached data if available
      const cached = StorageService.getObject<{
        tenants: Tenant[];
        timestamp: number;
      }>(this.CACHE_KEY);
      
      // If no cache and network failed, return sample data
      if (!cached?.tenants || cached.tenants.length === 0) {
        const sampleTenants = this.getSampleTenants();
        StorageService.setObject(this.CACHE_KEY, {
          tenants: sampleTenants,
          timestamp: Date.now()
        });
        return sampleTenants;
      }
      
      return cached.tenants;
    }
  }

  /**
   * Get currently selected tenant
   */
  getSelectedTenant(): Tenant | null {
    return StorageService.getObject<Tenant>(this.STORAGE_KEY);
  }

  /**
   * Set the selected tenant
   */
  setSelectedTenant(tenant: Tenant): void {
    StorageService.setObject(this.STORAGE_KEY, tenant);
  }

  /**
   * Clear selected tenant
   */
  clearSelectedTenant(): void {
    StorageService.delete(this.STORAGE_KEY);
  }

  /**
   * Get API base URL for current tenant
   */
  getCurrentApiUrl(): string {
    const tenant = this.getSelectedTenant();
    return tenant?.apiUrl || APP_CONFIG.CENTRAL_API_URL;
  }

  /**
   * Check if tenant is selected
   */
  hasSelectedTenant(): boolean {
    return this.getSelectedTenant() !== null;
  }

  /**
   * Get tenant by code
   */
  async getTenantByCode(code: string): Promise<Tenant | null> {
    const tenants = await this.getTenantList();
    return tenants.find(tenant => tenant.code === code) || null;
  }
}

export const tenantService = new TenantService();
