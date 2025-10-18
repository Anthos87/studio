'use client';

import { useState, useRef } from 'react';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { updateProfile } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc } from 'firebase/firestore';
import { LoaderCircle, User as UserIcon, Mail } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Input } from '@/components/ui/input';

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      toast({
        variant: 'destructive',
        title: 'File too large',
        description: 'Please select an image smaller than 2MB.',
      });
      return;
    }

    setIsUploading(true);
    const storage = getStorage();
    const storageRef = ref(storage, `profile-pictures/${user.uid}`);

    try {
      // Upload file
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Update Firebase Auth profile
      await updateProfile(user, { photoURL: downloadURL });

      // Update Firestore document
      const userDocRef = doc(firestore, 'users', user.uid);
      updateDocumentNonBlocking(userDocRef, { photoURL: downloadURL });

      toast({
        title: 'Profile picture updated',
        description: 'Your new avatar has been saved.',
      });

    } catch (error: any) {
      console.error("Error uploading file: ", error);
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: error.message || 'There was a problem uploading your picture.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">My Profile</CardTitle>
          <CardDescription>View and manage your profile information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="h-24 w-24 cursor-pointer" onClick={handleAvatarClick}>
                <AvatarImage src={user?.photoURL ?? undefined} />
                <AvatarFallback className="text-3xl">
                  {getInitials(user?.displayName)}
                </AvatarFallback>
              </Avatar>
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                  <LoaderCircle className="h-8 w-8 animate-spin text-white" />
                </div>
              )}
               <Input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/gif"
                />
            </div>
            <div className="flex-1 space-y-1">
              <h2 className="text-2xl font-semibold">{user?.displayName}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
               <Button variant="outline" size="sm" onClick={handleAvatarClick} disabled={isUploading}>
                  Change Picture
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
             <div className="flex items-center gap-4 rounded-md border p-4">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Display Name</p>
                    <p className="font-medium">{user?.displayName || 'Not set'}</p>
                </div>
            </div>
             <div className="flex items-center gap-4 rounded-md border p-4">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Email Address</p>
                    <p className="font-medium">{user?.email}</p>
                </div>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
