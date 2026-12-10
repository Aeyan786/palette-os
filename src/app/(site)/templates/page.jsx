import PageHero from '@/components/site/PageHero';
import TemplatesGallery from '@/components/templates/TemplatesGallery';
import { PALETTE_LIBRARY } from '@/data/palettes';

export const metadata = {
  title: 'Templates',
  description: 'Curated palettes for SaaS, fashion, health, finance and more. Try any of them on a live interface or open them in the Studio.',
};

export default function TemplatesPage() {
  return (
    <>
      <PageHero
        eyebrow="Templates"
        title={
          <>
            Start from a <em>curated</em> palette.
          </>
        }
        sub={`${PALETTE_LIBRARY.length} palettes mapped to seven UI roles, each with the reasoning behind it. Try one live or take it into the Studio.`}
      />
      <TemplatesGallery />
    </>
  );
}
