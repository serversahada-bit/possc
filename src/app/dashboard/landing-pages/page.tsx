import LandingPagesClient from './LandingPagesClient';
import { getLandingPages } from '@/app/actions/landingPageActions';

export default async function LandingPages() {
  const serializedPages = await getLandingPages();
  return <LandingPagesClient pages={serializedPages} />;
}
