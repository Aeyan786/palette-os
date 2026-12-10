import FontsExplorer from '@/components/fonts/FontsExplorer';
import PageHero from '@/components/site/PageHero';
import { FEATURED_PAIRINGS } from '@/data/fontPairings';

export const metadata = {
  title: 'Fonts',
  description: 'Curated heading and body font pairings, previewed with your own words. Copy the CSS or apply a pairing to your palette in the Studio.',
};

export default function FontsPage() {
  return (
    <>
      <PageHero
        eyebrow="Fonts"
        title={
          <>
            Type that fits <em>your colors.</em>
          </>
        }
        sub={`${FEATURED_PAIRINGS.length} heading and body pairings. Type your own words, compare them side by side, then copy the CSS or apply one in the Studio.`}
      />
      <FontsExplorer />
    </>
  );
}
