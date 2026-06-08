import type { CurrencyCode } from "@/lib/currency";
import rawData from "@/data/cities.json";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type AreaTier = "budget" | "average" | "premium";

export interface Area {
  id: AreaTier;
  name: string;
  examples: string;
  factor: number;
}

export interface CityCosts {
  utilities: number;
  groceriesSolo: number;
  mealOut: number;
  deliveryOrder: number;
  publicTransportMonthly: number;
  autoPerKm: number;
  cabPerKm: number;
  fuelPerLitre: number;
  bikeMaintenanceMonthly: number;
  bikeMileage: number;
  carMaintenanceMonthly: number;
  carMileage: number;
  parkingMonthly: number;
  healthcareMonthly: number;
  childcareMonthly: number;
  schoolingMonthly: number;
  entertainment: number;
  gym: number;
  smokingPerPack: number;
  emergencyFundMonths: number;
}

/** Kept for backward compatibility with the area picker (maps from `areas`). */
export interface Locality {
  id: string;
  name: string;
  rentMultiplier: number;
  vibe: string;
}

export interface City {
  id: string;
  name: string;
  state: string;
  region: string;
  country: string;
  flag: string;
  currency: CurrencyCode;
  tier: 1 | 2;
  population: number;
  qualityOfLife: number;
  lifestyleRating: number;
  avgNetSalary: number;
  avgNetSalaryMonthly: number;
  blurb: string;
  hasMetro: boolean;
  commuteFactor: number;
  /** Monthly rent for an average-area 1BHK, in INR. */
  rent1bhk: number;
  rent1bhkBase: number;
  /** Blended cost index, Bengaluru ≈ 100, for quick comparisons. */
  costIndex: number;
  areas: Area[];
  localities: Locality[];
  costs: CityCosts;
}

interface RawCity {
  id: string;
  name: string;
  state: string;
  tier: 1 | 2;
  population: number;
  qualityOfLife: number;
  avgNetSalary: number;
  blurb: string;
  areas: Area[];
  rent1bhk: number;
  costs: CityCosts;
}

interface RawData {
  _meta: {
    currency: CurrencyCode;
    year: number;
    updated: string;
    assumptions: string;
    areaFactors: Record<AreaTier, number>;
    housingFactors: Record<string, number>;
    tierFactors: { entertainment: Record<string, number>; gym: Record<string, number> };
  };
  cities: RawCity[];
}

const data = rawData as unknown as RawData;

export const DATA_META = data._meta;
export const HOUSING_FACTORS: Record<string, number> = data._meta.housingFactors;
export const AREA_FACTORS = data._meta.areaFactors;
export const TIER_FACTORS = data._meta.tierFactors;

/* -------------------------------------------------------------------------- */
/*  Derived index — Bengaluru as the 100 reference                            */
/* -------------------------------------------------------------------------- */
const REF = { rent: 26000, groceries: 6000, utilities: 2800, entertainment: 5500 };

function costIndexFor(r: RawCity): number {
  const ratio =
    0.55 * (r.rent1bhk / REF.rent) +
    0.2 * (r.costs.groceriesSolo / REF.groceries) +
    0.1 * (r.costs.utilities / REF.utilities) +
    0.15 * (r.costs.entertainment / REF.entertainment);
  return Math.round(ratio * 100);
}

function buildCity(r: RawCity): City {
  return {
    id: r.id,
    name: r.name,
    state: r.state,
    region: r.state,
    country: "India",
    flag: "🇮🇳",
    currency: "INR",
    tier: r.tier,
    population: r.population,
    qualityOfLife: r.qualityOfLife,
    lifestyleRating: r.qualityOfLife,
    avgNetSalary: r.avgNetSalary,
    avgNetSalaryMonthly: r.avgNetSalary,
    blurb: r.blurb,
    hasMetro: true,
    commuteFactor: 1,
    rent1bhk: r.rent1bhk,
    rent1bhkBase: r.rent1bhk,
    costIndex: costIndexFor(r),
    areas: r.areas,
    localities: r.areas.map((a) => ({
      id: a.id,
      name: a.name,
      rentMultiplier: a.factor,
      vibe: a.examples,
    })),
    costs: r.costs,
  };
}

export const CITIES: City[] = data.cities
  .map(buildCity)
  .sort((a, b) => a.name.localeCompare(b.name));

export const CITY_MAP: Record<string, City> = Object.fromEntries(CITIES.map((c) => [c.id, c]));

export function getCity(id: string): City | undefined {
  return CITY_MAP[id];
}

export function getLocality(cityId: string, localityId: string): Locality | undefined {
  return getCity(cityId)?.localities.find((l) => l.id === localityId);
}

export function getArea(cityId: string, areaId: string): Area | undefined {
  return getCity(cityId)?.areas.find((a) => a.id === areaId);
}

/** A sensible default rent for a city + housing type, used to prefill the input. */
export function estimateRent(cityId: string, housing: string, flatmates = 1): number {
  const city = getCity(cityId);
  if (!city || housing === "with_parents") return 0;
  if (housing === "shared_flat") {
    const occupants = Math.max(1, flatmates + 1);
    return Math.round((city.rent1bhk * (1.55 / occupants)) / 500) * 500;
  }
  const factor = HOUSING_FACTORS[housing] ?? 1;
  return Math.round((city.rent1bhk * factor) / 500) * 500;
}

/** India-only today, but kept so the explorer's country grouping still works. */
export const COUNTRIES: { country: string; flag: string; cities: City[] }[] = [
  { country: "India", flag: "🇮🇳", cities: CITIES },
];
