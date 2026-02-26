import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ShieldCheck, 
    Lock, 
    User, 
    ArrowRight, 
    Mail, 
    ChevronLeft,
    Activity,
    UserPlus,
    UserCircle2,
    Eye,
    EyeOff
} from 'lucide-react';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState(''); 
    const [showPassword, setShowPassword] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false); 
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/login/', { username, password });
            localStorage.clear();

            const { user, access, refresh } = res.data;
            
            // Set Auth Data
            localStorage.setItem('access_token', access);
            localStorage.setItem('refresh_token', refresh);
            localStorage.setItem('username', user.username);
            localStorage.setItem('is_guest', 'false');

            // Set Role Data
            const roles = {
                is_staff: user.is_staff,
                is_superuser: user.is_superuser,
                is_mechanic: user.is_mechanic,
                is_billing: user.is_billing,
                is_ecommerce: user.is_ecommerce
            };

            Object.entries(roles).forEach(([key, value]) => {
                localStorage.setItem(key, value ? 'true' : 'false');
            });

            const isAnyStaff = Object.values(roles).some(role => role === true);

            if (isAnyStaff) {
                navigate('/admin-panel'); 
            } else if (user.has_vehicle) {
                const vehicleRes = await api.get('/vehicles/'); 
                if (vehicleRes.data.length > 0) {
                    localStorage.setItem('user_vehicle', JSON.stringify(vehicleRes.data[0]));
                }
                navigate('/home'); 
            } else {
                navigate('/select-vehicle'); 
            }
            
            window.location.reload(); 
        } catch (err) {
            console.error("Login Error:", err);
            alert("Authentication failed. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/password-reset/', { email });
            alert("If an account exists, a recovery link has been sent.");
            setIsForgotPassword(false);
        } catch (err) {
            alert("Error sending reset link.");
        } finally {
            setLoading(false);
        }
    };

    const handleGuestMode = () => {
        localStorage.clear();
        localStorage.setItem('is_guest', 'true');
        const savedVehicle = localStorage.getItem('user_vehicle');
        navigate(savedVehicle ? '/home' : '/select-vehicle');
        window.location.reload();
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 flex flex-col items-center justify-center p-4 sm:p-6">
            
            {/* Background Decorative Elements (Hidden on small mobile) */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-50/50 blur-3xl" />
                <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-50/50 blur-3xl" />
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Brand Header */}
                <div className="text-center mb-6 sm:mb-8">
                    <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-white rounded-2xl shadow-sm border border-slate-200 mb-4 sm:mb-6 text-indigo-600"
                    >
                        <ShieldCheck size={32} strokeWidth={2.5} />
                    </motion.div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
                        {isForgotPassword ? "Account Recovery" : "Welcome Back"}
                    </h1>
                    <p className="text-sm sm:text-base text-slate-500 font-medium px-4">
                        {isForgotPassword ? "Enter your email to reset access" : "Login to manage your vehicle services"}
                    </p>
                </div>

                <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] border border-slate-200 p-6 sm:p-10 shadow-xl shadow-slate-200/60">
                    <AnimatePresence mode='wait'>
                        {!isForgotPassword ? (
                            <motion.form 
                                key="login"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                onSubmit={handleLogin} 
                                className="space-y-5"
                            >
                                <div className="space-y-4">
                                    {/* Username Field */}
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                            <User size={18} />
                                        </div>
                                        <input 
                                            type="text" 
                                            placeholder="Username" 
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="w-full pl-11 pr-4 py-3.5 sm:py-4 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder:text-slate-400 text-[16px]" // Text-16px prevents iOS zoom
                                            required 
                                        />
                                    </div>

                                    {/* Password Field */}
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input 
                                            type={showPassword ? "text" : "password"} 
                                            placeholder="Password" 
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-11 pr-12 py-3.5 sm:py-4 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder:text-slate-400 text-[16px]"
                                            required 
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-indigo-600"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button 
                                        type="button"
                                        onClick={() => setIsForgotPassword(true)}
                                        className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="w-full bg-indigo-600 text-white py-3.5 sm:py-4 rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-indigo-200 active:scale-[0.98] hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:bg-slate-200 disabled:shadow-none disabled:text-slate-400"
                                >
                                    {loading ? 'Authenticating...' : (
                                        <>Sign In <ArrowRight size={16} /></>
                                    )}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.form 
                                key="forgot"
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                onSubmit={handleForgotPassword} 
                                className="space-y-6"
                            >
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                        <Mail size={18} />
                                    </div>
                                    <input 
                                        type="email" 
                                        placeholder="Enter your email address" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3.5 sm:py-4 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-[16px]"
                                        required 
                                    />
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="w-full bg-indigo-600 text-white py-3.5 sm:py-4 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all disabled:bg-slate-200"
                                >
                                    {loading ? "Sending..." : "Send Reset Link"}
                                </button>

                                <button 
                                    type="button"
                                    onClick={() => setIsForgotPassword(false)}
                                    className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
                                >
                                    <ChevronLeft size={14} /> Back to Login
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {/* Divider */}
                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-100"></span>
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase font-bold">
                            <span className="bg-white px-4 text-slate-400 tracking-widest">or continue with</span>
                        </div>
                    </div>

                    {/* Secondary Actions */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <button 
                            onClick={() => navigate('/register')}
                            className="flex items-center justify-center gap-2 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition-all"
                        >
                            <UserPlus size={14} /> Create Account
                        </button>
                        <button 
                            onClick={handleGuestMode}
                            className="flex items-center justify-center gap-2 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 active:bg-indigo-100 transition-all"
                        >
                            <UserCircle2 size={14} /> Guest
                        </button>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-8 flex justify-between items-center px-2">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Secure</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Build v2.0.46</span>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;