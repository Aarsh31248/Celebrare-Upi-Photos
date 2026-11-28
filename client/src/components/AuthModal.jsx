import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LogIn, UserPlus, Sparkles, KeyRound } from 'lucide-react';
import { api } from '../api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({
    name: '',
    studioName: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/signup';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : form;

      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('celebrare_auth_token', data.token);
      onAuthSuccess(data.photographer);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillTestAccount = (email) => {
    setMode('login');
    setError('');
    setForm({ ...form, email, password: 'Test@1234' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DFD5C7] bg-[#FBF8F3] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#7A1631] px-6 py-4 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#E5C170]" />
                <h3 className="font-royal text-xl font-bold">
                  {mode === 'login' ? 'Photographer Login' : 'Create Studio Account'}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mode Switch Tabs */}
            <div className="grid grid-cols-2 border-b border-[#E6DDD0] bg-white text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-3 transition cursor-pointer ${
                  mode === 'login'
                    ? 'border-b-2 border-[#7A1631] text-[#7A1631]'
                    : 'text-[#6B5E55] hover:text-[#1E1916]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-3 transition cursor-pointer ${
                  mode === 'signup'
                    ? 'border-b-2 border-[#7A1631] text-[#7A1631]'
                    : 'text-[#6B5E55] hover:text-[#1E1916]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              {mode === 'signup' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      Photographer Name
                    </label>
                    <input
                      required
                      placeholder="e.g. Rohan Verma"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      Studio Name
                    </label>
                    <input
                      required
                      placeholder="e.g. Royal Frames Studio"
                      value={form.studioName}
                      onChange={(e) => setForm({ ...form, studioName: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="aarav@royalstudio.in"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                  Password
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7A1631] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#611026] disabled:opacity-50 cursor-pointer"
              >
                {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Login to Studio Dashboard'
                    : 'Create Studio Account'}
                </span>
              </button>

              {/* Quick Demo Test Accounts Strip */}
              <div className="rounded-xl border border-[#E6DDD0] bg-white p-3 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-[#8C6518]">
                  <KeyRound className="h-3.5 w-3.5" /> Test Accounts (Password: Test@1234)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fillTestAccount('aarav@royalstudio.in')}
                    className="rounded-md border border-[#DFD5C7] bg-[#FBF8F3] px-2.5 py-1 font-mono text-[11px] text-[#1E1916] hover:border-[#7A1631] cursor-pointer"
                  >
                    aarav@royalstudio.in
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestAccount('meera@candidcaptures.in')}
                    className="rounded-md border border-[#DFD5C7] bg-[#FBF8F3] px-2.5 py-1 font-mono text-[11px] text-[#1E1916] hover:border-[#7A1631] cursor-pointer"
                  >
                    meera@candidcaptures.in
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}