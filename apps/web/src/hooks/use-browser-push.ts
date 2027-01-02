import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { disablePush, enablePush } from "../lib/api-push";
import { currentPushSubscription, pushSupport } from "../lib/push-subscription";
import { useAuth } from "./use-auth";
import { useInstance } from "./use-instance";

const KEY = ["browser-push"];

export function useBrowserPush() {
  const publicKey = useInstance().data?.webPushKey ?? null;
  const client = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: async () => ({
      support: pushSupport(),
      subscribed: (await currentPushSubscription()) !== null,
    }),
    enabled: publicKey !== null,
    staleTime: 0,
  });
  const update = useMutation({
    mutationFn: async (enabled: boolean) => {
      if (!enabled) return disablePush();
      if (publicKey) await enablePush(publicKey);
    },
    onSettled: () => void client.invalidateQueries({ queryKey: KEY }),
  });
  return { available: publicKey !== null, state: query.data, update };
}

// Browsers change their push address by themselves, and another account may sign in on this one: the server is told at
// each visit where the alerts go and whose they are.
export function useBrowserPushSync(): void {
  const { isGuest, me } = useAuth();
  const publicKey = useInstance().data?.webPushKey ?? null;
  const user = isGuest ? null : (me?.id ?? null);
  useEffect(() => {
    if (!user || !publicKey) return;
    currentPushSubscription()
      .then((subscription) => subscription && enablePush(publicKey))
      .catch(() => undefined);
  }, [user, publicKey]);
}
