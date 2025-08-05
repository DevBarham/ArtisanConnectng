import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Users, Hammer, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const RoleSelection = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleRoleSelection = async (role: 'customer' | 'artisan') => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: user.id,
          role
        });

      if (error) {
        throw error;
      }

      toast({
        title: "Role Selected",
        description: `Welcome! You're now registered as ${role === 'artisan' ? 'an artisan' : 'a customer'}.`,
      });

      // Redirect based on role
      if (role === 'artisan') {
        navigate('/profile-setup');
      } else {
        navigate('/customer-dashboard');
      }
    } catch (error: any) {
      console.error('Error assigning role:', error);
      toast({
        title: "Error",
        description: "Failed to assign role. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      <div className="flex items-center justify-between p-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-accent hover:text-primary"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Home
        </Button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-accent mb-2">Choose Your Account Type</h1>
            <p className="text-muted-foreground">
              Select how you'd like to use ArtisanConnect
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">I'm a Customer</CardTitle>
                <CardDescription>
                  Looking to hire skilled artisans for my projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li>• Browse and discover local artisans</li>
                  <li>• View portfolios and reviews</li>
                  <li>• Contact artisans directly</li>
                  <li>• Save favorites and book services</li>
                </ul>
                <Button 
                  onClick={() => handleRoleSelection('customer')}
                  disabled={loading}
                  className="w-full"
                  variant="outline"
                >
                  Continue as Customer
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <Hammer className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">I'm an Artisan</CardTitle>
                <CardDescription>
                  Ready to showcase my skills and grow my business
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li>• Create a professional profile</li>
                  <li>• Showcase your portfolio</li>
                  <li>• Get discovered by customers</li>
                  <li>• Manage bookings and reviews</li>
                </ul>
                <Button 
                  onClick={() => handleRoleSelection('artisan')}
                  disabled={loading}
                  className="w-full"
                >
                  Continue as Artisan
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;