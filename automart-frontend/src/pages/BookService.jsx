import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Calendar, 
    Wrench, 
    ChevronRight, 
    ArrowLeft, 
    ShieldCheck, 
    Clock, 
    AlertCircle,
    Cpu
} from 'lucide-react';

const BookService = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(location.state?.selectedServiceId || '');
    const [date, setDate] = useState('');
    const [vehicle] = useState(JSON.parse(localStorage.getItem('user_vehicle')));
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            navigate('/login');
            return;
        }

        api.get('/services/')
            .then(res => setServices(res.data))
            .catch(err => console.error("Error fetching services", err));
    }, [navigate]);

    const getMinDateTime = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setErrors({});

        if (!date) {
            setErrors({ date: "TEMPORAL_DATA_REQUIRED" });
            return;
        }

        const selectedDate = new Date(date);
        if (selectedDate <= new Date()) {
            setErrors({ date: "INVALID_CHRONOLOGY" });
            return;
        }

        if (!selectedService) {
            setErrors({ service: "DIVISION_SELECTION_REQUIRED" });
            return;
        }

        if (!vehicle?.id) {
            navigate('/select-vehicle');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                vehicle: vehicle.id, 
                services: [parseInt(selectedService)],
                appointment_time: date,
                total_amount: 0,
                status: 'PENDING',
                payment_status: 'PENDING'
            };

            await api.post('/bookings/', payload);
            navigate('/dashboard');
        } catch (err) {
            setErrors({ api: "PROTOCOL_ERROR: DATA_REJECTED" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#FBFCFE] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden pb-20">
            
            {/* AMBIENT BACKGROUND (Matching Homepage) */}
            <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/40 rounded-full blur-[120px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-slate-200/50 rounded-full blur-[120px] pointer-events-none -z-10"></div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 pt-12">
                
                {/* BACK NAVIGATION */}
                <button 
                    onClick={() => navigate(-1)}
                    className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-colors mb-12"
                >
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                    Return to Terminal
                </button>

                {/* HEADER SECTION */}
                <header className="mb-16 space-y-6">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="inline-flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                            Scheduling Protocol V.04
                        </span>
                    </motion.div>

                    <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-950 leading-[0.85] italic uppercase">
                        Secure <br /> 
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Slot.</span>
                    </h1>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* FORM SIDE */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-7 bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-200/60 shadow-[0_20px_50px_rgba(0,0,0,0.04)]"
                    >
                        <form onSubmit={handleBooking} className="space-y-10">
                            
                            {/* Service Selection */}
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">
                                    <Wrench size={14} className="text-indigo-600" /> Specialized Division
                                </label>
                                <div className="relative group">
                                    <select 
                                        value={selectedService} 
                                        onChange={(e) => setSelectedService(e.target.value)}
                                        className={`w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-indigo-500 transition-all outline-none appearance-none cursor-pointer ${errors.service ? 'border-red-500 bg-red-50/30' : ''}`}
                                    >
                                        <option value="">SELECT_SERVICE_TYPE</option>
                                        {services.map(s => (
                                            <option key={s.id} value={s.id}>{s.name.toUpperCase()}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-600 transition-colors">
                                        <ChevronRight size={18} className="rotate-90" />
                                    </div>
                                </div>
                                {errors.service && <p className="text-red-500 text-[9px] font-black uppercase tracking-tighter ml-2">{errors.service}</p>}
                            </div>

                            {/* Temporal Selection */}
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">
                                    <Calendar size={14} className="text-indigo-600" /> Appointment Chronology
                                </label>
                                <input 
                                    type="datetime-local" 
                                    min={getMinDateTime()} 
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className={`w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-indigo-500 transition-all outline-none ${errors.date ? 'border-red-500 bg-red-50/30' : ''}`}
                                />
                                {errors.date && <p className="text-red-500 text-[9px] font-black uppercase tracking-tighter ml-2">{errors.date}</p>}
                            </div>

                            {/* CTA */}
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="group relative w-full bg-slate-950 text-white py-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-30 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                <span className="relative z-10 flex items-center justify-center gap-3">
                                    {loading ? "INITIALIZING_RESERVATION..." : "Execute Reservation"}
                                    {!loading && <ChevronRight size={16} />}
                                </span>
                            </button>
                        </form>
                    </motion.div>

                    {/* SIDE INFO / CHASSIS DATA */}
                    <div className="lg:col-span-5 space-y-6">
                        
                        {/* Vehicle Status (Matching Homepage) */}
                        <div className="bg-slate-950 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl border border-white/5">
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/20 rounded-full blur-3xl"></div>
                            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-indigo-400 mb-6">Target Chassis</p>
                            
                            {vehicle ? (
                                <div className="space-y-4">
                                    <h2 className="text-3xl font-bold tracking-tighter italic uppercase leading-none">
                                        {vehicle.model}
                                    </h2>
                                    <div className="flex flex-wrap gap-3">
                                        <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                            {vehicle.make}
                                        </span>
                                        <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                            {vehicle.year}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500 font-bold italic">CHASSIS_NOT_DETECTED</p>
                            )}
                        </div>

                        {/* Policy Card */}
                        <div className="bg-white/50 backdrop-blur-xl border border-slate-200/60 p-8 rounded-[2rem] space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                                    <ShieldCheck size={20} />
                                </div>
                                <h3 className="text-xs font-black uppercase tracking-widest">Billing Protocol</h3>
                            </div>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                Final financial calibration is performed post-service. Priority slot access is granted upon digital confirmation.
                            </p>
                            <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase">
                                    <Clock size={12} /> Post-Pay
                                </div>
                                <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase">
                                    <Cpu size={12} /> Digital Log
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookService;