import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { DEFAULT_EQUIPMENT, type Equipment } from '@/lib/progression';
import { isDeloadWeek, programWeek } from '@/lib/training';
import type { TablesUpdate } from '@/integrations/supabase/types';

export function useTrainingSettings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ['training-settings', user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('training_settings').select('*').eq('user_id', user!.id).maybeSingle();
      if (error) throw error;
      if (data) return data;
      const { data: created, error: insertError } = await supabase
        .from('training_settings').insert({ user_id: user!.id }).select('*').single();
      if (insertError) throw insertError;
      return created;
    },
  });

  const update = useMutation({
    mutationFn: async (patch: TablesUpdate<'training_settings'>) => {
      const { error } = await supabase.from('training_settings').update(patch).eq('user_id', user!.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const settings = query.data ?? null;
  const equipment = useMemo<Equipment>(() => {
    const e = (settings?.equipment ?? {}) as Partial<Equipment>;
    return {
      ...DEFAULT_EQUIPMENT,
      ...e,
      dumbbell: { ...DEFAULT_EQUIPMENT.dumbbell, ...(e.dumbbell ?? {}) },
      barbell: { ...DEFAULT_EQUIPMENT.barbell, ...(e.barbell ?? {}) },
    };
  }, [settings?.equipment]);

  const week = settings ? programWeek(settings.program_start_date) : 1;

  return {
    settings,
    equipment,
    week,
    deload: settings ? isDeloadWeek(week) : false,
    loading: query.isLoading,
    error: query.error,
    update: update.mutateAsync,
  };
}
