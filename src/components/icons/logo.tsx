import { cn } from '@/lib/utils';
import Image from 'next/image';

export function Logo({ className }: { className?: string }) {
  return (
    <Image 
        src="https://storage.googleapis.com/project-prophet-prod/sentiheal-logo-icon.png" 
        alt="SentiHeal Logo"
        width={32}
        height={32}
        className={cn('h-8 w-8', className)}
    />
  );
}
