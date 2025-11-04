import { cn } from '@/lib/utils';
import React from 'react';

export const BandageIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14.121 14.121a3 3 0 1 0-4.242-4.242l.53-.53a3 3 0 0 0-4.243-4.243l-1.06 1.06a3 3 0 0 0 0 4.242l4.242 4.242" />
    <path d="M9.879 9.879a3 3 0 1 0 4.242 4.242l-.53.53a3 3 0 0 0 4.243 4.243l1.06-1.06a3 3 0 0 0 0-4.242l-4.242-4.242" />
    <path d="m15 9-1-1" />
    <path d="m10 14-1-1" />
    <path d="m18 6-1-1" />
    <path d="m6 18-1-1" />
  </svg>
);


export const MoonZzzIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
     {...props}
     xmlns="http://www.w3.org/2000/svg" 
     width="24" 
     height="24" 
     viewBox="0 0 24 24" 
     fill="none" 
     stroke="currentColor" 
     strokeWidth="2" 
     strokeLinecap="round" 
     strokeLinejoin="round"
    >
        <path d="M12 3a9 9 0 0 0 9 9c0 1.44-.34 2.8-.93 4.07" />
        <path d="M12 3a9 9 0 0 1 0 18A9 9 0 0 1 3.93 7.93" />
        <path d="M17 16a2 2 0 1 1-4 0" />
        <path d="M15 12h.01" />
        <path d="M19 12h.01" />
    </svg>
);

export const RaccoonIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M13 13.1a3 3 0 0 0-4-3.8" />
    <path d="M11 11.2a3 3 0 0 0-3.8 4" />
    <path d="M22 17a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2V7a2 2 0 0 0-2-2h-1a2 2 0 0 1-2-2V2" />
    <path d="M15 19v-4a2 2 0 0 0-2-2H9.5a2.5 2.5 0 0 1 0-5H11a2 2 0 0 1 2-2V3.5" />
    <path d="M18 19v-4a2 2 0 0 0-2-2h-1a2 2 0 0 1 0-4h2a2 2 0 0 1 2 2v1" />
    <path d="M2.5 10.5a2.5 2.5 0 1 1 0-5" />
    <path d="M7 10.2v-.1" />
    <path d="M5 8.7a2.5 2.5 0 1 0-5 0" />
  </svg>
);


export const RaccuIconAnimated: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
  >
    <style>
      {`
        .body-breathing {
          animation: breathing 4s ease-in-out infinite;
        }
        @keyframes breathing {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        .eye-blink {
            animation: blink 5s ease-in-out infinite;
            transform-origin: center;
        }
        @keyframes blink {
            0%, 90%, 100% { transform: scaleY(1); }
            95% { transform: scaleY(0.1); }
        }
      `}
    </style>
    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5">
        <g transform="translate(0, 2)" className="body-breathing" style={{ transformOrigin: '24px 30px' }}>
            {/* Tail */}
            <path d="M42 34c-6 0-8-4-12-4s-6 4-12 4" fill="#6B7280" stroke="#6B7280"/>
            <path d="M42 34c-6 0-8-4-12-4s-6 4-12 4" strokeDasharray="3 4" stroke="white" strokeWidth="2"/>
            <path d="M42,34 C43,33 44,31 44,29 C44,27 43,25 42,24" fill="none" />
            
            {/* Body */}
            <path d="M30,34 C28,26 30,16 36,14 C42,12 44,20 42,28 C40,36 32,38 30,34Z" fill="#9CA3AF" stroke="#9CA3AF" />
            
            {/* Head */}
            <circle cx="24" cy="24" r="12" fill="#D1D5DB" stroke="#D1D5DB" />
            
            {/* Face Markings */}
            <path d="M28,22 a5,5 0 0 0-8,0" fill="#4B5563" stroke="#4B5563" />
            <path d="M29,24 a4,3 0 0 1-10,0" fill="white" stroke="white"/>

            {/* Ears */}
            <path className="ear-left" d="M15,18 a4,4 0 0 1 4,-4" fill="#4B5563" stroke="#4B5563"/>
            <path className="ear-right" d="M33,18 a4,4 0 0 0-4,-4" fill="#4B5563" stroke="#4B5563"/>

            {/* Eyes */}
            <g className="eye-blink">
                <circle cx="21" cy="24" r="1.5" fill="black" stroke="black" />
                <circle cx="27" cy="24" r="1.5" fill="black" stroke="black" />
            </g>
            
            {/* Nose */}
            <path d="M24,28 a1,1 0 0 1 0,-2 a1,1 0 0 1 0,2" fill="black" stroke="black"/>
        </g>
    </g>
  </svg>
);
