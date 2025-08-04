import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-artisan.jpg";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Nigerian artisan at work" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="font-inter font-bold text-4xl sm:text-5xl lg:text-6xl text-foreground mb-6 leading-tight">
          Get More Jobs.
          <br />
          <span className="text-primary">Show Your Work.</span>
          <br />
          Be Discovered.
        </h1>
        
        <p className="font-roboto text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          ArtisanConnect helps skilled artisans in Nigeria create profiles, showcase their work, 
          and get hired through WhatsApp — free, fast, and trusted.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <Button 
            size="lg" 
            className="w-full sm:w-auto font-medium text-lg px-8 py-4 h-auto font-roboto"
            onClick={() => navigate('/auth?type=artisan')}
          >
            Sign in as Artisan
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            className="w-full sm:w-auto font-medium text-lg px-8 py-4 h-auto font-roboto border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={() => navigate('/auth?type=customer')}
          >
            Sign in as Customer
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button 
            variant="secondary"
            size="lg" 
            className="w-full sm:w-auto font-medium text-lg px-8 py-4 h-auto font-roboto"
            onClick={() => navigate('/directory')}
          >
            Browse Artisans
          </Button>
        </div>
        
        {/* Trust Indicators */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-muted-foreground font-roboto">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            <span>100% Free to Join</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            <span>WhatsApp Integration</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            <span>Trusted by 500+ Artisans</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;