import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useWeightUnit } from '@/hooks/useWeightUnit';
import { useTrainingSettings } from '@/hooks/useTrainingSettings';
import { supabase } from '@/integrations/supabase/client';
import { dateKey, proteinTarget } from '@/lib/training';

const MEALS = ['Meal 1', 'Meal 2', 'Meal 3', 'Meal 4'];

function ProgressRing({ value, target }: { value: number; target: number | null }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const pct = target ? Math.min(1, value / target) : 0;
  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="12" />
        <circle
          cx="80" cy="80" r={r} fill="none" stroke="hsl(var(--primary))" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-display text-primary" data-testid="protein-total">{value} g</span>
        <span className="text-sm text-muted-foreground">{target ? `of ${target} g` : 'set a goal weight'}</span>
      </div>
    </div>
  );
}

export default function Nutrition() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { unit, convertWeight, convertToLbs } = useWeightUnit();
  const { settings, update } = useTrainingSettings();
  const queryClient = useQueryClient();
  const today = dateKey();
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const [meals, setMeals] = useState<string[]>(['', '', '', '']);
  const [creatine, setCreatine] = useState(false);
  const [goal, setGoal] = useState('');
  const [perLb, setPerLb] = useState('0.8');

  const { data: day, isLoading, error } = useQuery({
    queryKey: ['nutrition-day', user?.id, today],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nutrition_days').select('*').eq('user_id', user!.id).eq('entry_date', today).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (day === undefined) return;
    setMeals(MEALS.map((_, i) => (day?.protein_meals?.[i] ? String(day.protein_meals[i]) : '')));
    setCreatine(!!day?.creatine_taken);
  }, [day]);

  useEffect(() => {
    if (!settings) return;
    setGoal(settings.goal_weight_lbs != null ? String(convertWeight(Number(settings.goal_weight_lbs))) : '');
    setPerLb(String(settings.protein_per_lb));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, unit]);

  const grams = meals.map((m) => Math.max(0, Math.round(Number(m) || 0)));
  const total = grams.reduce((a, b) => a + b, 0);
  const target = proteinTarget(Number(settings?.protein_per_lb ?? 0.8), settings?.goal_weight_lbs == null ? null : Number(settings.goal_weight_lbs));

  const save = useMutation({
    // Saves run one after another so a later change can never be overwritten by an earlier one.
    mutationFn: (next: { grams: number[]; creatine: boolean }) => {
      const run = async () => {
        const { error } = await supabase.from('nutrition_days').upsert(
          { user_id: user!.id, entry_date: today, protein_meals: next.grams, creatine_taken: next.creatine },
          { onConflict: 'user_id,entry_date' },
        );
        if (error) throw error;
      };
      const result = saveQueue.current.then(run);
      saveQueue.current = result.catch(() => {});
      return result;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['nutrition-day', user?.id, today] }),
    onError: (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' }),
  });

  const saveGoal = async () => {
    const g = Number(goal);
    const p = Number(perLb);
    if (!g || g <= 0 || !p || p <= 0) {
      toast({ title: 'Enter a goal weight and protein per lb', variant: 'destructive' });
      return;
    }
    try {
      await update({ goal_weight_lbs: convertToLbs(g), protein_per_lb: p });
      toast({ title: 'Protein target updated' });
    } catch (e) {
      toast({ title: 'Could not save', description: (e as Error).message, variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <Header title="Nutrition" />
      <main className="px-4 py-6 max-w-2xl mx-auto space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : error ? (
          <p className="text-destructive text-center py-12">Could not load today's nutrition.</p>
        ) : (
          <>
            <div className="card-intense p-6">
              <h2 className="font-display text-lg text-foreground text-center mb-4">Protein today</h2>
              <ProgressRing value={total} target={target} />
              {target !== null && (
                <p className="text-center text-sm text-muted-foreground mt-3">
                  {total >= target ? 'Target reached.' : `${target - total} g to go`}
                </p>
              )}
            </div>

            <div className="card-intense p-4 space-y-3">
              {MEALS.map((label, i) => (
                <div key={label} className="flex items-center gap-3">
                  <Label htmlFor={`meal-${i}`} className="flex-1 text-base">{label}</Label>
                  <Input
                    id={`meal-${i}`}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder="0"
                    className="w-24 text-right"
                    value={meals[i]}
                    onChange={(e) => setMeals((prev) => prev.map((m, j) => (j === i ? e.target.value : m)))}
                    onBlur={() => save.mutate({ grams, creatine })}
                  />
                  <span className="text-sm text-muted-foreground w-4">g</span>
                </div>
              ))}
              <div className="flex items-center gap-3 pt-3 border-t border-border">
                <Checkbox
                  id="creatine"
                  checked={creatine}
                  onCheckedChange={(v) => {
                    const next = v === true;
                    setCreatine(next);
                    save.mutate({ grams, creatine: next });
                  }}
                />
                <Label htmlFor="creatine" className="text-base">Creatine taken today</Label>
              </div>
            </div>

            <div className="card-intense p-4 space-y-3">
              <h2 className="font-display text-lg text-foreground">Daily target</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="goal-weight">Goal weight ({unit})</Label>
                  <Input id="goal-weight" type="number" step="0.5" inputMode="decimal" value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="per-lb">Protein (g per lb)</Label>
                  <Input id="per-lb" type="number" step="0.05" inputMode="decimal" value={perLb} onChange={(e) => setPerLb(e.target.value)} />
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={saveGoal}>Save target</Button>
            </div>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
