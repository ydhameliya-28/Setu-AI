import { permanentRedirect } from 'next/navigation';

export default function LegacyLocatorRedirect() {
  permanentRedirect('/kvk-csc-locator');
}
