import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { NavTab } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userEmail: string | null;
  userDisplayName: string | null;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'tutor', label: 'AI Tutor' },
  { id: 'notes', label: 'Notes Vault' },
  { id: 'practice', label: 'Practice' },
  { id: 'cheatsheet', label: 'Cheatsheet' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  userEmail,
  userDisplayName,
  authBusy,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#060913]/92 backdrop-blur-md border-b border-[#162038]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-semibold tracking-tight text-slate-50 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Limitless ML
        </button>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-slate-50' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[1.15rem] h-[2px] bg-sky-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              title={`Signed in as ${userEmail}`}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-slate-100 bg-[#101A30] border border-[#223154] hover:border-sky-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5 text-sky-400" />
              <span className="max-w-[110px] truncate">
                {userDisplayName || 'Sign Out'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-3.5 h-3.5" />
              {authBusy ? 'Signing In...' : 'Sign In'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-200 hover:bg-[#101A30] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#162038] bg-[#080D1A] px-5 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'home' ? 'bg-sky-400/15 text-sky-300' : 'text-slate-300'
            }`}
          >
            Overview
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeTab === item.id ? 'bg-sky-400/15 text-sky-300' : 'text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#162038]">
            {userEmail ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-200 bg-[#101A30] border border-[#223154]"
              >
                <LogOut className="w-4 h-4 text-sky-400" />
                Sign Out ({userDisplayName || userEmail})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-sky-400"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
