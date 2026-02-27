import React, { useState } from 'react';
import api from '../../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Database, UserPlus, ShieldCheck, AlertCircle, 
    CheckCircle2, RefreshCcw, User, Car, 
    Wallet, ClipboardList, Activity, Clock
} from 'lucide-react';

const WalkInEntry = ({ onRecordCreated }) => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: null, message: '' });
    
    const [formData, setFormData] = useState({
        email: '',
        customer_name: '',
        vehicle_make: '',
        vehicle_model: '',
        odometer_reading: '',
        services_rendered: '',
        total_paid: '',
        admin_notes: ''
    });

    const resetForm = () => {
        setFormData({
            email: '', customer_name: '', vehicle_make: '',
            vehicle_model: '', odometer_reading: '',
            services_rendered: '', total_paid: '', admin_notes: ''
        });
        setStatus({ type: null, message: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: null, message: '' });

        try {
            const payload = {
                ...formData,
                total_paid: parseFloat(formData.total_paid) || 0,
                odometer_reading: parseInt(formData.odometer_reading) || 0
            };

            const response = await api.post('/history/walk-in/', payload);
            
            let successMsg = `Database Commit Successful`;
            if (response.data.account_created) {
                successMsg += ` | New Ghost Account Provisioned`;
            }

            setStatus({ type: 'success', message: successMsg });
            if (onRecordCreated) onRecordCreated();
            setTimeout(() => resetForm(), 3000);

        } catch (err) {
            console.error("Backend Error:", err.response?.data);
            const errorDetail = err.response?.data 
                ? JSON.stringify(err.response.data).replace(/[{}"]/g, '') 
                : "System Integrity Failure";
                
            setStatus({ 
                type: 'error', 
                message: `Rejected: ${errorDetail.toUpperCase()}` 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
            {/* Header Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 mb-1">
                        <Activity size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Manual_Override_Terminal</span>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Walk-In Records</h2>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-xl border border-emerald-100">
                        <ShieldCheck size={12} className="text-emerald-600" />
                        <span className="text-[9px] font-black text-emerald-700 uppercase tracking-tight">Root Operator Access</span>
                    </div>
                    <button 
                        onClick={resetForm}
                        className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm"
                    >
                        <RefreshCcw size={18} />
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-2 md:px-0">
                <AnimatePresence>
                    {status.message && (
                        <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`p-4 rounded-2xl border flex items-center gap-3 text-[10px] font-black uppercase tracking-widest shadow-sm ${
                                status.type === 'success' 
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                        >
                            {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                            {status.message}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Entry Card */}
                <div className="bg-white border border-slate-200 rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden">
                    <div className="p-6 md:p-8 space-y-8">
                        
                        {/* Section 01: Client Information */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <UserPlus size={16} className="text-indigo-500" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">01_Identity_Node</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">Customer Email</label>
                                    <input 
                                        required type="email"
                                        placeholder="GHOST_USER@AUTO.COM"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">Full Legal Name</label>
                                    <input 
                                        required type="text"
                                        placeholder="CLIENT_ID_NAME"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={formData.customer_name}
                                        onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 02: Hardware Specs */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Car size={16} className="text-indigo-500" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">02_Hardware_Details</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">Vehicle Make</label>
                                    <input 
                                        required type="text"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={formData.vehicle_make}
                                        onChange={(e) => setFormData({...formData, vehicle_make: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">Vehicle Model</label>
                                    <input 
                                        required type="text"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={formData.vehicle_model}
                                        onChange={(e) => setFormData({...formData, vehicle_model: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">Odometer Reading</label>
                                    <input 
                                        required type="number"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={formData.odometer_reading}
                                        onChange={(e) => setFormData({...formData, odometer_reading: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 03: Billing and Services */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <ClipboardList size={16} className="text-indigo-500" />
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">03_Operation_Scope</h3>
                                </div>
                                <textarea 
                                    required rows="3"
                                    placeholder="Enter procedures rendered..."
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none"
                                    value={formData.services_rendered}
                                    onChange={(e) => setFormData({...formData, services_rendered: e.target.value})}
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <Wallet size={16} className="text-indigo-500" />
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">04_Financial_Settlement</h3>
                                </div>
                                <div className="relative group">
                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300 group-focus-within:text-emerald-500 transition-colors">₹</span>
                                    <input 
                                        required type="number"
                                        placeholder="0.00"
                                        className="w-full pl-12 pr-6 py-8 bg-slate-900 rounded-2xl text-4xl font-black text-white outline-none ring-offset-4 focus:ring-4 focus:ring-indigo-500/20 transition-all"
                                        value={formData.total_paid}
                                        onChange={(e) => setFormData({...formData, total_paid: e.target.value})}
                                    />
                                    <div className="absolute right-4 bottom-4 flex items-center gap-1.5 px-2 py-1 bg-white/10 rounded-lg">
                                        <Clock size={10} className="text-white/40" />
                                        <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Immediate_Commit</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer / Submit */}
                    <div className="p-6 md:p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-4">
                        <button 
                            disabled={loading}
                            type="submit"
                            className={`w-full py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all duration-300 ${
                                loading 
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                                : 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 hover:bg-slate-900 hover:shadow-indigo-300 active:scale-[0.98]'
                            }`}
                        >
                            {loading ? (
                                <RefreshCcw className="animate-spin" size={18} />
                            ) : (
                                <>
                                    Authorize & Commit Entry
                                    <Database size={16} />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default WalkInEntry;