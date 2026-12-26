import { permanentRedirect } from 'next/navigation';

export default function LegacyEligibilityRedirect() {
  permanentRedirect('/eligibility-calculator');
}
