export type PluginSource = {
  url: string;
  tier: "official" | "community";
  enabled: boolean;
  acknowledgedAt: number | null;
};
