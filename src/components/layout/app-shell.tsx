'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  BookOpen,
  User as UserIcon,
  ChevronDown,
  BrainCircuit,
  Shield,
  Notebook,
  TriangleAlert,
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/lib/types';


const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/resources', icon: BookOpen, label: 'Resources' },
  { href: '/quizzes', icon: BrainCircuit, label: 'Quizzes' },
];

const adminNavItems = [
  { href: '/admin/dashboard', icon: Shield, label: 'Admin' }
]

function AdminBanner() {
    return (
        <div className="sticky top-0 z-20 flex h-8 items-center justify-center bg-destructive/80 px-4 text-sm font-medium text-destructive-foreground">
            <TriangleAlert className="mr-2 h-4 w-4" />
            <p>You are in Admin Mode</p>
        </div>
    );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);

   useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const userDocRef = doc(firestore, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const userProfile = userDocSnap.data() as UserProfile;
            setIsAdmin(userProfile.role === 'admin');
          } else {
            setIsAdmin(false);
          }
        } catch (e) {
            console.error("Error fetching user role:", e);
            setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };
    checkAdminStatus();
  }, [user, firestore]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Sign Out Error',
        description: 'There was a problem signing you out.',
      });
    }
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const isInAdminSection = pathname.startsWith('/admin');

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <span className="text-xl font-headline font-semibold">Intern Companion</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                 <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.href) && item.href !== '/'}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
             {isAdmin && (
              <>
                <SidebarMenuItem>
                  <hr className="my-2" />
                </SidebarMenuItem>
                {adminNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href}>
                    <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                ))}
              </>
            )}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start h-auto p-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user?.photoURL ?? undefined} alt={user?.displayName ?? 'User'} />
                      <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="text-left hidden group-data-[state=expanded]:block">
                      <p className="font-semibold text-sm truncate">{user?.displayName ?? 'Intern'}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </div>
                  <ChevronDown className="ml-auto h-4 w-4 hidden group-data-[state=expanded]:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mb-2 ml-2" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className={cn("flex flex-col flex-1", isAdmin && isInAdminSection && "mt-8")}>
            <header className={cn("sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6", isAdmin && isInAdminSection && 'top-8')}>
            <SidebarTrigger className="md:hidden">
                <Menu />
            </SidebarTrigger>
            <h1 className="text-lg font-headline font-semibold md:text-xl capitalize">
                {pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
            </h1>
            </header>
            <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
        {isAdmin && isInAdminSection && <AdminBanner />}
      </SidebarInset>
    </SidebarProvider>
  );
}
