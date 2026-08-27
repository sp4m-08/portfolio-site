import { useRef } from "react";
import { animate } from "animejs";

/**
 * PublicationTag — lime 6px dot + Roboto Mono label.
 * Basic clickable anchor variant renders an <a>.
 */
export default function PublicationTag({ children, href, className = "" }) {
  const dotRef = useRef(null);

  const pulse = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(dotRef.current, {
      scale: [1, 1.4, 1],
      duration: 500,
      ease: "inOutSine",
    });
  };

  const inner = (
    <>
      <span ref={dotRef} className="tag-dot" aria-hidden="true" />
      <span>{children}</span>
    </>
  );

  const cls = `pub-tag ${className}`.trim();

  if (href) {
    return (
      <a
        href={href}
        className={cls}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        onMouseEnter={pulse}
      >
        {inner}
      </a>
    );
  }

  return (
    <span className={cls} onMouseEnter={pulse}>
      {inner}
    </span>
  );
}
