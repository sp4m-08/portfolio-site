import { useScrollProgress } from "../hooks/useScrollProgress";

/**
 * ScrollProgress — thin accent bar pinned to the top that fills as you scroll.
 */
export default function ScrollProgress() {
  const ref = useScrollProgress();

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={ref} className="scroll-progress-bar" />
    </div>
  );
}
