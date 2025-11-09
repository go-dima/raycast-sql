import { showToast, Toast, Clipboard, ActionPanel, Action, useNavigation, showHUD, List } from "@raycast/api";
import { useEffect, useState } from "react";
import { Tenant, SqlParams } from "./types";
import { useTenant } from "./useTenant";
import { isTenantId } from "./utils";
import { CopyTarget, flip } from "./CopyAction";

export default function Command() {
  const [searchText, setSearchText] = useState<string>("");
  const [copyTarget, setCopytarget] = useState<CopyTarget>("id");
  const { isLoading, error: fetchError, fetchTenant } = useTenant();
  const [tenant, setTenant] = useState<Tenant | undefined>(undefined);
  const { pop } = useNavigation();

  useEffect(() => {
    async function fetchClipboardContent() {
      const clipboardText = (await Clipboard.readText()) || "";
      if (!isTenantId(clipboardText)) {
        return;
      }
      setSearchText(clipboardText);
      handleSubmit({ tenantId: clipboardText });
    }
    fetchClipboardContent();
  }, []);

  useEffect(() => {
    if (fetchError) {
      showToast({
        style: Toast.Style.Failure,
        title: "Error fetching tenant",
        message: fetchError.message,
      });
    }
  }, [fetchError]);

  async function handleSubmit(values: SqlParams) {
    try {
      setCopytarget(values.slug ? "id" : "slug");
      const tenant = await fetchTenant(values);
      setTenant(tenant);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Unknown error",
        message: String(error),
      });
    }
  }

  const onCopy = async (value: string, prefix: string) => {
    await Clipboard.copy(value);
    await showHUD(`${prefix} ${value} copied to clipboard`);
    pop();
  };

  const tenantKeys: (keyof Tenant)[] = [copyTarget, flip(copyTarget), "name", "firebase_tenant_id"];
  return (
    <List
      isLoading={isLoading}
      filtering={false}
      throttle
      searchBarPlaceholder="Search for a tenant"
      searchText={searchText}
      onSearchTextChange={(value) => {
        setSearchText(value);
        if (isTenantId(value)) {
          handleSubmit({ tenantId: value });
        } else if (value.length > 5) {
          handleSubmit({ slug: value });
        }
      }}
    >
      {tenant &&
        tenantKeys.map((key) => (
          <List.Item
            key={key}
            title={String(tenant[key])}
            accessories={[{ tag: key, text: key }]}
            actions={
              <ActionPanel>
                <Action
                  // eslint-disable-next-line @raycast/prefer-title-case
                  title={`Copy ${key}`}
                  onAction={async () => {
                    onCopy(String(tenant[key]), key);
                  }}
                />
              </ActionPanel>
            }
          />
        ))}
    </List>
  );
}
