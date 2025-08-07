import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CTA = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 bg-primary relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary-foreground rounded-full transform -translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-foreground rounded-full transform translate-x-48 translate-y-48"></div>
      </div>
      
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
        <h2 className="font-inter font-bold text-3xl sm:text-4xl lg:text-5xl text-primary-foreground mb-6">
          Ready to be seen and hired?
        </h2>
        <p className="font-roboto text-lg sm:text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
          Join thousands of artisans who are already building their business with ArtisanConnect. Customers can browse and contact artisans directly.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
          <Button 
            size="lg" 
            variant="secondary"
            className="w-full sm:w-auto font-medium text-lg px-8 py-4 h-auto font-roboto bg-primary-foreground text-primary hover:bg-primary-foreground/90 group"
            onClick={() => navigate('/auth')}
          >
            Join ArtisanConnect Now
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
        
        <p className="font-roboto text-sm text-primary-foreground/70">
          Already have an account?{' '}
          <button 
            className="underline hover:no-underline font-medium"
            onClick={() => navigate('/auth')}
          >
            Log in
          </button>
        </p>
      </div>
    </section>
  );
};

export default CTA;