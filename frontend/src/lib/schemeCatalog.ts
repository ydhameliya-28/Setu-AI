import fs from 'fs';
import path from 'path';
import { FALLBACK_SCHEMES } from './fallbackData';

export interface CatalogScheme {
  id: number;
  scheme_name: string;
  department: string;
  description: string;
  benefit: string;
  raw_eligibility_text?: string;
  application_link?: string;
  eligibility_rules: {
    age_min?: number | null;
    age_max?: number | null;
    land_size_max?: number | null;
    income_max?: number | null;
    state?: string;
    category?: string;
    occupation?: string;
    gender?: string;
    other_conditions?: string;
  };
}

let cachedCatalog: CatalogScheme[] | null = null;

function resolveStructuredDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), '..', 'backend', 'data', 'structured'),
    path.resolve(process.cwd(), 'backend', 'data', 'structured'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return null;
}

export function getAllCatalogSchemes(): CatalogScheme[] {
  if (cachedCatalog) return cachedCatalog;

  const dir = resolveStructuredDir();
  if (!dir) {
    const fallbackItems: CatalogScheme[] = FALLBACK_SCHEMES.map((s) => ({
      id: s.scheme_id,
      scheme_name: s.scheme_name,
      department: s.department || 'Ministry of Agriculture',
      description: s.brief || s.benefit || '',
      benefit: s.benefit || '',
      application_link: s.application_link,
      eligibility_rules: { state: s.state || 'All India' },
    }));
    cachedCatalog = fallbackItems;
    return fallbackItems;
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('scheme_') && f.endsWith('.json'))
    .sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, ''), 10) || 0;
      const nb = parseInt(b.replace(/\D/g, ''), 10) || 0;
      return na - nb;
    });

  const items: CatalogScheme[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const parsed = JSON.parse(raw) as CatalogScheme;
      if (parsed && typeof parsed.id === 'number' && parsed.scheme_name) {
        items.push(parsed);
      }
    } catch {
      // skip malformed JSON entry
    }
  }

  cachedCatalog = items;
  return cachedCatalog;
}

export function getCatalogSchemeById(id: number): CatalogScheme | null {
  const all = getAllCatalogSchemes();
  return all.find((item) => item.id === id) || null;
}
