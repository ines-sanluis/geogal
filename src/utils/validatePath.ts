import adjacencyMap from "../data/adjacencyMap.json";
import { compareStrings } from "./compareString";
type AdjacencyMap = Record<string, string[]>;

const map = adjacencyMap as AdjacencyMap;
const municipalityNames = Object.keys(map);

// Map any user-typed name (any casing / accents) to the official name used
// as key in the adjacency map. Title-casing is not enough because many
// names contain lowercase particles ("Vilar de Barrio", "A Pobra do Brollón").
export function toCanonicalName(name: string): string | undefined {
  const trimmed = name.trim();
  return municipalityNames.find((key) => compareStrings(key, trimmed));
}

function validatePath(
  startPoint: string,
  endPoint: string,
  route: string[]
): {
  valid: boolean;
  path: string[] | undefined;
} {
  const start = toCanonicalName(startPoint);
  const end = toCanonicalName(endPoint);
  const canonicalRoute = route
    .map(toCanonicalName)
    .filter((name): name is string => name !== undefined);

  if (
    !start ||
    !end ||
    !canonicalRoute.includes(start) ||
    !canonicalRoute.includes(end)
  )
    return { valid: false, path: undefined };

  // Create a graph of connections using only the selected route
  const routeGraph: Record<string, string[]> = {};
  for (const municipality of canonicalRoute) {
    routeGraph[municipality] = (map[municipality] || []).filter((adjacent) =>
      canonicalRoute.includes(adjacent)
    );
  }

  // BFS so that, among the guessed municipalities, we return the shortest
  // valid path from start to end.
  const queue: string[][] = [[start]];
  const visited = new Set<string>([start]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    if (current === end) {
      return { valid: true, path };
    }
    for (const neighbor of routeGraph[current] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }

  return { valid: false, path: undefined };
}

export default validatePath;
