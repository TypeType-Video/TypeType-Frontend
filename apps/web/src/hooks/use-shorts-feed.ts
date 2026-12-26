import { useEffect, useMemo } from "react";
import { resumedShort } from "../lib/shorts-resume";
import { useShortsVisitStore } from "../stores/shorts-visit-store";
import { useAuth } from "./use-auth";
import { useBlockedFilter } from "./use-blocked-filter";

export function useShortsFeed(targetUrl: string | undefined) {
  const { authReady, me } = useAuth();
  const { filter } = useBlockedFilter();
  const visit = useShortsVisitStore();
  const owner = me?.id ?? "";
  const shorts = useMemo(() => filter(visit.shorts), [filter, visit.shorts]);
  const target = resumedShort(visit.shorts, shorts, targetUrl);
  const { start, flush } = visit;

  useEffect(() => {
    if (!authReady) return;
    const state = useShortsVisitStore.getState();
    const known = targetUrl !== undefined && resumedShort(state.shorts, state.shorts, targetUrl);
    if (state.owner !== owner || !known) start(owner, targetUrl);
    // The address follows the Short on screen: only one that the visit does not hold starts another visit.
  }, [authReady, owner, targetUrl, start]);

  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      flush();
    };
  }, [flush]);

  return { ...visit, shorts, target };
}
