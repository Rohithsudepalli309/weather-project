export function WeatherSkeleton() {
  return (
    <div className="w-full h-full flex flex-col p-4 md:p-8 animate-pulse">
      
      {/* Header Placeholder */}
      <div className="flex justify-between items-center mb-8">
        <div className="w-full max-w-md h-12 bg-white/10 rounded-2xl" />
        <div className="w-12 h-12 bg-white/10 rounded-full ml-4" />
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        
        {/* Left Col: Current Weather Card */}
        {/* Simulating the tall card */}
        <div className="lg:col-span-1 flex flex-col justify-center">
             <div className="w-full h-[500px] bg-white/5 rounded-3xl border border-white/5" />
        </div>

        {/* Right Col: Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Hourly Graph */}
          <div className="w-full h-48 bg-white/5 rounded-3xl border border-white/5" />
          
          {/* Daily Forecast */}
          <div className="w-full h-80 bg-white/5 rounded-3xl border border-white/5" />
          
          {/* Widgets Grid (First row of 2) */}
          <div className="grid grid-cols-2 gap-4">
             <div className="h-40 bg-white/5 rounded-3xl border border-white/5" />
             <div className="h-40 bg-white/5 rounded-3xl border border-white/5" />
          </div>
        </div>
      </div>
    </div>
  );
}
