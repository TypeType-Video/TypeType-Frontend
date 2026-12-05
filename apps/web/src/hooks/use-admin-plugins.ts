import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPluginSources, setPluginSource } from "../lib/api-plugins";

const PLUGINS_KEY = ["admin-plugins"];

export function useAdminPlugins(enabled: boolean) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: PLUGINS_KEY });
  const sources = useQuery({
    queryKey: [...PLUGINS_KEY, "sources"],
    queryFn: fetchPluginSources,
    enabled,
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
  return { sources, source };
}
