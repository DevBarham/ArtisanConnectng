import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { ReviewModal } from '@/components/ReviewModal';
import { BookingModal } from '@/components/BookingModal';
import { FavoriteButton } from '@/components/FavoriteButton';
import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { supabase } from '@/integrations/supabase/client';
import { Search, MapPin, Phone, Star, Filter, SlidersHorizontal, Heart, Calendar } from 'lucide-react';

interface ArtisanProfile {
  id: string;
  name: string;
  service_type: string;
  location: string;
  bio: string | null;
  whatsapp_number: string | null;
  photos: string[];
  service_description?: string;
  is_available: boolean;
  rating_average: number;
  total_reviews: number;
  pricing_info?: any;
  created_at: string;
}

const CustomerDashboard = () => {
  const { user, signOut, isAuthReady } = useAuth();
  const { role, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();
  
  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [customerProfile, setCustomerProfile] = useState<any>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Redirect if not authenticated or not a customer
  useEffect(() => {
    if (!isAuthReady) return;

    if (!user) {
      navigate('/customer-auth');
      return;
    }

    if (!roleLoading && role !== 'customer') {
      navigate('/role-selection');
      return;
    }
  }, [user, role, isAuthReady, roleLoading, navigate]);

  useEffect(() => {
    if (user && role === 'customer') {
      fetchData();
    }
  }, [user, role, refreshKey]);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Fetch customer profile
      const { data: profile } = await supabase
        .from('customer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      setCustomerProfile(profile);

      // Fetch artisans with new fields
      const { data: artisanData, error } = await supabase
        .from('artisan_profiles')
        .select('*')
        .order('rating_average', { ascending: false });

      if (!error && artisanData) {
        setArtisans(artisanData);
      }

      // Fetch favorites
      const { data: favData } = await supabase
        .from('customer_favorites')
        .select('artisan_id')
        .eq('customer_id', user.id);

      if (favData) {
        setFavorites(favData.map(f => f.artisan_id));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const uniqueServices = useMemo(() => {
    const services = artisans.map(a => a.service_type);
    return [...new Set(services)];
  }, [artisans]);

  const uniqueLocations = useMemo(() => {
    const locations = artisans.map(a => a.location);
    return [...new Set(locations)];
  }, [artisans]);

  const filteredAndSortedArtisans = useMemo(() => {
    let filtered = artisans.filter(artisan => {
      const matchesSearch = searchQuery === '' || 
        artisan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artisan.service_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artisan.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (artisan.service_description && artisan.service_description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesService = serviceFilter === 'all' || artisan.service_type === serviceFilter;
      const matchesLocation = locationFilter === 'all' || artisan.location === locationFilter;
      const matchesRating = ratingFilter === 'all' || 
        (ratingFilter === '4+' && artisan.rating_average >= 4) ||
        (ratingFilter === '3+' && artisan.rating_average >= 3);
      const matchesAvailability = availabilityFilter === 'all' || 
        (availabilityFilter === 'available' && artisan.is_available) ||
        (availabilityFilter === 'unavailable' && !artisan.is_available);
      const matchesFavorites = !showFavorites || favorites.includes(artisan.id);

      return matchesSearch && matchesService && matchesLocation && matchesRating && matchesAvailability && matchesFavorites;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating_average - a.rating_average;
        case 'reviews':
          return b.total_reviews - a.total_reviews;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'recent':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [artisans, searchQuery, serviceFilter, locationFilter, ratingFilter, availabilityFilter, sortBy, showFavorites, favorites]);

  const handleContactArtisan = async (whatsappNumber: string, artisanName: string, artisanId: string) => {
    if (whatsappNumber) {
      // Track contact click for analytics - placeholder for now
      try {
        await supabase
          .from('artisan_analytics')
          .upsert({
            artisan_id: artisanId,
            contact_clicks: 1,
            date: new Date().toISOString().split('T')[0]
          }, {
            onConflict: 'artisan_id,date'
          });
      } catch (error) {
        console.error('Error tracking contact:', error);
      }

      const message = `Hi ${artisanName}, I found your profile on ArtisanConnect and I'm interested in your services. Can we discuss?`;
      const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  const handleViewProfile = async (artisanId: string) => {
    // Track profile view for analytics - placeholder for now
    try {
      await supabase
        .from('artisan_analytics')
        .upsert({
          artisan_id: artisanId,
          profile_views: 1,
          date: new Date().toISOString().split('T')[0]
        }, {
          onConflict: 'artisan_id,date'
        });
    } catch (error) {
      console.error('Error tracking view:', error);
    }
    navigate(`/artisan/${artisanId}`);
  };

  if (!isAuthReady || roleLoading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Skeleton className="h-8 w-48" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-20" />
              </div>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="h-96">
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-32 w-full mb-4" />
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 flex-1" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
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
              <Badge variant="secondary" className="ml-3">Customer</Badge>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden md:block">
                Welcome, {customerProfile?.full_name || 'Customer'}
              </span>
              <Button 
                variant="outline" 
                onClick={() => navigate('/directory')}
                size="sm"
              >
                Browse All
              </Button>
              <Button variant="outline" onClick={signOut} size="sm">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters Section */}
        <div className="mb-8 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Find Skilled Artisans
              </CardTitle>
              <CardDescription>
                Search and filter to find the perfect artisan for your needs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search for plumbers, electricians, carpenters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filters */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Services</SelectItem>
                    {uniqueServices.map(service => (
                      <SelectItem key={service} value={service}>{service}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {uniqueLocations.map(location => (
                      <SelectItem key={location} value={location}>{location}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="4+">4+ Stars</SelectItem>
                    <SelectItem value="3+">3+ Stars</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="unavailable">Busy</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="reviews">Most Reviews</SelectItem>
                    <SelectItem value="name">Name A-Z</SelectItem>
                    <SelectItem value="recent">Recently Joined</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant={showFavorites ? "default" : "outline"}
                  onClick={() => setShowFavorites(!showFavorites)}
                  className="flex items-center gap-2"
                >
                  <Heart className={`h-4 w-4 ${showFavorites ? 'fill-current' : ''}`} />
                  Favorites
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Count */}
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">
              {filteredAndSortedArtisans.length} artisan{filteredAndSortedArtisans.length !== 1 ? 's' : ''} found
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setServiceFilter('all');
                setLocationFilter('all');
                setRatingFilter('all');
                setAvailabilityFilter('all');
                setShowFavorites(false);
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Artisans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedArtisans.map((artisan) => (
            <Card key={artisan.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-lg">{artisan.name}</CardTitle>
                      <FavoriteButton artisanId={artisan.id} />
                    </div>
                    <CardDescription className="text-primary font-medium">
                      {artisan.service_type}
                    </CardDescription>
                    <div className="flex items-center gap-2 mt-1">
                      {artisan.is_available ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          Busy
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">
                        {artisan.rating_average > 0 ? artisan.rating_average.toFixed(1) : 'New'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {artisan.total_reviews} review{artisan.total_reviews !== 1 ? 's' : ''}
                    </p>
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

                {artisan.service_description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {artisan.service_description}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleViewProfile(artisan.id)}
                  >
                    View Profile
                  </Button>
                  {artisan.whatsapp_number && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleContactArtisan(artisan.whatsapp_number!, artisan.name, artisan.id)}
                      className="flex items-center gap-1"
                    >
                      <Phone className="h-3 w-3" />
                      Chat
                    </Button>
                  )}
                </div>

                <div className="flex gap-2">
                  <BookingModal
                    artisanId={artisan.id}
                    artisanName={artisan.name}
                    serviceType={artisan.service_type}
                    onBookingSubmitted={() => setRefreshKey(prev => prev + 1)}
                  />
                  <ReviewModal
                    artisanId={artisan.id}
                    artisanName={artisan.name}
                    onReviewSubmitted={() => setRefreshKey(prev => prev + 1)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAndSortedArtisans.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No artisans found
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || serviceFilter !== 'all' || locationFilter !== 'all' || showFavorites
                ? 'Try adjusting your search terms or filters' 
                : 'No artisans have joined the platform yet'
              }
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setServiceFilter('all');
                setLocationFilter('all');
                setRatingFilter('all');
                setAvailabilityFilter('all');
                setShowFavorites(false);
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default CustomerDashboard;