import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import GAMES from "../games/registry";
import { playedToday } from "../utils/played";

function NavBar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating
  useEffect(() => setOpen(false), [location.pathname]);

  const current = GAMES.find((g) => g.path === location.pathname);

  // Escape closes the menu
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="w-full sticky top-0 z-20 bg-[#e0e0e0]/95 backdrop-blur border-b border-blue-200">
      <nav className="max-w-6xl mx-auto flex items-center gap-3 px-3 py-2">
        <Link to="/" className="text-2xl font-bold shrink-0">
          🧭 GeoGal
        </Link>

        {current && (
          <span className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-blue-950 truncate">
            <span aria-hidden>›</span> {current.emoji} {current.title}
          </span>
        )}

        {/* Menu button: opens the grid of games */}
        <button
          type="button"
          className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-blue-300 bg-blue-100 text-blue-950 font-semibold"
          aria-expanded={open}
          aria-controls="menu-xogos"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"} Xogos
        </button>
      </nav>

      {open && (
        <div
          id="menu-xogos"
          className="border-t border-blue-200 px-3 pb-3 max-h-[80vh] overflow-y-auto max-w-6xl mx-auto"
        >
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-3">
            {GAMES.map((game) => (
              <li key={game.path}>
                <NavLink
                  to={game.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 h-full p-3 rounded-xl border-2 ${
                      isActive
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-blue-200 bg-blue-50 text-blue-950"
                    }`
                  }
                >
                  <span className="text-2xl" aria-hidden>
                    {game.emoji}
                  </span>
                  <span className="text-sm font-semibold leading-tight">
                    {game.title}
                    {playedToday(game) && (
                      <span className="block text-xs font-normal opacity-80">
                        ✔ Xogado hoxe
                      </span>
                    )}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

export default NavBar;
