import { notFound, permanentRedirect } from 'next/navigation';
import { findDistrictBySlug, findStateBySlug, getApmcSlug } from '../../../../lib/seoSlugs';

export const dynamicParams = true;

export default function LegacyDistrictMandiRedirect({
  params,
}: {
  params: { slug: string; district: string };
}) {
  const stateName = findStateBySlug(params.slug);
  const districtName = stateName ? findDistrictBySlug(stateName, params.district) : null;
  if (!stateName || !districtName) {
    notFound();
  }

  permanentRedirect(`/mandi/${getApmcSlug(districtName)}`);
}
