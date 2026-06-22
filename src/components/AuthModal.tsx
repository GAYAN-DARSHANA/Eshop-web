/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Lock, User as UserIcon, Mail, Phone, MapPin, Eye, EyeOff, ShieldCheck, UserCheck, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  lang: 'si' | 'en';
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess, lang }: AuthModalProps) {
  const isEn = lang === 'en';
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { username, password }
      : { username, password, name, email, role: 'customer', phone, address };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        if (isLogin) {
          setSuccess(isEn ? 'Logged in successfully!' : 'සාර්ථකව ඇතුළු විය!');
          setTimeout(() => {
            onLoginSuccess(data.user);
            onClose();
            // Reset form states
            setUsername('');
            setPassword('');
            setLoading(false);
          }, 800);
        } else {
          setSuccess(isEn ? 'Registration successful! Switching to login...' : 'ලියාපදිංචිය සාර්ථකයි! ඇතුළු වීමේ පෝරමයට මාරු වේ...');
          setTimeout(() => {
            setIsLogin(true);
            setLoading(false);
            setSuccess('');
          }, 1500);
        }
      } else {
        setError(data.error || (isEn ? 'An error occurred. Please try again.' : 'දෝෂයක් සිදු විය. නැවත උත්සාහ කරන්න.'));
        setLoading(false);
      }
    } catch (err) {
      setError(isEn ? 'Network connection failed.' : 'ජාල සම්බන්ධතාවය අසාර්ථක විය.');
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Glassmorphic Backdrop overlay */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/90 backdrop-blur-sm"
      />

      {/* Auth Card Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: 'spring', duration: 0.4 }}
        className="relative w-full max-w-lg bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl z-10 text-stone-100 flex flex-col max-h-[90vh]"
      >
        {/* Header decoration */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500" />
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-stone-850 text-stone-400 hover:text-white transition-all cursor-pointer z-20"
        >
          <X size={18} />
        </button>

        {/* Scrollable Form Stage */}
        <div className="overflow-y-auto px-6 py-8 sm:px-8">
          {/* Brand/Heading */}
          <div className="text-center mb-6">
            <div className="inline-flex bg-amber-500/10 text-amber-500 p-3 rounded-2xl mb-3 border border-amber-500/25">
              <UserCheck size={28} />
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-amber-500">
              {isLogin 
                ? (isEn ? 'Sign In to LankaBay' : 'ලංකාබේ වෙත ඇතුළු වන්න') 
                : (isEn ? 'Create LankaBay Account' : 'නව ගිණුමක් සාදන්න')}
            </h2>
            <p className="text-[11px] sm:text-xs text-stone-400 mt-1 max-w-sm mx-auto">
              {isLogin
                ? (isEn ? 'Access personalized bidding wars, shipment tracking checklists, and instant checkouts.' : 'පුද්ගලීකරණය කළ ලංසු තැබීම්, ඇණවුම් ලුහුබැඳීම් සහ වේගවත් මිලදී ගැනීම් සඳහා පිවිසෙන්න.')
                : (isEn ? 'Fill in your details to register as a Customer and start shopping.' : 'පාරිභෝගිකයෙකු ලෙස ලියාපදිංචි වී සාප්පු සවාරි ආරම්භ කිරීමට ඔබගේ විස්තර ඇතුළත් කරන්න.')}
            </p>
          </div>

          {/* Form Actions switch tabs */}
          <div className="flex bg-stone-950 p-1.5 rounded-2xl border border-stone-850/80 mb-6">
            <button
              onClick={() => { if (!isLogin) toggleMode(); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                isLogin 
                  ? 'bg-amber-500 text-stone-950 shadow-md font-extrabold' 
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              {isEn ? 'Sign In' : 'ඇතුළු වන්න'}
            </button>
            <button
              onClick={() => { if (isLogin) toggleMode(); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                !isLogin 
                  ? 'bg-amber-500 text-stone-950 shadow-md font-extrabold' 
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              {isEn ? 'Register' : 'ලියාපදිංචි වන්න'}
            </button>
          </div>

          {/* Error and Success Banners */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl flex items-start gap-2.5 text-xs mb-5 font-semibold leading-relaxed"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl flex items-start gap-2.5 text-xs mb-5 font-semibold leading-relaxed animate-pulse"
              >
                <ShieldCheck size={15} className="shrink-0 mt-0.5" />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Core Fields Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username Input */}
            <div>
              <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                {isEn ? 'Username' : 'පරිශීලක නාමය:'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder={isEn ? "e.g. john_doe" : "පරිශීලක නාමය ඇතුළත් කරන්න..."}
                  className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 pl-10 focus:outline-none focus:border-amber-500 transition-all font-mono"
                />
                <UserIcon className="absolute left-3 top-3 text-stone-500" size={15} />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                {isEn ? 'Password' : 'මුරපදය:'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? "••••••••" : "මුරපදය ඇතුළත් කරන්න..."}
                  className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 pl-10 pr-10 focus:outline-none focus:border-amber-500 transition-all font-mono"
                />
                <Lock className="absolute left-3 top-3 text-stone-500" size={15} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-stone-500 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* REGISTRATION-ONLY EXTENSIONS */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pt-2"
              >

                {/* Full Name */}
                <div>
                  <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                    {isEn ? 'Full Name' : 'සම්පූර්ණ නම:'}
                  </label>
                  <input
                    type="text"
                    required={!isLogin}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEn ? "e.g. John Doe" : "ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න..."}
                    className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-amber-500 font-sans"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                    {isEn ? 'Email Address' : 'විද්‍යුත් ලිපිනය:'}
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required={!isLogin}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john.doe@example.com"
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 pl-10 focus:outline-none focus:border-amber-500 font-sans"
                    />
                    <Mail className="absolute left-3 top-3.5 text-stone-500" size={14} />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                    {isEn ? 'Phone Number (Optional)' : 'දුරකථන අංකය (විකල්ප):'}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+94 77 1234567"
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 pl-10 focus:outline-none focus:border-amber-500 font-sans"
                    />
                    <Phone className="absolute left-3 top-3.5 text-stone-500" size={14} />
                  </div>
                </div>

                {/* Delivery Address */}
                <div>
                  <label className="text-[10px] sm:text-xs text-stone-400 block mb-1 font-medium">
                    {isEn ? 'Delivery Address (Optional)' : 'බෙදාහැරීමේ ලිපිනය (විකල්ප):'}
                  </label>
                  <div className="relative">
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={isEn ? "No 120, Kandy Road, Kiribathgoda, Sri Lanka" : "භාණ්ඩ ලැබිය යුතු ලිපිනය..."}
                      className="w-full bg-stone-950 border border-stone-800 text-stone-100 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 pl-10 focus:outline-none focus:border-amber-500 font-sans leading-relaxed"
                    />
                    <MapPin className="absolute left-3 top-3.5 text-stone-500" size={14} />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-bold py-3.5 rounded-xl text-xs sm:text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-50 select-none"
            >
              {loading ? (
                <RefreshCw className="animate-spin text-stone-950" size={16} />
              ) : (
                isLogin 
                  ? (isEn ? 'Sign In to Account' : 'ගිණුමට ඇතුළු වන්න') 
                  : (isEn ? 'Register Account' : 'ගිණුම ලියාපදිංචි කරන්න')
              )}
            </button>
          </form>

          {/* Seed accounts tip */}
          {isLogin && (
            <div className="mt-5 p-3 rounded-xl bg-stone-950/60 border border-stone-850/60 text-[10px] leading-relaxed text-stone-500">
              <span className="font-bold text-stone-400 block uppercase tracking-wider mb-1">💡 Seed credentials for testing:</span>
              <ul className="list-disc pl-3.5 space-y-0.5">
                <li><strong>Admin:</strong> username: <code className="text-amber-500/85">admin</code> | password: <code className="text-amber-500/85">admin123</code></li>
                <li><strong>Customer:</strong> username: <code className="text-amber-500/85">customer</code> | password: <code className="text-amber-500/85">customer123</code></li>
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
