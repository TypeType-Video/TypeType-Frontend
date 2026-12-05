import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchInstalledPlugins,
  fetchPluginSources,
  removePlugin,
  savePluginSettings,
  setPluginEnabled,
  setPluginSource,
} from "../lib/api-plugins";
import type { PluginPolicy } from "../types/plugins";

const PLUGINS_KEY = ["admin-plugins"];

type Approvable = { id: string; approve: PluginPolicy | null };

export function useAdminPlugins(enabled: boolean) {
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
  const settings = useMutation({
    mutationFn: ({ id, approve, value }: Approvable & { value: Record<string, unknown> }) =>
      savePluginSettings(id, value, approve),
    onSuccess: refresh,
  });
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
  return { installed, sources, settings, remove, toggle, source };
}
