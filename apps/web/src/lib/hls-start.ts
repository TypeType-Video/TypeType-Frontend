import Hls, { CapLevelController, type FragLoadingData, type ManifestParsedData } from "hls.js";
import { connectionSpeed } from "./connection-speed";
import { hlsStartLevel } from "./hls-start-level";

type Connection = { saveData?: boolean };

const SLOW_START_MS = 1200;

function savesData(): boolean {
  const { connection } = navigator as Navigator & { connection?: Connection };
  return connection?.saveData === true;
}

// Chooses the first quality from the speed this browser is known to have, and goes back to the lowest one when the
// first segment does not come: the connection may have changed since the speed was measured.
function followStart(hls: Hls, shortSegments: boolean) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const settle = () => {
    clearTimeout(timer);
    hls.off(Hls.Events.FRAG_LOADING, watch);
  };
  const watch = (_event: string, { frag }: FragLoadingData) => {
    if (frag.type !== "main" || frag.sn === "initSegment") return;
    settle();
    if (frag.level === 0) return;
    timer = setTimeout(() => {
      hls.stopLoad();
      hls.nextAutoLevel = 0;
      hls.startLoad(hls.config.startPosition);
    }, SLOW_START_MS);
  };
  hls.on(Hls.Events.MANIFEST_PARSED, (_event, { levels }: ManifestParsedData) => {
    settle();
    if (savesData()) return;
    hls.startLevel = hlsStartLevel(levels, connectionSpeed(), shortSegments);
    hls.on(Hls.Events.FRAG_LOADING, watch);
  });
  hls.on(Hls.Events.FRAG_LOADED, (_event, { frag }) => {
    if (frag.type === "main" && frag.sn !== "initSegment") clearTimeout(timer);
  });
  hls.on(Hls.Events.DESTROYING, settle);
}

// The player asks for the first segment as soon as it reads the playlist, often before it is on the page. Only a
// controller given to hls.js listens early enough.
function startController(shortSegments: boolean) {
  return class extends CapLevelController {
    constructor(hls: Hls) {
      super(hls);
      followStart(hls, shortSegments);
    }
  };
}

export const HLS_REPLAY_START = { capLevelController: startController(false) };
export const HLS_LIVE_START = { capLevelController: startController(true) };
