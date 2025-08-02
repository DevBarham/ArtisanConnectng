import { Camera, Star, MessageCircle, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const Features = () => {
  const features = [
    {
      icon: Camera,
      title: "Showcase Your Skills",
      description: "Upload 3-5 photos and a short video of your best work to attract more customers."
    },
    {
      icon: Star,
      title: "Earn Trust Through Reviews",
      description: "Build your reputation with real customer reviews and verified artisan badges."
    },
    {
      icon: MessageCircle,
      title: "Get Hired via WhatsApp",
      description: "Customers contact you directly through WhatsApp for instant job requests."
    },
    {
      icon: User,
      title: "Manage Your Profile",
      description: "Update your work, prices, and availability from your personal dashboard."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-secondary/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-inter font-bold text-3xl sm:text-4xl text-foreground mb-4">
            Everything You Need to <span className="text-primary">Grow Your Business</span>
          </h2>
          <p className="font-roboto text-lg text-muted-foreground max-w-2xl mx-auto">
            Simple tools designed for artisans who want to be found, trusted, and hired by local customers.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 bg-card">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-inter font-semibold text-lg text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="font-roboto text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;