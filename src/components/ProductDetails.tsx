/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Gavel, Tag, MapPin, Star, ShieldCheck, Mail, Sparkles, Send, Calendar, Heart } from 'lucide-react';
import { Product, User } from '../types';

interface ProductDetailsProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, type: 'bid' | 'buy', bidAmount?: number) => void;
  onInstantPurchase: (product: Product, quantity: number) => void;
  lang: 'si' | 'en';
  isWatched?: boolean;
  onToggleWatch?: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
}

export default function ProductDetails({
  product,
  onBack,
  onAddToCart,
  onInstantPurchase,
  lang,
  isWatched = false,
  onToggleWatch,
  currentUser,
  onOpenAuth
}: ProductDetailsProps) {
  const isEn = lang === 'en';
  const [activeTab, setActiveTab2] = useState<'desc' | 'specs' | 'shipping' | 'bids'>('desc');
  const [timeLeftStr, setTimeLeftStr] = useState('');
  
  // States for interactive actions
  const [bidAmount, setBidAmount] = useState<number>((product.currentBid || product.price) + 10);
  const [bidderName, setBidderName] = useState('');
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [qty, setQty] = useState(1);

  // Sync bidder details with logged in user profile
  useEffect(() => {
    if (currentUser) {
      setBidderName(currentUser.name);
    } else {
      setBidderName('');
    }
  }, [currentUser]);

  // Live countdown timer
  useEffect(() => {
    if (product.type !== 'auction') return;
    const updateTimer = () => {
      const diff = product.endTime - Date.now();
      if (diff <= 0) {
        setTimeLeftStr(isEn ? 'Ended' : 'අවසන්');
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeftStr(`${days}d ${hours}h ${mins}m`);
      } else if (hours > 0) {
        setTimeLeftStr(`${hours}h ${mins}m ${secs}s`);
      } else {
        setTimeLeftStr(`${mins}m ${secs}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [product.endTime, product.type, isEn]);

  // Handle placing a dynamic bid
  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setBidError('');
    setBidSuccess('');

    const currentHighest = product.currentBid || product.price;
    if (bidAmount <= currentHighest) {
      setBidError(isEn 
        ? `Enter an amount higher than current: $${currentHighest}` 
        : `වත්මන් ඉහළම ලංසුව වන $${currentHighest} ට වඩා වැඩි අගයක් ඇතුළත් කරන්න.`
      );
      return;
    }

    try {
      const res = await fetch(`/api/products/${product.id}/bid`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ bidderName, bidAmount })
      });

      const data = await res.json();
      if (res.ok) {
        setBidSuccess(isEn ? 'Bid placed successfully!' : 'ලංසුව සාර්ථකව තබන ලදී!');
        // Update product dynamic parameters locally so it updates the UI immediately!
        product.currentBid = bidAmount;
        product.price = bidAmount;
        product.bidsCount = (product.bidsCount || 0) + 1;
        if (!product.bidsHistory) product.bidsHistory = [];
        product.bidsHistory.unshift({
          bidder: bidderName.charAt(0) + '***' + bidderName.charAt(bidderName.length - 1),
          amount: bidAmount,
          time: new Date().toISOString()
        });
        
        // Auto-increment the next bid suggestion
        setBidAmount(bidAmount + 10);
      } else {
        setBidError(data.error || 'Failed placing bid');
      }
    } catch (err) {
      setBidError('Server connection failure.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back to Results Anchor & Watchlist bar */}
      <div className="flex items-center justify-between gap-4 mb-8 select-none">
        <button 
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-stone-400 hover:text-amber-400 bg-stone-900 border border-stone-800 px-4 py-2 rounded-lg cursor-pointer transition-all duration-200 text-xs sm:text-sm font-medium"
        >
          <ArrowLeft size={16} />
          <span>{isEn ? 'Back to Listings' : 'නැවත ප්‍රදර්ශන ලැයිස්තුවට'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleWatch}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            isWatched 
              ? 'bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20' 
              : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-white hover:border-stone-700'
          }`}
        >
          <Heart size={14} className={isWatched ? 'fill-red-500 text-red-500 animate-pulse' : 'text-stone-400 group-hover:text-red-400'} />
          <span>{isWatched ? (isEn ? 'Watching' : 'නිරීක්ෂණය කරමින්') : (isEn ? 'Watch Item' : 'නිරීක්ෂණය කරන්න')}</span>
        </button>
      </div>

      {/* Primary Layout Block */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start" id={`prod-page-${product.id}`}>
        
        {/* Left Hand Column: High quality visual */}
        <div>
          <div className="bg-stone-950 rounded-2xl border border-stone-800 overflow-hidden relative shadow-2xl">
            <img 
              src={product.image} 
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-full h-auto aspect-4/3 object-cover"
            />
            
            {/* Condition Tag */}
            <span className="absolute top-4 left-4 bg-stone-950/80 backdrop-blur-md text-amber-400 px-3 py-1 border border-amber-500/30 rounded text-xs font-bold tracking-wider">
              {isEn ? 'Condition:' : 'තත්ත්වය:'} {product.condition}
            </span>

            {/* Sourcing Badge */}
            <span className="absolute bottom-4 left-4 bg-stone-950/80 backdrop-blur-md text-stone-300 px-3 py-1 border border-stone-800 rounded text-xs flex items-center gap-1">
              <MapPin size={12} className="text-amber-500" />
              <span className="font-mono">{product.location}</span>
            </span>
          </div>

          {/* Tab Menu Options */}
          <div className="mt-8">
            <div className="flex border-b border-stone-800 gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab2('desc')}
                className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'desc' 
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5' 
                    : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                {isEn ? 'Description' : 'විස්තරය'}
              </button>
              <button
                onClick={() => setActiveTab2('specs')}
                className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'specs' 
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5' 
                    : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                {isEn ? 'Specifications' : 'තාක්ෂණික දත්ත'}
              </button>
              <button
                onClick={() => setActiveTab2('shipping')}
                className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'shipping' 
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5' 
                    : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                {isEn ? 'Shipping & Returns' : 'නැව්ගත කිරීම්'}
              </button>
              {product.type === 'auction' && (
                <button
                  onClick={() => setActiveTab2('bids')}
                  className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'bids' 
                      ? 'border-amber-500 text-amber-400 bg-amber-500/5' 
                      : 'border-transparent text-stone-400 hover:text-white'
                  }`}
                >
                  {isEn ? `Bids History (${product.bidsCount})` : `ලංසු ඉතිහාසය (${product.bidsCount})`}
                </button>
              )}
            </div>

            {/* Tab Contents */}
            <div className="bg-stone-900 border border-t-0 border-stone-800 rounded-b-xl p-5 sm:p-6 text-stone-300 min-h-48 text-xs sm:text-sm leading-relaxed">
              {activeTab === 'desc' && (
                <div>
                  <p className="whitespace-pre-line text-stone-300 font-sans">{product.description}</p>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.specs.length > 0 ? (
                    product.specs.map((item, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row sm:justify-between border-b border-stone-800 pb-2">
                        <span className="text-stone-400 font-medium">{item.label}</span>
                        <span className="text-stone-200 mt-1 sm:mt-0 font-mono text-xs sm:text-sm">{item.value}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-stone-500 font-sans">{isEn ? 'No core specs listed by seller.' : 'තාක්ෂණික දත්ත සපයා නොමැත.'}</p>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-4 font-sans">
                  <div className="flex items-start gap-3">
                    <div className="bg-stone-850 p-2 rounded-lg text-amber-500 mt-0.5">
                      <MapPin size={16} />
                    </div>
                    <div>
                      <h4 className="text-stone-100 font-semibold">{isEn ? 'From Location:' : 'නැව්ගත කරන්නේ:'}</h4>
                      <p className="text-xs text-stone-400">{product.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-stone-850 p-2 rounded-lg text-amber-500 mt-0.5">
                      <Clock size={16} />
                    </div>
                    <div>
                      <h4 className="text-stone-100 font-semibold">{isEn ? 'Delivery Timeframe estimate:' : 'ලැබෙන කාලය:'}</h4>
                      <p className="text-xs text-stone-400">
                        {isEn 
                          ? 'Local priority (Sri Lanka): 1-3 Business Days. Worldwide shipping: 7-14 Business Days.' 
                          : 'දේශීය බෙදාහැරීම් (ශ්‍රී ලංකාව): වැඩ කරන දින 1-3. ජාත්‍යන්තර බෙදාහැරීම්: වැඩ කරන දින 7-14.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-stone-850 p-2 rounded-lg text-amber-500 mt-0.5">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <h4 className="text-stone-100 font-semibold">{isEn ? 'LankaBay Buyer Guarantee:' : 'ආරක්ෂිත මිලදී ගැනීමේ සහතිකය:'}</h4>
                      <p className="text-xs text-stone-400">
                        {isEn 
                          ? 'Get the authentic item you ordered or full money-back guarantee. Zero payment exposure on card processing.' 
                          : 'ඔබ ඇණවුම් කළ උපකරණය එලෙසම නොලැබුණහොත් සම්පූර්ණ මුදල් ආපසු ගෙවීමේ සහතිකය.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bids' && (
                <div className="space-y-3">
                  {product.bidsHistory && product.bidsHistory.length > 0 ? (
                    product.bidsHistory.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center border-b border-stone-800 pb-2.5">
                        <div className="flex items-center gap-2">
                          <Gavel size={13} className="text-stone-500" />
                          <span className="font-mono text-stone-200">{item.bidder}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-amber-400 block">${item.amount.toLocaleString()}</span>
                          <span className="text-[10px] text-stone-500 block">{new Date(item.time).toLocaleString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-stone-500 font-sans">{isEn ? 'No bids placed yet. Be the first!' : 'තවමත් ලංසු තබා නොමැත. ප්‍රථමයා වන්න!'}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Hand Column: Buying/Bidding Actions stage */}
        <div className="space-y-6">
          <div>
            <span className="text-xs sm:text-sm text-amber-500 font-mono tracking-widest uppercase block mb-1">
              {product.category}
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-serif text-stone-100 leading-tight">
              {product.title}
            </h1>
          </div>

          {/* Seller Metadata Shield Card */}
          <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl flex items-center justify-between font-sans">
            <div>
              <span className="text-[10px] text-stone-400 uppercase tracking-wider block mb-0.5">{isEn ? 'Listed by Seller:' : 'විකුණුම්කරු:'}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-200 text-sm">{product.seller.name}</span>
                <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 text-[9px] font-bold rounded uppercase">TOP SELLER</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-stone-400 mt-1">
                <Star size={11} className="text-amber-400 fill-amber-400" />
                <span className="font-bold text-stone-300">{product.seller.rating}%</span>
                <span>Positive feedback • {product.seller.feedbackCount} ratings</span>
              </div>
            </div>
            <button className="p-2 border border-stone-800 hover:border-stone-700 hover:text-white rounded-lg transition-all text-stone-400 cursor-pointer">
              <Mail size={16} title={isEn ? "Contact Seller" : "විකුණුම්කරු අමතන්න"} />
            </button>
          </div>

          {/* Main Pricing & Transaction Console */}
          <div className="bg-gradient-to-br from-stone-900 to-stone-950 border border-stone-800 p-6 rounded-2xl shadow-xl">
            
            {/* Condition & Shipping info */}
            <div className="flex flex-wrap gap-4 justify-between items-center pb-4 border-b border-stone-800/80 mb-6 text-xs text-stone-400">
              <div>
                {isEn ? 'Item Condition:' : 'භාණ්ඩයේ තත්ත්වය:'} <span className="font-bold text-stone-200">{product.condition}</span>
              </div>
              <div>
                {isEn ? 'Shipping Fee:' : 'ප්‍රවාහන ගාස්තු:'} <span className="font-bold text-emerald-400">{product.shippingPrice === 0 ? (isEn ? 'FREE' : 'නොමිලේ') : `$${product.shippingPrice}`}</span>
              </div>
              <div>
                {isEn ? 'Location:' : 'පිහිටීම:'} <span className="font-bold text-stone-300">{product.location}</span>
              </div>
            </div>

            {/* Bidding vs. Buying Section */}
            {product.type === 'auction' ? (
              // AUCTION TRANSAC CONSOLE
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs text-stone-400 block">{isEn ? 'Current Highest Bid:' : 'වත්මන් ඉහළම ලංසුව:'}</span>
                    <p className="text-2xl sm:text-3.5xl font-extrabold font-mono text-amber-500">
                      ${(product.currentBid || product.price).toLocaleString()}
                    </p>
                    <span className="text-[10px] text-stone-400 mt-1 block">
                      [ {product.bidsCount} {isEn ? 'bids placed' : 'ලංසු තබා ඇත'} ]
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] sm:text-xs text-stone-400 flex items-center gap-1 justify-end">
                      <Clock size={12} className="text-amber-400 animate-pulse" />
                      <span>{isEn ? 'Time Left:' : 'ඉතිරි කාලය:'}</span>
                    </span>
                    <p className="text-sm font-bold font-mono text-stone-100 mt-1 bg-stone-900 p-2 rounded border border-stone-800">
                      {timeLeftStr}
                    </p>
                  </div>
                </div>

                {/* Place a Bid Form */}
                {currentUser ? (
                  <form onSubmit={handlePlaceBid} className="border-t border-stone-800/80 pt-6 space-y-4">
                    <div>
                      <label className="text-xs text-stone-300 block mb-1.5 font-sans font-medium">{isEn ? 'Full Name (For shipping link):' : 'ඔබගේ නම:'}</label>
                      <input
                        type="text"
                        required
                        disabled
                        value={bidderName}
                        className="w-full bg-stone-950 border border-stone-800 text-stone-400 text-sm rounded-lg px-3.5 py-2 focus:outline-none focus:border-amber-500 font-sans cursor-not-allowed"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-stone-300 block mb-1.5 font-sans font-medium">
                          {isEn ? `Bid Amount ($):` : 'ලංසු තබන මුදල ($):'}
                        </label>
                        <input
                          type="number"
                          required
                          min={(product.currentBid || product.price) + 1}
                          value={bidAmount}
                          onChange={(e) => setBidAmount(Number(e.target.value))}
                          className="w-full bg-stone-950 border border-stone-800 text-stone-100 font-mono text-sm rounded-lg px-3.5 py-2 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="submit"
                          className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold text-xs sm:text-sm py-2.5 rounded-lg cursor-pointer transition-all flex items-center justify-center space-x-1.5 shadow-md font-sans"
                        >
                          <Gavel size={15} />
                          <span>{isEn ? 'Place My Bid' : 'ලංසුව තබන්න'}</span>
                        </button>
                      </div>
                    </div>

                    {bidError && <p className="text-xs text-red-400 font-semibold">{bidError}</p>}
                    {bidSuccess && <p className="text-xs text-emerald-400 font-semibold">{bidSuccess}</p>}

                    <p className="text-[10px] text-stone-500 text-center font-sans">
                      {isEn 
                        ? `By placing a bid, you commit to purchase this item if you end up as the winning high-bidder.` 
                        : 'ලංසුවක් තැබීමෙන්, ඔබ ජයග්‍රහණය කළහොත් මෙම භාණ්ඩය මිලදී ගැනීමට බැඳී සිටී.'}
                    </p>
                  </form>
                ) : (
                  <div className="border-t border-stone-800/80 pt-6 text-center space-y-3 font-sans select-none">
                    <p className="text-xs text-stone-400">
                      {isEn 
                        ? 'You must be signed in to place a bid on this auction.' 
                        : 'මෙම වෙන්දේසිය සඳහා ලංසුවක් තැබීමට ඔබ ප්‍රථමයෙන් ඇතුළු විය යුතුය.'}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="w-full py-2.5 bg-stone-800 hover:bg-stone-750 text-amber-500 hover:text-amber-400 border border-stone-700 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Gavel size={14} />
                      <span>{isEn ? 'Sign In to Bid' : 'ලංසු තැබීමට ඇතුළු වන්න'}</span>
                    </button>
                  </div>
                )}

                {/* Optional Instant Purchase (Buy It Now) for bidding items */}
                {product.buyItNowPrice && (
                  <div className="border-t border-stone-800/80 pt-6 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-stone-400">{isEn ? 'Or Buy Instantly (Buy It Now):' : 'නැතහොත් දැන්ම මිලදී ගන්න:'}</span>
                      <span className="text-xl font-bold font-mono text-stone-100">${product.buyItNowPrice.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => onAddToCart(product, 'buy')}
                      className="w-full hover:bg-stone-800 text-white border border-stone-700 font-bold text-sm py-3 rounded-lg cursor-pointer transition-all flex items-center justify-center space-x-2"
                    >
                      <Tag size={15} className="text-amber-500" />
                      <span>{isEn ? 'Add Package to Shopping Cart' : 'සාප්පු කරත්තයට එක් කරන්න'}</span>
                    </button>
                  </div>
                )}

              </div>
            ) : (
              // BUY IT NOW CONSOLE
              <div className="space-y-6">
                <div>
                  <span className="text-xs text-stone-400 block">{isEn ? 'Original Fixed Price:' : 'නිශ්චිත විකුණුම් මිල:'}</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl sm:text-4xl font-extrabold font-mono text-amber-500">
                      ${product.price.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded uppercase">
                      IN STOCK
                    </span>
                  </div>
                </div>

                {/* Quantity select */}
                <div className="flex items-center gap-3">
                  <label className="text-xs text-stone-400 font-medium font-sans">{isEn ? 'Quantity:' : 'ප්‍රමාණය:'}</label>
                  <div className="flex items-center border border-stone-850 rounded">
                    <button 
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="px-2.5 py-1 text-stone-400 hover:text-white bg-stone-900 border-r border-stone-850 font-bold"
                    >-</button>
                    <span className="px-4 py-1 text-sm font-semibold font-mono text-stone-100">{qty}</span>
                    <button 
                      onClick={() => setQty(q => q + 1)}
                      className="px-2.5 py-1 text-stone-400 hover:text-white bg-stone-900 border-l border-stone-850 font-bold"
                    >+</button>
                  </div>
                </div>

                {/* Purchase Triggers */}
                <div className="space-y-3">
                  <button
                    onClick={() => onAddToCart({ ...product, price: product.price }, 'buy')}
                    className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold text-sm py-3 rounded-lg cursor-pointer transition-all flex items-center justify-center space-x-2 shadow-lg font-sans"
                  >
                    <Tag size={15} />
                    <span>{isEn ? 'Add to Cart' : 'කරත්තයට එක් කරන්න'}</span>
                  </button>

                  <button
                    onClick={() => onInstantPurchase(product, qty)}
                    className="w-full bg-stone-100 hover:bg-white text-stone-950 font-bold text-sm py-3 rounded-lg cursor-pointer transition-all flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <span>{isEn ? 'Buy It Now (Fast Checkout)' : 'දැන්ම මිලදී ගන්න'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center text-[10px] text-stone-400 border-t border-stone-800/80 pt-6">
                  <div className="space-y-1">
                    <ShieldCheck size={16} className="text-emerald-400 mx-auto" />
                    <span className="block font-semibold text-stone-200">{isEn ? 'Money Back Guarantee' : 'මුදල් ආපසු ගෙවීමේ සහතිකය'}</span>
                    <span className="block text-stone-500">Refund within 14 days of arrival</span>
                  </div>
                  <div className="space-y-1">
                    <ShieldCheck size={16} className="text-emerald-400 mx-auto" />
                    <span className="block font-semibold text-stone-200">{isEn ? 'Encrypted Security' : 'ආරක්ෂිත ගෙවීම් සම්බන්ධතාව'}</span>
                    <span className="block text-stone-500">PCI-DDS verified payment protocol</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Ceylon Product Smart Advisory Badge */}
          <div className="bg-amber-500/5 border border-amber-500/20 p-5 rounded-xl flex gap-3 font-sans">
            <Sparkles className="text-amber-400 shrink-0 mt-0.5 animate-pulse" size={18} />
            <div>
              <h4 className="text-sm font-bold text-amber-400 mb-1">
                {isEn ? 'Need Ceylon Sourcing Advices?' : 'සිලෝන් නිෂ්පාදන පිළිබඳ උපදෙස් අවශ්‍යද?'}
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                {isEn 
                  ? 'Our built-in smart AI Agent understands gemstone certifications, custom Ceylon Tea brewing formulas, shipping timelines, and custom declarations. Toggle the AI shopping helper for instant consultation!' 
                  : 'දියමන්ති, මැණික් සහතික කිරීම්, තේ වගාව මෙන්ම ප්‍රවාහන තොරතුරු පිළිබඳව විමසීමට අපගේ AI සහායකයා අමතන්න!'}
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
