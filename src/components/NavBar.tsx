import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/ruta", label: "Ruta" },
  { to: "/palabra", label: "Palabra" },
  { to: "/concello", label: "Concello" },
  { to: "/grupos", label: "Grupos" },
  { to: "/enxebrismos", label: "Enxebrismos" },
  { to: "/refrans", label: "Refráns" },
  { to: "/concellos", label: "Lista de concellos" },
];

function NavBar() {
  return (
    <nav className="w-full flex flex-row flex-wrap gap-x-4 gap-y-1 p-2 lg:p-4 items-center">
      <NavLink to="/" className="text-2xl font-bold mr-2">
        🧭 GeoGal
      </NavLink>
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `text-base hover:text-blue-950 ${
              isActive ? "font-semibold underline underline-offset-4" : ""
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default NavBar;
