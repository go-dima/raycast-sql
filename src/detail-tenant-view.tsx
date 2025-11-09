import { Action, ActionPanel, Detail, showToast, Toast, useNavigation, Clipboard } from "@raycast/api";
import { Tenant } from "./types";

export function ResultView({ tenant }: { tenant: Tenant }) {
  const { pop } = useNavigation();

  const markdown = `
  ### ${tenant.name}

  **Slug:** ${tenant.slug}

  **ID:** ${tenant.id}

  **Firebase Tenant ID:** ${tenant.firebase_tenant_id}`;
  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action
            title="Copy Slug"
            onAction={async () => {
              await Clipboard.copy(tenant.slug);
              await showToast({
                style: Toast.Style.Success,
                title: "Slug copied to clipboard",
                message: `Slug ${tenant.slug} copied to clipboard`,
              });
              pop();
            }}
          />
        </ActionPanel>
      }
    />
  );
}
