import type { ReactElement } from 'react';
import {
  CtaBand,
  FeaturesSection,
  Footer,
  Hero,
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
        <FeaturesSection />
        <StepsSection />
        <PlansSection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
