import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Interactive SVG grid whose cells illuminate immediately under a fine pointer
 * and fade smoothly back out over 1s. Renders a single SVG <pattern> tile on
 * touch/coarse pointers to avoid extra mobile DOM overhead while keeping all
 * foreground content interactive.
 */
export function InteractiveGrid({
  cellSize = 40,
  strokeOpacity = 0.045,
  className,
  ...props
}) {
  const svgRef = React.useRef(null);
  const activeIdxRef = React.useRef(null);
  const patternId = React.useId();
  const [size, setSize] = React.useState({ columns: 0, rows: 0 });
  const [finePointer, setFinePointer] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    if (!finePointer) return;
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;

    const measure = () => {
      const { width, height } = svg.getBoundingClientRect();
      const columns = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      setSize((prev) =>
        prev.columns === columns && prev.rows === rows
          ? prev
          : { columns, rows }
      );
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(svg);

    const clearActive = () => {
      const prevIdx = activeIdxRef.current;
      if (prevIdx !== null) {
        svg.children[prevIdx]?.removeAttribute("data-active");
        activeIdxRef.current = null;
      }
    };

    function onPointerMove(event) {
      if (
        event.pointerType &&
        event.pointerType !== "mouse" &&
        event.pointerType !== "pen"
      ) {
        return;
      }
      const bounds = svg.getBoundingClientRect();
      const column = Math.floor((event.clientX - bounds.left) / cellSize);
      const row = Math.floor((event.clientY - bounds.top) / cellSize);
      const columns = Math.ceil(bounds.width / cellSize);
      const rows = Math.ceil(bounds.height / cellSize);
      const next =
        column >= 0 && row >= 0 && column < columns && row < rows
          ? row * columns + column
          : null;

      if (next === activeIdxRef.current) return;
      clearActive();
      if (next !== null) {
        // Keep only <rect> nodes as direct children in fine-pointer mode so indices match.
        svg.children[next]?.setAttribute("data-active", "true");
        activeIdxRef.current = next;
      }
    }

    function onPointerLeave() {
      clearActive();
    }

    parent.addEventListener("pointermove", onPointerMove, { passive: true });
    parent.addEventListener("pointerleave", onPointerLeave, { passive: true });
    return () => {
      clearActive();
      resizeObserver.disconnect();
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [cellSize, finePointer]);

  return (
    <svg
      ref={svgRef}
      data-slot="interactive-grid"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full text-[var(--color-foreground)]",
        className
      )}
      {...props}
    >
      {finePointer ? (
        Array.from({ length: size.columns * size.rows }, (_, index) => (
          <rect
            key={index}
            x={(index % size.columns) * cellSize}
            y={Math.floor(index / size.columns) * cellSize}
            width={cellSize}
            height={cellSize}
            fill="currentColor"
            stroke="currentColor"
            strokeOpacity={strokeOpacity}
            className="transition-[fill-opacity] duration-1000 ease-out [fill-opacity:0] data-[active=true]:duration-0 data-[active=true]:[fill-opacity:0.14] motion-reduce:transition-none"
          />
        ))
      ) : (
        <>
          <defs>
            <pattern
              id={patternId}
              width={cellSize}
              height={cellSize}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity={strokeOpacity}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </>
      )}
    </svg>
  );
}

export default InteractiveGrid;
