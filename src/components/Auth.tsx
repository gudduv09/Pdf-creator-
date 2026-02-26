import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Book as BookIcon, User as UserIcon, Mail, Lock, ChevronRight, Sparkles } from 'lucide-react';
import { type User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [email, setEmail] = useState('demo@luminapress.com');
  const [name, setName] = useState('Demo User');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name })
    });
    const user = await res.json();
    onLogin(user);
    setLoading(false);
  };

  return (
    <div className="min-h-full bg-white flex flex-col px-8 pt-20 pb-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1"
      >
        <div className="w-16 h-16 bg-neutral-900 rounded-2xl flex items-center justify-center mb-8 shadow-xl rotate-3">
          <BookIcon className="text-white" size={32} />
        </div>
        
        <h1 className="text-4xl font-bold tracking-tight text-neutral-900 mb-2">
          LuminaPress
        </h1>
        <p className="text-neutral-500 mb-12 text-lg">
          The professional architect for your next bestseller.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 ml-1">Full Name</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-2 focus:ring-neutral-200 transition-all outline-none"
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-2 focus:ring-neutral-200 transition-all outline-none"
                placeholder="hello@example.com"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full mt-8 py-4 bg-neutral-900 text-white font-bold rounded-2xl shadow-lg hover:bg-neutral-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : (
              <>
                <span>Get Started</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-neutral-100" />
          <span className="text-xs font-bold text-neutral-300 uppercase tracking-widest">Or continue with</span>
          <div className="h-[1px] flex-1 bg-neutral-100" />
        </div>

        <button className="w-full mt-6 py-4 bg-white border border-neutral-200 text-neutral-700 font-bold rounded-2xl hover:bg-neutral-50 transition-all flex items-center justify-center gap-3">
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          <span>Google Account</span>
        </button>
      </motion.div>

      <div className="text-center">
        <p className="text-xs text-neutral-400">
          By continuing, you agree to our <span className="text-neutral-900 font-bold underline">Terms</span> and <span className="text-neutral-900 font-bold underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
