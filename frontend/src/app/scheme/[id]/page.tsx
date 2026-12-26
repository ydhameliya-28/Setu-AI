import { notFound, permanentRedirect } from 'next/navigation';
import { getAllCatalogSchemes, getCatalogSchemeById } from '../../../lib/schemeCatalog';
import { extractSchemeIdFromParam, findSchemeBySlugOrId, getSchemePath } from '../../../lib/seoSlugs';

export const dynamicParams = true;

export default function LegacySchemeRedirectPage({ params }: { params: { id: string } }) {
  const allSchemes = getAllCatalogSchemes();
  const numericId = extractSchemeIdFromParam(params.id);
  const scheme =
    (numericId ? getCatalogSchemeById(numericId) : null) ||
    findSchemeBySlugOrId(allSchemes, params.id);

  if (!scheme) {
    notFound();
  }

  permanentRedirect(getSchemePath(scheme));
}
