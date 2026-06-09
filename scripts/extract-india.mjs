import fs from "node:fs";

const gj = JSON.parse(fs.readFileSync("_india.geojson", "utf8"));

// Collect every polygon outer ring from all features (Polygon / MultiPolygon).
const rings = [];
for (const f of gj.features) {
  const g = f.geometry;
  if (!g) continue;
  if (g.type === "Polygon") rings.push(g.coordinates[0]);
  else if (g.type === "MultiPolygon") for (const poly of g.coordinates) rings.push(poly[0]);
}

// Mainland = the ring with the most points (by far the biggest).
rings.sort((a, b) => b.length - a.length);
let ring = rings[0]; // [ [lon,lat], ... ]

function perp(p, a, b) {
  const [px, py] = p, [ax, ay] = a, [bx, by] = b;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1e-12;
  const t = ((px - ax) * dx + (py - ay) * dy) / len2;
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}
function rdp(points, eps) {
  if (points.length < 3) return points;
  let dmax = 0, idx = 0;
  const a = points[0], b = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perp(points[i], a, b);
    if (d > dmax) { dmax = d; idx = i; }
  }
  if (dmax > eps) {
    const left = rdp(points.slice(0, idx + 1), eps);
    const right = rdp(points.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [a, b];
}

// Tune epsilon (degrees) to land around ~180 points.
let eps = 0.04, simplified = ring;
for (let i = 0; i < 30; i++) {
  simplified = rdp(ring, eps);
  if (simplified.length <= 190) break;
  eps *= 1.25;
}

// Bounding box (sanity: lat should reach ~37 in the north, lon ~97 in the NE).
let minLat = 99, maxLat = -99, minLon = 999, maxLon = -999;
for (const [lon, lat] of simplified) {
  if (lat < minLat) minLat = lat;
  if (lat > maxLat) maxLat = lat;
  if (lon < minLon) minLon = lon;
  if (lon > maxLon) maxLon = lon;
}

// Emit as [lat, lon] rows for the TS OUTLINE array.
const rows = [];
for (let i = 0; i < simplified.length; i += 6) {
  const slice = simplified.slice(i, i + 6).map(([lon, lat]) => `[${lat.toFixed(2)}, ${lon.toFixed(2)}]`);
  rows.push("  " + slice.join(", ") + ",");
}

console.error(`points=${simplified.length} eps=${eps.toFixed(4)} bbox lat[${minLat.toFixed(1)},${maxLat.toFixed(1)}] lon[${minLon.toFixed(1)},${maxLon.toFixed(1)}]`);
fs.writeFileSync("_outline.txt", rows.join("\n"));
console.error("written _outline.txt");
