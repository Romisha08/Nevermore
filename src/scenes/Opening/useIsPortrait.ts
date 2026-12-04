import { useEffect, useState } from "react";

const PORTRAIT_QUERY = "(orientation: portrait)";

/**
 * window.matchMedia, or undefined where it isn't callable (some test
 * environments define the name without a working function).
 */
function getMatchMedia(): Window["matchMedia"] | undefined {
  const candidate = (window as Partial<Pick<Window, "matchMedia">>).matchMedia;
  return typeof candidate === "function" ? candidate.bind(window) : undefined;
}

function matchesPortrait(): boolean {
  return getMatchMedia()?.(PORTRAIT_QUERY).matches ?? false;
}

/**
 * Whether the screen is taller than it is wide. Matches Tailwind's `portrait:`
 * variant, and updates when a tablet or phone is rotated.
 */
export function useIsPortrait(): boolean {
  const [portrait, setPortrait] = useState(matchesPortrait);

  useEffect(() => {
    const matchMedia = getMatchMedia();
    if (!matchMedia) return;
    const query = matchMedia(PORTRAIT_QUERY);
    const update = () => {
      setPortrait(query.matches);
    };
    update();
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
    };
  }, []);

  return portrait;
}
