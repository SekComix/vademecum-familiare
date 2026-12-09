import React, { useState, useEffect } from 'react';

export const ScrollToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      setIsVisible(scrollTop >= 300);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Torna su"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      title="Torna su"
      className={`fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[60] w-[44px] h-[44px] sm:w-[50px] sm:h-[50px] rounded-full bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-amber-400 border border-amber-500/40 shadow-xl flex items-center justify-center transition-opacity duration-300 cursor-pointer print:hidden focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
        isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 sm:w-6 sm:h-6"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
};
