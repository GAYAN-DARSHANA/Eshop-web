/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Plus, Edit2, Trash2, Check, RefreshCw, Clipboard, MapPin, Truck, HelpCircle, Package, Layers, Info, Sparkles } from 'lucide-react';
import { Product, Order, SpecItem, User } from '../types';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onRefresh: () => void;
  lang: 'si' | 'en';
  currentUser: User | null;
}

export default function AdminPanel({ products, orders, onRefresh, lang, currentUser }: AdminPanelProps) {
  const isEn = lang === 'en';
  const [activeSubTab, setActiveSubTab] = useState<'listings' | 'orders' | 'stats'>('listings');

  // Add listing state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Groceries (Ceylon Products)');
  const [newPrice, setNewPrice] = useState(25);
  const [newType, setNewType] = useState<'auction' | 'buy_it_now'>('buy_it_now');
  const [newCondition, setNewCondition] = useState<'New' | 'Used (Like New)' | 'Refurbished' | 'Parts / Repair'>('New');
  const [newLocation, setNewLocation] = useState('Colombo, Sri Lanka');
  const [newShippingPrice, setNewShippingPrice] = useState(5);
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=600');
  const [newDescription, setNewDescription] = useState('Premium high quality authentic item sourced directly from the finest local workshops.');
  const [newDurationDays, setNewDurationDays] = useState(7);
  // Specs state
  const [specLabel, setSpecLabel] = useState('');
  const [specValue, setSpecValue] = useState('');
  const [specsList, setSpecsList] = useState<SpecItem[]>([
    { label: 'Origin', value: 'Sri Lanka' },
    { label: 'Handicraft', value: 'Traditional' }
  ]);

  // Editing state
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editTitle, setEditTitle] = useState('');

  // Shipping updates state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [newTrackingStatus, setNewTrackingStatus] = useState<Order['trackingStatus']>('Dispatched from Hub');
  const [updateLocation, setUpdateLocation] = useState('Nuwara Eliya Sorting Office');
  const [dispatcherComment, setDispatcherComment] = useState('');

  const [feedback, setFeedback] = useState('');
  const [errorFeedback, setErrorFeedback] = useState('');

  const [aiGenerating, setAiGenerating] = useState(false);

  const handleAiGenerateListing = async () => {
    if (!newTitle.trim()) {
      setErrorFeedback(isEn ? 'Please first enter a product title to guide the AI Copywriter.' : 'ස්වයංක්‍රීයව විස්තර ලිවීමට කරුණාකර පළමුව භාණ්ඩයේ නම ඇතුළත් කරන්න.');
      return;
    }
    setAiGenerating(true);
    setFeedback('');
    setErrorFeedback('');
    try {
      const res = await fetch('/api/ai-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          condition: newCondition
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.description) {
          setNewDescription(data.description);
          if (data.specs && Array.isArray(data.specs)) {
            setSpecsList(data.specs);
          }
          setFeedback(isEn ? 'Successfully compiled professional eBay copy and specs via Gemini AI!' : 'Gemini AI සහයෙන් නව විස්තරය සහ තාක්ෂණික දත්ත සිරස්තල නිර්මාණය විය!');
        } else {
          setErrorFeedback('No content generated.');
        }
      } else {
        setErrorFeedback('Failed communicating writing requests.');
      }
    } catch (e) {
      setErrorFeedback('Connection timed out.');
    } finally {
      setAiGenerating(false);
    }
  };

  // Auto-fill some nice standard image URLs depending on category selection to assist admins
  useEffect(() => {
    if (newCategory === 'Jewelry & Watches') {
      setNewImage('https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600');
    } else if (newCategory === 'Groceries (Ceylon Products)') {
      setNewImage('https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600');
    } else if (newCategory === 'Collectibles & Antiques') {
      setNewImage('https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=600');
    } else if (newCategory === 'Electronics') {
      setNewImage('https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600');
    }
  }, [newCategory]);

  // Categories list
  const categories = [
    'Electronics',
    'Collectibles & Antiques',
    'Jewelry & Watches',
    'Fashion & Accessories',
    'Home & Garden',
    'Groceries (Ceylon Products)'
  ];

  // Add Spec parameters
  const handleAddSpecItem = () => {
    if (!specLabel.trim() || !specValue.trim()) return;
    setSpecsList(prev => [...prev, { label: specLabel.trim(), value: specValue.trim() }]);
    setSpecLabel('');
    setSpecValue('');
  };

  const handleRemoveSpecItem = (idx: number) => {
    setSpecsList(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit Product POST
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorFeedback('');

    if (!newTitle.trim()) {
      setErrorFeedback('Please enter a product title.');
      return;
    }

    const payload: Partial<Product> = {
      title: newTitle.trim(),
      category: newCategory,
      price: Number(newPrice),
      type: newType,
      condition: newCondition,
      description: newDescription,
      image: newImage,
      location: newLocation,
      shippingPrice: Number(newShippingPrice),
      endTime: Date.now() + newDurationDays * 24 * 60 * 60 * 1000,
      specs: specsList,
      seller: {
        name: 'LankaBayStore_Authorized',
        rating: 100.0,
        feedbackCount: 52
      }
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': currentUser?.role || '',
          'X-Username': currentUser?.username || ''
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFeedback(isEn ? 'Successfully created new eBay SL listing!' : 'නව භාණ්ඩය සාර්ථකව විකුණුම් ලැයිස්තුවට එක් කරන ලදී!');
        // Reset state
        setNewTitle('');
        setNewPrice(50);
        setSpecsList([{ label: 'Origin', value: 'Sri Lanka' }]);
        setShowAddForm(false);
        onRefresh();
      } else {
        const errData = await res.json();
        setErrorFeedback(errData.error || 'Failed to list product');
      }
    } catch (err) {
      setErrorFeedback('Connection error with fullstack backend.');
    }
  };

  // Save edit PUT
  const handleSaveProductEdit = async (prodId: string) => {
    setFeedback('');
    setErrorFeedback('');
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': currentUser?.role || '',
          'X-Username': currentUser?.username || ''
        },
        body: JSON.stringify({ price: Number(editPrice), title: editTitle })
      });

      if (res.ok) {
        setFeedback(isEn ? 'Product details adjusted successfully.' : 'සංශෝධනයන් සාර්ථකව යාවත්කාලීන කෙරිණි.');
        setEditingProdId(null);
        onRefresh();
      } else {
        setErrorFeedback('Failed updating records.');
      }
    } catch (err) {
      setErrorFeedback('Connection error.');
    }
  };

  // Delete item DELETE
  const handleDeleteProduct = async (prodId: string) => {
    if (!window.confirm(isEn ? 'Are you sure you want to delete this listing?' : 'මෙම භාණ්ඩය විකුණුම් ලැයිස්තුවෙන් ඉවත් කිරීමට අවශ්‍ය බව සහතිකද?')) return;
    setFeedback('');
    setErrorFeedback('');

    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: {
          'X-User-Role': currentUser?.role || '',
          'X-Username': currentUser?.username || ''
        }
      });

      if (res.ok) {
        setFeedback(isEn ? 'Product deleted successfully.' : 'භාණ්ඩය භාණ්ඩ ලැයිස්තුවෙන් ඉවත් කරන ලදී.');
        onRefresh();
      } else {
        setErrorFeedback('Failed to delete item.');
      }
    } catch (err) {
      setErrorFeedback('Connection error.');
    }
  };

  // Submit Order location tracking status PUT
  const handleUpdateTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    setFeedback('');
    setErrorFeedback('');

    try {
      const res = await fetch(`/api/orders/${selectedOrderId}/tracking`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': currentUser?.role || '',
          'X-Username': currentUser?.username || ''
        },
        body: JSON.stringify({
          trackingStatus: newTrackingStatus,
          location: updateLocation,
          comment: dispatcherComment
        })
      });

      if (res.ok) {
        setFeedback(isEn ? 'Order tracking logs updated successfully!' : 'ඇණවුම් ලුහුබැඳීමේ සටහන සාර්ථකව යාවත්කාලීන කෙරිණි!');
        setSelectedOrderId(null);
        setDispatcherComment('');
        onRefresh();
      } else {
        setErrorFeedback('Failed updating transit log on database.');
      }
    } catch (err) {
      setErrorFeedback('Connection failure.');
    }
  };

  // Calculate high-level stats indicators
  const totalSalesSum = orders.reduce((sum, ord) => sum + ord.total, 0);
  const auctionCount = products.filter(p => p.type === 'auction').length;
  const buyItNowCount = products.filter(p => p.type === 'buy_it_now').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      
      {/* Intro administrative warning badge */}
      <div className="bg-amber-500/10 border border-amber-500/35 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow mb-8">
        <div className="flex gap-3">
          <ShieldAlert className="text-amber-500 shrink-0 mt-0.5" size={24} />
          <div>
            <h3 className="text-base font-bold text-stone-100 flex items-center gap-1.5">
              <span>{isEn ? 'eBay Sri Lanka Merchant Control Panel' : 'පරිපාලක පාලක පැනලය (Merchant Panel)'}</span>
              <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">LIVE ADMIN</span>
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              {isEn 
                ? 'Authorized merchant portal. Controls listed catalog items, tracks buyers shipments, and monitors biddings persistent transactions'
                : 'විකුණුම් ලැයිස්තු කළමනාකරණය, ඇණවුම් ලැබීම් සහ ප්‍රවාහන තත්ත්වයන් (Tracking Logs) යාවත්කාලීන කිරීමේ නිල අංශය.'}
            </p>
          </div>
        </div>

        <button 
          onClick={onRefresh}
          className="px-4 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={12} />
          <span>{isEn ? 'Sync Server Cache' : 'දත්ත සමමුහුර්ත කරන්න'}</span>
        </button>
      </div>

      {/* Admin SubNavigation tabs */}
      <div className="flex border-b border-stone-800 gap-1 mb-8 overflow-x-auto">
        <button
          onClick={() => { setActiveSubTab('listings'); setFeedback(''); setErrorFeedback(''); }}
          className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'listings' 
              ? 'border-amber-500 text-amber-100 bg-amber-500/5' 
              : 'border-transparent text-stone-500 hover:text-stone-300'
          }`}
        >
          <Layers size={14} />
          <span>{isEn ? 'Manage Catalog Listings' : 'ලැයිස්තුගත භාණ්ඩ'}</span>
        </button>

        <button
          onClick={() => { setActiveSubTab('orders'); setFeedback(''); setErrorFeedback(''); }}
          className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'orders' 
              ? 'border-amber-500 text-amber-100 bg-amber-500/5' 
              : 'border-transparent text-stone-500 hover:text-stone-300'
          }`}
        >
          <Truck size={14} />
          <span>{isEn ? `Customer Orders (${orders.length})` : `ඇණවුම් යාවත්කාලීන (${orders.length})`}</span>
        </button>

        <button
          onClick={() => { setActiveSubTab('stats'); setFeedback(''); setErrorFeedback(''); }}
          className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'stats' 
              ? 'border-amber-500 text-amber-100 bg-amber-500/5' 
              : 'border-transparent text-stone-500 hover:text-stone-300'
          }`}
        >
          <Clipboard size={14} />
          <span>{isEn ? 'Channel Statistics overview' : 'වෙළඳ විශ්ලේෂණ'}</span>
        </button>
      </div>

      {/* Alert Notifications feedback loops */}
      {feedback && <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 p-4 rounded-xl text-center text-xs sm:text-sm mb-6 font-medium">{feedback}</div>}
      {errorFeedback && <div className="bg-red-500/10 border border-red-500/25 text-red-100 p-4 rounded-xl text-center text-xs sm:text-sm mb-6 font-medium">{errorFeedback}</div>}

      {/* RENDER ACTIVE SUBTAB PANEL */}
      {activeSubTab === 'listings' && (
        <div className="space-y-6">
          
          {/* List action button header bar */}
          <div className="flex justify-between items-center bg-stone-900 border border-stone-850 p-4 rounded-xl">
            <h4 className="text-xs sm:text-sm font-mono text-stone-400 font-semibold">{isEn ? 'Live Listings Sourced Catalog' : 'සජීවී භාණ්ඩ සංචිත කළමනාකරණය'}</h4>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold text-xs sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus size={16} />
              <span>{isEn ? 'List New Product' : 'නව භාණ්ඩයක් එක් කරන්න'}</span>
            </button>
          </div>

          {/* ADD PRODUCT EXPANDABLE FORM CONSOLE */}
          {showAddForm && (
            <form onSubmit={handleCreateProduct} className="bg-stone-900 border border-stone-800 p-6 rounded-2xl shadow-xl space-y-6">
              <h3 className="text-base sm:text-lg font-serif font-bold text-stone-100 border-b border-stone-800 pb-3">{isEn ? 'Add New Sourced eBay Item' : 'නව සිලෝන් භාණ්ඩයක් ලැයිස්තුගත කරන්න'}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Product Title' : 'භාණ්ඩ නාමය:'}</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Enter attractive eBay product title with keywords..."
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-3.5 py-2 focus:outline-none focus:border-amber-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Category Select' : 'වර්ගීකරණය:'}</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500 font-sans cursor-pointer"
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Listing Buying Model Style' : 'වාණිජ ආකෘතිය:'}</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500 font-sans cursor-pointer"
                  >
                    <option value="buy_it_now">{isEn ? 'Buy It Now (Fixed Price)' : 'දැන් මිලදී ගන්න (ස්ථාවර)'}</option>
                    <option value="auction">{isEn ? 'Auction (Highest Bid Wins)' : 'වෙන්දේසිය'}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Base price / Starting Bid ($)' : 'පදනම් මිල / ආරම්භක ලංසුව ($):'}</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 font-mono text-xs sm:text-sm rounded-lg px-3.5 py-2 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Shipping Fee ($)' : 'ප්‍රවාහන ගාස්තුව ($):'}</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newShippingPrice}
                    onChange={(e) => setNewShippingPrice(Number(e.target.value))}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 font-mono text-xs sm:text-sm rounded-lg px-3.5 py-2 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Condition state' : 'භාණ්ඩයේ තත්ත්වය:'}</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as any)}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500 font-sans cursor-pointer"
                  >
                    <option value="New">New</option>
                    <option value="Used (Like New)">Used (Like New)</option>
                    <option value="Refurbished">Refurbished</option>
                    <option value="Parts / Repair">Parts / Repair</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Sourcing Dispatch Origin' : 'ඇරඹුම් ස්ථානය:'}</label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-3.5 py-2"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs text-stone-400 block mb-1.5 font-sans font-medium">{isEn ? 'Illustration Image URL' : 'ඡායාරූප සබැඳිය:'}</label>
                  <input
                    type="text"
                    required
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 font-mono text-xs sm:text-sm rounded-lg px-3.5 py-2"
                  />
                </div>
              </div>

              {/* Specifications addition builder */}
              <div className="border border-stone-800 p-4 rounded-xl space-y-4">
                <span className="text-xs text-amber-500 font-mono uppercase tracking-widest block">{isEn ? 'Item Specifications' : 'භාණ්ඩයේ තාක්ෂණික දත්ත'}</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Spec Label (e.g. Gemstone)"
                    value={specLabel}
                    onChange={(e) => setSpecLabel(e.target.value)}
                    className="bg-stone-950 border border-stone-800 text-stone-200 text-xs rounded-lg px-3 py-2 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. Blue Sapphire)"
                    value={specValue}
                    onChange={(e) => setSpecValue(e.target.value)}
                    className="bg-stone-950 border border-stone-800 text-stone-200 text-xs rounded-lg px-3 py-2 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSpecItem}
                    className="bg-stone-800 hover:bg-stone-750 text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
                  >
                    Add specifications item
                  </button>
                </div>

                {/* Specs List Tags rendering */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {specsList.map((item, idx) => (
                    <div key={idx} className="bg-stone-950 border border-stone-800 text-stone-300 text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                      <span className="font-semibold text-stone-400">{item.label}:</span>
                      <span>{item.value}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSpecItem(idx)}
                        className="text-red-400 font-bold hover:text-red-300 ml-1 cursor-pointer"
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-baseline mb-1.5 flex-wrap gap-2">
                  <label className="text-xs text-stone-400 font-sans font-medium">{isEn ? 'Rich product description guidelines' : 'නිෂ්පාදන විස්තරය:'}</label>
                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={handleAiGenerateListing}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/35 text-amber-400 hover:text-amber-300 border border-amber-500/30 rounded-lg text-[10px] sm:text-xs font-semibold cursor-pointer select-none transition-all disabled:opacity-50"
                  >
                    <Sparkles size={12} className={aiGenerating ? 'animate-spin text-amber-400' : 'animate-pulse text-amber-400'} />
                    <span>{aiGenerating ? (isEn ? 'Gemini AI Writing...' : 'Gemini ක්‍රියාත්මක වෙමින්...') : (isEn ? '🪄 Auto-Compose Description & Specs with Gemini AI' : '🪄 Gemini සහයෙන් විස්තරය ලියන්න')}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-3.5 py-2 focus:outline-none font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-stone-800 hover:bg-stone-800 text-stone-400 rounded-lg cursor-pointer text-xs sm:text-sm font-semibold"
                >
                  {isEn ? 'Cancel' : 'අවලංගු කරන්න'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-lg cursor-pointer text-xs sm:text-sm"
                >
                  {isEn ? 'Publish eBay SL Listing' : 'නිකුත් කරන්න'}
                </button>
              </div>
            </form>
          )}

          {/* CATALOG TABLE GRID */}
          <div className="bg-stone-1000 border border-stone-850 rounded-2xl overflow-hidden shadow-lg select-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm text-stone-300">
                <thead className="bg-stone-950 text-[10px] text-stone-500 uppercase tracking-wider font-mono border-b border-stone-850">
                  <tr>
                    <th className="p-4">{isEn ? 'Product Item details' : 'භාණ්ඩ විස්තරය'}</th>
                    <th className="p-4">{isEn ? 'Listing Selling Model' : 'ආකෘතිය'}</th>
                    <th className="p-4">{isEn ? 'Listing Base Cost' : 'හිලව් මිල'}</th>
                    <th className="p-4">{isEn ? 'Location' : 'පිහිටීම'}</th>
                    <th className="p-4 text-center">{isEn ? 'Operations' : 'මාධ්‍ය පාලක'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850 bg-stone-900/45">
                  {products.map((prod) => {
                    const isEditing = editingProdId === prod.id;

                    return (
                      <tr key={prod.id} className="hover:bg-stone-900/90 transition-colors">
                        <td className="p-4">
                          <div className="flex gap-3 items-center">
                            <img src={prod.image} alt={prod.title} referrerPolicy="no-referrer" className="w-10 h-10 rounded object-cover shrink-0 border border-stone-800" />
                            <div className="min-w-0 max-w-sm sm:max-w-md">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="bg-stone-950 border border-stone-800 text-stone-100 text-xs px-2 py-1 rounded w-full focus:outline-none"
                                />
                              ) : (
                                <p className="font-bold text-stone-100 truncate">{prod.title}</p>
                              )}
                              <p className="text-[10px] text-stone-400 mt-1 uppercase font-mono">{prod.category} • <span className="text-amber-500 font-semibold">{prod.condition}</span></p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${
                            prod.type === 'auction' 
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                              : 'bg-stone-950 text-stone-400 border border-stone-800'
                          }`}>
                            {prod.type}
                          </span>
                        </td>

                        <td className="p-4 font-mono font-bold text-stone-200">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <span>$</span>
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(Number(e.target.value))}
                                className="bg-stone-950 border border-stone-800 text-amber-500 font-mono text-xs px-1.5 py-1 rounded w-20 focus:outline-none"
                              />
                            </div>
                          ) : (
                            <span>${prod.price.toLocaleString()}</span>
                          )}
                        </td>

                        <td className="p-4 font-mono text-stone-400 text-xs truncate max-w-32">
                          {prod.location}
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  onClick={() => handleSaveProductEdit(prod.id)}
                                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-600 text-stone-950 font-bold text-xs rounded transition-all cursor-pointer"
                                >
                                  {isEn ? 'Save' : 'සුරකින්න'}
                                </button>
                                <button
                                  onClick={() => setEditingProdId(null)}
                                  className="p-1 text-stone-500 hover:text-stone-300 text-xs underline cursor-pointer"
                                >
                                  {isEn ? 'Cancel' : 'අවලංගු' }
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    setEditingProdId(prod.id);
                                    setEditPrice(prod.price);
                                    setEditTitle(prod.title);
                                    setFeedback('');
                                    setErrorFeedback('');
                                  }}
                                  className="p-1.5 border border-stone-800 hover:border-amber-500/20 text-stone-400 hover:text-amber-400 rounded transition-all cursor-pointer"
                                  title={isEn ? "Modify Pricing" : "මිල සංශෝධනය"}
                                >
                                  <Edit2 size={13} />
                                </button>

                                <button
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 border border-stone-800 hover:border-red-500/20 text-stone-400 hover:text-red-400 rounded transition-all cursor-pointer"
                                  title={isEn ? "Drop listing" : "ඉවත් කරන්න"}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ADMIN ACTIVE ACTIONS TAB: CUSTOMERS ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-stone-900 border border-stone-850 p-4 rounded-xl flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-mono text-stone-400 font-semibold">{isEn ? 'Incoming Purchases & Shipments' : 'ලැබී ඇති දේශීය හා ජාත්‍යන්තර ඇණවුම්'}</h4>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded font-bold">{orders.length} ACTIVE ORDERS</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Orders Index column list (2/3 width) */}
            <div className="lg:col-span-2 space-y-4">
              {orders.length === 0 ? (
                <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-8 text-center text-stone-400">
                  <Package className="mx-auto text-stone-500 mb-2" size={32} />
                  <p>{isEn ? 'No customer purchases placed yet on this server session.' : 'තවමත් ඇණවුම් කිසිවක් ලැබී නොමැත.'}</p>
                </div>
              ) : (
                orders.map((ord) => (
                  <div 
                    key={ord.id}
                    onClick={() => {
                      setSelectedOrderId(ord.id);
                      setNewTrackingStatus(ord.trackingStatus);
                      setUpdateLocation('Colombo Sorting Office');
                      setDispatcherComment(ord.comment || '');
                      setFeedback('');
                      setErrorFeedback('');
                    }}
                    className={`bg-stone-900 border p-5 rounded-2xl cursor-pointer transition-all select-none hover:border-amber-400/25 ${
                      selectedOrderId === ord.id 
                        ? 'border-amber-500 ring-1 ring-amber-500 shadow-md' 
                        : 'border-stone-850'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] text-stone-500 font-mono uppercase block">ORDER REF ID</span>
                        <h4 className="font-bold font-mono text-amber-500 text-sm sm:text-base">{ord.id}</h4>
                        <span className="text-[10px] text-stone-500 block mt-0.5">{new Date(ord.placedTime).toLocaleString()}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-stone-400 block">{isEn ? 'Total Spending:' : 'මුළු ඇණවුම් වටිනාකම:'}</span>
                        <span className="font-mono font-bold text-stone-100 text-sm sm:text-base">${ord.total.toLocaleString()}</span>
                        <span className="block text-[10px] text-emerald-400 font-bold mt-1 uppercase">Payment Verified</span>
                      </div>
                    </div>

                    <div className="bg-stone-950/40 p-3 rounded-lg border border-stone-850/80 mb-4 text-xs font-sans">
                      <p className="font-bold text-stone-300">{ord.customer.name} • <span className="font-mono font-normal text-stone-400 text-[11px]">{ord.customer.phone}</span></p>
                      <p className="text-stone-400 text-[11px] mt-1 italic truncate">{ord.customer.address}</p>
                    </div>

                    <div className="flex justify-between items-center text-xs font-mono border-t border-stone-800/80 pt-3">
                      <span className="text-stone-500">{ord.items.length} {isEn ? 'item packages' : 'උපකරණ'}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                        <span className="text-amber-400 font-bold">{ord.trackingStatus}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Shipments logs editor console (1/3 width) */}
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-6 space-y-6">
              <h3 className="text-sm font-bold font-mono text-stone-200 uppercase tracking-widest border-b border-stone-800 pb-3 block flex items-center gap-1">
                <Truck size={15} className="text-amber-500" />
                <span>{isEn ? 'Shipment Transit Editor' : 'ප්‍රවාහන ලඝු සටහන්'}</span>
              </h3>

              {selectedOrderId ? (
                <form onSubmit={handleUpdateTracking} className="space-y-4">
                  <div className="bg-stone-950 p-3 rounded-lg text-xs leading-relaxed border border-stone-850">
                    <span className="text-stone-400 font-mono uppercase block text-[9px] mb-1">Editing Shipping logs for order:</span>
                    <span className="font-bold font-mono text-amber-500 block text-sm">{selectedOrderId}</span>
                  </div>

                  <div>
                    <label className="text-xs text-stone-300 block mb-1.5 font-sans font-medium">{isEn ? 'Current Transit State Select' : 'වත්මන් ප්‍රවාහන තත්ත්වය:'}</label>
                    <select
                      value={newTrackingStatus}
                      onChange={(e) => setNewTrackingStatus(e.target.value as any)}
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-2.5 py-2 cursor-pointer font-sans"
                    >
                      <option value="Order Placed">Order Placed</option>
                      <option value="Dispatched from Hub">Dispatched from Hub</option>
                      <option value="Shipped (SL Post)">Shipped (SL Post)</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-stone-300 block mb-1.5 font-sans font-medium">{isEn ? 'Active Scanning Location' : 'ලුහුබැඳීමේ ස්ථානය:'}</label>
                    <input
                      type="text"
                      required
                      value={updateLocation}
                      onChange={(e) => setUpdateLocation(e.target.value)}
                      placeholder="e.g. Central Mail Exchange, Colombo 01"
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-3.5 py-2 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-stone-300 block mb-1.5 font-sans font-medium">{isEn ? 'Remarks note / carrier comment' : 'කැපී පෙනෙන සටහන (Remarks):'}</label>
                    <textarea
                      rows={3}
                      value={dispatcherComment}
                      onChange={(e) => setDispatcherComment(e.target.value)}
                      placeholder="e.g. Package handed over to SL Post registered mail."
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-lg px-3.5 py-2 font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold py-2.5 rounded-lg text-xs sm:text-sm transition-all cursor-pointer shadow"
                  >
                    {isEn ? 'Commit Transit state' : 'සටහන ඇතුළත් කරන්න'}
                  </button>
                  
                  <p className="text-[10px] text-stone-500 font-sans leading-relaxed text-center">
                    {isEn 
                      ? "Submitting this instantly appends the log item. Customers can immediately key in their order reference to see transit stepper progress in real-time."
                      : "යාවත්කාලීන කිරීමෙන් පසුව පාරිභෝගිකයාට තමන්ගේ Tracking ID එක මඟින් සජීවීව ප්‍රගතිය නැරඹිය හැකිය."}
                  </p>
                </form>
              ) : (
                <div className="text-center py-10 text-stone-500 text-xs">
                  <Info size={20} className="mx-auto mb-2 text-stone-600" />
                  <p>{isEn ? 'Click on any customer order on the left to edit its live shipment logs and tracking checkpoints.' : 'ප්‍රවාහන සටහන් යාවත්කාලීන කිරීම සඳහා වම්පසින් ඇණවුමක් තෝරන්න.'}</p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* MERCANT CHANNEL STATISTICS SUBTAB */}
      {activeSubTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 select-none">
            <div className="bg-stone-900 border border-stone-850 p-5 rounded-2xl">
              <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono block">Gross merchandise volumes</span>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-500 mt-1">${totalSalesSum.toLocaleString()}</p>
              <span className="text-[10px] text-emerald-400 block mt-2 font-bold uppercase font-sans">Verified Transactions</span>
            </div>

            <div className="bg-stone-900 border border-stone-850 p-5 rounded-2xl">
              <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono block">Total Live listings</span>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-stone-100 mt-1">{products.length}</p>
              <span className="text-[10px] text-stone-400 block mt-2 font-mono">{auctionCount} Auctions / {buyItNowCount} Fixed Buy</span>
            </div>

            <div className="bg-stone-900 border border-stone-850 p-5 rounded-2xl">
              <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono block">Acquired Orders</span>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-stone-100 mt-1">{orders.length}</p>
              <span className="text-[10px] text-stone-400 block mt-2 font-sans">Checkout volume: {(orders.length / Math.max(1, products.length) * 100).toFixed(1)}% ratio</span>
            </div>

            <div className="bg-stone-900 border border-stone-850 p-5 rounded-2xl">
              <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono block">System Connection Status</span>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 mt-1 uppercase">ONLINE</p>
              <span className="text-[10px] text-stone-500 block mt-2 font-mono">Node / Express API port 3000 ready</span>
            </div>
          </div>

          <div className="bg-stone-900 border border-stone-850 p-6 rounded-2xl space-y-4">
            <h4 className="text-xs text-stone-300 uppercase tracking-widest font-bold">Category Distribution Bar Index</h4>
            
            <div className="space-y-3 font-sans">
              {categories.map((cat, idx) => {
                const count = products.filter(p => p.category === cat).length;
                const ratio = (count / Math.max(1, products.length)) * 100;
                
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-stone-300 font-medium">{cat}</span>
                      <span className="text-stone-400 font-mono font-bold">{count} items ({ratio.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 bg-stone-950 rounded-full overflow-hidden border border-stone-850">
                      <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${ratio}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
