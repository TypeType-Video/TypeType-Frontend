import { useState } from "react";
import { m } from "../paraglide/messages.js";

type Props = {
  kind: "acceleration" | "error";
  onConfirm?: () => void;
  onClose: () => void;
};

const PANEL =
  "absolute top-1/2 left-1/2 z-10 flex w-[min(92vw,30rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 border-4 border-[#fff6e0] bg-[#0a0f24] p-5 font-mono text-sm text-[#fff6e0]";
const ACTION =
  "cursor-pointer border-2 border-[#fff6e0] bg-[#c8423a] px-3 py-1.5 font-bold text-[#fff6e0] hover:bg-[#e0524a] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd34a]";

export function XmasNotice({ kind, onConfirm, onClose }: Props) {
  const [accepted, setAccepted] = useState(false);
  if (kind === "error") {
    return (
      <div role="alert" className={PANEL}>
        <p className="leading-relaxed">{m.xmas_error()}</p>
        <button type="button" onClick={onClose} className={`${ACTION} self-end`}>
          {m.xmas_close()}
        </button>
      </div>
    );
  }
  return (
    <div role="alertdialog" aria-labelledby="xmas-acceleration" className={PANEL}>
      <p id="xmas-acceleration" className="font-bold">
        {m.xmas_acceleration_title()}
      </p>
      <p className="leading-relaxed">{m.xmas_acceleration_body()}</p>
      <label className="flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.currentTarget.checked)}
          className="mt-1 size-4 shrink-0 accent-[#c8423a]"
        />
        <span>{m.xmas_acceleration_confirm()}</span>
      </label>
      <button
        type="button"
        onClick={onConfirm}
        disabled={!accepted || !onConfirm}
        className={`${ACTION} self-end`}
      >
        {m.xmas_acceleration_continue()}
      </button>
    </div>
  );
}
