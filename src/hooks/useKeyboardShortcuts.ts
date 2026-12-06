import { useEffect, useRef } from "react";

// Calls `handler` with the pressed key, unless the player is typing in a
// field or holding a modifier. Return true from the handler to stop the
// browser's default action (e.g. scrolling with the space bar).
function useKeyboardShortcuts(handler: (key: string) => boolean | void) {
  const ref = useRef(handler);
  ref.current = handler;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (ref.current(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

export default useKeyboardShortcuts;
