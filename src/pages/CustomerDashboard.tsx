import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Search, MapPin, Phone, Star } from 'lucide-react';

interface ArtisanProfile {
  id: string;
  name: string;
  service_type: string;
  location: string;
  bio: string | null;
  whatsapp_number: string | null;
  photos: string[];
}

const CustomerDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [customerProfile, setCustomerProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth?type=customer');
      return;
    }

    const checkCustomerRole = async () => {
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const isCustomer = roles?.some(r => r.role === 'customer');
      if (!isCustomer) {
        navigate('/auth?type=customer');
        return;
      }

      // Fetch customer profile
      const { data: profile } = await supabase
        .from('customer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      setCustomerProfile(profile);
    };

    const fetchArtisans = async () => {
      const { data, error } = await supabase
        .from('artisan_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setArtisans(data);
      }
      setLoading(false);
    };

    checkCustomerRole();
    fetchArtisans();
  }, [user, navigate]);

  const filteredArtisans = artisans.filter(artisan =>
    artisan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    artisan.service_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    artisan.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactArtisan = (whatsappNumber: string, artisanName: string) => {
    if (whatsappNumber) {
      const message = `Hi ${artisanName}, I found your profile on ArtisanConnect and I'm interested in your services. Can we discuss?`;
      const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading artisans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary">ArtisanConnect</h1>
              <span className="ml-3 text-sm text-muted-foreground">Customer Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Welcome, {customerProfile?.full_name || 'Customer'}
              </span>
              <Button 
                variant="outline" 
                onClick={() => navigate('/directory')}
              >
                Browse All
              </Button>
              <Button variant="outline" onClick={signOut}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Find Skilled Artisans
              </CardTitle>
              <CardDescription>
                Search for artisans by name, service type, or location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search for plumbers, electricians, carpenters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Artisans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArtisans.map((artisan) => (
            <Card key={artisan.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{artisan.name}</CardTitle>
                    <CardDescription className="text-primary font-medium">
                      {artisan.service_type}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>4.8</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {artisan.photos && artisan.photos.length > 0 && (
                  <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                    <img 
                      src={artisan.photos[0]} 
                      alt={`Work by ${artisan.name}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{artisan.location}</span>
                </div>

                {artisan.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {artisan.bio}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => navigate(`/artisan/${artisan.id}`)}
                  >
                    View Profile
                  </Button>
                  {artisan.whatsapp_number && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleContactArtisan(artisan.whatsapp_number!, artisan.name)}
                      className="flex items-center gap-1"
                    >
                      <Phone className="h-3 w-3" />
                      Chat
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredArtisans.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No artisans found
            </h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? 'Try adjusting your search terms' 
                : 'No artisans have joined the platform yet'
              }
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default CustomerDashboard;