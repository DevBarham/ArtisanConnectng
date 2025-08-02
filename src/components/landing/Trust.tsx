import { Star, Shield, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const Trust = () => {
  return (
    <section className="py-16 sm:py-24 bg-secondary/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-inter font-bold text-3xl sm:text-4xl text-foreground mb-4">
            Trusted by <span className="text-primary">Artisans Across Nigeria</span>
          </h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Testimonial */}
          <Card className="border-0 shadow-lg bg-card">
            <CardContent className="p-8">
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <blockquote className="font-roboto text-lg text-foreground mb-6 leading-relaxed">
                "Before ArtisanConnect, I was struggling to find customers. Now I get 3-4 WhatsApp messages every week for tailoring jobs. My family is so much better now!"
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="font-inter font-semibold text-primary">AO</span>
                </div>
                <div className="ml-4">
                  <p className="font-inter font-medium text-foreground">Adunni Olanrewaju</p>
                  <p className="font-roboto text-sm text-muted-foreground">Fashion Designer, Ilorin</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Trust Metrics */}
          <div className="space-y-6">
            <div className="flex items-center p-6 bg-card rounded-lg shadow-sm">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mr-4">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h3 className="font-inter font-semibold text-xl text-foreground">Verified Artisan</h3>
                <p className="font-roboto text-muted-foreground">All profiles are manually reviewed for quality</p>
              </div>
            </div>
            
            <div className="flex items-center p-6 bg-card rounded-lg shadow-sm">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                <MessageCircle className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="font-inter font-semibold text-xl text-foreground">500+ Jobs Completed</h3>
                <p className="font-roboto text-muted-foreground">Through WhatsApp connections</p>
              </div>
            </div>
            
            <div className="flex items-center p-6 bg-card rounded-lg shadow-sm">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mr-4">
                <Star className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h3 className="font-inter font-semibold text-xl text-foreground">4.8/5 Average Rating</h3>
                <p className="font-roboto text-muted-foreground">From satisfied customers across Nigeria</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Trust;