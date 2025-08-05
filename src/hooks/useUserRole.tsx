import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

type UserRole = 'customer' | 'artisan' | null;

export const useUserRole = () => {
  const { user } = useAuth();
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('useUserRole: useEffect triggered', { user: !!user });
    
    const fetchUserRole = async () => {
      if (!user) {
        console.log('useUserRole: No user, setting role to null');
        setRole(null);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (!error && data) {
          console.log('useUserRole: Role fetched successfully', data.role);
          setRole(data.role as UserRole);
        } else {
          console.log('useUserRole: No role found or error', { error });
          setRole(null);
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
        setRole(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  const hasRole = (requiredRole: 'customer' | 'artisan') => {
    return role === requiredRole;
  };

  const isCustomer = () => hasRole('customer');
  const isArtisan = () => hasRole('artisan');

  return {
    role,
    loading,
    hasRole,
    isCustomer,
    isArtisan
  };
};