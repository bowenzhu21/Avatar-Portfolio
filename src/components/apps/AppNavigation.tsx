"use client";

import { createContext, useContext, type ReactNode } from "react";

export const AppNavigationContext = createContext<{ title: string; onBack: () => void } | null>(null);

export function AppHeader({ title, trailing }: { title: string; trailing?: ReactNode }) {
  const navigation = useContext(AppNavigationContext);
  return (
    <header className="app-header">
      {navigation ? (
        <button type="button" onClick={navigation.onBack} aria-label={`Back to ${navigation.title}`} className="app-back">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{navigation.title}</span>
        </button>
      ) : <span />}
      <span className="app-header-title">{title}</span>
      <span className="app-header-trailing">{trailing}</span>
    </header>
  );
}
