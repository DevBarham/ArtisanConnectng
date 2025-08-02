import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  Search, 
  MapPin, 
  Star, 
  ArrowLeft,
  MessageCircle,
  Filter
} from 'lucide-react';

interface ArtisanProfile {
  id: string;
  name: string;
  service_type: string;
  location: string;
  bio: string;
  photos: string[];
  whatsapp_number: string;
}

const serviceTypes = [
  'All Services',
  'Tailor', 'Electrician', 'Plumber', 'Carpenter', 'Mechanic', 
  'Hair Stylist', 'Welder', 'Painter', 'Mason', 'Other'
];

const locations = [
  'All Locations',
  'Ilorin West', 'Ilorin East', 'Ilorin South', 'Asa', 'Moro', 'Other'
];

const Directory = () => {
  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [filteredArtisans, setFilteredArtisans] = useState<ArtisanProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('All Services');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [reviews, setReviews] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchArtisans();
  }, []);

  useEffect(() => {
    filterArtisans();
  }, [artisans, searchTerm, selectedService, selectedLocation]);

  const fetchArtisans = async () => {
    try {
      const { data, error } = await supabase
        .from('artisan_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setArtisans(data || []);
      
      // Fetch reviews for all artisans
      const reviewsData: Record<string, any> = {};
      if (data) {
        for (const artisan of data) {
          const { data: artisanReviews, error: reviewError } = await supabase
            .from('reviews')
            .select('rating')
            .eq('artisan_id', artisan.id);

          if (!reviewError && artisanReviews) {
            const avgRating = artisanReviews.length > 0 
              ? artisanReviews.reduce((sum, r) => sum + r.rating, 0) / artisanReviews.length 
              : 0;
            reviewsData[artisan.id] = {
              averageRating: avgRating,
              totalReviews: artisanReviews.length
            };
          }
        }
      }
      setReviews(reviewsData);
    } catch (err) {
      console.error('Error fetching artisans:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterArtisans = () => {
    let filtered = artisans;

    if (searchTerm) {
      filtered = filtered.filter(artisan =>
        artisan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artisan.service_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artisan.bio?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedService !== 'All Services') {
      filtered = filtered.filter(artisan => artisan.service_type === selectedService);
    }

    if (selectedLocation !== 'All Locations') {
      filtered = filtered.filter(artisan => artisan.location === selectedLocation);
    }

    setFilteredArtisans(filtered);
  };

  const contactViaWhatsApp = (artisan: ArtisanProfile) => {
    const message = `Hi ${artisan.name}, I found your profile on ArtisanConnect and I'm interested in your ${artisan.service_type} services.`;
    const phoneNumber = artisan.whatsapp_number || '';
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center">Loading artisans...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      {/* Header */}
      <div className="border-b bg-background">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 text-accent hover:text-primary transition-colors">
                <ArrowLeft className="h-5 w-5" />
                <span className="font-medium">Back to Home</span>
              </Link>
            </div>
            
            <div className="flex items-center gap-2">
              <Link to="/auth">
                <Button variant="outline" size="sm">
                  Are you an artisan?
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-accent mb-2">Find Skilled Artisans</h1>
          <p className="text-muted-foreground">
            Connect with trusted professionals in your area
          </p>
        </div>

        {/* Filters */}
        <div className="bg-background rounded-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search artisans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger>
                <SelectValue placeholder="Service type" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes.map((service) => (
                  <SelectItem key={service} value={service}>
                    {service}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger>
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              {filteredArtisans.length} artisan{filteredArtisans.length !== 1 ? 's' : ''} found
            </div>
          </div>
        </div>

        {/* Artisans Grid */}
        {filteredArtisans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No artisans found matching your criteria</p>
            <Button
              onClick={() => {
                setSearchTerm('');
                setSelectedService('All Services');
                setSelectedLocation('All Locations');
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtisans.map((artisan) => (
              <Card key={artisan.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted relative">
                  {artisan.photos && artisan.photos.length > 0 ? (
                    <img
                      src={artisan.photos[0]}
                      alt={`${artisan.name}'s work`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      No photo available
                    </div>
                  )}
                </div>
                
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg text-accent">{artisan.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary">{artisan.service_type}</Badge>
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {artisan.location}
                        </span>
                      </div>
                    </div>
                    
                    {reviews[artisan.id] && reviews[artisan.id].totalReviews > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium text-sm">
                            {reviews[artisan.id].averageRating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          ({reviews[artisan.id].totalReviews} review{reviews[artisan.id].totalReviews !== 1 ? 's' : ''})
                        </span>
                      </div>
                    )}
                    
                    {artisan.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {artisan.bio}
                      </p>
                    )}
                    
                    <div className="flex gap-2 pt-2">
                      <Link to={`/artisan/${artisan.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          View Profile
                        </Button>
                      </Link>
                      
                      {artisan.whatsapp_number && (
                        <Button
                          onClick={() => contactViaWhatsApp(artisan)}
                          size="sm"
                          className="flex-1"
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Hire Me
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Directory;