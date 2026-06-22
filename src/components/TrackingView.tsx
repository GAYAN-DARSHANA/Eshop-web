/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Package, Search, MapPin, Clock, ShieldCheck, HelpCircle, Truck, ClipboardList } from 'lucide-react';
import { Order } from '../types';

interface TrackingViewProps {
  lang: 'si' | 'en';
}

export default function TrackingView({ lang }: TrackingViewProps) {
  const isEn = lang === 'en';
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle looking up an order
  const handleTrackingLookup = async (e: React.FormEvent, directId?: string) => {
    e.preventDefault();
    const idToSearch = (directId || trackingId).trim();
    if (!idToSearch) return;

    setLoading(true);
    setErrorMsg('');
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${idToSearch}`);
      const data = await res.json();
      if (res.ok) {
        setOrder(data);
      } else {
        setErrorMsg(data.error || (isEn ? 'No tracking record matches that ID.' : 'මෙම ලුහුබැඳීමේ අංකය සඳහා දත්ත හමුනොවිය.'));
      }
    } catch (err) {
      setErrorMsg(isEn ? 'Failed to fetch tracking data.' : 'දත්ත ලබාගැනීමට නොහැකි විය.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to render tracking steps
  const steps: Order['trackingStatus'][] = [
    'Order Placed',
    'Dispatched from Hub',
    'Shipped (SL Post)',
    'Out for Delivery',
    'Delivered'
  ];

  const getStepIndex = (status: Order['trackingStatus']) => {
    return steps.indexOf(status);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-100 flex items-center justify-center gap-2 mb-2">
          <Truck size={28} className="text-amber-500" />
          <span>{isEn ? 'eBay Sri Lanka Order Tracking' : 'ඇණවුම් ලුහුබැඳීම (e-Gate Tracking)'}</span>
        </h2>
        <p className="text-sm text-stone-400 max-w-xl mx-auto leading-relaxed">
          {isEn
            ? "Enter your unique tracking credentials or lookup past orders to view live sorting locations, courier timestamps, and transit states."
            : "ශ්‍රී ලංකා තැපැල් (Sri Lanka Post) සහ DHL හරහා නැව්ගත කෙරෙන ඔබගේ ඇණවුම ඇති ස්ථානය සජීවීව බලාගැනීමට ලුහුබැඳීමේ අංකය ඇතුළත් කරන්න."}
        </p>
      </div>

      {/* Lookup search bar */}
      <form onSubmit={handleTrackingLookup} className="bg-stone-900 border border-stone-800 p-5 rounded-xl shadow-md mb-8 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            required
            placeholder={isEn ? "Enter Tracking ID (e.g. EB-SL-84910)" : "ලුහුබැඳීමේ අංකය (උදා: EB-SL-84910) ඇතුළත් කරන්න"}
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            className="w-full bg-stone-950 border border-stone-800 text-stone-100 font-mono text-sm px-4 py-3 pl-10 rounded-lg focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
          <Search className="absolute left-3 top-3.5 text-stone-500" size={16} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold px-6 py-3 rounded-lg cursor-pointer transition-all text-xs sm:text-sm font-semibold select-none flex items-center justify-center gap-1.5"
        >
          {loading ? (isEn ? 'Searching...' : 'සොයමින්...') : (isEn ? 'Track Status' : 'ලුහුබඳින්න')}
        </button>
      </form>

      {/* Prebuilt tracking demo keys if no order loaded */}
      {!order && (
        <div className="bg-stone-900/50 border border-stone-800/80 rounded-xl p-5 mb-8 text-center text-stone-300">
          <HelpCircle size={24} className="text-amber-500 mx-auto mb-2 animate-bounce" />
          <h3 className="text-sm font-bold text-stone-200 mb-1">
            {isEn ? 'Demo Tracking Code available' : 'පරීක්ෂා කිරීම සඳහා ආදර්ශ ඇණවුම් අංකය'}
          </h3>
          <p className="text-xs text-stone-400 max-w-md mx-auto mb-3">
            {isEn
              ? 'Wanna see how our order tracking, log history, and admin dispatch controls look in real-time? Use this active Tracking ID:'
              : 'ලුහුබැඳීමේ පද්ධතිය ක්‍රියා කරන ආකාරය බැලීම සඳහා පහත ආදර්ශ අංකය ක්ලික් කරන්න:'}
          </p>
          <button
            onClick={(e) => {
              setTrackingId('EB-SL-84910');
              handleTrackingLookup(e, 'EB-SL-84910');
            }}
            className="inline-flex items-center gap-1 bg-stone-950 text-amber-400 font-mono text-xs border border-amber-500/25 px-4 py-2 rounded-lg hover:border-amber-500 cursor-pointer transition-all"
          >
            <span>EB-SL-84910</span>
            <span className="text-[10px] bg-amber-500/10 px-1.5 rounded uppercase font-bold text-amber-500">Demo</span>
          </button>
        </div>
      )}

      {/* Error Output */}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 p-4 rounded-xl text-center text-sm mb-8">
          {errorMsg}
        </div>
      )}

      {/* Order Status Display Section */}
      {order && (
        <div className="bg-stone-900 border border-stone-850 rounded-2xl p-6 sm:p-8 shadow-xl space-y-8">
          
          {/* Header metadata row */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-stone-800/85 pb-5 gap-3">
            <div>
              <span className="text-[11px] text-stone-400 font-mono tracking-widest block uppercase">{isEn ? 'Tracking Reference Number' : 'ලුහුබැඳීමේ විමර්ශන අංකය'}</span>
              <h3 className="text-lg sm:text-xl font-bold font-mono text-amber-500 mt-1">{order.id}</h3>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[11px] text-stone-400 font-sans block">{isEn ? 'Latest Status Update:' : 'වත්මන් තත්ත්වය:'}</span>
              <span className="inline-block px-3 py-1 bg-amber-500/15 text-amber-400 border border-amber-400/20 text-xs font-bold rounded-full mt-1">
                {order.trackingStatus}
              </span>
            </div>
          </div>

          {/* Stepper progress indicator */}
          <div className="py-2.5">
            <h4 className="text-xs text-stone-400 uppercase tracking-widest font-bold mb-6">{isEn ? 'Delivery Timeline' : 'භාරදීමේ ප්‍රගතිය'}</h4>
            
            {/* Desktop stepper row */}
            <div className="hidden sm:flex justify-between items-center relative select-none">
              <div className="absolute left-6 right-6 h-0.5 bg-stone-850 top-4 -z-10">
                <div 
                  className="h-full bg-amber-500 transition-all duration-500" 
                  style={{ width: `${(getStepIndex(order.trackingStatus) / (steps.length - 1)) * 100}%` }}
                />
              </div>

              {steps.map((st, idx) => {
                const isActive = getStepIndex(order.trackingStatus) >= idx;
                const isCurrent = getStepIndex(order.trackingStatus) === idx;

                return (
                  <div key={idx} className="flex flex-col items-center flex-1 text-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs border transition-all duration-300 ${
                      isCurrent 
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-[0_0_15px_rgb(217,119,6,0.4)] scale-110' 
                        : isActive 
                        ? 'bg-stone-950 text-amber-500 border-amber-500' 
                        : 'bg-stone-900 text-stone-500 border-stone-800'
                    }`}>
                      {idx + 1}
                    </div>
                    <span className={`text-[10px] sm:text-xs mt-2.5 font-sans font-medium px-1 leading-tight ${
                      isCurrent ? 'text-amber-400 font-bold' : isActive ? 'text-stone-300' : 'text-stone-500'
                    }`}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mobile vertical stepper column */}
            <div className="sm:hidden space-y-4">
              {steps.map((st, idx) => {
                const isActive = getStepIndex(order.trackingStatus) >= idx;
                const isCurrent = getStepIndex(order.trackingStatus) === idx;

                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[10px] border shrink-0 ${
                      isCurrent 
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-md animate-pulse' 
                        : isActive 
                        ? 'bg-stone-950 text-amber-500 border-amber-500' 
                        : 'bg-stone-900 text-stone-500 border-stone-800'
                    }`}>
                      {idx + 1}
                    </div>
                    <span className={`text-xs font-semibold ${
                      isCurrent ? 'text-amber-400' : isActive ? 'text-stone-300' : 'text-stone-500'
                    }`}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Customer / Consignee details card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-stone-950/40 border border-stone-850 p-5 rounded-xl font-sans">
            <div className="space-y-2">
              <span className="text-[10px] text-stone-500 font-mono block uppercase">{isEn ? 'Consignee / Customer info' : 'භාණ්ඩ ලබාගන්නා:'}</span>
              <p className="text-sm font-bold text-stone-200">{order.customer.name}</p>
              <p className="text-xs text-stone-400">{order.customer.email}</p>
              <p className="text-xs text-stone-400">{order.customer.phone}</p>
            </div>
            
            <div className="space-y-2">
              <span className="text-[10px] text-stone-500 font-mono block uppercase">{isEn ? 'Shipping Destination' : 'බෙදාහරින ලිපිනය:'}</span>
              <div className="flex items-start gap-1">
                <MapPin size={14} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-stone-400 leading-relaxed font-mono">{order.customer.address}</p>
              </div>
            </div>
          </div>

          {/* Ordered item summaries */}
          <div>
            <h4 className="text-xs text-stone-400 uppercase tracking-widest font-bold mb-3 flex items-center gap-1">
              <ClipboardList size={13} className="text-amber-500" />
              <span>{isEn ? 'Items in Shipment Package' : 'පෙට්ටියේ අඩංගු උපකරණ ලැයිස්තුව'}</span>
            </h4>
            <div className="space-y-2.5">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex gap-3 bg-stone-950/20 border border-stone-850/60 p-3 rounded-lg items-center">
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded object-cover border border-stone-800" 
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-stone-200 truncate">{item.title}</p>
                    <p className="text-[10px] sm:text-xs text-stone-500">
                      {isEn ? 'Qty:' : 'ප්‍රමාණය:'} {item.quantity} • {isEn ? 'Unit cost:' : 'ඒකක මිල:'} ${item.price.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs sm:text-sm font-bold font-mono text-amber-500">${(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking logs detailed chronological history */}
          <div>
            <h4 className="text-xs text-stone-400 uppercase tracking-widest font-bold mb-4 flex items-center gap-1">
              <Clock size={13} className="text-amber-500" />
              <span>{isEn ? 'Detailed Transit Route Log' : 'සජීවී ප්‍රවාහන සටහන'}</span>
            </h4>
            <div className="relative border-l-2 border-stone-800 ml-4 pl-6 space-y-6">
              {order.trackingLogs.map((log, idx) => (
                <div key={idx} className="relative">
                  {/* Stepper Dot node */}
                  <div className={`absolute -left-[31px] top-1.5 w-3 h-3 rounded-full border-2 ${
                    idx === 0 
                      ? 'bg-amber-500 border-amber-400 scale-110 shadow-md' 
                      : 'bg-stone-900 border-stone-700'
                  }`} />
                  
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className={`text-xs font-bold leading-none ${idx === 0 ? 'text-amber-400' : 'text-stone-300'}`}>
                        {log.status}
                      </span>
                      <span className="text-[10px] text-stone-500 font-mono">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-stone-400 mt-1 flex items-center gap-0.5">
                      <MapPin size={11} className="text-stone-500" />
                      <span className="font-mono text-stone-300">{log.location}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Admin custom dispatcher remarks comment if present */}
            {order.comment && (
              <div className="mt-6 bg-amber-500/5 border border-amber-500/20 p-4 rounded-lg text-xs leading-relaxed">
                <span className="font-bold text-amber-400 uppercase block mb-1">
                  {isEn ? 'Carrier / Dispatch Note Comments:' : 'කැපී පෙනෙන සටහන:'}
                </span>
                <p className="text-stone-300 font-serif italic">"{order.comment}"</p>
              </div>
            )}
          </div>

          <div className="border-t border-stone-800/80 pt-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 text-xs font-sans">
            <span className="text-stone-500 flex items-center gap-1">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>SSL Protected Tracking Secure Port</span>
            </span>
            <span className="text-stone-500">{isEn ? 'Estimated delivery counts local Holidays.' : 'දේශීය නිවාඩු දින ප්‍රවාහනය ප්‍රමාද විය හැක.'}</span>
          </div>

        </div>
      )}

    </div>
  );
}
