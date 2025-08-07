import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Upload, X, Video } from 'lucide-react';

const serviceTypes = [
  'Tailor', 'Electrician', 'Plumber', 'Carpenter', 'Mechanic', 
  'Hair Stylist', 'Welder', 'Painter', 'Mason', 'Other'
];

const locations = [
  'Ilorin West', 'Ilorin East', 'Ilorin South', 'Asa', 'Moro', 'Other'
];

const ProfileSetup = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [existingProfile, setExistingProfile] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    service_type: '',
    location: '',
    bio: '',
    whatsapp_number: ''
  });
  
  const [photos, setPhotos] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchExistingProfile();
    }
  }, [user]);

  const fetchExistingProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('artisan_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setExistingProfile(data);
        setFormData({
          name: data.name || '',
          service_type: data.service_type || '',
          location: data.location || '',
          bio: data.bio || '',
          whatsapp_number: data.whatsapp_number || ''
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      setError('You can upload maximum 5 photos');
      return;
    }
    setPhotos([...photos, ...files]);
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        setError('Video must be smaller than 50MB');
        return;
      }
      setVideo(file);
    }
  };

  const uploadFile = async (file: File, bucket: string, path: string) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file);
    
    if (error) throw error;
    return data;
  };

  const validateNigerianPhone = (phone: string): boolean => {
    if (!phone) return true; // Allow empty since it's optional
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/[^0-9]/g, '');
    
    // Check for valid Nigerian phone formats
    // 1. 11 digits starting with 0 (080xxxxxxxx)
    // 2. 13 digits starting with 234 (2348xxxxxxxxx)
    if (cleaned.length === 11 && cleaned.startsWith('0')) {
      return true;
    }
    if (cleaned.length === 13 && cleaned.startsWith('234')) {
      return true;
    }
    
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.service_type || !formData.location) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.whatsapp_number && !validateNigerianPhone(formData.whatsapp_number)) {
      setError('Please enter a valid Nigerian phone number (e.g., +2348012345678 or 08012345678)');
      setLoading(false);
      return;
    }

    try {
      // Upload photos
      const photoUrls: string[] = [];
      for (const photo of photos) {
        const fileName = `${user?.id}/${Date.now()}_${photo.name}`;
        await uploadFile(photo, 'photos', fileName);
        const { data } = supabase.storage.from('photos').getPublicUrl(fileName);
        photoUrls.push(data.publicUrl);
      }

      // Upload video if exists
      let videoUrl = null;
      if (video) {
        const fileName = `${user?.id}/${Date.now()}_${video.name}`;
        await uploadFile(video, 'videos', fileName);
        const { data } = supabase.storage.from('videos').getPublicUrl(fileName);
        videoUrl = data.publicUrl;
      }

      const profileData = {
        user_id: user?.id,
        ...formData,
        photos: photoUrls,
        video_url: videoUrl
      };

      // Ensure user has artisan role
      const { data: existingRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id)
        .eq('role', 'artisan')
        .single();

      if (!existingRole) {
        await supabase
          .from('user_roles')
          .insert({
            user_id: user?.id,
            role: 'artisan'
          });
      }

      if (existingProfile) {
        const { error } = await supabase
          .from('artisan_profiles')
          .update(profileData)
          .eq('user_id', user?.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('artisan_profiles')
          .insert([profileData]);
        
        if (error) throw error;
      }

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-secondary flex items-center justify-center">
      <div className="text-center">Loading...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-secondary py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-accent">
              {existingProfile ? 'Update Your Profile' : 'Create Your Artisan Profile'}
            </CardTitle>
            <CardDescription>
              Tell customers about your skills and services
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp Number</Label>
                  <Input
                    id="whatsapp"
                    value={formData.whatsapp_number}
                    onChange={(e) => setFormData({...formData, whatsapp_number: e.target.value})}
                    placeholder="e.g. +2348012345678 or 08012345678"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter Nigerian number starting with +234 or 0 (10-11 digits)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Service Type *</Label>
                  <Select value={formData.service_type} onValueChange={(value) => setFormData({...formData, service_type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your service" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceTypes.map((service) => (
                        <SelectItem key={service} value={service}>
                          {service}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Select value={formData.location} onValueChange={(value) => setFormData({...formData, location: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Tell customers about your experience and skills..."
                  rows={4}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Upload Photos (Max 5)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label
                      htmlFor="photo-upload"
                      className="flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 cursor-pointer hover:border-primary transition-colors"
                    >
                      <div className="text-center">
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to upload photos</p>
                      </div>
                    </label>
                  </div>
                  
                  {photos.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                      {photos.map((photo, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(photo)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                            onClick={() => removePhoto(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label>Upload Video (Optional, max 30 seconds)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                      id="video-upload"
                    />
                    <label
                      htmlFor="video-upload"
                      className="flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 cursor-pointer hover:border-primary transition-colors"
                    >
                      <div className="text-center">
                        <Video className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to upload video</p>
                      </div>
                    </label>
                  </div>
                  
                  {video && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm text-muted-foreground">{video.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setVideo(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? 'Saving...' : (existingProfile ? 'Update Profile' : 'Create Profile')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileSetup;