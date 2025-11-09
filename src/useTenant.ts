import { getPreferenceValues } from "@raycast/api";
import { Client } from "pg";
import { useCallback, useState } from "react";
import { SqlParams, Tenant } from "./types";

interface UseTenantResult {
  isLoading: boolean;
  error: Error | null;
  fetchTenant: (sqlParams: SqlParams) => Promise<Tenant | undefined>;
}

export function useTenant(): UseTenantResult {
  const preferences = getPreferenceValues<Preferences>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTenant = useCallback(
    async (sqlParams: SqlParams): Promise<Tenant | undefined> => {
      setIsLoading(true);
      setError(null);

      const client = new Client(preferences.connectionString);
      const { tenantId, slug } = sqlParams;
      const whereClause = tenantId ? `LOWER(id) = LOWER('${tenantId}')` : `LOWER(slug) = LOWER('${slug}')`;

      try {
        await client.connect();
        const query = `SELECT * FROM tenants WHERE ${whereClause}`;
        const result = await client.query(query);

        if (result.rows.length === 0) {
          return undefined;
        }
        return result.rows[0];
      } catch (err) {
        setError(err instanceof Error ? err : new Error("An unknown error occurred"));
      } finally {
        setIsLoading(false);
        await client.end();
      }
    },
    [preferences.connectionString]
  );

  return { isLoading, error, fetchTenant };
}
