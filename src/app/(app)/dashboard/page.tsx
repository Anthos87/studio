'use client';

import { useUser } from '@/firebase';
import { MotivationalQuote } from '@/components/dashboard/motivational-quote';
import { TaskList } from '@/components/dashboard/task-list';
import { SuggestedResources } from '@/components/dashboard/suggested-resources';

export default function DashboardPage() {
  const { user } = useUser();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold font-headline tracking-tight">
          {getGreeting()}, {user?.displayName?.split(' ')[0] || 'Intern'}!
        </h2>
        <p className="text-muted-foreground">
          Here&apos;s your overview for today.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <TaskList />
        <div className="space-y-6">
          <MotivationalQuote />
          <SuggestedResources />
        </div>
      </div>
    </div>
  );
}
