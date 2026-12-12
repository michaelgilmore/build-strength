ALTER TABLE public.exercises
  ADD COLUMN equipment text,
  ADD COLUMN max_load numeric,
  ADD COLUMN rep_min integer NOT NULL DEFAULT 8,
  ADD COLUMN rep_max integer NOT NULL DEFAULT 12,
  ADD COLUMN is_compound boolean NOT NULL DEFAULT false,
  ADD COLUMN notes text,
  ADD COLUMN active_technique text,
  ADD COLUMN angle_note text,
  ADD COLUMN form_cues text[] NOT NULL DEFAULT '{}';

UPDATE public.exercises SET rep_min = reps, rep_max = reps + 2 WHERE reps IS NOT NULL;

ALTER TABLE public.workout_logs
  ADD COLUMN rir integer CHECK (rir BETWEEN 0 AND 4),
  ADD COLUMN technique text;

ALTER TABLE public.routine_days
  ADD COLUMN superset_group text,
  ADD COLUMN circuit text;

CREATE TABLE public.training_settings (
  user_id uuid PRIMARY KEY,
  equipment jsonb NOT NULL DEFAULT '{"dumbbell":{"min":5,"max":25,"step":2.5,"fixed":[35]},"barbell":{"min":45,"max":130,"step":5},"medicine_balls":[10,30],"heavy_bag":true,"jump_rope":true}'::jsonb,
  protein_per_lb numeric NOT NULL DEFAULT 0.8,
  goal_weight_lbs numeric,
  height_in numeric,
  program_start_date date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_settings TO authenticated;
GRANT ALL ON public.training_settings TO service_role;
ALTER TABLE public.training_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own training settings select" ON public.training_settings FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own training settings insert" ON public.training_settings FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own training settings update" ON public.training_settings FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own training settings delete" ON public.training_settings FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE TRIGGER training_settings_updated_at BEFORE UPDATE ON public.training_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.body_measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  measured_on date NOT NULL DEFAULT current_date,
  body_weight_lbs numeric,
  arm_in numeric,
  waist_in numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, measured_on)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.body_measurements TO authenticated;
GRANT ALL ON public.body_measurements TO service_role;
ALTER TABLE public.body_measurements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own body measurements select" ON public.body_measurements FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own body measurements insert" ON public.body_measurements FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own body measurements update" ON public.body_measurements FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own body measurements delete" ON public.body_measurements FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE TRIGGER body_measurements_updated_at BEFORE UPDATE ON public.body_measurements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.nutrition_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entry_date date NOT NULL DEFAULT current_date,
  protein_meals integer[] NOT NULL DEFAULT '{0,0,0,0}',
  creatine_taken boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, entry_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nutrition_days TO authenticated;
GRANT ALL ON public.nutrition_days TO service_role;
ALTER TABLE public.nutrition_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own nutrition days select" ON public.nutrition_days FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own nutrition days insert" ON public.nutrition_days FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own nutrition days update" ON public.nutrition_days FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own nutrition days delete" ON public.nutrition_days FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE TRIGGER nutrition_days_updated_at BEFORE UPDATE ON public.nutrition_days FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();