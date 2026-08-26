import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock, User, Phone, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const AuthModal = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    closeLoginModal,
    login,
    register,
    forgotPassword,
    resetPassword,
    googleLogin
  } = useAuth();

  const { showToast } = useModal();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedResetToken, setGeneratedResetToken] = useState(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formEmail = (email || e.target.elements?.email?.value || '').trim().toLowerCase();
    const formPassword = (password || e.target.elements?.password?.value || '').trim();
    const formName = (name || e.target.elements?.name?.value || '').trim();
    const formPhone = (phone || e.target.elements?.phone?.value || '').trim();

    try {
      if (authModalMode === 'login' || authModalMode === 'staff_login') {
        const loggedUser = await login(formEmail, formPassword);
        showToast(`Welcome, ${loggedUser.name || 'Guest'}!`, 'success');
        if (loggedUser.role === 'superadmin') {
          navigate('/admin');
        } else if (loggedUser.role === 'staff') {
          navigate('/staff');
        }
      } else if (authModalMode === 'register') {
        const newUser = await register(formName, formEmail, formPhone, formPassword);
        showToast(`Welcome to Vashudhara, ${newUser.name}!`, 'success');
      } else if (authModalMode === 'forgot') {
        const res = await forgotPassword(formEmail);
        setGeneratedResetToken(res.dev_reset_token);
        showToast('Password reset link generated.', 'info');
        setAuthModalMode('reset');
      } else if (authModalMode === 'reset') {
        await resetPassword(resetToken, newPassword);
        showToast('Password reset successfully! Please sign in.', 'success');
        setAuthModalMode('login');
        setPassword('');
      }
    } catch (err) {
      showToast(err.message || 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMockGoogleAuth = async () => {
    setLoading(true);
    try {
      const mockEmail = prompt('Enter your Google Account email for fast sign-in:') || 'guest.traveler@gmail.com';
      const mockName = mockEmail.split('@')[0].replace('.', ' ');
      const user = await googleLogin({
        email: mockEmail,
        name: mockName.charAt(0).toUpperCase() + mockName.slice(1),
        token: 'google-oauth-mock-token'
      });
      showToast(`Signed in with Google as ${user.name}`, 'success');
    } catch (err) {
      showToast(err.message || 'Google sign in failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch (authModalMode) {
      case 'register':
        return 'Create Guest Account';
      case 'staff_login':
        return 'Staff & Admin Portal Login';
      case 'forgot':
        return 'Reset Your Password';
      case 'reset':
        return 'Set New Password';
      default:
        return 'Welcome to Vashudhara';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-resort-100 relative max-h-[90vh] overflow-y-auto custom-scrollbar">
        <button
          type="button"
          onClick={closeLoginModal}
          className="absolute top-5 right-5 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-resort-400 p-0.5 bg-white shadow-md mb-3">
            <img
              src="/assets/logo.jpg"
              alt="Vashudhara Logo"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <h3 className="text-xl font-bold font-serif text-stone-900">
            {getTitle()}
          </h3>
          <p className="text-xs text-stone-500 mt-1">
            {authModalMode === 'staff_login'
              ? 'Authorized staff & super admin dashboard access'
              : 'Sign in to reserve rooms, view bookings & special offers'}
          </p>
        </div>

        {authModalMode === 'reset' && generatedResetToken && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800">
            <p className="font-semibold mb-1">Password Reset Token (Generated for you):</p>
            <p className="font-mono bg-white p-2 rounded-xl border border-amber-200 break-all select-all">
              {generatedResetToken}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {authModalMode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          {authModalMode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>
            </div>
          )}

          {authModalMode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Reset Token
                </label>
                <input
                  name="token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste your reset token here"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    name="newPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {(authModalMode === 'login' || authModalMode === 'register' || authModalMode === 'staff_login') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                  Password
                </label>
                {authModalMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('forgot')}
                    className="text-xs text-resort-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-resort-600 hover:bg-resort-700 text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <span>Please wait...</span>
            ) : (
              <>
                <span>
                  {authModalMode === 'login' && 'Sign In to Account'}
                  {authModalMode === 'register' && 'Create Account'}
                  {authModalMode === 'staff_login' && 'Sign In as Staff / Admin'}
                  {authModalMode === 'forgot' && 'Send Reset Token'}
                  {authModalMode === 'reset' && 'Update Password'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {authModalMode === 'login' && (
          <div className="mt-5">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-stone-200"></div>
              <span className="flex-shrink mx-4 text-xs uppercase tracking-wider text-stone-400 font-medium">
                Or Continue With
              </span>
              <div className="flex-grow border-t border-stone-200"></div>
            </div>

            <button
              type="button"
              onClick={handleMockGoogleAuth}
              className="w-full mt-2 py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              Google One-Tap Sign In
            </button>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-stone-100 text-center text-xs text-stone-600">
          {authModalMode === 'login' && (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('register')}
                className="font-semibold text-resort-600 hover:underline"
              >
                Sign Up
              </button>
            </p>
          )}

          {authModalMode === 'register' && (
            <p>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="font-semibold text-resort-600 hover:underline"
              >
                Sign In
              </button>
            </p>
          )}

          {(authModalMode === 'forgot' || authModalMode === 'reset' || authModalMode === 'staff_login') && (
            <p>
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="font-semibold text-resort-600 hover:underline"
              >
                ← Back to Guest Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
