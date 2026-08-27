/**
 * FilledButton — primary CTA. Dark fill on light canvas / white fill on dark canvas.
 */
export function FilledButton({ href, children, className = "", ...rest }) {
  const cls = `filled-btn ${className}`.trim();
  if (href) {
    return (
      <a
        href={href}
        className={cls}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

/**
 * GhostButton — outlined secondary CTA.
 */
export function GhostButton({ href, children, className = "", ...rest }) {
  const cls = `ghost-btn ${className}`.trim();
  if (href) {
    return (
      <a
        href={href}
        className={cls}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
