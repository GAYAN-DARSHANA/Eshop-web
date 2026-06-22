/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Clock, Tag, Gavel, MapPin, Star, Sparkles, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onSelect: (productId: string) => void;
  lang: 'si' | 'en';
  isWatched?: boolean;
  onToggleWatch?: (e: React.MouseEvent) => void;
}

export default function ProductCard({ 
  product, 
  onSelect, 
  lang,
  isWatched = false,
  onToggleWatch
}: ProductCardProps) {
  const isEn = lang === 'en';
  const [timeLeftStr, setTimeLeftStr] = useState('');

  // Live timer for bidding/auction items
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
        setTimeLeftStr(`${days}d ${hours}h`);
      } else if (hours > 0) {
        setTimeLeftStr(`${hours}h ${mins}m`);
      } else {
        setTimeLeftStr(`${mins}m ${secs}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [product.endTime, product.type, isEn]);

  // Styling condition
  const getConditionStyle = (cond: string) => {
    switch (cond) {
      case 'New':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Used (Like New)':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Refurbished':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default:
        return 'bg-stone-500/10 text-stone-400 border border-stone-500/20';
    }
  };

  return (
    <div 
      id={`prod-card-${product.id}`}
      onClick={() => onSelect(product.id)}
      className="bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-xl overflow-hidden cursor-pointer group flex flex-col justify-between transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] transform hover:-translate-y-1 select-none"
    >
      <div>
        {/* Product Image Stage */}
        <div className="relative aspect-4/3 overflow-hidden bg-stone-950">
          <img 
            src={product.image} 
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          
          {/* Top Left Condition Tag */}
          <span className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider upper-case ${getConditionStyle(product.condition)}`}>
            {product.condition}
          </span>

          {/* Type Badge (Auction or Buy It Now) */}
          <span className={`absolute top-2.5 right-11 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider flex items-center gap-1 shadow-md ${
            product.type === 'auction' 
              ? 'bg-amber-500 text-stone-950' 
              : 'bg-stone-950 text-amber-500 border border-amber-500/40'
          }`}>
            {product.type === 'auction' ? <Gavel size={10} /> : <Tag size={10} />}
            {product.type === 'auction' 
              ? (isEn ? 'AUCTION' : 'වෙන්දේසිය') 
              : (isEn ? 'BUY IT NOW' : 'දැන් මිලදී ගන්න')}
          </span>

          {/* Heart Watchlist Button Overlay */}
          <button
            type="button"
            onClick={onToggleWatch}
            className="absolute top-2.5 right-2.5 p-1.5 rounded bg-stone-950/80 backdrop-blur-md hover:bg-stone-950 border border-stone-800 text-stone-200 transition-all cursor-pointer shadow-md active:scale-90"
            title={isWatched ? (isEn ? "Remove from Watchlist" : "නිරීක්ෂණ ලැයිස්තුවෙන් ඉවත් කරන්න") : (isEn ? "Add to Watchlist" : "නිරීක්ෂණ ලැයිස්තුවට එක් කරන්න")}
          >
            <Heart size={11} className={isWatched ? 'fill-red-500 text-red-500 animate-pulse' : 'text-stone-350 hover:text-red-400'} />
          </button>

          {/* Time Remaining Overlay for Auctions */}
          {product.type === 'auction' && timeLeftStr && (
            <div className={`absolute bottom-2 left-2.5 right-2.5 py-1 px-1.5 backdrop-blur-md rounded flex items-center gap-1.5 text-[10px] font-semibold text-stone-100 ${
              timeLeftStr.includes('m') || timeLeftStr.includes('s') 
                ? 'bg-red-500/80 animate-pulse border border-red-500/40' 
                : 'bg-stone-900/75 border border-stone-800'
            }`}>
              <Clock size={11} className={`${timeLeftStr.includes('s') ? 'text-red-300' : 'text-amber-400'}`} />
              <span className="font-mono">{isEn ? 'Ends in:' : 'අවසන් වීමට:'} {timeLeftStr}</span>
            </div>
          )}
        </div>

        {/* Product Details Section */}
        <div className="p-4">
          {/* Category */}
          <p className="text-[10px] text-amber-500/70 font-mono tracking-widest uppercase mb-1">{product.category}</p>
          
          {/* Title */}
          <h3 className="text-stone-100 group-hover:text-amber-400 text-sm font-semibold line-clamp-2 leading-tight transition-colors mb-2 min-h-10">
            {product.title}
          </h3>

          {/* Seller / Rating indicator */}
          <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mb-3 border-b border-stone-800/80 pb-2.5">
            <span className="font-semibold text-stone-300 truncate max-w-28">{product.seller.name}</span>
            <span className="text-stone-500">•</span>
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star size={9} className="fill-amber-400" />
              <span>{product.seller.rating}%</span>
            </div>
            <span className="text-stone-600">({product.seller.feedbackCount})</span>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[10px] text-stone-400 block font-mono">
                {product.type === 'auction' 
                  ? (isEn ? 'Current Bid' : 'වත්මන් ලංසුව') 
                  : (isEn ? 'Price' : 'මිල')}
              </span>
              <p className="text-lg sm:text-xl font-bold font-mono text-amber-400">
                ${product.price.toLocaleString()}
              </p>
            </div>

            {/* Auction Bids Count or Free Shipping tag */}
            <div className="text-right">
              {product.type === 'auction' ? (
                <span className="text-xs text-stone-300 font-medium font-sans block bg-stone-800 px-2 py-0.5 rounded border border-stone-750">
                  {product.bidsCount} {isEn ? 'bids' : 'ලංසු තබා ඇත'}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-emerald-400 tracking-wider">
                  {product.shippingPrice === 0 
                    ? (isEn ? 'FREE SHIPPING' : 'නොමිලේ බෙදාහැරීම') 
                    : `+ $${product.shippingPrice} ${isEn ? 'Shipping' : 'බෙදාහැරීමේ ගාස්තු'}`}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sourcing Location metadata */}
      <div className="bg-stone-950/40 px-4 py-2 border-t border-stone-850/65 flex items-center justify-between text-[10px] text-stone-500 font-mono">
        <div className="flex items-center gap-1">
          <MapPin size={10} className="text-stone-500" />
          <span className="truncate max-w-32">{product.location}</span>
        </div>
        <div className="flex items-center gap-0.5">
          <Sparkles size={9} className="text-amber-500 animate-pulse" />
          <span>LankaBay Verified</span>
        </div>
      </div>

    </div>
  );
}
