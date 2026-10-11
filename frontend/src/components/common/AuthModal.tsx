import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  ChefHat,
  Bike,
  ShoppingBag,
  Key,
  Building2,
  Smartphone,
  MapPin,
  Sparkles,
  LogIn,
  UserPlus,
  Briefcase,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { UserRole, UserProfile, Restaurant } from '../../types';
import * as api from '../../api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string }) => void;
  onRoleLoginSuccess?: (role: UserRole, user: { name: string; email: string }, profile?: UserProfile) => void;
  initialRole?: UserRole;
  initialMode?: 'login' | 'signup';
}

type AuthStep = 'login' | 'signup' | 'forgot' | 'otp';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onRoleLoginSuccess,
  initialRole = 'customer',
  initialMode = 'login',
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [step, setStep] = useState<AuthStep>(initialMode);

  // Common form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Terms agreement
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Dynamic restaurant list for staff signup
  const [availableRestaurants, setAvailableRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('1');

  // Role-specific fields
  // Customer
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('Hyderabad');

  // Staff
  const [stationId, setStationId] = useState('STAFF-101 (Main Kitchen)');
  const [designation, setDesignation] = useState('Head Chef');

  // Driver
  const [driverId, setDriverId] = useState('RIDER-404');
  const [vehicleType, setVehicleType] = useState('EV Scooter');
  const [vehicleNumber, setVehicleNumber] = useState('TS 09 HH 1010');

  // Admin
  const [securityToken, setSecurityToken] = useState('MASTER-KEY-882');

  // Misc
  const [otp, setOtp] = useState(['4', '8', '2', '9']);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch restaurants for dynamic station/restaurant picker
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const list = await api.getRestaurants();
        if (isMounted && list && list.length > 0) {
          setAvailableRestaurants(list);
          setSelectedRestaurantId(String(list[0].id));
          setStationId(`STAFF-101 (${list[0].name})`);
        }
      } catch (err) {
        console.warn('Could not fetch restaurants list for staff signup:', err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Reset or initialize on open or when initialRole/initialMode changes
  useEffect(() => {
    if (isOpen) {
      if (initialRole) setSelectedRole(initialRole);
      setStep(initialMode || 'login');
      setAuthError(null);
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [isOpen, initialRole, initialMode]);

  // Real-time password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-zinc-200 dark:bg-zinc-700', textColor: 'text-zinc-400' };
    let score = 0;
    if (password.length >= 6) score += 25;
    if (password.length >= 10) score += 15;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[0-9]/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 20;

    if (score < 40) {
      return { score: Math.max(score, 20), label: 'Weak', color: 'bg-rose-500', textColor: 'text-rose-500' };
    }
    if (score < 75) {
      return { score, label: 'Moderate', color: 'bg-amber-500', textColor: 'text-amber-500' };
    }
    return { score: 100, label: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-500' };
  }, [password]);

  if (!isOpen) return null;

  // Configuration map for each role portal
  const rolePortals: Record<
    UserRole,
    {
      label: string;
      badge: string;
      loginTitle: string;
      signupTitle: string;
      loginSubtitle: string;
      signupSubtitle: string;
      icon: React.ReactNode;
      color: string;
      badgeColor: string;
      bgAccent: string;
      defaultEmail: string;
      defaultName: string;
    }
  > = {
    customer: {
      label: 'Customer',
      badge: 'Customer Portal',
      loginTitle: 'Customer Food Ordering',
      signupTitle: 'Create Customer Account',
      loginSubtitle: 'Order gourmet food, earn wallet cashbacks & track live deliveries.',
      signupSubtitle: 'Sign up to order food, earn ₹100 wallet cashback & enjoy rapid delivery.',
      icon: <ShoppingBag className="w-5 h-5 text-[#FF6B00]" />,
      color: '#FF6B00',
      badgeColor: 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/30',
      bgAccent: 'from-[#FF6B00]/20 to-amber-500/10',
      defaultEmail: 'customer@hungryhub.in',
      defaultName: 'Bondada Manoj Kumar',
    },
    staff: {
      label: 'Staff & Kitchen',
      badge: 'Staff & Kitchen Portal',
      loginTitle: 'Kitchen & Restaurant Staff',
      signupTitle: 'Staff & Chef Registration',
      loginSubtitle: 'Manage live Kitchen Display System (KDS), orders & inventory.',
      signupSubtitle: 'Register your kitchen profile to manage live tickets, KDS & dish menus.',
      icon: <ChefHat className="w-5 h-5 text-amber-500" />,
      color: '#F59E0B',
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      bgAccent: 'from-amber-500/20 to-orange-500/10',
      defaultEmail: 'staff@pizzeria.in',
      defaultName: 'Chef Mario (Head Chef)',
    },
    driver: {
      label: 'Delivery Partner',
      badge: 'Delivery Agent Portal',
      loginTitle: 'Delivery Agent Navigation',
      signupTitle: 'Delivery Partner Onboarding',
      loginSubtitle: 'Accept dispatch orders, view live GPS route & verify customer OTPs.',
      signupSubtitle: 'Register your vehicle to accept neighborhood deliveries & earn daily payouts.',
      icon: <Bike className="w-5 h-5 text-emerald-500" />,
      color: '#10B981',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      bgAccent: 'from-emerald-500/20 to-teal-500/10',
      defaultEmail: 'driver@hungryhub.in',
      defaultName: 'Alex Rivera (Express Agent)',
    },
    admin: {
      label: 'Administrator',
      badge: 'System Admin Portal',
      loginTitle: 'Administrator Core',
      signupTitle: 'Admin Account Registration',
      loginSubtitle: 'Access platform revenue analytics, user databases & financial logs.',
      signupSubtitle: 'Create administrative profile using an authorized Master Security Key.',
      icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />,
      color: '#6366F1',
      badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
      bgAccent: 'from-indigo-500/20 to-purple-500/10',
      defaultEmail: 'admin@hungryhub.in',
      defaultName: 'System Administrator (Root)',
    },
  };

  const portal = rolePortals[selectedRole];

  const handleCompleteLogin = (role: UserRole, userObj: { name: string; email: string }, profile?: UserProfile) => {
    if (onRoleLoginSuccess) {
      onRoleLoginSuccess(role, userObj, profile);
    } else {
      onLoginSuccess(userObj);
    }
    onClose();
  };

  // Real login against POST /api/auth/login
  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const { user: profile } = await api.login(loginEmail, loginPassword);
      handleCompleteLogin(selectedRole, { name: profile.name, email: profile.email }, profile);
    } catch (err: any) {
      setAuthError(err.message || 'Login failed. Please check that your email & password are correct.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // One-click Google Sign-in simulation
  const handleGoogleSignIn = () => {
    performLogin('customer@hungryhub.in', 'demo1234');
  };

  // Real register against POST /api/auth/register
  const performRegister = async () => {
    setIsSubmitting(true);
    setAuthError(null);

    const regName = name.trim();
    const regEmail = email.trim();
    if (!regName) {
      setAuthError('Please enter your full name.');
      setIsSubmitting(false);
      return;
    }
    if (!regEmail || !regEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      setIsSubmitting(false);
      return;
    }
    if (!password) {
      setAuthError('Please enter a password.');
      setIsSubmitting(false);
      return;
    }
    if (password.length < 4) {
      setAuthError('Password must be at least 4 characters long.');
      setIsSubmitting(false);
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      setAuthError('Passwords do not match. Please verify and re-enter.');
      setIsSubmitting(false);
      return;
    }
    if (!agreedToTerms) {
      setAuthError('Please agree to the Terms of Service to create your account.');
      setIsSubmitting(false);
      return;
    }
    if (selectedRole === 'admin' && securityToken.trim() !== 'MASTER-KEY-882') {
      setAuthError('Invalid Master Security Key. Use MASTER-KEY-882 for demo administrator registration.');
      setIsSubmitting(false);
      return;
    }

    try {
      const parsedRestId = parseInt(selectedRestaurantId) || 1;
      const payload: api.RegisterInput = {
        name: regName,
        email: regEmail,
        phone: phone.trim() || undefined,
        password,
        role: selectedRole,
        stationId: selectedRole === 'staff' ? stationId : undefined,
        restaurantId: selectedRole === 'staff' ? parsedRestId : undefined,
        designation: selectedRole === 'staff' ? designation : undefined,
        vehicleType: selectedRole === 'driver' ? vehicleType : undefined,
        vehicleNumber: selectedRole === 'driver' ? vehicleNumber : undefined,
        securityToken: selectedRole === 'admin' ? securityToken : undefined,
        city: selectedRole === 'customer' ? city : undefined,
        addressLine: selectedRole === 'customer' ? addressLine : undefined,
      };

      const { user: profile } = await api.register(payload);
      handleCompleteLogin(selectedRole, { name: profile.name, email: profile.email }, profile);
    } catch (err: any) {
      setAuthError(err.message || 'Could not create account. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'login') {
      performLogin(email || portal.defaultEmail, password || 'demo1234');
    } else if (step === 'signup') {
      performRegister();
    } else if (step === 'otp') {
      performLogin(email || portal.defaultEmail, password || 'demo1234');
    } else if (step === 'forgot') {
      setStep('otp');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[32px] p-5 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800 my-auto max-h-[92vh] overflow-y-auto hide-scrollbar"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors z-10 cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Portal Role Selection Header Tabs */}
          <div className="mb-4 space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block text-center">
              Select Portal Role
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800">
              {(['customer', 'staff', 'driver', 'admin'] as UserRole[]).map((r) => {
                const isSel = selectedRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRole(r);
                      setAuthError(null);
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                      isSel
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm scale-[1.02]'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span className="shrink-0">{rolePortals[r].icon}</span>
                    <span className="text-[11px] truncate">{rolePortals[r].label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Switcher Tabs: Sign In vs Sign Up */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800 mb-4 border border-zinc-200/50 dark:border-zinc-700/50">
            <button
              type="button"
              onClick={() => {
                setStep('login');
                setAuthError(null);
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                step === 'login'
                  ? 'text-white shadow-md'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
              style={step === 'login' ? { backgroundColor: portal.color } : {}}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('signup');
                setAuthError(null);
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                step === 'signup'
                  ? 'text-white shadow-md'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
              style={step === 'signup' ? { backgroundColor: portal.color } : {}}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up ({portal.label})</span>
            </button>
          </div>

          {/* Google One-Click Auth (Customer Portal) */}
          {selectedRole === 'customer' && (
            <div className="mb-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/60 font-medium text-xs text-zinc-700 dark:text-zinc-200 flex items-center justify-center gap-2.5 transition-all shadow-sm cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
              <div className="relative my-3 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
                </div>
                <span className="relative px-3 bg-white dark:bg-zinc-900 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  or continue with email
                </span>
              </div>
            </div>
          )}

          {/* Active Portal Header Banner */}
          <div
            className={`p-4 rounded-2xl bg-gradient-to-r ${portal.bgAccent} border border-zinc-200/50 dark:border-zinc-800 mb-4 flex items-start gap-3`}
          >
            <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 shadow-md shrink-0">
              {portal.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {step === 'signup' ? portal.signupTitle : portal.loginTitle}
                </h3>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                {step === 'signup' ? portal.signupSubtitle : portal.loginSubtitle}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authError && (
              <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-red-600 dark:text-red-400">
                {authError}
              </div>
            )}

            {/* ----------------- SIGN UP FIELDS ----------------- */}
            {step === 'signup' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={portal.defaultName}
                        className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 90000 00000"
                        className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Customer-specific Sign Up fields */}
                {selectedRole === 'customer' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                        Delivery City
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Hyderabad"
                          className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                        Apartment / Street
                      </label>
                      <input
                        type="text"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Flat 402, Green Valley"
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Staff-specific Sign Up fields (with dynamic restaurant dropdown!) */}
                {selectedRole === 'staff' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                        Select Working Restaurant *
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <select
                          value={selectedRestaurantId}
                          onChange={(e) => {
                            setSelectedRestaurantId(e.target.value);
                            const r = availableRestaurants.find((item) => String(item.id) === e.target.value);
                            if (r) setStationId(`STAFF-101 (${r.name})`);
                          }}
                          className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-amber-500 text-xs font-medium cursor-pointer"
                        >
                          {availableRestaurants.length > 0 ? (
                            availableRestaurants.map((rest) => (
                              <option key={rest.id} value={rest.id}>
                                {rest.name} — {rest.address || 'Hyderabad'}
                              </option>
                            ))
                          ) : (
                            <option value="1">Bawarchi Biryani House (Main)</option>
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                          Station / Kitchen ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={stationId}
                          onChange={(e) => setStationId(e.target.value)}
                          placeholder="STAFF-101"
                          className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-amber-500 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                          Designation / Role
                        </label>
                        <div className="relative">
                          <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <select
                            value={designation}
                            onChange={(e) => setDesignation(e.target.value)}
                            className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-amber-500 text-xs font-medium cursor-pointer"
                          >
                            <option value="Head Chef">Head Chef</option>
                            <option value="Sous Chef">Sous Chef</option>
                            <option value="Line Cook">Line Cook</option>
                            <option value="Kitchen Staff">Kitchen Staff</option>
                            <option value="Station Supervisor">Station Supervisor</option>
                            <option value="Inventory Manager">Inventory Manager</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Driver-specific Sign Up fields */}
                {selectedRole === 'driver' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                        Vehicle Type *
                      </label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold cursor-pointer"
                      >
                        <option value="EV Scooter">EV Scooter</option>
                        <option value="Delivery Bike">Delivery Bike</option>
                        <option value="Bicycle">Bicycle / Cycle</option>
                        <option value="Mini Van">Mini Van</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                        Vehicle Plate / License *
                      </label>
                      <div className="relative">
                        <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          type="text"
                          required
                          value={vehicleNumber}
                          onChange={(e) => setVehicleNumber(e.target.value)}
                          placeholder="TS 09 HH 1010"
                          className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Admin-specific Sign Up fields */}
                {selectedRole === 'admin' && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Master Security Key *</span>
                      <span className="text-[10px] text-indigo-500 normal-case font-semibold">Demo: MASTER-KEY-882</span>
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                      <input
                        type="text"
                        required
                        value={securityToken}
                        onChange={(e) => setSecurityToken(e.target.value)}
                        placeholder="MASTER-KEY-882"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ----------------- LOGIN ROLE SPECIFIC FIELDS ----------------- */}
            {step === 'login' && selectedRole === 'staff' && (
              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                  Kitchen Station ID
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={stationId}
                    onChange={(e) => setStationId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-amber-500 text-xs font-medium"
                  />
                </div>
              </div>
            )}

            {step === 'login' && selectedRole === 'driver' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Agent ID
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      value={driverId}
                      onChange={(e) => setDriverId(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold cursor-pointer"
                  >
                    <option value="EV Scooter">EV Scooter</option>
                    <option value="Delivery Bike">Delivery Bike</option>
                    <option value="Bicycle">Bicycle</option>
                    <option value="Mini Van">Mini Van</option>
                  </select>
                </div>
              </div>
            )}

            {step === 'login' && selectedRole === 'admin' && (
              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Master Security Key</span>
                  <span className="text-[10px] text-indigo-500 normal-case font-semibold">Default: MASTER-KEY-882</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                  <input
                    type="text"
                    value={securityToken}
                    onChange={(e) => setSecurityToken(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            )}

            {/* Email field (for both Login and Sign Up) */}
            {(step === 'login' || step === 'signup' || step === 'forgot') && (
              <div>
                <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                  {selectedRole === 'customer'
                    ? 'Email Address *'
                    : selectedRole === 'staff'
                    ? 'Staff Work Email *'
                    : selectedRole === 'driver'
                    ? 'Driver Email *'
                    : 'Admin Email *'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={portal.defaultEmail}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Password fields with Show/Hide toggle */}
            {(step === 'login' || step === 'signup') && (
              <div className={step === 'signup' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-1'}>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">
                      Password *
                    </label>
                    {step === 'login' && (
                      <button
                        type="button"
                        onClick={() => setStep('forgot')}
                        className="text-xs font-medium hover:underline text-[#FF6B00] cursor-pointer"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={step === 'signup' ? 'Min 6 characters' : 'demo1234'}
                      className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {step === 'signup' && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-none focus:ring-2 focus:ring-[#FF6B00] text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                        title={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Password strength progress bar (Signup mode only) */}
            {step === 'signup' && password.length > 0 && (
              <div className="space-y-1 pt-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400 font-semibold">Password Strength:</span>
                  <span className={`font-bold ${passwordStrength.textColor}`}>{passwordStrength.label}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                    style={{ width: `${passwordStrength.score}%` }}
                  />
                </div>
              </div>
            )}

            {/* Customer signup welcome bonus banner */}
            {step === 'signup' && selectedRole === 'customer' && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>🎁 ₹100 Welcome Wallet Balance will be credited instantly!</span>
              </div>
            )}

            {/* Terms of Service Checkbox (Signup mode) */}
            {step === 'signup' && (
              <label className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="rounded text-[#FF6B00] focus:ring-[#FF6B00] w-4 h-4"
                />
                <span>
                  I agree to the <span className="font-bold underline">Terms of Service</span> and{' '}
                  <span className="font-bold underline">Privacy Policy</span>
                </span>
              </label>
            )}

            {/* OTP step */}
            {step === 'otp' && (
              <div className="py-2">
                <p className="text-xs text-center text-zinc-500 mb-3">
                  Enter the 4-digit verification code sent to your email
                </p>
                <div className="flex justify-center gap-3">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        const newOtp = [...otp];
                        newOtp[idx] = e.target.value;
                        setOtp(newOtp);
                      }}
                      className="w-12 h-14 text-center font-bold text-xl rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-2 border-zinc-200 dark:border-zinc-700 focus:border-[#FF6B00]"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Main Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-2xl text-white font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 group disabled:opacity-60 cursor-pointer mt-2"
              style={{ backgroundColor: portal.color }}
            >
              <span>
                {isSubmitting && 'Processing…'}
                {!isSubmitting && step === 'login' && `Login to ${portal.label} Portal`}
                {!isSubmitting && step === 'signup' && `Create ${portal.label} Account`}
                {!isSubmitting && step === 'forgot' && 'Send Reset Link'}
                {!isSubmitting && step === 'otp' && 'Verify & Launch Portal'}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Quick Toggle Link Between Login and Sign Up */}
          <div className="mt-4 text-center text-xs">
            {step === 'login' ? (
              <p className="text-zinc-500 dark:text-zinc-400">
                Don't have a {portal.label} account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('signup');
                    setAuthError(null);
                  }}
                  className="font-bold hover:underline cursor-pointer"
                  style={{ color: portal.color }}
                >
                  Sign up now
                </button>
              </p>
            ) : step === 'signup' ? (
              <p className="text-zinc-500 dark:text-zinc-400">
                Already registered with {portal.label}?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('login');
                    setAuthError(null);
                  }}
                  className="font-bold hover:underline cursor-pointer"
                  style={{ color: portal.color }}
                >
                  Sign in here
                </button>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStep('login');
                  setAuthError(null);
                }}
                className="font-bold text-zinc-600 dark:text-zinc-300 hover:underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
            )}
          </div>

          {/* Quick Demo Access Bar */}
          <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-2">
              Instant 1-Click Demo Login
            </p>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => performLogin(portal.defaultEmail, 'demo1234')}
              className="w-full py-2.5 px-4 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-500 text-zinc-700 dark:text-zinc-200 text-xs font-bold transition-all flex items-center justify-center gap-2 bg-zinc-50 dark:bg-zinc-800/50 disabled:opacity-60 cursor-pointer"
            >
              <span>⚡ Enter {portal.label} Portal as {portal.defaultName}</span>
            </button>
            <p className="text-[10px] text-zinc-400 mt-1.5">
              Preloaded demo account • Password <code className="font-mono">demo1234</code>
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
