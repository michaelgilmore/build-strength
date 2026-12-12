import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Search } from 'lucide-react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { VOLUME_BAND, VOLUME_GROUPS, startOfWeek, volumeStatus, weeklyVolume } from '@/lib/training';
import { cn } from '@/lib/utils';

export default function Learn() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const weekStart = startOfWeek();

  const { data: exercises = [], isLoading, error } = useQuery({
    queryKey: ['learn-exercises', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('exercises').select('id, name, muscles, angle_note, form_cues').eq('user_id', user!.id).order('name');
      if (error) throw error;
      return data;
    },
  });

  const { data: logs = [], error: logsError } = useQuery({
    queryKey: ['week-logs', user?.id, weekStart.toISOString()],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workout_logs').select('exercise_id, rir, workout_type')
        .eq('user_id', user!.id).gte('completed_at', weekStart.toISOString());
      if (error) throw error;
      return data;
    },
  });

  const primary = new Map(exercises.map((e) => [e.id, e.muscles?.[0] ?? null]));
  const volume = weeklyVolume(
    logs.filter((l) => l.workout_type !== 'timed').map((l) => ({ muscle: l.exercise_id ? primary.get(l.exercise_id) ?? null : null, rir: l.rir })),
  );
  const scale = 25;
  const cards = exercises.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen pb-20">
      <Header title="Learn" />
      <main className="px-4 py-6 max-w-2xl mx-auto">
        <Tabs defaultValue="cards">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="cards">Exercise cards</TabsTrigger>
            <TabsTrigger value="volume">Weekly volume</TabsTrigger>
          </TabsList>

          <TabsContent value="cards" className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search exercises..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            {isLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : error ? (
              <p className="text-destructive text-center py-12">Could not load your exercises.</p>
            ) : cards.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No exercises found.</p>
            ) : (
              cards.map((e) => (
                <article key={e.id} className="card-intense p-4 space-y-2">
                  <h3 className="font-display text-xl text-gradient-fire">{e.name}</h3>
                  <p className="text-sm">
                    <span className="text-muted-foreground">Muscle worked: </span>
                    <span className="text-foreground">{e.muscles?.length ? e.muscles.join(', ') : 'Not set'}</span>
                  </p>
                  {e.angle_note ? (
                    <p className="text-sm text-muted-foreground">
                      <span className="text-foreground font-medium">Why the angle matters: </span>{e.angle_note}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">No angle note or form cues yet. Add them by editing this exercise.</p>
                  )}
                  {e.form_cues?.length > 0 && (
                    <ul className="text-sm text-foreground list-disc pl-5 space-y-1">
                      {e.form_cues.map((cue) => <li key={cue}>{cue}</li>)}
                    </ul>
                  )}
                </article>
              ))
            )}
          </TabsContent>

          <TabsContent value="volume">
            <div className="card-intense p-4 space-y-4">
              <div>
                <h2 className="font-display text-lg text-foreground">Hard sets this week</h2>
                <p className="text-xs text-muted-foreground">
                  Sets since Monday logged with 3 or fewer reps in reserve, counted for each exercise's main muscle.
                  Aim for {VOLUME_BAND.min}–{VOLUME_BAND.max} per group.
                </p>
              </div>
              {logsError && <p className="text-destructive text-sm">Could not load this week's sets.</p>}
              {VOLUME_GROUPS.map((group) => {
                const count = volume[group];
                const status = volumeStatus(count);
                return (
                  <div key={group} data-testid={`volume-${group}`}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-foreground font-medium">{group}</span>
                      <span className={cn(status === 'in' ? 'text-success' : status === 'above' ? 'text-destructive' : 'text-muted-foreground')}>
                        {count} sets · {status === 'in' ? 'in range' : status === 'above' ? 'above range' : 'below range'}
                      </span>
                    </div>
                    <div className="relative h-3 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="absolute inset-y-0 bg-success/25"
                        style={{ left: `${(VOLUME_BAND.min / scale) * 100}%`, width: `${((VOLUME_BAND.max - VOLUME_BAND.min) / scale) * 100}%` }}
                      />
                      <div
                        className={cn('absolute inset-y-0 left-0 rounded-full', status === 'in' ? 'bg-success' : status === 'above' ? 'bg-destructive' : 'bg-primary')}
                        style={{ width: `${Math.min(100, (count / scale) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav />
    </div>
  );
}
