import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useTrainingSettings } from '@/hooks/useTrainingSettings';
import type { Equipment } from '@/lib/progression';
import type { Json } from '@/integrations/supabase/types';

const list = (s: string) => s.split(',').map((v) => Number(v.trim())).filter((n) => !isNaN(n) && n > 0);

/** Equipment profile and program start date. Loads are always in lbs. */
export default function EquipmentCard() {
  const { settings, equipment, week, deload, update } = useTrainingSettings();
  const { toast } = useToast();
  const [form, setForm] = useState({ dbMin: '', dbMax: '', dbStep: '', dbFixed: '', bbMax: '', bbStep: '', balls: '', start: '' });

  useEffect(() => {
    if (!settings) return;
    setForm({
      dbMin: String(equipment.dumbbell.min),
      dbMax: String(equipment.dumbbell.max),
      dbStep: String(equipment.dumbbell.step),
      dbFixed: equipment.dumbbell.fixed.join(', '),
      bbMax: String(equipment.barbell.max),
      bbStep: String(equipment.barbell.step),
      balls: equipment.medicine_balls.join(', '),
      start: settings.program_start_date,
    });
  }, [settings, equipment]);

  if (!settings) return null;

  const field = (key: keyof typeof form, label: string, type = 'number') => (
    <div className="space-y-1">
      <Label htmlFor={`eq-${key}`}>{label}</Label>
      <Input id={`eq-${key}`} type={type} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </div>
  );

  const save = async () => {
    const next: Equipment = {
      ...equipment,
      dumbbell: {
        min: Number(form.dbMin) || equipment.dumbbell.min,
        max: Number(form.dbMax) || equipment.dumbbell.max,
        step: Number(form.dbStep) || equipment.dumbbell.step,
        fixed: list(form.dbFixed),
      },
      barbell: { ...equipment.barbell, max: Number(form.bbMax) || equipment.barbell.max, step: Number(form.bbStep) || equipment.barbell.step },
      medicine_balls: list(form.balls),
    };
    try {
      await update({ equipment: next as unknown as Json, program_start_date: form.start || settings.program_start_date });
      toast({ title: 'Equipment saved' });
    } catch (e) {
      toast({ title: 'Could not save', description: (e as Error).message, variant: 'destructive' });
    }
  };

  return (
    <div className="card-intense p-4 space-y-4">
      <div className="flex items-center gap-3">
        <Dumbbell className="w-5 h-5 text-primary" />
        <h2 className="font-display text-lg text-foreground">Equipment</h2>
      </div>
      <p className="text-sm text-muted-foreground">Loads in lbs. Suggested targets never go past these limits. Also on hand: heavy bag and jump rope.</p>
      <div className="grid grid-cols-3 gap-3">
        {field('dbMin', 'Dumbbell min')}
        {field('dbMax', 'Dumbbell max')}
        {field('dbStep', 'Dumbbell step')}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {field('dbFixed', 'Fixed dumbbells', 'text')}
        {field('balls', 'Medicine balls', 'text')}
        {field('bbMax', 'Barbell max')}
        {field('bbStep', 'Barbell step')}
      </div>
      {field('start', 'Program start date', 'date')}
      <p className="text-sm text-muted-foreground">
        Week {week} of your program. {deload ? 'This is a deload week.' : 'Every 6th week is a deload.'}
      </p>
      <Button variant="outline" className="w-full" onClick={save}>Save equipment</Button>
    </div>
  );
}
