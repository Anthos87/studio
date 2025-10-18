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
import { ArrowUpRight, Video, FileText, Book, Link2, BookCopy } from 'lucide-react';
import { Button } from '../ui/button';

const typeIcons: {[key: string]: React.ReactElement} = {
  video: <Video className="h-4 w-4" />,
  article: <FileText className="h-4 w-4" />,
  document: <BookCopy className="h-4 w-4" />,
  link: <Link2 className="h-4 w-4" />,
};

export function ResourceCard({ resource, categoryName }: { resource: Resource, categoryName?: string }) {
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
        {categoryName && <CardDescription>Category: {categoryName}</CardDescription>}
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
