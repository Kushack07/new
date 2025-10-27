import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-8 w-8', className)}
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'hsl(var(--accent))', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <path
        fill="url(#grad1)"
        d="M50,10 C77.61,10 100,32.39 100,60 C100,87.61 77.61,110 50,110 C22.39,110 0,87.61 0,60 C0,32.39 22.39,10 50,10 Z M50,20 C27.91,20 10,37.91 10,60 C10,82.09 27.91,100 50,100 C72.09,100 90,82.09 90,60 C90,37.91 72.09,20 50,20 Z"
        transform="rotate(45 50 60)"
      />
      <path
        fill="url(#grad1)"
        d="M50,25 C69.33,25 85,40.67 85,60 C85,79.33 69.33,95 50,95 C30.67,95 15,79.33 15,60 C15,40.67 30.67,25 50,25 Z M50,35 C36.19,35 25,46.19 25,60 C25,73.81 36.19,85 50,85 C63.81,85 75,73.81 75,60 C75,46.19 63.81,35 50,35 Z"
        transform="rotate(-45 50 60)"
      />
    </svg>
  );
}
