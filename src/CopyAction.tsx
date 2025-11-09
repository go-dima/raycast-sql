import { Action } from "@raycast/api";

type CopyProps = {
  title: string;
  data?: string;
  prefix: string;
  onCopy: (value: string, prefix: string) => Promise<void>;
};

export const CopyAction = ({ title, data, prefix, onCopy }: CopyProps) => {
  return (
    <Action
      title={title}
      onAction={async () => {
        onCopy(data || "", prefix);
      }}
    />
  );
};

export type CopyTarget = "slug" | "id";

export const flip = (target: CopyTarget): CopyTarget => {
  return target === "slug" ? "id" : "slug";
};
