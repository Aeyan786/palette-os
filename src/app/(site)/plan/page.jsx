import { PlanCompare, PlanFaq, PlanTiers } from '@/components/plan/PlanSections';
import PageHero from '@/components/site/PageHero';

export const metadata = {
  title: 'Plan',
  description: 'Free, Pro and Enterprise plans for Palette OS, with a full feature comparison and answers to common questions.',
};

export default function PlanPage() {
  return (
    <>
      <PageHero
        eyebrow="Plan"
        title={
          <>
            Pick the plan that <em>fits your work.</em>
          </>
        }
        sub="Start free. Upgrade when your palettes grow into a design system."
      />
      <PlanTiers />
      <PlanCompare />
      <PlanFaq />
    </>
  );
}
