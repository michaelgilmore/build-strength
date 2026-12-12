import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Loader2 } from 'lucide-react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useWeightUnit } from '@/hooks/useWeightUnit';
import { useTrainingSettings } from '@/hooks/useTrainingSettings';
import { supabase } from '@/integrations/supabase/client';
import { dateKey, sevenDayAverage, waistToHeight } from '@/lib/training';

const num = (v: string) => (v.trim() === '' || isNaN(Number(v)) ? null : Number(v));
const shortDate = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

function Chart({ title, data, unit }: { title: string; data: { date: string; value: number }[]; unit: string }) {
  return (
    <div className="card-intense p-4">
      <h3 className="font-display text-lg text-foreground mb-3">{title}</h3>
      {data.length < 2 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">Log at least two days to see the trend.</p>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tickFormatter={shortDate} stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis domain={['auto', 'auto']} stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
                formatter={(v: number) => [`${v} ${unit}`, title]}
              />
              <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default function Body() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { unit, convertWeight, convertToLbs } = useWeightUnit();
  const { settings, update } = useTrainingSettings();
  const queryClient = useQueryClient();

  const [date, setDate] = useState(dateKey());
  const [weight, setWeight] = useState('');
  const [arm, setArm] = useState('');
  const [waist, setWaist] = useState('');
  const [height, setHeight] = useState('');

  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ['body-measurements', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('body_measurements').select('*').eq('user_id', user!.id).order('measured_on');
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const row = rows.find((r) => r.measured_on === date);
    setWeight(row?.body_weight_lbs != null ? String(convertWeight(Number(row.body_weight_lbs))) : '');
    setArm(row?.arm_in != null ? String(row.arm_in) : '');
    setWaist(row?.waist_in != null ? String(row.waist_in) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, date, unit]);

  useEffect(() => {
    setHeight(settings?.height_in != null ? String(settings.height_in) : '');
  }, [settings?.height_in]);

  const save = useMutation({
    mutationFn: async () => {
      const w = num(weight);
      const { error } = await supabase.from('body_measurements').upsert(
        {
          user_id: user!.id,
          measured_on: date,
          body_weight_lbs: w === null ? null : convertToLbs(w),
          arm_in: num(arm),
          waist_in: num(waist),
        },
        { onConflict: 'user_id,measured_on' },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['body-measurements', user?.id] });
      toast({ title: 'Measurements saved' });
    },
    onError: (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' }),
  });

  const series = (field: 'body_weight_lbs' | 'arm_in' | 'waist_in', convert = (n: number) => n) =>
    rows.filter((r) => r[field] != null).map((r) => ({ date: r.measured_on, value: convert(Number(r[field])) }));

  const weightSeries = series('body_weight_lbs', convertWeight);
  const avgLbs = sevenDayAverage(rows.map((r) => ({ date: r.measured_on, value: r.body_weight_lbs == null ? null : Number(r.body_weight_lbs) })), dateKey());
  const latest = (field: 'arm_in' | 'waist_in') => {
    const withValue = rows.filter((r) => r[field] != null);
    return withValue.length ? Number(withValue[withValue.length - 1][field]) : null;
  };
  const ratio = waistToHeight(latest('waist_in'), settings?.height_in == null ? null : Number(settings.height_in));

  const stats = [
    { label: '7-day avg weight', value: avgLbs === null ? '—' : `${convertWeight(avgLbs)} ${unit}` },
    { label: 'Flexed arm', value: latest('arm_in') === null ? '—' : `${latest('arm_in')} in` },
    { label: 'Waist at navel', value: latest('waist_in') === null ? '—' : `${latest('waist_in')} in` },
    { label: 'Waist-to-height', value: ratio === null ? '—' : ratio.toFixed(2) },
  ];

  return (
    <div className="min-h-screen pb-20">
      <Header title="Body" />
      <main className="px-4 py-6 max-w-2xl mx-auto space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : error ? (
          <p className="text-destructive text-center py-12">Could not load your measurements.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="card-intense p-4">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-display text-primary">{s.value}</p>
                </div>
              ))}
            </div>
            {ratio === null && (
              <p className="text-xs text-muted-foreground">Add your height and a waist measurement to see your waist-to-height ratio.</p>
            )}

            <form
              className="card-intense p-4 space-y-4"
              onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
            >
              <h2 className="font-display text-lg text-foreground">Log measurements</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="body-date">Date</Label>
                  <Input id="body-date" type="date" value={date} max={dateKey()} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="body-weight">Body weight ({unit})</Label>
                  <Input id="body-weight" type="number" step="0.1" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="body-arm">Flexed arm (in)</Label>
                  <Input id="body-arm" type="number" step="0.1" inputMode="decimal" value={arm} onChange={(e) => setArm(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="body-waist">Waist at navel (in)</Label>
                  <Input id="body-waist" type="number" step="0.1" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} />
                </div>
              </div>
              <Button type="submit" variant="fire" className="w-full" disabled={save.isPending}>
                {save.isPending ? 'Saving...' : 'Save measurements'}
              </Button>
            </form>

            <div className="card-intense p-4 flex items-end gap-3">
              <div className="space-y-1 flex-1">
                <Label htmlFor="body-height">Height (in)</Label>
                <Input id="body-height" type="number" step="0.5" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
              </div>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await update({ height_in: num(height) });
                    toast({ title: 'Height saved' });
                  } catch (e) {
                    toast({ title: 'Could not save height', description: (e as Error).message, variant: 'destructive' });
                  }
                }}
              >
                Save height
              </Button>
            </div>

            <Chart title="Body weight" data={weightSeries} unit={unit} />
            <Chart title="Flexed arm" data={series('arm_in')} unit="in" />
            <Chart title="Waist at navel" data={series('waist_in')} unit="in" />
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
