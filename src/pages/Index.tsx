import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import { TestimonialsCarousel } from "@/components/landing/TestimonialsCarousel";
import { TrustMetrics } from "@/components/landing/TrustMetrics";
import CTA from "@/components/landing/CTA";
import StickyMobileCTA from "@/components/landing/StickyMobileCTA";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <Features />
      <TrustMetrics />
      <HowItWorks />
      <TestimonialsCarousel />
      <CTA />
      <StickyMobileCTA />
      <Footer />
    </div>
  );
};

export default Index;
