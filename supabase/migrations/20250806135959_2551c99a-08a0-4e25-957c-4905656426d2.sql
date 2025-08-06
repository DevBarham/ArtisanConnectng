-- Add new fields to artisan_profiles for MVP features
ALTER TABLE public.artisan_profiles 
ADD COLUMN IF NOT EXISTS pricing_info jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS service_description text,
ADD COLUMN IF NOT EXISTS is_available boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS portfolio jsonb DEFAULT '[]',
ADD COLUMN IF NOT EXISTS rating_average decimal(3,2) DEFAULT 0.0,
ADD COLUMN IF NOT EXISTS total_reviews integer DEFAULT 0;

-- Add new fields to customer_profiles
ALTER TABLE public.customer_profiles 
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS preferences jsonb DEFAULT '{}';

-- Create favorites table for customers
CREATE TABLE IF NOT EXISTS public.customer_favorites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid NOT NULL,
  artisan_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(customer_id, artisan_id)
);

-- Enable RLS on favorites
ALTER TABLE public.customer_favorites ENABLE ROW LEVEL SECURITY;

-- Create policies for favorites
CREATE POLICY "Users can view their own favorites" 
ON public.customer_favorites 
FOR SELECT 
USING (auth.uid() = customer_id);

CREATE POLICY "Users can create their own favorites" 
ON public.customer_favorites 
FOR INSERT 
WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Users can delete their own favorites" 
ON public.customer_favorites 
FOR DELETE 
USING (auth.uid() = customer_id);

-- Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid NOT NULL,
  artisan_id uuid NOT NULL,
  service_type text NOT NULL,
  preferred_date date,
  preferred_time time,
  description text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create policies for bookings
CREATE POLICY "Users can view their own bookings" 
ON public.bookings 
FOR SELECT 
USING (auth.uid() = customer_id OR auth.uid() = artisan_id);

CREATE POLICY "Customers can create bookings" 
ON public.bookings 
FOR INSERT 
WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Users can update their own bookings" 
ON public.bookings 
FOR UPDATE 
USING (auth.uid() = customer_id OR auth.uid() = artisan_id);

-- Create analytics table for artisans
CREATE TABLE IF NOT EXISTS public.artisan_analytics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  artisan_id uuid NOT NULL,
  profile_views integer DEFAULT 0,
  contact_clicks integer DEFAULT 0,
  date date DEFAULT CURRENT_DATE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(artisan_id, date)
);

-- Enable RLS on analytics
ALTER TABLE public.artisan_analytics ENABLE ROW LEVEL SECURITY;

-- Create policies for analytics
CREATE POLICY "Artisans can view their own analytics" 
ON public.artisan_analytics 
FOR ALL
USING (auth.uid() = artisan_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_service_type ON public.artisan_profiles(service_type);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_location ON public.artisan_profiles(location);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_rating ON public.artisan_profiles(rating_average DESC);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_available ON public.artisan_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_reviews_artisan_rating ON public.reviews(artisan_id, rating);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON public.bookings(preferred_date);

-- Create trigger for bookings updated_at
CREATE TRIGGER update_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update artisan rating when review is added
CREATE OR REPLACE FUNCTION public.update_artisan_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.artisan_profiles 
  SET 
    rating_average = (
      SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0)
      FROM public.reviews 
      WHERE artisan_id = NEW.artisan_id
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM public.reviews 
      WHERE artisan_id = NEW.artisan_id
    )
  WHERE user_id = NEW.artisan_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updating ratings
CREATE TRIGGER update_artisan_rating_trigger
AFTER INSERT ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_artisan_rating();