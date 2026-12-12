import { motion } from 'framer-motion';
import { Trash2, Edit, Timer, Hand, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useWeightUnit } from '@/hooks/useWeightUnit';
import { normalizeVideoUrl } from '@/lib/videoLink';

interface Exercise {
  id: string;
  name: string;
  starting_weight: number;
  current_weight: number;
  sets: number;
  weight_increment: number;
  workout_type: string;
  duration_seconds: number;
  rest_seconds: number;
  video_url?: string | null;
}

interface ExerciseCardProps {
  exercise: Exercise;
  onEdit?: (exercise: Exercise) => void;
  onDelete?: (id: string) => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (exercise: Exercise) => void;
}

export default function ExerciseCard({
  exercise,
  onEdit,
  onDelete,
  selectable,
  selected,
  onSelect,
}: ExerciseCardProps) {
  const { formatWeight } = useWeightUnit();
  const videoUrl = normalizeVideoUrl(exercise.video_url);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileTap={selectable ? { scale: 0.98 } : undefined}
      onClick={() => selectable && onSelect?.(exercise)}
      className={cn(
        'card-intense p-4 cursor-pointer transition-all duration-200',
        selected && 'ring-2 ring-primary bg-primary/10',
        selectable && 'hover:bg-secondary/50'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-display text-lg text-foreground">{exercise.name}</h3>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="font-semibold text-primary">
              {formatWeight(exercise.current_weight)}
            </span>
            <span>{exercise.sets} sets</span>
            <div className="flex items-center gap-1">
              {exercise.workout_type === 'timed' ? (
                <>
                  <Timer className="w-4 h-4" />
                  <span>{exercise.duration_seconds}s</span>
                </>
              ) : (
                <>
                  <Hand className="w-4 h-4" />
                  <span>Manual</span>
                </>
              )}
            </div>
          </div>
          {videoUrl && (
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${exercise.name} video (opens in a new tab)`}
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-2 mt-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              Watch video
            </a>
          )}
        </div>
        
        {(onEdit || onDelete) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(exercise);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(exercise.id);
                }}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
