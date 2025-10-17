import { format } from 'date-fns';
import { Trash2, Smile, Frown, Meh, Sparkles } from 'lucide-react';

import type { Note } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const moodIcons = {
  great: <Sparkles className="h-5 w-5 text-yellow-500" />,
  good: <Smile className="h-5 w-5 text-green-500" />,
  neutral: <Meh className="h-5 w-5 text-blue-500" />,
  bad: <Frown className="h-5 w-5 text-red-500" />,
};

type NoteCardProps = {
  note: Note;
  onDelete: (id: string) => void;
};

export function NoteCard({ note, onDelete }: NoteCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
            {moodIcons[note.mood]}
            <span className="font-semibold capitalize">{note.mood}</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {format(note.createdAt.toDate(), 'MMM d, yyyy')}
        </p>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm whitespace-pre-wrap">{note.content}</p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(note.id)}>
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete note</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
