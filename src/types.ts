export interface Tenant {
  name: string;
  id: string;
  firebase_tenant_id: string;
  slug: string;
}

export interface SqlParams {
  tenantId?: string;
  slug?: string;
}
