'use client';

import Image from 'next/image';

export function AppLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg border border-white/20">
        <Image 
          src="/icon.png" 
          alt="Atmosphere Weather Logo" 
          width={40} 
          height={40}
          className="object-cover w-full h-full"
          priority
        />
      </div>
      <h1 className="text-xl font-bold tracking-tight text-white hidden md:block">
        Atmosphere
      </h1>
    </div>
  );
}
