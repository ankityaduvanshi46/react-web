import React, { useState, useEffect } from 'react';

export const Preloader = () => {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-resort-50 transition-opacity duration-500 ease-out ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 border-resort-300/40 border-dashed animate-spin-slow" />
        <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full border-2 border-resort-500/60 animate-pulse-glow" />
        <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden shadow-2xl border-4 border-white bg-white flex items-center justify-center transform transition-transform animate-scaleUp">
          <img
            src="/assets/logo.jpg"
            alt="Vashudhara Resort Logo"
            className="w-full h-full object-contain rounded-full"
            style={{ mixBlendMode: 'multiply', background: 'white' }}
          />
        </div>
      </div>
      <div className="mt-8 text-center">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-wide">
          Vashudhara Resort & Cottages
        </h2>
        <p className="text-xs sm:text-sm uppercase tracking-widest text-resort-600 font-semibold mt-1">
          Bhedaghat · Jabalpur
        </p>
      </div>
    </div>
  );
};
