import type { ReactElement } from 'react';
import {
  CtaBand,
  Footer,
  Hero,
  HighlightsSection,
  LandingHeader,
  PlansSection,
  StepsSection,
} from '@/features/landing';

export default function Home(): ReactElement {
  return (
    <>
      <LandingHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <HighlightsSection />
        <StepsSection />
        <PlansSection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
