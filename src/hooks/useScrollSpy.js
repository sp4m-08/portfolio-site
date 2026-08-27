import { useEffect, useState } from "react";

/**
 * useScrollSpy — returns the id of the section currently in view.
 * Uses IntersectionObserver with a negative rootMargin so the "active"
 * section is the one crossing the top of the viewport.
 */
export function useScrollSpy(ids, options = { rootMargin: "-35% 0px -55% 0px" }) {
  const [activeId, setActiveId] = useState(ids[0] || "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: options.rootMargin, threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);

  return activeId;
}

export default useScrollSpy;

