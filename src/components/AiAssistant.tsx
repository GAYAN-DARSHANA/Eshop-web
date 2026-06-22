/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Cpu, AlertCircle, HelpCircle, ArrowRight, CornerDownLeft } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

interface AiAssistantProps {
  lang: 'si' | 'en';
}

export default function AiAssistant({ lang }: AiAssistantProps) {
  const isEn = lang === 'en';
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-init',
      role: 'model',
      text: isEn 
        ? "Ayubowan! Welcom to LankaBay (eBay Sri Lanka) Smart Assistant. How can I guide your ecommerce shopping today? I specialize in advising about Ceylon blue sapphires, hand-picked high-grown tea grades, traditional Raksha wooden masks, and explaining auction system rules or global dispatch guidelines!"
        : "ආයුබෝවන්! ලංකාබේ (eBay ශ්‍රී ලංකා) AI සහායකයා වෙත සාදරයෙන් පිළිගනිමු. අද දින ඔබට අවශ්‍ය කුමන සේවාවක්ද? නිල් මැණික් සහතික, උසස් සිලෝන් තේ වර්ග, සාම්ප්‍රදායික වෙස්මුහුණු මෙන්ම වෙන්දේසි රීති හෝ නැව්ගත කිරීමේ තොරතුරු පිළිබඳව විමසීමට මට හැකියාව ඇත.",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll down to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Pre-configured question helpers
  const promptSugs = isEn ? [
    "What are the parameters to evaluate certified Ceylon Blue Sapphire quality?",
    "Explain difference between Ceylon Flowery Pekoe & Dust Tea grades.",
    "How does the bidding & maximum automatic sniping work on eBay SL?",
    "Draft a high-conversion eBay description for a traditional Kaduru Raksha mask."
  ] : [
    "සිලෝන් නිල් මැණික් සහතික ලබාගැනීම පිළිබඳ විස්තර කරන්න.",
    "දේශීය ඇණවුම් සඳහා ලංකා තැපැල් (Sri Lanka Post) බෙදාහැරීමේ මිල ගණන් කෙසේද?",
    "වෙන්දේසි ව්‍යුහය (eBay Option) යටතේ ලංසුවක් තබන්නේ කෙසේද?",
    "සිලෝන් තේ වල පවතින ප්‍රධාන ශ්‍රේණි (Tea Grades) මොනවාද?"
  ];

  // handle user inquiry submission
  const handleSubmitMessage = async (e: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const query = (customText || inputText).trim();
    if (!query || submitting) return;

    const userMsg: Message = {
      id: 'm_' + Date.now().toString(36),
      role: 'user',
      text: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSubmitting(true);

    try {
      const chatContext = [...messages, userMsg].map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: chatContext })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, {
          id: 'model_' + Date.now().toString(36),
          role: 'model',
          text: data.text,
          timestamp: new Date()
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: 'model_err_' + Date.now().toString(36),
          role: 'model',
          text: isEn 
            ? "I encountered an error querying the Gemini engine. Please check your secrets configuration or try again shortly."
            : "ශ්‍රී ලංකා සර්වර් දොරටුවෙන් පිළිතුරු ලබාගැනීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.",
          timestamp: new Date()
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        id: 'model_conn_err_' + Date.now().toString(36),
        role: 'model',
        text: isEn 
          ? "Network connection timed out. Make sure your server is online." 
          : "ජාල සම්බන්ධතා දෝෂයකි.",
        timestamp: new Date()
      }]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans flex flex-col lg:flex-row gap-8 items-stretch">
      
      {/* Left Column: AI Interface Core Info & Guides */}
      <div className="w-full lg:w-1/3 space-y-6">
        <div className="bg-stone-900 border border-stone-800 p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-amber-500/10 p-2 rounded-xl text-amber-500">
              <Sparkles size={20} className="animate-spin-slow text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-extrabold text-stone-100">LankaBay AI-Genie</h3>
              <p className="text-xs text-amber-500/70 font-mono tracking-wider">Enterprise Smart Port</p>
            </div>
          </div>

          <p className="text-xs text-stone-300 leading-relaxed mb-4">
            {isEn
              ? "Welcome to our customized Gemini commerce brain! Trained on local Sri Lankan handcrafted arts, tea fields, gemological regulations, and standard eBay procedures."
              : "අපගේ සුවිශේෂී ත්‍රිවිධ කෘත්‍රිම බුද්ධි සහායකයා වෙත පිවිසෙන්න! ශ්‍රී ලංකාවේ මැණික් සහතිකකරණය, තේවතු වගා තොරතුරු, දේශීය ප්‍රවාහන මුදල් සීමාවන් මෙන්ම වෙන්දේසි නීති සියල්ලම එය තේරුම් ගනී."}
          </p>

          <div className="space-y-3.5 border-t border-stone-800 pt-4 text-xs font-medium">
            <h4 className="text-stone-400 uppercase tracking-widest font-bold text-[10px] mb-2">{isEn ? 'Consultation Scopes' : 'විමසිය හැකි කරුණු'}</h4>
            <div className="flex items-start gap-2 text-stone-300">
              <ArrowRight size={12} className="text-amber-500 shrink-0 mt-1" />
              <span>{isEn ? "Detailed Ceylon Pekoe & OP brewing guides" : "සිලෝන් තේ (Pekoe, OP) සාදන අයුරු"}</span>
            </div>
            <div className="flex items-start gap-2 text-stone-300">
              <ArrowRight size={12} className="text-amber-500 shrink-0 mt-1" />
              <span>{isEn ? "Gem authentications & Ratnapura mines index" : "රත්නපුර මැණික් පතල් හා විශ්වාසනීය සහතික"}</span>
            </div>
            <div className="flex items-start gap-2 text-stone-300">
              <ArrowRight size={12} className="text-amber-500 shrink-0 mt-1" />
              <span>{isEn ? "Custom descriptions writing & tags drafting" : "විකුණුම් විස්තර සහ ටැග් සැකසීම"}</span>
            </div>
          </div>
        </div>

        {/* eBay SL Post Rates Quick Guide */}
        <div className="bg-stone-900 border border-stone-800 p-5 rounded-xl text-xs text-stone-300">
          <HelpCircle size={16} className="text-amber-500 mb-2" />
          <h4 className="font-bold text-stone-200 mb-1">{isEn ? 'Bidding & Snipe Rules' : 'වෙන්දේසි ව්‍යවස්ථා'}</h4>
          <p className="leading-relaxed text-stone-400 font-sans">
            {isEn 
              ? "All bidding auctions have transparent countdown limiters. Once you bid, our system secures your quote database instantly. Bid increase minimum rate is automatically $1." 
              : "සියලු වෙන්දේසි අවසන් වන වේලාව දර්ශනය වේ. ඔබ තබන ලංසු සජීවීව දත්ත ගබඩාවේ සටහන් වන අතර අවම ලංසු වැඩි වීම $1 කි."}
          </p>
        </div>
      </div>

      {/* Right Column: Dynamic Terminal chatbot panel */}
      <div className="flex-1 bg-stone-900 border border-stone-850 rounded-2xl flex flex-col justify-between shadow-2xl overflow-hidden min-h-[500px]">
        {/* Terminal Header status info */}
        <div className="bg-stone-950 px-5 py-4 border-b border-stone-850 flex items-center justify-between text-xs font-mono select-none">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-stone-300">gemini-3.5-flash@lankabay-db</span>
          </div>
          <div className="flex items-center gap-2 text-stone-500">
            <Cpu size={12} />
            <span>SSL SECURE PORT</span>
          </div>
        </div>

        {/* Chat Scroll container */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[460px] min-h-[290px]">
          {messages.map((m, idx) => {
            const isModel = m.role === 'model';
            return (
              <div 
                key={m.id || idx}
                className={`flex gap-3 max-w-[85%] ${isModel ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
              >
                {/* avatar shield */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                  isModel 
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/25' 
                    : 'bg-stone-800 text-stone-200 border-stone-750'
                }`}>
                  {isModel ? <Bot size={15} /> : <User size={15} />}
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-stone-500 font-mono block">
                    {isModel ? 'LankaBay AI' : 'Customer Guest'} • {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  
                  <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans ${
                    isModel 
                      ? 'bg-stone-950/70 text-stone-200 border border-stone-850 rounded-tl-none' 
                      : 'bg-amber-500 text-stone-950 font-medium rounded-tr-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })}
          
          {submitting && (
            <div className="flex gap-3 mr-auto items-center max-w-[85%] animate-pulse">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                <Bot size={15} className="animate-bounce" />
              </div>
              <div className="bg-stone-950/70 px-4 py-2.5 rounded-xl border border-stone-850 text-stone-400 text-xs font-mono">
                {isEn ? 'AI-Genie calculating...' : 'AI සහායකයා ලියමින් පවතී...'}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips list directly above terminal input prompt */}
        <div className="bg-stone-950/40 p-4 border-t border-stone-850/65">
          <span className="text-[10px] text-stone-500 font-mono uppercase block mb-2">{isEn ? 'Suggested queries:' : 'නිතර අසන ප්‍රශ්න:'}</span>
          <div className="flex flex-wrap gap-2">
            {promptSugs.map((sug, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => handleSubmitMessage(e, sug)}
                className="bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-400 border border-stone-800 hover:border-amber-500/20 text-[10px] sm:text-xs rounded-lg px-2.5 py-1.5 cursor-pointer max-w-full truncate transition-all text-left font-sans"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* User prompt submission shell */}
        <form onSubmit={(e) => handleSubmitMessage(e)} className="bg-stone-950 p-4 border-t border-stone-850 flex gap-3 items-center select-none">
          <input
            type="text"
            required
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isEn ? "Ask me anything about Ceylon Sourcing or eBay SL..." : "සිලෝන් නිෂ්පාදන හෝ වෙන්දේසි තොරතුරු විමසන්න..."}
            className="flex-1 bg-stone-900 border border-stone-800 text-stone-200 text-xs sm:text-sm rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={submitting || !inputText.trim()}
            className="p-2.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-md shrink-0"
          >
            <Send size={15} />
          </button>
        </form>

      </div>

    </div>
  );
}
