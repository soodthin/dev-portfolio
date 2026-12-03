'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Locale, PortfolioData } from '@/types/portfolio';
import { portfolioData } from '@/data/portfolio-data';
import { translations, Translations } from '@/lib/i18n';

export interface ToastState {
  id: number;
  message: string;
}

interface PortfolioContextValue {
  lang: Locale;
  setLang: (lang: Locale) => void;
  toggleLang: () => void;
  activeSection: string;
  setActiveSection: (id: string) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  hideToast: () => void;
  data: PortfolioData;
  t: Translations;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const TRACKED_SECTIONS = ['summary', 'experience', 'works', 'skills', 'education', 'contact'];

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Locale>('en');
  const [activeSection, setActiveSection] = useState<string>('summary');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Centralized scroll-spy keeping Header and SectionTracker 100% in sync across all screens
  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + window.scrollY >= docHeight - 24) {
        setActiveSection((prev) => (prev !== 'contact' ? 'contact' : prev));
        return;
      }

      const scrollPosition = window.scrollY + 220;
      for (let i = TRACKED_SECTIONS.length - 1; i >= 0; i--) {
        const id = TRACKED_SECTIONS[i];
        const section = document.getElementById(id);
        if (!section) continue;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        if (scrollPosition >= sectionTop) {
          setActiveSection((prev) => (prev !== id ? id : prev));
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync html lang attribute with active locale
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Initialize lang from localStorage and enforce dark mode
  useEffect(() => {
    try {
      document.documentElement.classList.add('dark');
      const savedLang = localStorage.getItem('soodfolio-lang');
      if (savedLang === 'en' || savedLang === 'vi') {
        setLangState(savedLang);
      }
    } catch {
      // Ignore localStorage access failures in restricted environments
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ id: Date.now(), message });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const setLang = useCallback((newLang: Locale) => {
    setLangState(newLang);
    try {
      localStorage.setItem('soodfolio-lang', newLang);
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'vi' : 'en';
      try {
        localStorage.setItem('soodfolio-lang', next);
      } catch {}
      return next;
    });
  }, []);

  const currentData = useMemo(() => portfolioData[lang], [lang]);
  const currentTranslations = useMemo(() => translations[lang], [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      activeSection,
      setActiveSection,
      toast,
      showToast,
      hideToast,
      data: currentData,
      t: currentTranslations,
    }),
    [
      lang,
      setLang,
      toggleLang,
      activeSection,
      toast,
      showToast,
      hideToast,
      currentData,
      currentTranslations,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
