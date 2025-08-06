import { Card, CardContent } from '@/components/ui/card';
import { Star, Users, Award, TrendingUp } from 'lucide-react';

export const TrustMetrics = () => {
  const metrics = [
    {
      icon: Users,
      value: '2,500+',
      label: 'Trusted Customers',
      description: 'Satisfied clients nationwide'
    },
    {
      icon: Award,
      value: '1,200+',
      label: 'Verified Artisans',
      description: 'Skilled professionals ready to help'
    },
    {
      icon: Star,
      value: '4.9/5',
      label: 'Average Rating',
      description: 'Consistently excellent service'
    },
    {
      icon: TrendingUp,
      value: '95%',
      label: 'Job Success Rate',
      description: 'Projects completed successfully'
    }
  ];

  return (
    <section className="py-16 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-accent mb-4">
            Trusted by Thousands Across Nigeria
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join our growing community of satisfied customers and skilled artisans
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-6 pb-4">
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-accent mb-1">
                    {metric.value}
                  </div>
                  <div className="font-medium text-foreground mb-2">
                    {metric.label}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {metric.description}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};