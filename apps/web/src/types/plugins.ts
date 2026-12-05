type PluginTier = "official" | "community" | "local";

export type PluginPolicy = {
  fetch: string[];
  media: string[];
  urls: string[];
  anyMedia: boolean;
};

export type PluginSetting = {
  key: string;
  label: string;
  description?: string;
  type: "string" | "list" | "bool";
  default?: unknown;
};

type PluginManifest = {
  id: string;
  version: string;
  api: number;
  name: string;
  description?: string;
  license: string;
  homepage?: string;
  capabilities: string[];
  network: { fetch?: string[]; media?: string[]; urls?: string[] };
  settings?: PluginSetting[];
};

type PluginFailure = {
  at: number;
  function: string;
  code: string;
  source: string;
  detail: string;
  requestId: string;
};

type PluginStatus = {
  serviceId: number;
  manifest: PluginManifest | null;
  policy: PluginPolicy;
  breaker: string;
  suspendedUntil?: number;
  activeSince: number;
  stats: {
    calls: number;
    errors: number;
    byCode: Record<string, number>;
    p50Ms: number;
    p95Ms: number;
    lastError: PluginFailure | null;
  };
};

type PluginBuild = { version: string; sha256: string; commit: string };

export type InstalledPlugin = {
  id: string;
  icon?: string;
  serviceId: number;
  tier: PluginTier;
  repository: string;
  current: PluginBuild;
  previous: PluginBuild | null;
  attested: boolean;
  enabled: boolean;
  quarantined: boolean;
  settings: Record<string, unknown>;
  approvedPolicy: PluginPolicy;
  lastError: string;
  loadError?: string;
  status: PluginStatus | null;
  installedAt: number;
  updatedAt: number;
};

export type PluginSource = {
  url: string;
  tier: "official" | "community";
  enabled: boolean;
  acknowledgedAt: number | null;
};

type CatalogVersion = {
  version: string;
  api: number;
  sha256: string;
  commit: string;
  publishedAt: number;
  attestation?: string;
  manifest: PluginManifest;
};

export type CatalogEntry = {
  id: string;
  iconData?: string;
  name: string;
  description: string;
  category: "service" | "integration";
  repository: string;
  author: string;
  license: string;
  homepage?: string;
  link?: string;
  versions?: CatalogVersion[];
  tier: "official" | "community";
  source: string;
  installedVersion?: string;
};

export type SourceProblem = {
  tier: PluginSource["tier"];
  url: string;
  code: string;
  status?: number;
};

export type PluginCatalog = { entries: CatalogEntry[]; problems: SourceProblem[] };
