import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  MessageCircle, 
  Play,
  User
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ArtisanProfile {
  id: string;
  name: string;
  service_type: string;
  location: string;
  bio: string;
  photos: string[];
  video_url: string;
  whatsapp_number: string;
}

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

const ArtisanProfile = () => {
  const { id } = useParams();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<ArtisanProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  
  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    customer_name: '',
    rating: 5,
    comment: ''
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (id) {
      fetchProfile();
      fetchReviews();
    }
  }, [id]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('artisan_profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('artisan_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const formatWhatsAppNumber = (phone: string): string => {
    if (!phone) return '';
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/[^0-9]/g, '');
    
    // Convert Nigerian formats to international format
    if (cleaned.startsWith('0') && cleaned.length === 11) {
      return '234' + cleaned.substring(1); // Remove 0, add 234
    }
    if (cleaned.startsWith('234') && cleaned.length === 13) {
      return cleaned; // Already in international format
    }
    
    return cleaned; // Return as-is if format is unknown
  };

  const contactViaWhatsApp = () => {
    if (!profile?.whatsapp_number) return;
    
    const message = `Hi ${profile.name}, I found your profile on ArtisanConnect and I'm interested in your ${profile.service_type} services.`;
    const formattedNumber = formatWhatsAppNumber(profile.whatsapp_number);
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);

    if (!reviewData.customer_name.trim()) {
      setReviewError('Please enter your name');
      setSubmittingReview(false);
      return;
    }

    try {
      const { error } = await supabase
        .from('reviews')
        .insert([{
          artisan_id: id,
          customer_name: reviewData.customer_name.trim(),
          rating: reviewData.rating,
          comment: reviewData.comment.trim() || null
        }]);

      if (error) throw error;

      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback",
      });

      setReviewData({
        customer_name: '',
        rating: 5,
        comment: ''
      });
      setShowReviewForm(false);
      fetchReviews(); // Refresh reviews
    } catch (err: any) {
      setReviewError(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Artisan not found</h2>
          <Link to="/directory">
            <Button>Browse All Artisans</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      {/* Header */}
      <div className="border-b bg-background">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/directory" className="flex items-center gap-2 text-accent hover:text-primary transition-colors">
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">Back to Directory</span>
            </Link>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowReviewForm(true)}
                variant="outline"
                size="sm"
              >
                <Star className="h-4 w-4 mr-2" />
                Leave Review
              </Button>
              
              {profile.whatsapp_number && (
                <Button onClick={contactViaWhatsApp} size="sm">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Hire Me on WhatsApp
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  
                  <div className="flex-1">
                    <CardTitle className="text-3xl text-accent">{profile.name}</CardTitle>
                    <CardDescription className="flex items-center gap-4 mt-2 text-lg">
                      <Badge variant="secondary" className="text-sm">
                        {profile.service_type}
                      </Badge>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {profile.location}
                      </span>
                    </CardDescription>
                    
                    {averageRating > 0 && (
                      <div className="flex items-center gap-2 mt-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold text-lg">{averageRating.toFixed(1)}</span>
                        </div>
                        <span className="text-muted-foreground">
                          ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              {profile.bio && (
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
                </CardContent>
              )}
            </Card>

            {/* Work Portfolio */}
            <Card>
              <CardHeader>
                <CardTitle>Work Portfolio</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Photos */}
                {profile.photos && profile.photos.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium mb-4">Work Photos</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {profile.photos.map((photo, index) => (
                        <div key={index} className="aspect-square bg-muted rounded-lg overflow-hidden">
                          <img
                            src={photo}
                            alt={`${profile.name}'s work ${index + 1}`}
                            className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                            onClick={() => window.open(photo, '_blank')}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Video */}
                {profile.video_url && (
                  <div>
                    <h4 className="font-medium mb-4">Work Video</h4>
                    {showVideoPlayer ? (
                      <video
                        src={profile.video_url}
                        controls
                        className="w-full max-w-md rounded-lg"
                        autoPlay
                      />
                    ) : (
                      <div 
                        className="relative w-full max-w-md aspect-video bg-muted rounded-lg cursor-pointer group"
                        onClick={() => setShowVideoPlayer(true)}
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="p-4 bg-primary/80 rounded-full group-hover:bg-primary transition-colors">
                            <Play className="h-8 w-8 text-white fill-white" />
                          </div>
                        </div>
                        <div className="absolute bottom-4 left-4 text-white font-medium">
                          Click to play video
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {(!profile.photos || profile.photos.length === 0) && !profile.video_url && (
                  <p className="text-muted-foreground text-center py-8">
                    No portfolio items available yet
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No reviews yet. Be the first to leave a review!
                  </p>
                ) : (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-6 last:border-b-0">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-medium text-lg">{review.customer_name}</p>
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-muted-foreground leading-relaxed">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact {profile.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.whatsapp_number ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                      <span className="text-sm text-muted-foreground">WhatsApp</span>
                      <a 
                        href={`https://wa.me/${formatWhatsAppNumber(profile.whatsapp_number)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline"
                        aria-label={`Contact ${profile.name} on WhatsApp at ${profile.whatsapp_number}`}
                      >
                        {profile.whatsapp_number}
                      </a>
                    </div>
                    <Button onClick={contactViaWhatsApp} className="w-full" size="lg">
                      <MessageCircle className="h-5 w-5 mr-2" />
                      Start WhatsApp Chat
                    </Button>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    Contact information not available
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Service Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service Type</span>
                  <Badge variant="secondary">{profile.service_type}</Badge>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium">{profile.location}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Portfolio Items</span>
                  <span className="font-medium">
                    {(profile.photos?.length || 0) + (profile.video_url ? 1 : 0)}
                  </span>
                </div>
                
                {averageRating > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Rating</span>
                    <span className="font-medium">{averageRating.toFixed(1)}/5</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Leave a Review for {profile.name}</CardTitle>
              <CardDescription>
                Share your experience with this artisan
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={submitReview} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customer_name">Your Name *</Label>
                  <Input
                    id="customer_name"
                    value={reviewData.customer_name}
                    onChange={(e) => setReviewData({...reviewData, customer_name: e.target.value})}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Rating *</Label>
                  <Select 
                    value={reviewData.rating.toString()} 
                    onValueChange={(value) => setReviewData({...reviewData, rating: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <SelectItem key={rating} value={rating.toString()}>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(rating)].map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                            <span>{rating} Star{rating !== 1 ? 's' : ''}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment">Comment (Optional)</Label>
                  <Textarea
                    id="comment"
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
                    placeholder="Tell others about your experience..."
                    rows={3}
                  />
                </div>

                {reviewError && (
                  <Alert variant="destructive">
                    <AlertDescription>{reviewError}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowReviewForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submittingReview}
                    className="flex-1"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ArtisanProfile;