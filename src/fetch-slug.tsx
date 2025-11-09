import { showToast, Toast, Clipboard, Form, ActionPanel, Action, useNavigation, showHUD } from "@raycast/api";
import { useEffect, useState } from "react";
import { Tenant, SqlParams } from "./types";
import { useTenant } from "./useTenant";
import { isTenantId } from "./utils";
import { CopyAction, CopyTarget, flip } from "./CopyAction";

export default function Command() {
  const [formTenantId, setTenantId] = useState<string>("");
  const [formSlug, setSlug] = useState<string>("");

  const { isLoading, error: fetchError, fetchTenant } = useTenant();
  const [tenant, setTenant] = useState<Tenant | undefined>(undefined);
  const [copyTarget, setCopytarget] = useState<CopyTarget>("id");
  const { pop } = useNavigation();

  useEffect(() => {
    async function fetchClipboardContent() {
      const clipboardText = (await Clipboard.readText()) || "";
      if (!isTenantId(clipboardText)) {
        setTenantId("");
        return;
      }

      setTenantId(clipboardText);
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

  const copyActionMap: Record<CopyTarget, JSX.Element> = {
    slug: <CopyAction title="Copy Slug" data={tenant?.slug} prefix="Slug" onCopy={onCopy} />,
    id: <CopyAction title="Copy Tenant ID" data={tenant?.id} prefix="Tenant ID" onCopy={onCopy} />,
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          {tenant && copyActionMap[copyTarget]}
          <Action.SubmitForm onSubmit={handleSubmit} />
          {tenant && copyActionMap[flip(copyTarget)]}
        </ActionPanel>
      }
    >
      <Form.TextField
        id="tenantId"
        title="Tenant ID"
        placeholder="Enter tenant ID"
        value={tenant?.id || formTenantId}
        onChange={setTenantId}
      />
      <Form.TextField
        id="slug"
        title="Slug"
        value={tenant?.slug || formSlug}
        onChange={(value) => {
          setSlug(value);
          handleSubmit({ slug: value });
        }}
      />
    </Form>
  );
}
