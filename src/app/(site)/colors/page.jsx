import Playground from '@/components/colors/Playground';
import { PlaygroundProvider } from '@/components/colors/PlaygroundPalette';
import PageHero from '@/components/site/PageHero';
import { PALETTE_LIBRARY } from '@/data/palettes';

export const metadata = {
  title: 'Colors',
  description: 'Edit a palette across seven UI roles and watch a real website and dashboard repaint, with live WCAG contrast checks and token export.',
};

export default async function ColorsPage({ searchParams }) {
  const { palette } = await searchParams;
  const initialId = typeof palette === 'string' && PALETTE_LIBRARY.some((p) => p.id === palette) ? palette : null;
  const fromTemplate = initialId ? PALETTE_LIBRARY.find((p) => p.id === initialId).name : null;

  return (
    <>
      <PageHero
        eyebrow="Colors"
        title={
          <>
            Test colors on a <em>real</em> interface.
          </>
        }
        sub={
          fromTemplate
            ? `Loaded “${fromTemplate}” from Templates. Change any color and the website and dashboard repaint as you go.`
            : 'Pick a starting point or change any color. A full website and dashboard repaint as you go, no account needed.'
        }
      />
      <PlaygroundProvider key={initialId ?? 'default'} initialId={initialId}>
        <Playground />
      </PlaygroundProvider>
    </>
  );
}
