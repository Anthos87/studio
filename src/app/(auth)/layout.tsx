import Image from 'next/image';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background">
       <div className="absolute inset-0 -z-10">
        <Image
          src="https://picsum.photos/seed/auth-bg/1920/1080"
          alt="Abstract background"
          fill
          style={{ objectFit: 'cover' }}
          className="opacity-20"
          data-ai-hint="abstract background"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background via-transparent to-background" />
      </div>
      <div className="w-full max-w-md p-4">{children}</div>
    </div>
  );
}
