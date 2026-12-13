import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { m } from "../paraglide/messages.js";
import { useXmasFrame } from "./use-xmas-frame";
import { useXmasLock } from "./use-xmas-lock";
import { useXmasShow } from "./use-xmas-show";
import { hasHardwareWebgl } from "./webgl-check";
import { XmasCloseButton } from "./xmas-close-button";
import { XmasFrame } from "./xmas-frame";
import { XmasNotice } from "./xmas-notice";

type Props = {
  onClose: () => void;
};

export function XmasExperience({ onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [accelerated] = useState(hasHardwareWebgl);
  const [confirmed, setConfirmed] = useState(false);
  const [dark, setDark] = useState(false);
  const [shot, setShot] = useState(false);
  const [dim, setDim] = useState(false);
  const frameAllowed = accelerated || confirmed;
  const frame = useXmasFrame(frameRef, frameAllowed, onClose);
  const revealed = dark && frameAllowed && frame.ready && !frame.failed;
  const show = useXmasShow(canvasRef, {
    onShot: () => setShot(true),
    onDark: () => setDark(true),
    onClosed: onClose,
  });
  useXmasLock(rootRef, !revealed, show.close);

  useEffect(() => {
    const id = requestAnimationFrame(() => setDim(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!revealed) return;
    show.stop();
    frameRef.current?.focus();
  }, [revealed, show]);

  const waiting = dark && frameAllowed && !frame.ready && !frame.failed;
  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={m.xmas_overlay_label()}
      className="fixed inset-0 z-[100] overflow-hidden"
    >
      {frameAllowed && <XmasFrame frameRef={frameRef} revealed={revealed} onFail={frame.fail} />}
      {!revealed && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#07102b]/55 transition-opacity duration-[1600ms]"
            style={{ opacity: dim ? 1 : 0 }}
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 touch-none"
            style={{ imageRendering: "pixelated", cursor: dark ? "default" : "none" }}
          />
          {!dark && !shot && (
            <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 border-2 border-[#fff6e0] bg-[#0a0f24]/80 px-3 py-1 font-mono text-sm font-bold tracking-widest text-[#fff6e0] uppercase">
              {m.xmas_hint()}
            </p>
          )}
          {waiting && (
            <p
              role="status"
              className="pointer-events-none absolute top-[calc(50%+3rem)] left-1/2 -translate-x-1/2 font-mono text-sm text-[#fff6e0]"
            >
              {m.xmas_loading()}
            </p>
          )}
          {dark && !frameAllowed && (
            <XmasNotice
              kind="acceleration"
              onConfirm={() => setConfirmed(true)}
              onClose={show.close}
            />
          )}
          {dark && frame.failed && <XmasNotice kind="error" onClose={show.close} />}
          <XmasCloseButton onClose={show.close} />
        </>
      )}
    </div>,
    document.body,
  );
}
