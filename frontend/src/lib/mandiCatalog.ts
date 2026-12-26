import mandiSnapshot from './mandiSnapshot.json';

export interface StaticMandiCommodity {
  crop_en: string;
  crop_gu?: string;
  crop_hi?: string;
  min_price_20kg: number;
  max_price_20kg: number;
  modal_price_20kg: number;
  price_per_quintal: number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  arrivals_quintal?: number;
}

export interface StaticMandiYard {
  apmcName: string;
  district: string;
  state: string;
  commodities: StaticMandiCommodity[];
}

interface SnapshotData {
  gujarat: Record<
    string,
    {
      apmc_name?: string;
      commodities?: StaticMandiCommodity[];
    }
  >;
  regional: Record<string, StaticMandiCommodity[]>;
}

const snapshot = mandiSnapshot as SnapshotData;

const GUJARAT_HUB_OVERRIDES: Record<string, { key: string; apmcName: string }> = {
  unjha: { key: 'Mehsana', apmcName: "Unjha APMC (Asia's Largest Spice Market)" },
  gondal: { key: 'Rajkot', apmcName: 'Gondal APMC Market Yard (Groundnut & Cotton Hub)' },
  deesa: { key: 'Banaskantha', apmcName: 'Deesa APMC Market Yard (Potato & Mustard Hub)' },
  palanpur: { key: 'Banaskantha', apmcName: 'Palanpur APMC Market Yard' },
  veraval: { key: 'Gir Somnath', apmcName: 'Veraval APMC Market Yard' },
  godhra: { key: 'Panchmahal', apmcName: 'Godhra APMC Market Yard' },
  himatnagar: { key: 'Sabarkantha', apmcName: 'Himatnagar APMC Market Yard' },
  gandhidham: { key: 'Kutch', apmcName: 'Gandhidham / Bhuj APMC Market Yard' },
};

export function getMandiSnapshotForDistrict(
  districtName: string,
  stateName: string
): StaticMandiYard {
  const cleanDistrict = districtName.replace(/\s*\([^)]*\)/g, '').trim() || districtName;
  const lower = cleanDistrict.toLowerCase();

  if (stateName === 'Gujarat') {
    const override = GUJARAT_HUB_OVERRIDES[lower];
    if (override && snapshot.gujarat[override.key]) {
      const entry = snapshot.gujarat[override.key];
      return {
        apmcName: override.apmcName,
        district: cleanDistrict,
        state: 'Gujarat',
        commodities: entry.commodities || [],
      };
    }

    const directKey = Object.keys(snapshot.gujarat).find(
      (k) => k.toLowerCase() === lower || lower.includes(k.toLowerCase())
    );
    if (directKey && snapshot.gujarat[directKey]) {
      const entry = snapshot.gujarat[directKey];
      return {
        apmcName: entry.apmc_name || `${cleanDistrict} APMC Market Yard`,
        district: cleanDistrict,
        state: 'Gujarat',
        commodities: entry.commodities || [],
      };
    }
  }

  const regionalCrops =
    snapshot.regional[stateName] ||
    snapshot.regional['Maharashtra'] ||
    snapshot.gujarat['Rajkot']?.commodities ||
    [];

  return {
    apmcName: `${cleanDistrict} APMC Market Yard (${stateName})`,
    district: cleanDistrict,
    state: stateName,
    commodities: regionalCrops,
  };
}
