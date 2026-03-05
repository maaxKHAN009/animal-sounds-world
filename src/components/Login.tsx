import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { saveUserLocal } from '../lib/db';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Lock, User, Globe } from 'lucide-react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const setUser = useStore((state) => state.setUser);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister ? { username, password, country } : { username, password };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'An error occurred');
        return;
      }

      if (isRegister) {
        setMessage(data.message);
        setIsRegister(false);
        setUsername('');
        setPassword('');
        setCountry('');
      } else {
        setUser(data.user);
        await saveUserLocal(data.user);
        if (data.user.is_admin) {
          navigate('/admin');
        } else {
          navigate('/game');
        }
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 p-4 overflow-hidden relative">
      {/* Animated background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl translate-x-1/4 translate-y-1/4 animate-pulse delay-700"></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Main Card with Glassmorphism */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-cyan-400/30 rounded-3xl shadow-2xl p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400/30 to-blue-500/30 border border-cyan-400/50 mb-4">
              <span className="text-3xl">🌍</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent mb-2">
              {isRegister ? 'Join the World' : 'Welcome Back'}
            </h1>
            <p className="text-cyan-200/70 text-sm">Animal Sounds World - Experience Nature</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/50 backdrop-blur-sm">
              <p className="text-red-300 text-sm font-medium">⚠️ {error}</p>
            </div>
          )}

          {/* Success Message */}
          {message && (
            <div className="mb-5 p-4 rounded-xl bg-gradient-to-r from-green-500/20 to-lime-500/20 border border-green-500/50 backdrop-blur-sm">
              <p className="text-green-300 text-sm font-medium">✅ {message}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Field */}
            <div className="relative group">
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 opacity-0 group-hover:opacity-20 transition duration-300 blur`}></div>
              <div className="relative flex items-center bg-slate-800/50 border border-cyan-400/20 rounded-2xl px-4 py-3 focus-within:border-cyan-400/60 focus-within:bg-slate-800/80 transition-all duration-300">
                <User size={18} className="text-cyan-400/60 mr-3" />
                <input
                  type="text"
                  required
                  placeholder="Enter your username"
                  className="flex-1 bg-transparent text-cyan-100 placeholder-cyan-200/40 outline-none text-sm"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="relative group">
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 opacity-0 group-hover:opacity-20 transition duration-300 blur`}></div>
              <div className="relative flex items-center bg-slate-800/50 border border-cyan-400/20 rounded-2xl px-4 py-3 focus-within:border-cyan-400/60 focus-within:bg-slate-800/80 transition-all duration-300">
                <Lock size={18} className="text-cyan-400/60 mr-3" />
                <input
                  type="password"
                  required
                  placeholder="Enter your password"
                  className="flex-1 bg-transparent text-cyan-100 placeholder-cyan-200/40 outline-none text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </div>

            {/* Country Field (Register only) */}
            {isRegister && (
              <div className="relative group">
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 transition duration-300 blur`}></div>
                <div className="relative flex items-center bg-slate-800/50 border border-cyan-400/20 rounded-2xl px-4 py-3 focus-within:border-cyan-400/60 focus-within:bg-slate-800/80 transition-all duration-300">
                  <Globe size={18} className="text-purple-400/60 mr-3" />
                  <input
                    type="text"
                    required
                    placeholder="Your country"
                    className="flex-1 bg-transparent text-cyan-100 placeholder-cyan-200/40 outline-none text-sm"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    onFocus={() => setFocusedField('country')}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full relative group mt-6"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-2xl opacity-75 group-hover:opacity-100 transition duration-300 blur group-hover:blur-md"></div>
              <div className="relative flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white font-bold py-3 rounded-2xl group-hover:scale-[1.02] transition-transform duration-200">
                {isRegister ? (
                  <>
                    <UserPlus size={20} />
                    Request to Join
                  </>
                ) : (
                  <>
                    <LogIn size={20} />
                    Enter the World
                  </>
                )}
              </div>
            </button>
          </form>

          {/* Toggle Register/Login */}
          <div className="mt-8 text-center space-y-3">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-cyan-400/20"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 text-cyan-200/60">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setMessage('');
              }}
              className="w-full px-4 py-3 rounded-2xl border border-cyan-400/50 text-cyan-300 hover:text-cyan-100 hover:border-cyan-300 hover:bg-cyan-400/10 transition-all duration-300 text-sm font-medium"
            >
              {isRegister ? '← Back to Login' : 'Need an Account? →'}
            </button>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-cyan-400/20 text-center">
            <p className="text-cyan-200/50 text-xs">
              Demo Account: <span className="text-cyan-300 font-mono">maghaz._.khan</span> / <span className="text-cyan-300 font-mono">ubuntu099009</span>
            </p>
          </div>
        </div>

        {/* Bottom Decoration */}
        <div className="mt-6 text-center text-cyan-200/40 text-xs">
          <p>🎮 Explore | 🦁 Discover | 🌏 Connect</p>
        </div>
      </div>
    </div>
  );
}
