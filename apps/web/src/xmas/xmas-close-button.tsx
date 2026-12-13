import { m } from "../paraglide/messages.js";
import { CLOSE_X } from "./bitmaps";

type Props = {
  onClose: () => void;
};

export function XmasCloseButton({ onClose }: Props) {
  const pixels: { key: string; x: number; y: number }[] = [];
  CLOSE_X.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row.charAt(x) === "w") pixels.push({ key: `${x}-${y}`, x, y });
    }
  });
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label={m.xmas_close()}
      title={m.xmas_close()}
      className="absolute top-20 right-4 z-10 flex size-11 cursor-pointer items-center justify-center border-2 border-[#fff6e0] bg-[#1a0f2e]/80 text-[#fff6e0] hover:bg-[#c8423a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd34a]"
    >
      <svg
        viewBox="0 0 7 7"
        width={28}
        height={28}
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden="true"
      >
        {pixels.map((pixel) => (
          <rect key={pixel.key} x={pixel.x} y={pixel.y} width={1} height={1} />
        ))}
      </svg>
    </button>
  );
}
