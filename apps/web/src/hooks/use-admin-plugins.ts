import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchInstalledPlugins,
  fetchPluginCatalog,
  fetchPluginSources,
  installPlugin,
  removePlugin,
  rollbackPlugin,
  savePluginSettings,
  setPluginEnabled,
  setPluginSource,
  updatePlugin,
} from "../lib/api-plugins";
import type { PluginPolicy } from "../types/plugins";

const PLUGINS_KEY = ["admin-plugins"];

type Approvable = { id: string; approve: PluginPolicy | null };

export function useAdminPlugins(enabled: boolean, query: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: PLUGINS_KEY });
  const installed = useQuery({
    queryKey: [...PLUGINS_KEY, "installed"],
    queryFn: fetchInstalledPlugins,
    enabled,
  });
  const sources = useQuery({
    queryKey: [...PLUGINS_KEY, "sources"],
    queryFn: fetchPluginSources,
    enabled,
  });
  const catalog = useQuery({
    queryKey: [...PLUGINS_KEY, "catalog", query],
    queryFn: () => fetchPluginCatalog(query),
    enabled,
  });
  const install = useMutation({
    mutationFn: ({ id, approve }: Approvable) => installPlugin(id, approve),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ id, approve }: Approvable) => updatePlugin(id, approve),
    onSuccess: refresh,
  });
  const settings = useMutation({
    mutationFn: ({ id, approve, value }: Approvable & { value: Record<string, unknown> }) =>
      savePluginSettings(id, value, approve),
    onSuccess: refresh,
  });
  const rollback = useMutation({ mutationFn: rollbackPlugin, onSuccess: refresh });
  const remove = useMutation({ mutationFn: removePlugin, onSuccess: refresh });
  const toggle = useMutation({
    mutationFn: ({ id, value }: { id: string; value: boolean }) => setPluginEnabled(id, value),
    onSuccess: refresh,
  });
  const source = useMutation({
    mutationFn: ({
      url,
      value,
      acknowledge,
    }: {
      url: string;
      value: boolean;
      acknowledge: boolean;
    }) => setPluginSource(url, value, acknowledge),
    onSuccess: refresh,
  });
  return {
    installed,
    sources,
    catalog,
    install,
    update,
    settings,
    rollback,
    remove,
    toggle,
    source,
  };
}
