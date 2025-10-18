'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Users,
  BookCopy,
  GraduationCap,
  PlusCircle,
  Home,
  Tags,
  LayoutGrid,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

const adminNavItems = [
  { href: '/admin/dashboard', icon: LayoutGrid, label: 'Dashboard' },
  { href: '/admin/quizzes', icon: GraduationCap, label: 'Quizzes' },
  { href: '/admin/resources', icon: BookCopy, label: 'Resources' },
  { href: '/admin/categories', icon: Tags, label: 'Categories' },
];

const secondaryNavItems = [
  { href: '/admin/quizzes/new', icon: PlusCircle, label: 'New Quiz' },
  { href: '/admin/resources/new', icon: PlusCircle, label: 'New Resource' },
  { href: '/admin/categories/new', icon: PlusCircle, label: 'New Category' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-6">
             <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Home className="h-6 w-6" />
              <span>Back to App</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-4 text-sm font-medium">
              {adminNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname === item.href && 'bg-muted text-primary'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
               <hr className="my-4" />
               <h3 className="px-3 py-2 text-xs font-semibold text-muted-foreground/80 uppercase tracking-wider">Create</h3>
                 {secondaryNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname === item.href && 'bg-muted text-primary'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
