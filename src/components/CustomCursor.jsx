import { useCustomCursor } from "../hooks/useCustomCursor";

/**
 * CustomCursor
 * Dot + trailing ring. The dot follows the mouse 1:1; the ring eases behind.
 * Grows and changes color on interactive hover, shrinks while mouse is down.
 */
export default function CustomCursor() {
  const { dotRef, ringRef } = useCustomCursor();

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
