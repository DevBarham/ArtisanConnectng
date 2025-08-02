import { UserPlus, Upload, Share } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      icon: UserPlus,
      title: "Sign Up & Create Profile",
      description: "Register with your phone number and fill in your basic information in under 3 minutes."
    },
    {
      icon: Upload,
      title: "Upload Your Best Work",
      description: "Add 3-5 photos and an optional 30-second video showing your skills and craftsmanship."
    },
    {
      icon: Share,
      title: "Get Discovered & Hired",
      description: "Share your profile link or let customers nearby find you. Get hired through WhatsApp."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-inter font-bold text-3xl sm:text-4xl text-foreground mb-4">
            Get Started in <span className="text-primary">3 Simple Steps</span>
          </h2>
          <p className="font-roboto text-lg text-muted-foreground max-w-2xl mx-auto">
            Join ArtisanConnect today and start getting more customers tomorrow.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={index} className="text-center relative">
              {/* Step Number */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-inter font-bold text-sm">
                {index + 1}
              </div>
              
              {/* Icon */}
              <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center mt-8">
                <step.icon className="w-10 h-10 text-primary" />
              </div>
              
              {/* Content */}
              <h3 className="font-inter font-semibold text-xl text-foreground mb-3">
                {step.title}
              </h3>
              <p className="font-roboto text-muted-foreground leading-relaxed">
                {step.description}
              </p>
              
              {/* Connector Line (hidden on last item) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-full w-full h-0.5 bg-primary/20 transform -translate-y-1/2" style={{ width: 'calc(100% - 40px)', left: 'calc(50% + 40px)' }}></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;