import { useState } from "react";
import { municipalitiesData as geojsonData } from "../data/municipalities-wgs84";

const PROVINCES = ["A Coruña", "Lugo", "Ourense", "Pontevedra"];

const byProvince = (province: string) =>
  geojsonData.features
    .filter((f) => f.properties?.PROVINCIA === province)
    .map((f) => f.properties?.NAMEUNIT as string)
    .sort((a, b) => a.localeCompare(b, "gl"));

const simplify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// List of the municipalities of Galicia, by province, with a search box.
// Used as a help panel in the route game and as its own page.
function Learn({ embedded = false }: { embedded?: boolean }) {
  const [province, setProvince] = useState(PROVINCES[0]);
  const [query, setQuery] = useState("");

  const names = query
    ? PROVINCES.flatMap(byProvince).filter((n) =>
        simplify(n).includes(simplify(query))
      )
    : byProvince(province);

  return (
    <section
      className={`flex flex-col gap-2 w-full ${
        embedded ? "" : "max-w-[65vh] p-2"
      }`}
    >
      {!embedded && (
        <h2 className="text-2xl font-bold">Concellos de Galicia</h2>
      )}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar un concello..."
        className="h-10 px-3 rounded-lg bg-blue-50 text-blue-950 border border-blue-200"
      />
      {!query && (
        <div className="flex gap-1" role="tablist">
          {PROVINCES.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={p === province}
              onClick={() => setProvince(p)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold ${
                p === province
                  ? "bg-blue-600 text-white"
                  : "bg-blue-100 text-blue-950 hover:bg-blue-200"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
      <ul
        className={`flex flex-wrap gap-1.5 overflow-y-auto ${
          embedded ? "max-h-56" : ""
        }`}
      >
        {names.map((name) => (
          <li
            key={name}
            className="text-blue-900 bg-sky-100 px-2 py-0.5 rounded-lg text-sm font-semibold"
          >
            {name}
          </li>
        ))}
        {names.length === 0 && <li className="text-sm">Ningún concello.</li>}
      </ul>
    </section>
  );
}

export default Learn;
