import FinalCta from '@/components/landing/FinalCta';
import Hero from '@/components/landing/Hero';
import Services from '@/components/landing/Services';
import ToolCards from '@/components/landing/ToolCards';

export default function HomePage() {
  return (
    <>
      <Hero />
      <ToolCards />
      <Services />
      <FinalCta />
    </>
  );
}
