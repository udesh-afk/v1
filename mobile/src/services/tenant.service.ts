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

      // Fetch from central API
      const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch tenants');
      }

      const data = await response.json();
      
      // Parse response - API returns { success: true, data: { tenants: [...] } }
      const tenantsList = data.data?.tenants || data.tenants || [];
      
      const tenants = tenantsList.map((tenant: any) => {
        // API provides both 'domain' (string) and 'domains' (array), plus 'apiUrl'
        const domain = tenant.domain || tenant.domains?.[0]?.domain || `${tenant.code.toLowerCase()}.doceframework.com`;
        
        return {
          id: tenant.id,
          code: tenant.code,
          name: tenant.name,
          domain: domain,
          // Use apiUrl from API response (already includes https://domain/api/v1)
          apiUrl: tenant.apiUrl || `https://${domain}/api/v1`
        };
      });

      // Cache the result
      StorageService.setObject(this.CACHE_KEY, {
        tenants,
        timestamp: Date.now()
      });

      return tenants;
    } catch (error) {
      console.error('Failed to fetch tenant list:', error);
      
      // Return cached data if available
      const cached = StorageService.getObject<{
        tenants: Tenant[];
        timestamp: number;
      }>(this.CACHE_KEY);
      
      return cached?.tenants || [];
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
