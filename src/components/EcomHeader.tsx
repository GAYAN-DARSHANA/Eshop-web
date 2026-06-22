/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingCart, Search, Package, ShieldCheck, Heart, Sparkles, Languages, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface EcomHeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  lang: 'si' | 'en';
  setLang: (lang: 'si' | 'en') => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export default function EcomHeader({
  activeTab,
  setActiveTab,
  cartCount,
  onOpenCart,
  searchQuery,
  setSearchQuery,
  lang,
  setLang,
  currentUser,
  onOpenAuth,
  onSignOut
}: EcomHeaderProps) {
  const isEn = lang === 'en';

  return (
    <header className="sticky top-0 z-50 bg-stone-900 border-b border-amber-500/20 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => { setActiveTab('home'); setSearchQuery(''); }}
            className="flex items-center space-x-2 cursor-pointer group"
          >
            <div className="bg-amber-500 text-stone-900 p-2 rounded-lg font-bold flex items-center justify-center transform group-hover:rotate-6 transition-transform">
              <span className="text-lg font-mono tracking-tighter">L</span>
              <span className="text-xs font-serif font-bold">B</span>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-serif font-extrabold tracking-tight text-amber-500 flex items-center gap-1">
                LankaBay <span className="text-[10px] font-sans bg-amber-500/25 text-amber-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">eBay SL</span>
              </h1>
              <p className="text-[10px] sm:text-xs text-stone-400 font-sans tracking-wide">
                {isEn ? 'Sri Lanka Premium Marketplace' : 'ශ්‍රී ලාංකීය ප්‍රමුඛතම වෙළඳපොළ'}
              </p>
            </div>
          </div>

          {/* Quick Search bar (visible in desktop/tablet) */}
          <div className="hidden md:flex flex-1 max-w-md relative select-none">
            <input
              type="text"
              placeholder={isEn ? "Search among diamonds, Ceylon tea, phones..." : "දියමන්ති, තේ, දුරකථන අතර සොයන්න..."}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'home') setActiveTab('home');
              }}
              className="w-full bg-stone-800 text-stone-100 placeholder-stone-400 text-sm px-4 py-2.5 pl-10 rounded-lg border border-stone-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-sans"
            />
            <Search className="absolute left-3 top-3 text-stone-400" size={16} />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-3 text-xs sm:text-sm">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-2 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === 'home' 
                  ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' 
                  : 'text-stone-300 hover:text-white hover:bg-stone-800'
              }`}
            >
              {isEn ? 'Browse Market' : 'වෙළඳපොළ'}
            </button>
            
            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'tracking' 
                  ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' 
                  : 'text-stone-300 hover:text-white hover:bg-stone-800'
              }`}
            >
              <Package size={14} />
              <span>{isEn ? 'Track Orders' : 'ඇණවුම් ලුහුබැඳීම'}</span>
            </button>

            <button
              onClick={() => setActiveTab('ai_help')}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer relative overflow-hidden group ${
                activeTab === 'ai_help' 
                  ? 'text-amber-400 bg-amber-500/10 border border-amber-500/25' 
                  : 'text-stone-300 hover:text-white hover:bg-stone-800'
              }`}
            >
              <Sparkles size={13} className="text-amber-500 animate-pulse group-hover:scale-125 transition-transform" />
              <span>{isEn ? 'AI Shopping' : 'AI සහායකයා'}</span>
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'admin' 
                    ? 'text-red-400 bg-red-500/10 border border-red-500/25' 
                    : 'text-stone-300 hover:text-white hover:bg-stone-800'
                }`}
              >
                <ShieldCheck size={14} />
                <span>{isEn ? 'Admin' : 'පරිපාලක'}</span>
              </button>
            )}
          </nav>

          {/* Cart Icon & Language Selector Action Buttons */}
          <div className="flex items-center space-x-2">
            
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'si' : 'en')}
              className="p-2 text-stone-300 hover:text-white hover:bg-stone-800 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs font-semibold uppercase"
              title={isEn ? "Switch to Sinhala" : "Switch to English"}
            >
              <Languages size={15} className="text-amber-500" />
              <span className="hidden sm:inline font-mono">{lang}</span>
            </button>

            {/* User Profile Pill / Sign In button */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2.5 bg-stone-850 px-2 sm:px-3 py-1.5 rounded-xl border border-stone-800 font-sans select-none">
                <div className="bg-amber-500 text-stone-950 p-1 sm:p-1.5 rounded-lg flex items-center justify-center">
                  <UserIcon size={12} />
                </div>
                <div className="hidden md:block text-left max-w-24">
                  <p className="text-[10px] text-stone-100 font-bold truncate leading-none">{currentUser.name}</p>
                  <span className="text-[8px] text-stone-400 capitalize block leading-none mt-0.5">
                    {currentUser.role === 'admin' ? (isEn ? 'Admin' : 'පරිපාලක') : (isEn ? 'Customer' : 'පාරිභෝගික')}
                  </span>
                </div>
                <button 
                  onClick={onSignOut}
                  className="p-1 text-stone-400 hover:text-red-400 transition-all cursor-pointer"
                  title={isEn ? "Sign Out" : "පිටවන්න"}
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-stone-850 hover:bg-stone-800 border border-stone-800 text-stone-100 hover:text-white rounded-lg transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <LogIn size={13} className="text-amber-500 animate-pulse" />
                <span>{isEn ? 'Sign In' : 'ඇතුළු වන්න'}</span>
              </button>
            )}

            {/* Cart Trigger Badge */}
            <button
              onClick={onOpenCart}
              className="p-2 sm:p-2.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer relative shadow-md"
            >
              <ShoppingCart size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-extrabold w-4 sm:w-5 h-4 sm:h-5 rounded-full flex items-center justify-center border border-stone-900 animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile search bar projection */}
        <div className="md:hidden pb-3 pt-1">
          <div className="relative">
            <input
              type="text"
              placeholder={isEn ? "Search Ceylon tea, diamonds, gadgets..." : "සිලෝන් තේ, දියමන්ති, ඉලෙක්ට්‍රොනික දෑ සොයන්න..."}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'home') setActiveTab('home');
              }}
              className="w-full bg-stone-850 text-stone-100 placeholder-stone-400 text-xs px-3.5 py-2 pl-9 rounded-lg border border-stone-700/80 focus:outline-none focus:border-amber-500 font-sans"
            />
            <Search className="absolute left-2.5 top-2.5 text-stone-400" size={14} />
          </div>
        </div>

      </div>
    </header>
  );
}
