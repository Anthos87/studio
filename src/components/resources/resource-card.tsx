import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Resource } from '@/lib/types';
import { ArrowUpRight, Video, FileText, Book, GraduationCap } from 'lucide-react';
import { Button } from '../ui/button';

const typeIcons = {
  video: <Video className="h-4 w-4" />,
  article: <FileText className="h-4 w-4" />,
  document: <Book className="h-4 w-4" />,
  course: <GraduationCap className="h-4 w-4" />,
};

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-headline mb-2">{resource.title}</CardTitle>
             <Badge variant="secondary" className="capitalize shrink-0 ml-2">
                {typeIcons[resource.type]}
                <span className="ml-1.5">{resource.type}</span>
            </Badge>
        </div>
        <CardDescription>Topic: {resource.topic}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow" />
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          <Link href={resource.url} target="_blank" rel="noopener noreferrer">
            Open Resource
            <ArrowUpRight className="h-4 w-4 ml-2" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
