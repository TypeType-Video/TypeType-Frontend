import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchInstalledPlugins,
  fetchPluginSources,
  removePlugin,
  setPluginEnabled,
  setPluginSource,
} from "../lib/api-plugins";

const PLUGINS_KEY = ["admin-plugins"];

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
  return { installed, sources, remove, toggle, source };
}
