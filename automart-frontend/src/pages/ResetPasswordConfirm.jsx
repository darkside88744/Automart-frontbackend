import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, ArrowRight, RefreshCw } from 'lucide-react';

const ResetPasswordConfirm = () => {
    const { uid, token } = useParams();
    const navigate = useNavigate();
    
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleReset = async (e) => {
        e.preventDefault();
        
        // Sanitize parameters
        const cleanUid = uid.replace(/[=\s]/g, '');
        const cleanToken = token.replace(/[=\s]/g, '');

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        setLoading(true);
        try {
            // Updated to use the sanitized cleanUid and cleanToken
            await axios.post('http://127.0.0.1:8000/api/password-reset-confirm/', {
                uid: cleanUid,
                token: cleanToken,
                new_password: password
            });
            alert("Security Protocol Updated. Redirecting to Login...");
            navigate('/login');
        } catch (err) {
            setMessage("Authentication link expired or invalid. Access denied.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#f8fafc] flex items-center justify-center px-6 font-sans">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-indigo-100 w-full max-w-md border border-slate-100 relative overflow-hidden"
            >
                {/* Decorative Background Element */}
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <ShieldCheck size={120} className="text-indigo-600" />
                </div>

                <div className="relative z-10">
                    {/* Header */}
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="h-[2px] w-6 bg-indigo-600 rounded-full" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600">Secure_Override</span>
                        </div>
                        <h2 className="text-4xl font-black uppercase tracking-tighter leading-none">
                            Reset <br /> <span className="text-indigo-600">Password.</span>
                        </h2>
                        <p className="mt-4 text-slate-400 text-xs font-bold uppercase tracking-wider">
                            Enter your new system credentials below.
                        </p>
                    </div>

                    <form onSubmit={handleReset} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[9px] font-black uppercase text-slate-400 tracking-widest ml-1">New_Credentials</label>
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                <input 
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full pl-14 pr-7 py-5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[9px] font-black uppercase text-slate-400 tracking-widest ml-1">Confirm_Entry</label>
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                <input 
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full pl-14 pr-7 py-5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-200 disabled:bg-slate-300 group"
                        >
                            {loading ? (
                                <RefreshCw className="animate-spin" size={18} />
                            ) : (
                                <>
                                    Update Security Key
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                        
                        {message && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl"
                            >
                                <p className="text-red-600 text-[10px] font-black uppercase tracking-wider text-center leading-relaxed">
                                    {message}
                                </p>
                            </motion.div>
                        )}
                    </form>
                    
                    <div className="mt-8 text-center">
                        <button 
                            onClick={() => navigate('/login')}
                            className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                            Back to System Login
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ResetPasswordConfirm;