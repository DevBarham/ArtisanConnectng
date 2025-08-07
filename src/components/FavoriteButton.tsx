import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface FavoriteButtonProps {
  artisanId: string;
  className?: string;
}

export const FavoriteButton = ({ artisanId, className }: FavoriteButtonProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      checkFavoriteStatus();
    }
  }, [user, artisanId]);

  const checkFavoriteStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('customer_favorites')
        .select('id')
        .eq('customer_id', user.id)
        .eq('artisan_id', artisanId)
        .single();

      setIsFavorite(!!data);
    } catch (error) {
      // Not favorited
      setIsFavorite(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast({
        title: "Join as Customer",
        description: "Sign up to save your favorite artisans for easy access.",
        variant: "default",
      });
      return;
    }

    setLoading(true);

    try {
      if (isFavorite) {
        // Remove from favorites
        const { error } = await supabase
          .from('customer_favorites')
          .delete()
          .eq('customer_id', user.id)
          .eq('artisan_id', artisanId);

        if (error) throw error;

        setIsFavorite(false);
        toast({
          title: "Removed from favorites",
          description: "Artisan removed from your favorites.",
        });
      } else {
        // Add to favorites
        const { error } = await supabase
          .from('customer_favorites')
          .insert({
            customer_id: user.id,
            artisan_id: artisanId
          });

        if (error) throw error;

        setIsFavorite(true);
        toast({
          title: "Added to favorites",
          description: "Artisan added to your favorites.",
        });
      }
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      toast({
        title: "Error",
        description: "Failed to update favorites. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleFavorite}
      disabled={loading}
      className={className}
    >
      <Heart
        className={`h-4 w-4 ${
          isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'
        }`}
      />
    </Button>
  );
};