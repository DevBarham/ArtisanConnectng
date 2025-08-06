-- Fix function search path security issue
CREATE OR REPLACE FUNCTION public.update_artisan_rating()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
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
$$;