import * as React from "react";
import { cn } from "../../lib/utils";

const TRAIL_POOL_SIZE = 8;

/**
 * Interactive SVG grid whose cells illuminate immediately under a fine pointer
 * and fade smoothly back out over 1s. Uses a single SVG <pattern> tile for all
 * grid lines and a fixed 8-cell round-robin highlight pool on fine-pointer
 * devices so DOM/SVG node count stays tiny.
 */
export function InteractiveGrid({
  cellSize = 40,
  strokeOpacity = 0.045,
  className,
  ...props
}) {
  const svgRef = React.useRef(null);
  const poolRef = React.useRef(null);
  const boundsRef = React.useRef(null);
  const patternId = React.useId();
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
    const pool = poolRef.current;
    const parent = svg?.parentElement;
    if (!svg || !pool || !parent) return;

    let boundsDirty = true;
    let activePoolIdx = null;
    let lastCellKey = null;
    let trailIdx = -1;
    const poolCellKeys = new Array(TRAIL_POOL_SIZE).fill(null);

    const measure = () => {
      boundsRef.current = svg.getBoundingClientRect();
      boundsDirty = false;
    };

    const onScroll = () => {
      boundsDirty = true;
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(svg);
    window.addEventListener("scroll", onScroll, { passive: true });

    const clearActive = () => {
      if (activePoolIdx !== null) {
        pool.children[activePoolIdx]?.removeAttribute("data-active");
        activePoolIdx = null;
      }
      lastCellKey = null;
    };

    function onPointerMove(event) {
      if (
        event.pointerType &&
        event.pointerType !== "mouse" &&
        event.pointerType !== "pen"
      ) {
        return;
      }
      if (boundsDirty || !boundsRef.current) {
        measure();
      }
      const bounds = boundsRef.current;
      const column = Math.floor((event.clientX - bounds.left) / cellSize);
      const row = Math.floor((event.clientY - bounds.top) / cellSize);
      const columns = Math.ceil(bounds.width / cellSize);
      const rows = Math.ceil(bounds.height / cellSize);
      const inBounds =
        column >= 0 && row >= 0 && column < columns && row < rows;
      const nextKey = inBounds ? `${column}:${row}` : null;

      if (nextKey === lastCellKey) return;
      clearActive();
      if (!inBounds) return;

      lastCellKey = nextKey;
      let slot = poolCellKeys.indexOf(nextKey);
      if (slot === -1) {
        trailIdx = (trailIdx + 1) % TRAIL_POOL_SIZE;
        slot = trailIdx;
      }
      poolCellKeys[slot] = nextKey;

      const rect = pool.children[slot];
      if (rect) {
        rect.setAttribute("x", String(column * cellSize));
        rect.setAttribute("y", String(row * cellSize));
        rect.setAttribute("data-active", "true");
        activePoolIdx = slot;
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
      window.removeEventListener("scroll", onScroll);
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
      {finePointer && (
        <g ref={poolRef}>
          {Array.from({ length: TRAIL_POOL_SIZE }, (_, index) => (
            <rect
              key={index}
              x={-cellSize}
              y={-cellSize}
              width={cellSize}
              height={cellSize}
              fill="currentColor"
              className="transition-[fill-opacity] duration-1000 ease-out [fill-opacity:0] data-[active=true]:duration-0 data-[active=true]:[fill-opacity:0.14] motion-reduce:transition-none"
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export default InteractiveGrid;
