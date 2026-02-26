import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api'; 
import { MOCK_CAR_DATA } from '../utils/carData';
import { motion } from 'framer-motion';
import { 
    Car, 
    Calendar, 
    ChevronDown, 
    Hash, 
    Zap, 
    ShieldCheck, 
    Database,
    ArrowRight
} from 'lucide-react';

const VehicleSelector = () => {
    const navigate = useNavigate();
    const [selection, setSelection] = useState({ make: '', model: '', year: '', license_plate: '' });
    const [carData, setCarData] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchCarData = async () => {
            setLoading(true);
            // Simulating technical synchronization delay
            setTimeout(() => {
                setCarData(MOCK_CAR_DATA);
                setLoading(false);
            }, 1200);
        };
        fetchCarData();
    }, []);

    const handleConfirm = async () => {
        if (!selection.make || !selection.model || !selection.year) {
            alert("Please complete the chassis configuration.");
            return;
        }

        const token = localStorage.getItem('access_token');
        const isGuest = localStorage.getItem('is_guest') === 'true';

        if (!token && !isGuest) {
            navigate('/login');
            return;
        }

        setIsSaving(true);
        try {
            if (isGuest) {
                localStorage.setItem('user_vehicle', JSON.stringify({
                    ...selection,
                    id: 'guest_v_1'
                }));
                navigate('/home');
            } else {
                const response = await api.post('/vehicles/', 
                    { ...selection },
                    { headers: { 'Authorization': `Bearer ${token}` } }
                );
                localStorage.setItem('user_vehicle', JSON.stringify(response.data));
                navigate('/home');
            }
            window.location.reload(); 
        } catch (err) {
            console.error("Save error:", err);
            alert("Configuration sync failed.");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <div className="relative flex items-center justify-center">
                    <div className="w-20 h-20 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <Database className="absolute text-indigo-600 animate-pulse" size={20} />
                </div>
                <p className="mt-8 font-bold uppercase tracking-[0.4em] text-slate-400 text-[10px]">
                    Accessing Central Database
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-slate-50 text-slate-950 relative overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 py-12 md:py-20 selection:bg-indigo-100 selection:text-indigo-700">            
            
            {/* AMBIENT BACKGROUND */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-full md:w-[600px] h-[600px] bg-indigo-100/30 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-full md:w-[500px] h-[500px] bg-slate-200/50 rounded-full blur-[100px]" />
            </div>

            {/* NOISE OVERLAY */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-4xl"
            >
                {/* HEADER SECTION */}
                <header className="mb-8 md:mb-10 space-y-4 text-center md:text-left px-2">
                    <div className="flex items-center justify-center md:justify-start gap-4">
                        <div className="h-[2px] w-8 md:w-12 bg-indigo-600 rounded-full" />
                        <span className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] text-indigo-600/80">Configuration Protocol</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
                        Asset <span className="text-indigo-600">Registration.</span>
                    </h1>
                    <p className="text-slate-500 font-medium text-sm md:text-base max-w-md mx-auto md:mx-0">
                        Calibrate your digital garage parameters to sync your vehicle with global service logs.
                    </p>
                </header>

                <div className="bg-white border border-slate-200 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-6 md:p-12">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                        {/* BRAND SELECT */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                                <ShieldCheck size={14} className="text-indigo-600" />
                                01. Manufacturer
                            </label>
                            <div className="relative group">
                                <select 
                                    className="w-full p-4 md:p-5 bg-slate-50 border border-slate-200 rounded-xl md:rounded-2xl text-slate-950 font-bold uppercase tracking-tight text-sm md:text-base focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none appearance-none cursor-pointer"
                                    onChange={(e) => setSelection({...selection, make: e.target.value, model: ''})}
                                    value={selection.make}
                                >
                                    <option value="">Select Brand</option>
                                    {Object.keys(carData).sort().map(make => (
                                        <option key={make} value={make}>{make}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                            </div>
                        </div>

                        {/* MODEL SELECT */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                                <Zap size={14} className="text-indigo-600" />
                                02. Model Series
                            </label>
                            <div className="relative group">
                                <select 
                                    disabled={!selection.make} 
                                    className={`w-full p-4 md:p-5 border rounded-xl md:rounded-2xl text-slate-950 font-bold uppercase tracking-tight text-sm md:text-base transition-all outline-none appearance-none ${!selection.make ? 'bg-slate-100 border-slate-100 text-slate-300' : 'bg-slate-50 border-slate-200 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-50 cursor-pointer'}`}
                                    onChange={(e) => setSelection({...selection, model: e.target.value})}
                                    value={selection.model}
                                >
                                    <option value="">Select Model</option>
                                    {selection.make && carData[selection.make].sort().map(model => (
                                        <option key={model} value={model}>{model}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                            </div>
                        </div>

                        {/* YEAR INPUT */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                                <Calendar size={14} className="text-indigo-600" />
                                03. Production Year
                            </label>
                            <input 
                                type="number" 
                                placeholder="YYYY" 
                                min="1990"
                                max="2026"
                                className="w-full p-4 md:p-5 bg-slate-50 border border-slate-200 rounded-xl md:rounded-2xl text-slate-950 font-bold uppercase tracking-tight text-sm md:text-base focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none"
                                onChange={(e) => setSelection({...selection, year: e.target.value})}
                                value={selection.year}
                            />
                        </div>

                        {/* LICENSE PLATE */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                                <Hash size={14} className="text-indigo-600" />
                                04. Registration
                            </label>
                            <input 
                                type="text" 
                                placeholder="ABC-XXXX" 
                                className="w-full p-4 md:p-5 bg-slate-50 border border-slate-200 rounded-xl md:rounded-2xl text-slate-950 font-bold uppercase tracking-tight text-sm md:text-base focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none"
                                onChange={(e) => setSelection({...selection, license_plate: e.target.value})}
                                value={selection.license_plate}
                            />
                        </div>
                    </div>

                    {/* CONFIRM BUTTON */}
                    <div className="pt-10">
                        <button 
                            onClick={handleConfirm}
                            disabled={isSaving}
                            className="w-full bg-slate-950 text-white py-5 md:py-6 rounded-xl md:rounded-2xl text-[12px] md:text-[13px] font-bold uppercase tracking-[0.3em] active:scale-[0.98] hover:bg-indigo-600 transition-all duration-300 flex items-center justify-center gap-4 disabled:opacity-50 group shadow-xl shadow-indigo-100"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    <span>Syncing...</span>
                                </>
                            ) : (
                                <>
                                    <Car size={18} />
                                    <span>Initialize Digital Garage</span>
                                    <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                                </>
                            )} 
                        </button>
                        
                        <div className="mt-8 md:mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-100 pt-8 text-center sm:text-left">
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                <span>Awaiting Config</span>
                            </div>
                            <span className="bg-slate-100 px-3 py-1 rounded-full text-slate-500">Secure AES-256 Protocol</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default VehicleSelector;