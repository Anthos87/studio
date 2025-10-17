'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, BookMarked, LoaderCircle } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { suggestRelevantResources } from '@/ai/flows/suggest-relevant-resources';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-provider';

export function SuggestedResources() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    const getSuggestions = async () => {
      setLoading(true);
      try {
        // In a real app, this data would be dynamic based on user actions.
        const result = await suggestRelevantResources({
          recentActivity: 'Completed tasks on "React Best Practices" and viewed articles on "State Management".',
          currentTasks: 'Working on a new feature that uses advanced React hooks and context API.',
        });
        setSuggestions(result);
      } catch (error) {
        console.error('Failed to get suggestions:', error);
        // Silently fail, or show a toast
      } finally {
        setLoading(false);
      }
    };

    getSuggestions();
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">AI Suggested Resources</CardTitle>
        <BookMarked className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
            <div className="space-y-3 pt-2">
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-4/5" />
            </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Based on your activity, {userProfile?.displayName?.split(' ')[0] || 'you'} might like these:</p>
            <ul className="space-y-2">
              {suggestions.slice(0, 3).map((suggestion, index) => (
                <li key={index} className="flex items-center text-sm font-medium">
                  <ArrowRight className="h-4 w-4 mr-2 text-primary" />
                  {suggestion}
                </li>
              ))}
            </ul>
             <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                <Link href="/resources">
                    Explore All Resources
                </Link>
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No suggestions at this time.</p>
        )}
      </CardContent>
    </Card>
  );
}
