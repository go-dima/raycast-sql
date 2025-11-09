export function isTenantId(input: string): boolean {
  const tenantIdRegex = /^tenant_[a-zA-Z0-9_]+$/;
  return tenantIdRegex.test(input);
}
