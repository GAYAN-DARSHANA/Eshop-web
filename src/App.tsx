/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import EcomHeader from './components/EcomHeader';
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import TrackingView from './components/TrackingView';
import AdminPanel from './components/AdminPanel';
import AiAssistant from './components/AiAssistant';
import AuthModal from './components/AuthModal';
import { Product, Order, CartItem, User } from './types';
import { ShoppingBag, X, Info, Search, Filter, RefreshCw, Sparkles, MapPin, ShieldCheck, Gavel } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation active state
  const [activeTab, setActiveTab] = useState<string>('home');
  const [lang, setLang] = useState<'si' | 'en'>('en');
  const isEn = lang === 'en';

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('lankabay_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Server data states
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Synchronize checkout forms with user profile details
  useEffect(() => {
    if (currentUser) {
      setCheckoutName(currentUser.name || '');
      setCheckoutEmail(currentUser.email || '');
      setCheckoutPhone(currentUser.phone || '');
      setCheckoutAddress(currentUser.address || '');
    } else {
      setCheckoutName('');
      setCheckoutEmail('');
      setCheckoutPhone('');
      setCheckoutAddress('');
    }
  }, [currentUser]);

  // Router sub-state (when browsing a single product)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Search & Filters parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [sortOption, setSortOption] = useState<string>('best_match');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(5000);

  // Cart slide-over states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutName, setCheckoutName] = useState('John Doe');
  const [checkoutEmail, setCheckoutEmail] = useState('dgfashionmart@gmail.com');
  const [checkoutPhone, setCheckoutPhone] = useState('+94 77 1234567');
  const [checkoutAddress, setCheckoutAddress] = useState('No 120, Kandy Road, Kiribathgoda, Sri Lanka');
  
  const [checkoutSuccessCode, setCheckoutSuccessCode] = useState('');

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('lankabay_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);
  const [liveToast, setLiveToast] = useState<{ id: string; messageEn: string; messageSi: string; } | null>(null);

  const handleToggleWatchlist = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation(); // Avoid triggering card view router selection
    }
    setWatchlist(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem('lankabay_watchlist', JSON.stringify(next));
      } catch (err) {
        console.error('Storage quota exceeded or private mode active:', err);
      }
      return next;
    });
  };

  // Sri Lanka Live auction simulation engine
  useEffect(() => {
    const SriLankanBuyers = [
      'Silva_Amara_72', 'Rajapaksa_Gem_Trade', 'GalleTeaBroker', 'Kandy_Bazaar_Merchant', 
      'Pradeep_SL_Customs', 'Nimal_Dematagoda', 'Saman_Trinco_Gems', 'YasmineTeas', 'NuwaraTrader'
    ];

    const bidTick = setInterval(() => {
      setProducts(prevProducts => {
        const liveAuditedAuctions = prevProducts.filter(p => p.type === 'auction');
        if (liveAuditedAuctions.length === 0) return prevProducts;

        // Pick random item and buyer
        const selectedTarget = liveAuditedAuctions[Math.floor(Math.random() * liveAuditedAuctions.length)];
        const randomName = SriLankanBuyers[Math.floor(Math.random() * SriLankanBuyers.length)];

        // Increment bid moderately (by $15, $35, $65, or $110)
        const increment = [15, 35, 65, 110][Math.floor(Math.random() * 4)];
        const finalBidAmount = selectedTarget.price + increment;

        // Post toast announcement
        setLiveToast({
          id: Math.random().toString(),
          messageEn: `🔨 Active bidding war! ${randomName} placed a $${finalBidAmount.toLocaleString()} bid on "${selectedTarget.title}"`,
          messageSi: `🔨 සජීවී වෙන්දේසි තරඟයක්! ${randomName} විසින් "${selectedTarget.title}" සඳහා $${finalBidAmount.toLocaleString()} ක නව ලංසුවක් තබන ලදී`
        });

        // Trigger safe auto remove toast banner after 7.5 seconds
        setTimeout(() => {
          setLiveToast(prevToast => {
            if (prevToast && prevToast.messageEn.includes(selectedTarget.title)) {
              return null;
            }
            return prevToast;
          });
        }, 7500);

        // Map live update
        return prevProducts.map(p => {
          if (p.id === selectedTarget.id) {
            return {
              ...p,
              price: finalBidAmount,
              bidsCount: p.bidsCount + 1,
              currentBid: finalBidAmount
            };
          }
          return p;
        });
      });
    }, 45000); // Organically triggers every 45s during visitor browsing session

    return () => clearInterval(bidTick);
  }, []);

  // Fetch initial collections
  const syncServerData = async () => {
    try {
      const resProds = await fetch('/api/products');
      if (resProds.ok) {
        const dataProds = await resProds.json();
        setProducts(dataProds);
      }
      
      if (currentUser?.role === 'admin') {
        const resOrders = await fetch('/api/orders', {
          headers: {
            'X-User-Role': currentUser.role,
            'X-Username': currentUser.username
          }
        });
        if (resOrders.ok) {
          const dataOrders = await resOrders.json();
          setOrders(dataOrders);
        }
      }
    } catch (err) {
      console.error('Failed bringing collections from Express backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncServerData();
  }, [currentUser]);

  // Sync state loops when active tab is changed to refresh data
  useEffect(() => {
    syncServerData();
  }, [activeTab]);

  // Handle adding package to shopper cart
  const handleAddToCart = (product: Product, selectedType: 'bid' | 'buy', bidAmount?: number) => {
    // Avoid duplicates for same item + same buy model
    const existing = cart.find(item => item.product.id === product.id && item.selectedType === selectedType);
    if (existing) {
      setCart(prev => prev.map(item => 
        (item.product.id === product.id && item.selectedType === selectedType) 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart(prev => [...prev, { product, quantity: 1, selectedType, bidAmount }]);
    }
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (idx: number) => {
    setCart(prev => prev.filter((_, i) => i !== idx));
  };

  // Instant Checkout triggering from details page
  const handleInstantPurchase = (product: Product, quantity: number) => {
    setCart([{ product, quantity, selectedType: 'buy' }]);
    setIsCartOpen(true);
  };

  // Checkout POST request
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const orderItems = cart.map(item => ({
      productId: item.product.id,
      title: item.product.title,
      quantity: item.quantity,
      price: item.product.price,
      image: item.product.image,
      type: item.selectedType,
      location: item.product.location
    }));

    const payload = {
      items: orderItems,
      total,
      customer: {
        name: checkoutName,
        email: checkoutEmail,
        phone: checkoutPhone,
        address: checkoutAddress
      }
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setCheckoutSuccessCode(data.id);
        // Clean shopper cart
        setCart([]);
        setIsCartOpen(false);
        // Switch view to customer order timeline
        setActiveTab('tracking');
      } else {
        alert(isEn ? 'Failed completing checkout transactions' : 'ඇණවුම සම්පූර්ණ කිරීමට නොහැකි විය.');
      }
    } catch (err) {
      alert('Network transmission failed.');
    }
  };

  // Clear checkout notifications banner
  useEffect(() => {
    if (checkoutSuccessCode && activeTab !== 'tracking') {
      setCheckoutSuccessCode('');
    }
  }, [activeTab]);

  // Categories & filters lists
  const categories = [
    'All',
    'Electronics',
    'Collectibles & Antiques',
    'Jewelry & Watches',
    'Fashion & Accessories',
    'Home & Garden',
    'Groceries (Ceylon Products)'
  ];

  // Filtering products
  const filteredProducts = products.filter(prod => {
    const matchesSearch = prod.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesCondition = selectedCondition === 'All' || prod.condition === selectedCondition;
    const matchesType = selectedType === 'All' || prod.type === selectedType;
    const matchesLocation = selectedLocation === 'All' || prod.location.toLowerCase().includes(selectedLocation.toLowerCase());
    const matchesPrice = prod.price <= maxPriceFilter;
    const matchesWatchlist = !showWatchlistOnly || watchlist.includes(prod.id);

    return matchesSearch && matchesCategory && matchesCondition && matchesType && matchesLocation && matchesPrice && matchesWatchlist;
  }).sort((a, b) => {
    if (sortOption === 'price_low') return a.price - b.price;
    if (sortOption === 'price_high') return b.price - a.price;
    if (sortOption === 'ending_soon') return a.endTime - b.endTime;
    return b.endTime - a.endTime; // best_match default
  });

  return (
    <div id="lankabay-app-root" className="min-h-screen bg-stone-950 text-stone-100 font-sans antialiased flex flex-col justify-between">
      
      {/* Header element */}
      <EcomHeader
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedProductId(null); // Reset detail router when toggling global tabs
        }}
        cartCount={cart.length}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        lang={lang}
        setLang={setLang}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSignOut={() => {
          setCurrentUser(null);
          localStorage.removeItem('lankabay_user');
          if (activeTab === 'admin') setActiveTab('home');
        }}
      />

      {/* Main body content router */}
      <main className="flex-grow pb-12">
        
        {/* Banner for completed purchase */}
        {checkoutSuccessCode && (
          <div className="bg-emerald-500 text-stone-950 py-3.5 px-4 font-sans font-bold text-center flex items-center justify-center gap-1.5 animate-pulse select-none">
            <Sparkles size={16} />
            <span>
              {isEn 
                ? `Fast Checkout Complete! Your live parcel reference Tracking ID is: ${checkoutSuccessCode}. Enter it below to preview shipment checkpoints!` 
                : `ඇණවුම සාර්ථකයි! ඔබගේ සජීවී ඇණවුම් අංකය: ${checkoutSuccessCode} වේ. එය පහතින් ඇතුළත් කර ප්‍රගතිය නරඹන්න!`}
            </span>
            <button 
              onClick={() => setCheckoutSuccessCode('')} 
              className="ml-3 px-2 py-0.5 border border-stone-950/40 rounded text-[10px] hover:bg-stone-950 hover:text-white transition-all uppercase"
            >Close</button>
          </div>
        )}

        <AnimatePresence mode="wait">
          
          {/* 1. SINGLE PRODUCT DETAIL VIEW OVERRIDE */}
          {selectedProductId ? (
            <motion.div
              key="detail"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {(() => {
                const p = products.find(prod => prod.id === selectedProductId);
                if (!p) {
                  return (
                    <div className="text-center py-20 text-stone-400">
                      <p>{isEn ? 'This product was dropped or does not exist.' : 'මෙම භාණ්ඩය හමුනොවීය.'}</p>
                      <button onClick={() => setSelectedProductId(null)} className="mt-4 px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-lg cursor-pointer">Back to Gallery</button>
                    </div>
                  );
                }
                return (
                  <ProductDetails
                    product={p}
                    onBack={() => setSelectedProductId(null)}
                    onAddToCart={handleAddToCart}
                    onInstantPurchase={handleInstantPurchase}
                    lang={lang}
                    isWatched={watchlist.includes(p.id)}
                    onToggleWatch={() => handleToggleWatchlist(p.id)}
                    currentUser={currentUser}
                    onOpenAuth={() => setIsAuthOpen(true)}
                  />
                );
              })()}
            </motion.div>
          ) : (
            
            /* 2. MAIN TABS ROUTING CORE */
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              
              {/* BACKEND INITIAL LOADING PLACEHOLDER */}
              {loading && activeTab === 'home' ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-3">
                  <RefreshCw className="animate-spin text-amber-500" size={32} />
                  <p className="text-stone-400 text-xs font-mono">Synchronizing LankaBay Server Database Cache...</p>
                </div>
              ) : (
                (() => {
                  switch (activeTab) {
                    
                    // A. HOME GALLERY VIEW
                    case 'home':
                      return (
                        <div>
                          {/* Rich Visual Hero Carousel Background */}
                          <div className="relative overflow-hidden bg-gradient-to-b from-stone-900 to-stone-950 py-12 px-6 sm:px-12 md:py-16 text-center border-b border-stone-850">
                            <div className="absolute top-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />
                            
                            <div className="max-w-4xl mx-auto space-y-4">
                              <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider">
                                <Sparkles size={11} className="text-amber-500" />
                                <span>Sri Lanka Gateway Marketplace</span>
                              </span>
                              
                              <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-extrabold text-amber-450 tracking-tight leading-none">
                                {isEn ? 'Sourced Ceylon Treasures' : 'අතිවිශිෂ්ට සිලෝන් නිෂ්පාදන'}
                              </h2>
                              
                              <p className="text-xs sm:text-sm text-stone-400 max-w-2xl mx-auto leading-relaxed">
                                {isEn 
                                  ? "Browse genuine high-quality Ceylon blue sapphires, organic peak black tea, Ambalangoda traditional masks, Kandyan brass oil lamps, alongside modern electronics with automatic tracking and biddings!" 
                                  : "රත්නපුර නිල් මැණික්, ස්වභාවික පිරිසිදු සිලෝන් තේ, සාම්ප්‍රදායික වෙස්මුහුණු, පිත්තල පහන් මෙන්ම උසස් ඉලෙක්ට්‍රොනික උපකරණ වෙන්දේසි ව්‍යුහය යටතේ මෙතැනින් මිලදී ගන්න."}
                              </p>
                            </div>
                          </div>

                          {/* Category horizontal filter scroll */}
                          <div className="bg-stone-900/60 border-b border-stone-850/80 sticky top-16 md:top-20 z-40 backdrop-blur-md select-none">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-6 overflow-x-auto scrollbar-none">
                              <div className="flex gap-2 shrink-0">
                                {categories.map((cat, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                                      selectedCategory === cat 
                                        ? 'bg-amber-500 text-stone-950 font-bold shadow-md' 
                                        : 'bg-stone-850 hover:bg-stone-800 text-stone-300 hover:text-white'
                                    }`}
                                  >
                                    {cat}
                                  </button>
                                ))}
                              </div>

                              {/* Search items status index */}
                              <span className="text-[10px] font-mono text-stone-500 whitespace-nowrap hidden md:inline">
                                {filteredProducts.length} {isEn ? 'listings available match criteria' : 'භණ්ඩ සංචිත සූදානම්'}
                              </span>
                            </div>
                          </div>

                          {/* Core Layout containing gallery & filters sidebar */}
                          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                              
                              {/* Left Columns Filtering panel (visible in desktop) */}
                              <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 space-y-6 lg:sticky lg:top-36 h-auto">
                                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                                  <span className="text-xs text-stone-250 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                    <Filter size={13} className="text-amber-500" />
                                    <span>{isEn ? 'Filter Options' : 'පෙරහන් විකල්ප'}</span>
                                  </span>
                                  <button 
                                    onClick={() => {
                                      setSelectedCategory('All');
                                      setSelectedCondition('All');
                                      setSelectedType('All');
                                      setSelectedLocation('All');
                                      setSortOption('best_match');
                                      setMaxPriceFilter(5000);
                                      setSearchQuery('');
                                      setShowWatchlistOnly(false);
                                    }}
                                    className="text-[10px] text-stone-500 hover:text-amber-500 underline font-mono cursor-pointer"
                                  >Clear All</button>
                                </div>

                                {/* Watchlist Only Filter */}
                                <div className="space-y-2 border-b border-stone-800 pb-3">
                                  <button
                                    type="button"
                                    onClick={() => setShowWatchlistOnly(!showWatchlistOnly)}
                                    className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                      showWatchlistOnly 
                                        ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' 
                                        : 'bg-stone-950/40 border-stone-800 text-stone-400 hover:text-stone-300'
                                    }`}
                                  >
                                    <span className={showWatchlistOnly ? 'text-red-500 animate-pulse' : 'text-stone-500'}>❤️</span>
                                    <span>{isEn ? `Watchlist Only (${watchlist.length})` : `මගේ නිරීක්ෂණ ලැයිස්තුව (${watchlist.length})`}</span>
                                  </button>
                                </div>

                                {/* buying type selection */}
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono block">{isEn ? 'Buying Model Form' : 'වෙළඳ අවශ්‍යතාවය'}</label>
                                  <div className="grid grid-cols-3 gap-1 bg-stone-950 p-1 rounded-lg">
                                    {['All', 'auction', 'buy_it_now'].map((tp, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setSelectedType(tp)}
                                        className={`py-1 text-[10px] font-bold rounded cursor-pointer capitalize transition-all ${
                                          selectedType === tp 
                                            ? 'bg-amber-500 text-stone-950' 
                                            : 'text-stone-400 hover:text-white'
                                        }`}
                                      >
                                        {tp === 'buy_it_now' ? 'Buy Now' : tp}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Condition checklist */}
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono block">{isEn ? 'Product condition' : 'තත්ත්වය'}</label>
                                  <select
                                    value={selectedCondition}
                                    onChange={(e) => setSelectedCondition(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 text-stone-300 text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                                  >
                                    <option value="All">All Conditions</option>
                                    <option value="New">New</option>
                                    <option value="Used (Like New)">Used (Like New)</option>
                                    <option value="Refurbished">Refurbished</option>
                                    <option value="Parts / Repair">Parts / Repair</option>
                                  </select>
                                </div>

                                {/* Price threshold slider */}
                                <div className="space-y-2">
                                  <div className="flex justify-between items-baseline">
                                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono block">{isEn ? 'Max Budget range' : 'උපරිම මිල සීමාව'}</label>
                                    <span className="text-xs font-mono font-bold text-amber-500">${maxPriceFilter}</span>
                                  </div>
                                  <input 
                                    type="range"
                                    min={10}
                                    max={5000}
                                    step={10}
                                    value={maxPriceFilter}
                                    onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                                    className="w-full accent-amber-500 h-1 bg-stone-950 rounded-lg appearance-none cursor-pointer"
                                  />
                                </div>

                                {/* Location sourcing filters */}
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono block">{isEn ? 'Dispatch Dispatch Location' : 'නැව්ගත කරන ස්ථානය'}</label>
                                  <select
                                    value={selectedLocation}
                                    onChange={(e) => setSelectedLocation(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 text-stone-300 text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                                  >
                                    <option value="All">Sourced Globally / Sri Lanka</option>
                                    <option value="Colombo">Colombo</option>
                                    <option value="Nuwara Eliya">Nuwara Eliya</option>
                                    <option value="Ratnapura">Ratnapura</option>
                                    <option value="Ambalangoda">Ambalangoda</option>
                                    <option value="Kandy">Kandy</option>
                                  </select>
                                </div>

                                {/* Sorter dropdown list */}
                                <div className="space-y-2 border-t border-stone-800/80 pt-4">
                                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono block">{isEn ? 'Sort Index Priority' : 'පිළිවෙළ සකසන්න'}</label>
                                  <select
                                    value={sortOption}
                                    onChange={(e) => setSortOption(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 text-stone-300 text-xs rounded-lg px-2.5 py-2 focus:outline-none"
                                  >
                                    <option value="best_match">{isEn ? 'Best Match' : 'ප්‍රමුඛතම ගැලපීම'}</option>
                                    <option value="ending_soon">{isEn ? 'Ending Soonest' : 'කාලය අවසන් වන වේලාව'}</option>
                                    <option value="price_low">{isEn ? 'Price: Low to High' : 'මිල: අඩුම සිට වැඩිම'}</option>
                                    <option value="price_high">{isEn ? 'Price: High to Low' : 'මිල: වැඩිම සිට අඩුම'}</option>
                                  </select>
                                </div>
                              </div>

                              {/* Right Columns listings grid (3/4 width) */}
                              <div className="lg:col-span-3 space-y-8">
                                
                                {filteredProducts.length === 0 ? (
                                  <div className="bg-stone-900 border border-stone-850 rounded-2xl p-16 text-center text-stone-400 font-sans">
                                    <Search className="mx-auto text-amber-500 mb-3 animate-pulse" size={32} />
                                    <h3 className="text-base text-stone-200 font-bold mb-1">No listed treasures found matches your parameters</h3>
                                    <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">Try using other general categories, sliding up your pricing thresholds, or clearing text filters.</p>
                                    <button 
                                      onClick={() => {
                                        setSelectedCategory('All');
                                        setSelectedCondition('All');
                                        setSelectedType('All');
                                        setSelectedLocation('All');
                                        setMaxPriceFilter(5000);
                                        setSearchQuery('');
                                      }}
                                      className="py-2.5 px-6 bg-stone-850 hover:bg-stone-800 text-stone-100 font-bold rounded-lg text-xs transition-all cursor-pointer"
                                    >Reset All Filter Queries</button>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
                                    {filteredProducts.map(prod => (
                                      <ProductCard
                                        key={prod.id}
                                        product={prod}
                                        onSelect={(id) => setSelectedProductId(id)}
                                        lang={lang}
                                        isWatched={watchlist.includes(prod.id)}
                                        onToggleWatch={(e) => handleToggleWatchlist(prod.id, e)}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>

                            </div>
                          </div>
                        </div>
                      );

                    // B. TRACK SHIPPINGS TIMELINE
                    case 'tracking':
                      return <TrackingView lang={lang} />;

                    // C. INTERACTIVE SMART AI CHAT TERMINAL
                    case 'ai_help':
                      return <AiAssistant lang={lang} />;

                    // D. FULL CRUDS ADMIN SYSTEMS
                    case 'admin':
                      if (currentUser?.role !== 'admin') {
                        setTimeout(() => setActiveTab('home'), 0);
                        return null;
                      }
                      return (
                        <AdminPanel
                          products={products}
                          orders={orders}
                          onRefresh={syncServerData}
                          lang={lang}
                          currentUser={currentUser}
                        />
                      );

                    default:
                      return <div className="text-center py-20">View router error.</div>;
                  }
                })()
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Cart Drawer Slide-over Element */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden font-sans select-none" id="shopping-cart-drawer">
            <div className="absolute inset-0 overflow-hidden">
              
              {/* Backing Dark blur overlay click target */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.65 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="absolute inset-0 bg-stone-950/85 backdrop-blur-xs transition-opacity" 
              />

              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <motion.div 
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'tween', duration: 0.28 }}
                  className="pointer-events-auto w-screen max-w-md"
                >
                  <div className="flex h-full flex-col bg-stone-900 shadow-2xl border-l border-stone-800 text-stone-100">
                    
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between px-4 py-5 border-b border-stone-800/80 bg-stone-950 sm:px-6">
                      <h2 className="text-base sm:text-lg font-serif font-bold text-stone-200 flex items-center gap-1.5">
                        <ShoppingBag className="text-amber-500" size={18} />
                        <span>{isEn ? 'Your Shopping Basket' : 'ඔබගේ සාප්පු මල්ල'}</span>
                      </h2>
                      <button 
                        onClick={() => setIsCartOpen(false)}
                        className="rounded-md p-1 hover:bg-stone-800 text-stone-400 hover:text-white transition-all cursor-pointer"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    {/* Drawer Content lists scroll */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {cart.length === 0 ? (
                        <div className="text-center py-24 text-stone-500">
                          <ShoppingBag className="mx-auto text-stone-600 mb-2" size={32} />
                          <p>{isEn ? 'Your basket is currently empty.' : 'ඔබගේ මල්ල හිස්ව පවතී.'}</p>
                          <button onClick={() => setIsCartOpen(false)} className="mt-4 text-xs font-bold text-amber-500 underline font-sans">Browse listings catalog</button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          
                          {/* Items iteration */}
                          <div className="divide-y divide-stone-800/70">
                            {cart.map((item, idx) => (
                              <div key={idx} className="flex py-3.5 gap-3 items-center">
                                <img 
                                  src={item.product.image} 
                                  alt={item.product.title} 
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded object-cover border border-stone-800 shrink-0" 
                                />
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs sm:text-sm font-semibold text-stone-200 truncate">{item.product.title}</h4>
                                  <p className="text-[10px] text-stone-500 uppercase mt-0.5 font-mono">
                                    {item.selectedType === 'bid' ? 'Auction Bid pledge' : 'Fixed purchase'} • Qty: {item.quantity}
                                  </p>
                                  <span className="text-[11px] font-mono font-bold text-amber-500">${(item.product.price * item.quantity).toLocaleString()}</span>
                                </div>
                                <button 
                                  onClick={() => handleRemoveFromCart(idx)}
                                  className="text-[10px] text-red-500 hover:text-red-400 underline cursor-pointer"
                                >Remove</button>
                              </div>
                            ))}
                          </div>

                          {/* FAST CHECKOUT FORM AREA */}
                          {currentUser ? (
                            <form onSubmit={handleCheckoutSubmit} className="border-t border-stone-850 pt-5 space-y-4 font-sans select-none">
                              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest font-mono">Express Delivery Sourcing</h3>
                              
                              <div className="space-y-3">
                                <div>
                                  <label className="text-[11px] text-stone-400 block mb-1 font-medium">{isEn ? 'Consignee Full name' : 'ලබාගන්නාගේ නම:'}</label>
                                  <input
                                    type="text"
                                    required
                                    value={checkoutName}
                                    onChange={(e) => setCheckoutName(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-amber-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="text-[11px] text-stone-400 block mb-1 font-medium">{isEn ? 'Direct Active Email Address' : 'විද්‍යුත් ලිපිනය:'}</label>
                                    <input
                                      type="email"
                                      required
                                      value={checkoutEmail}
                                      onChange={(e) => setCheckoutEmail(e.target.value)}
                                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[11px] text-stone-400 block mb-1 font-medium">{isEn ? 'Contact Phone Number Mobile' : 'දුරකථන අංකය:'}</label>
                                    <input
                                      type="text"
                                      required
                                      value={checkoutPhone}
                                      onChange={(e) => setCheckoutPhone(e.target.value)}
                                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-amber-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="text-[11px] text-stone-400 block mb-1 font-medium">{isEn ? 'Physical Street address (Delivery point)' : 'බෙදාහැරීමේ ලිපිනය:'}</label>
                                  <textarea
                                    rows={2.5}
                                    required
                                    value={checkoutAddress}
                                    onChange={(e) => setCheckoutAddress(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-amber-500 font-sans leading-relaxed"
                                  />
                                </div>
                              </div>

                              {/* Aggregates calculations */}
                              <div className="bg-stone-950 p-4 rounded-xl border border-stone-850 space-y-2 mt-2">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="text-stone-400">{isEn ? 'Sourced Items aggregates:' : 'භාණ්ඩ වටිනාකම:'}</span>
                                  <span className="font-mono text-stone-200">${cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs border-b border-stone-800 pb-2">
                                  <span className="text-stone-400">{isEn ? 'Priority Post Shipping:' : 'තැපැල් ගාස්තු:'}</span>
                                  <span className="text-emerald-400 font-bold font-sans">FREE</span>
                                </div>
                                <div className="flex justify-between items-center text-sm pt-1">
                                  <span className="font-bold text-stone-300">{isEn ? 'Total payable Charge:' : 'මුළු එකතුව:'}</span>
                                  <span className="font-mono font-extrabold text-amber-500 text-base">${cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0).toLocaleString()}</span>
                                </div>
                              </div>

                              <button
                                type="submit"
                                className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold py-3 rounded-lg text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <ShieldCheck size={16} />
                                <span>{isEn ? 'Place Order (Mock Gateway purchase)' : 'ඇණවුම තහවුරු කරන්න'}</span>
                              </button>
                            </form>
                          ) : (
                            <div className="border-t border-stone-850 pt-5 space-y-4 font-sans text-center select-none">
                              <p className="text-xs text-stone-400">
                                {isEn ? 'You must be signed in to complete checkout.' : 'ඇණවුම සම්පූර්ණ කිරීම සඳහා ඔබ ඇතුළු විය යුතුය.'}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCartOpen(false);
                                  setIsAuthOpen(true);
                                }}
                                className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold py-3.5 rounded-lg text-xs sm:text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <span>{isEn ? 'Sign In to Checkout' : 'ඇතුළු වී මිලදී ගන්න'}</span>
                              </button>
                            </div>
                          )}

                        </div>
                      )}
                    </div>

                  </div>
                </motion.div>
              </div>

            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Structured Universal Footer */}
      <footer id="app-footer" className="bg-stone-950/70 text-stone-100 border-t border-stone-900 py-10 mt-12 select-none select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="md:col-span-2">
            <h4 className="text-base font-serif font-bold text-amber-500 mb-3">
              LankaBay Sri Lanka
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed max-w-sm mb-4 font-sans">
              {isEn 
                ? 'High-performance interactive e-commerce platform replicating standard premium eBay mechanics. Powered by full-stack Node.js + Express + React + Tailwind with unified persistent shipping tracking.' 
                : 'ශ්‍රී ලංකාවේ ප්‍රමුඛතම වෙන්දේසි වෙබ් අඩවිය. ඔබගේ භාණ්ඩ සජීවීව ලුහුබැඳීමේ පද්ධතිය සහිත Express API සර්වර් සහාය ලබයි.'}
            </p>
            <span className="text-[10px] font-mono text-stone-605 block">
              © 2026 LankaBay Marketplace Inc. All commercial Rights Reserved.
            </span>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3">Active Sourcing Hubs</h4>
            <ul className="space-y-1.5 text-xs text-stone-400 font-sans font-medium">
              <li className="flex items-center gap-1"><MapPin size={11} className="text-amber-500" /> Colombo CME Post</li>
              <li className="flex items-center gap-1"><MapPin size={11} className="text-amber-500" /> Ratnapura Gem Bureau</li>
              <li className="flex items-center gap-1"><MapPin size={11} className="text-amber-500" /> Nuwara Eliya Tea Gardens</li>
              <li className="flex items-center gap-1"><MapPin size={11} className="text-amber-500" /> Ambalangoda Wood Workshops</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3">Gateway Shortcuts</h4>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              <button onClick={() => { setActiveTab('home'); setSelectedProductId(null); }} className="text-left text-stone-400 hover:text-amber-400 font-sans cursor-pointer transition-all">
                {isEn ? 'Browse Catalog' : 'වෙළඳපොළ'}
              </button>
              <button onClick={() => { setActiveTab('tracking'); setSelectedProductId(null); }} className="text-left text-stone-400 hover:text-amber-400 font-sans cursor-pointer transition-all">
                {isEn ? 'Order Tracking' : 'ඇණවුම් ලුහුබැඳීම'}
              </button>
              <button onClick={() => { setActiveTab('ai_help'); setSelectedProductId(null); }} className="text-left text-stone-400 hover:text-amber-400 font-sans cursor-pointer transition-all">
                {isEn ? 'Smart AI Assistant' : 'AI සහායකයා'}
              </button>
              <button onClick={() => { setActiveTab('admin'); setSelectedProductId(null); }} className="text-left text-stone-400 hover:text-amber-400 font-sans cursor-pointer transition-all">
                {isEn ? 'Merchant Dashboard' : 'ලැයිස්තු කළමනාකරණය'}
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* Live Auction Activity Overlay Toast */}
      {liveToast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full sm:w-[350px] bg-stone-900/95 border border-amber-500/30 text-amber-400 p-4 rounded-xl shadow-[0_12px_45px_rgba(0,0,0,0.85)] backdrop-blur-md flex items-start gap-3 select-none">
          <div className="bg-amber-500 text-stone-950 p-2 rounded-lg flex items-center justify-center animate-bounce shrink-0 mt-0.5 shadow-md">
            <Gavel size={14} />
          </div>
          <div className="flex-grow min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[9px] font-bold text-amber-500/75 tracking-widest uppercase font-mono">Live Hub Activity</span>
              <button 
                onClick={() => setLiveToast(null)} 
                className="text-stone-500 hover:text-stone-300 transition-colors font-bold text-sm cursor-pointer px-1"
              >×</button>
            </div>
            <p className="text-stone-200 text-xs font-semibold leading-relaxed break-words">
              {lang === 'en' ? liveToast.messageEn : liveToast.messageSi}
            </p>
          </div>
        </div>
      )}

      {/* Auth Modal Overlay */}
      <AnimatePresence>
        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              localStorage.setItem('lankabay_user', JSON.stringify(user));
            }}
            lang={lang}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
