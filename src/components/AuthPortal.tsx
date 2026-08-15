import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, ShieldCheck, Sparkles, LogIn, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GlassModal from './GlassModal';


interface AuthPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (role: 'volunteer' | 'ngo_manager' | 'admin') => void;
}

export default function AuthPortal({ isOpen, onClose, onSuccess }: AuthPortalProps) {
  const { 
    signUpWithEmail, 
    signInWithEmail,
    resetPasswordForEmail
  } = useAuth();

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgotpassword'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'volunteer' | 'ngo_manager' | 'admin'>('volunteer');
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Recovery States
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setErrorMsg(null);
    setSuccessMsg(null);
    setNewPassword('');
    setConfirmNewPassword('');
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      setSuccessMsg("Success! Access token authenticated safely.");
      setTimeout(() => {
        onClose();
        // Trigger dashboard switch based on real user role
        // We handle actual redirection in App.tsx using useAuth() state sync
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.includes("operation-not-allowed") || err.code === "operation-not-allowed")) {
        setErrorMsg("Configuration Alert: The Email/Password provider is currently disabled. Please ensure Email/Password signup is enabled in your database configuration.");
      } else {
        setErrorMsg(err.message || "Invalid credentials. Please confirm and retry.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    
    if (password.length < 6) {
      setErrorMsg("Security mandate: Password must be at least 6 characters.");
      return;
    }

    // Force 'volunteer' unless registering as the bootstrap admin email
    const sanitizedRole = (email.toLowerCase() === 'nkurunzizayvesbertin@gmail.com') ? 'admin' : 'volunteer';

    setLoading(true);
    try {
      await signUpWithEmail(email, password, name, sanitizedRole);
      setSuccessMsg("Registration successfully verified by core database!");
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.includes("operation-not-allowed") || err.code === "operation-not-allowed")) {
        setErrorMsg("Configuration Alert: The Email/Password signup provider is currently disabled in your database project. Please enable Email/Password signup under your authentication settings.");
      } else {
        setErrorMsg(err.message || "Registration conflict or network block. Try another email.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim()) {
      setErrorMsg("Please provide an email address first.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("Security mandate: Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMsg("Passwords do not match. Please verify.");
      return;
    }

    setLoading(true);
    try {
      await resetPasswordForEmail(email, newPassword);
      setSuccessMsg("Success! New password updated in the system database.");
      setTimeout(() => {
        setAuthMode('signin');
        clearForm();
        setSuccessMsg("Your password has been successfully updated. Please sign in now using your new password.");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while resetting your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Secure Authentication Portal"
      maxWidth="max-w-md"
    >
      <div className="text-xs font-sans">
        <div className="space-y-4">
            
            {/* TAB SELECTOR BETWEEN SIGN IN & REGISTER */}
            {authMode !== 'forgotpassword' ? (
              <div className="flex border-b border-gray-150">
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); clearForm(); }}
                  className={`flex-1 py-2 text-center font-bold border-b-2 transition ${
                    authMode === 'signin' ? 'border-[#2E7D32] text-gray-900 font-extrabold' : 'border-transparent text-gray-400 hover:text-gray-600'
                  } cursor-pointer`}
                >
                  Sign In Session
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signup'); clearForm(); }}
                  className={`flex-1 py-2 text-center font-bold border-b-2 transition ${
                    authMode === 'signup' ? 'border-[#2E7D32] text-gray-900 font-extrabold' : 'border-transparent text-gray-400 hover:text-gray-600'
                  } cursor-pointer`}
                >
                  Create Account
                </button>
              </div>
            ) : (
              <div className="pb-2 border-b border-gray-150 text-left">
                <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">
                  Account Recovery Portal
                </h3>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Securely reset credentials for registered system users
                </p>
              </div>
            )}

            {/* ERROR INDICATOR */}
            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl font-semibold flex gap-2 items-start text-left">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* SUCCESS INDICATOR */}
            {successMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-[#2E7D32]/20 rounded-xl font-bold flex gap-2 items-center text-left">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* OR SIGN IN MANUALLY VIA STANDARD FORMS */}
            <AnimatePresence mode="wait">
              {authMode === 'signin' ? (
                <motion.form
                  key="signin-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleSignInSubmit}
                  className="space-y-3.5 text-left font-bold text-gray-500"
                >
                  <div>
                    <label className="block mb-1">EMAIL ADDRESS</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        placeholder="john.doe@gmail.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1">PASSWORD *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-end mt-1.5">
                      <button
                        type="button"
                        onClick={() => { setAuthMode('forgotpassword'); clearForm(); }}
                        className="text-[10px] text-gray-400 hover:text-[#2E7D32] font-semibold underline transition cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl transition cursor-pointer shadow-md disabled:opacity-50 text-center flex justify-center items-center gap-1.5"
                  >
                    <LogIn className="w-4 h-4" />
                    {loading ? "Verifying..." : "Secure Login"}
                  </button>
                </motion.form>
              ) : authMode === 'signup' ? (
                <motion.form
                  key="signup-form"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onSubmit={handleSignUpSubmit}
                  className="space-y-3 text-left font-bold text-gray-500"
                >
                  <div>
                    <label className="block mb-1">YOUR FULL NAME</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1">EMAIL ADDRESS</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        placeholder="john.doe@vms.org"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1">CHOOSE PASSWORD</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-gray-400">ASSIGN SYSTEM ACCOUNT ROLE</label>
                    <div className="grid grid-cols-1">
                      {[
                        { id: 'volunteer' as const, label: 'Volunteer' }
                      ].map((item) => {
                        const isRestricted = item.id !== 'volunteer' && email.toLowerCase() !== 'nkurunzizayvesbertin@gmail.com';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={isRestricted}
                            onClick={() => setRole(item.id)}
                            className={`py-2 px-1.5 rounded-xl border text-center transition font-bold text-[10px] ${
                              isRestricted 
                                ? 'opacity-40 cursor-not-allowed bg-gray-50 border-gray-100 text-gray-300'
                                : role === item.id 
                                  ? 'border-[#2E7D32] bg-[#2E7D32]/5 text-[#2E7D32] font-extrabold cursor-pointer' 
                                  : 'border-gray-200 hover:bg-gray-50 text-gray-500 cursor-pointer'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                    {email.toLowerCase() !== 'nkurunzizayvesbertin@gmail.com' && (
                      <p className="text-[9px] text-[#2E7D32] italic">
                        * World Vision Manager or Admin creation is securely restricted. Your account is assigned as a Volunteer.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#1565C0] hover:bg-blue-700 text-white font-bold rounded-xl transition cursor-pointer shadow-md disabled:opacity-50 text-center flex justify-center items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {loading ? "Registering Account..." : "Create New Profile"}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="forgot-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={handleResetPasswordSubmit}
                  className="space-y-4 text-left font-bold text-gray-500"
                >
                  <div>
                    <label className="block mb-1">EMAIL ADDRESS *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        placeholder="e.g. john.doe@volunteer.org"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1">NEW PASSWORD *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1">CONFIRM NEW PASSWORD *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        required
                        placeholder="Re-type new password"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-250 rounded-xl text-gray-800 focus:border-[#2E7D32] focus:outline-none"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#2E7D32] hover:bg-[#25632d] text-white font-bold rounded-xl transition cursor-pointer shadow-md disabled:opacity-50 text-center flex justify-center items-center gap-1.5"
                  >
                    {loading ? "Updating credentials..." : "Reset & Update Password"}
                  </button>

                  <div className="text-center pt-1.5">
                    <button
                      type="button"
                      onClick={() => { setAuthMode('signin'); clearForm(); }}
                      className="text-gray-400 hover:text-gray-600 font-bold hover:underline transition cursor-pointer"
                    >
                      ← Back to Login
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <p className="text-[10px] text-gray-400 text-center leading-relaxed max-w-xs mx-auto mt-4">
              Your credentials are automatically guarded with secure transport layers and real Supabase Row-Level Security (RLS) policies.
            </p>
          </div>

      </div>
    </GlassModal>
  );
}
