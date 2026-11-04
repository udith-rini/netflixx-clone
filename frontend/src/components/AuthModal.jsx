import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register, guestLogin } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestDemo = async () => {
    setError('');
    setLoading(true);
    try {
      await guestLogin();
      onClose();
    } catch (err) {
      setError('Guest demo login failed. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      {/* Modal Box with Netflix background styling */}
      <div className="relative w-full max-w-md bg-black/80 border border-neutral-800 rounded-lg shadow-2xl p-8 sm:p-10 text-white">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Netflix Brand Tag */}
        <div className="text-center mb-6">
          <span className="text-3xl font-extrabold tracking-tighter text-[#E50914] uppercase drop-shadow">
            NETFLIX
          </span>
          <h2 className="text-2xl font-bold mt-2">
            {isLogin ? 'Sign In' : 'Sign Up'}
          </h2>
        </div>

        {/* Guest 1-Click Demo Login Banner */}
        <button
          type="button"
          onClick={handleGuestDemo}
          disabled={loading}
          className="w-full mb-6 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 hover:from-neutral-700 hover:to-neutral-600 border border-neutral-600 rounded py-2.5 px-4 flex items-center justify-center space-x-2 text-sm font-semibold transition cursor-pointer shadow hover:scale-[1.02] active:scale-98"
        >
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>Quick 1-Click Guest Demo</span>
        </button>

        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-neutral-700"></div>
          <span className="px-3 text-xs text-neutral-400 font-medium uppercase">Or continue with email</span>
          <div className="flex-1 border-t border-neutral-700"></div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/60 border border-red-500 rounded text-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#333333] border border-neutral-700 focus:border-white rounded px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
                />
                <UserIcon className="w-4 h-4 text-neutral-400 absolute right-3 top-3.5" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#333333] border border-neutral-700 focus:border-white rounded px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
              <Mail className="w-4 h-4 text-neutral-400 absolute right-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#333333] border border-neutral-700 focus:border-white rounded px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
              <Lock className="w-4 h-4 text-neutral-400 absolute right-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E50914] hover:bg-[#c11119] text-white font-bold py-3 rounded transition cursor-pointer shadow-lg hover:scale-[1.01] active:scale-98 disabled:opacity-50 mt-2"
          >
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        {/* Toggle between Sign In / Sign Up */}
        <div className="mt-6 text-sm text-neutral-400 text-center">
          {isLogin ? (
            <p>
              New to Netflix?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(false);
                  setError('');
                }}
                className="text-white hover:underline font-semibold cursor-pointer ml-1"
              >
                Sign up now.
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true);
                  setError('');
                }}
                className="text-white hover:underline font-semibold cursor-pointer ml-1"
              >
                Sign in.
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
