import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Settings, 
    Paintbrush, 
    Wrench, 
    CalendarCheck, 
    ChevronRight, 
    UserPlus, 
    Car,
    ShieldCheck,
    ArrowRight,
    Activity,
    Cpu
} from 'lucide-react';

/**
 * REFINED SERVICE CARD
 * Optimized for mobile tap targets and professional desktop hover states
 */
const ServiceCard = ({ icon: Icon, title, desc, onClick, delay }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay }}
        onClick={onClick}
        className="group relative p-6 md:p-8 bg-white rounded-[2.5rem] border border-slate-200/60 transition-all duration-500 cursor-pointer flex flex-col justify-between min-h-[280px] md:min-h-[340px] hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)] hover:border-indigo-300/50 hover:-translate-y-2"
    >
        <div className="relative z-10">
            <div className="mb-6 md:mb-8 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-50 text-slate-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-sm">
                <Icon size={26} strokeWidth={1.5} />
            </div>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-3 capitalize tracking-tight">
                {title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-500 font-medium line-clamp-3">
                {desc}
            </p>
        </div>
        
        <div className="relative z-10 flex items-center justify-between pt-6 mt-4 border-t border-slate-50">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-indigo-600 transition-colors">
                System Access
            </span>
            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white group-hover:bg-indigo-600 transition-all shadow-lg">
                <ArrowRight size={16} />
            </div>
        </div>
        
        {/* Subtle Background Pattern */}
        <div className="absolute top-4 right-4 text-slate-50 opacity-0 group-hover:opacity-100 transition-opacity">
            <Icon size={80} strokeWidth={1} />
        </div>
    </motion.div>
);

const HomePage = () => {
    const navigate = useNavigate();
    const [vehicle, setVehicle] = useState(null);
    const [isGuest, setIsGuest] = useState(true);
    const [scrolled, setScrolled] = useState(0);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        const guestFlag = localStorage.getItem('is_guest') === 'true';
        setIsGuest(!(token && !guestFlag));

        const savedData = localStorage.getItem('user_vehicle');
        if (savedData) {
            try { setVehicle(JSON.parse(savedData)); } catch (e) { setVehicle(null); }
        }

        const handleScroll = () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            setScrolled((winScroll / height) * 100);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen w-full bg-[#FBFCFE] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
            
            {/* AMBIENT BACKGROUND ELEMENTS */}
            <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/40 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse"></div>
            <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-slate-200/50 rounded-full blur-[120px] pointer-events-none -z-10"></div>

            <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
                
                {/* HERO SECTION */}
                <header className="pt-16 md:pt-32 pb-12 md:pb-24">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
                        <div className="lg:col-span-7 space-y-6 md:space-y-10 text-center lg:text-left">
                            <motion.div 
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="inline-flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isGuest ? 'bg-amber-400' : 'bg-indigo-400'}`}></span>
                                    <span className={`relative inline-flex rounded-full h-2 w-2 ${isGuest ? 'bg-amber-500' : 'bg-indigo-500'}`}></span>
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                    {isGuest ? "Guest Protocol V.02" : "Authentication Confirmed"}
                                </span>
                            </motion.div>
                            
                            <motion.h1 
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-5xl sm:text-7xl md:text-9xl font-black tracking-tight text-slate-950 leading-[0.85] lg:leading-[0.8]"
                            >
                                Apex <br /> 
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Precision.</span>
                            </motion.h1>
                            
                            <motion.p 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="max-w-xl mx-auto lg:mx-0 text-slate-500 text-base md:text-xl font-medium leading-relaxed"
                            >
                                Professional-grade restoration and mechanical stewardship 
                                {vehicle ? (
                                    <> for your <span className="text-slate-950 font-bold border-b-2 border-indigo-500/20">
                                        {vehicle.year} {vehicle.make} {vehicle.model}
                                    </span></>
                                ) : (
                                    " for high-performance automotive platforms."
                                )}
                            </motion.p>

                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="flex flex-wrap justify-center lg:justify-start items-center gap-6 pt-4"
                            >
                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                    <ShieldCheck size={18} className="text-indigo-600" />
                                    OEM Certified
                                </div>
                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                    <Cpu size={18} className="text-indigo-600" />
                                    Digital Diagnostics
                                </div>
                            </motion.div>
                        </div>

                        {/* CHASSIS STATUS CARD */}
                        <div className="lg:col-span-5">
                            <AnimatePresence mode="wait">
                                {vehicle ? (
                                    <motion.div 
                                        key="active-vehicle"
                                        initial={{ opacity: 0, scale: 0.9, rotateY: 20 }}
                                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="bg-slate-950 rounded-[2.5rem] p-8 md:p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden group border border-white/10"
                                    >
                                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px]"></div>
                                        
                                        <div className="relative z-10 space-y-8">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-[10px] uppercase font-black tracking-[0.3em] text-indigo-400 mb-2">Active Chassis</p>
                                                    <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tighter italic uppercase">{vehicle.model}</h2>
                                                    <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-widest">{vehicle.make} • Series {vehicle.year}</p>
                                                </div>
                                                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/5 text-white">
                                                    <Car size={28} />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                                        <Activity size={10} /> Status
                                                    </p>
                                                    <p className="text-xs font-black text-white uppercase tracking-tighter">Optimal_Range</p>
                                                </div>
                                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                                        <ShieldCheck size={10} /> Registry
                                                    </p>
                                                    <p className="text-xs font-black text-white uppercase tracking-tighter italic">Verified_Secure</p>
                                                </div>
                                            </div>

                                            <button 
                                                onClick={() => navigate('/select-vehicle')}
                                                className="w-full py-5 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-3 shadow-xl"
                                            >
                                                Recalibrate Configuration
                                                <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div 
                                        key="empty-vehicle"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        onClick={() => navigate('/select-vehicle')}
                                        className="border-2 border-dashed border-slate-200 rounded-[2.5rem] p-12 md:p-20 text-center cursor-pointer hover:border-indigo-400 hover:bg-white hover:shadow-xl transition-all group"
                                    >
                                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                                            <Car size={36} />
                                        </div>
                                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">No Active Chassis</h3>
                                        <p className="text-sm text-slate-400 mt-3 font-medium">Link your vehicle for precision service mapping.</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                {/* SERVICES GRID */}
                <main className="pb-40">
                    <div className="flex items-center gap-6 mb-16">
                        <h2 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 whitespace-nowrap">Specialized_Divisions</h2>
                        <div className="h-[1px] w-full bg-slate-100"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        <ServiceCard 
                            icon={Wrench}
                            title="Mechanical"
                            desc="Blueprint-standard engine diagnostics, fluid optimization, and drivetrain calibration."
                            delay={0.1}
                            onClick={() => navigate('/services')}
                        />
                        <ServiceCard 
                            icon={Paintbrush}
                            title="Restoration"
                            desc="Concours-grade body work, laser-precision paint matching, and ceramic armor."
                            delay={0.2}
                            onClick={() => navigate('/denting-painting')}
                        />
                        <ServiceCard 
                            icon={Settings}
                            title="Inventory"
                            desc="Sourcing verified OEM components and performance hardware for premium platforms."
                            delay={0.3}
                            onClick={() => navigate('/parts')}
                        />
                        <ServiceCard 
                            icon={CalendarCheck}
                            title="Scheduling"
                            desc="Direct access to master technicians. Secure your priority slot in our service bay."
                            delay={0.4}
                            onClick={() => navigate('/book-service')}
                        />
                    </div>
                </main>
            </div>

            {/* FLOATING ACTION BAR FOR GUESTS */}
            <AnimatePresence>
                {isGuest && (
                    <motion.div 
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-6 left-4 right-4 md:left-8 md:right-8 z-50"
                    >
                        <div className="max-w-4xl mx-auto bg-slate-950/90 backdrop-blur-xl text-white rounded-[2rem] p-6 md:p-8 shadow-[0_40px_100px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10">
                            <div className="flex items-center gap-6 text-center md:text-left">
                                <div className="hidden sm:flex w-14 h-14 bg-indigo-600 rounded-2xl items-center justify-center shadow-lg shadow-indigo-500/30">
                                    <UserPlus size={24} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black uppercase tracking-widest text-white">Restricted Access Mode</h4>
                                    <p className="text-xs text-slate-400 mt-1 font-medium">Establish membership to unlock digital service logs and maintenance tracking.</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => navigate('/register')}
                                className="w-full md:w-auto px-10 py-5 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 hover:text-white transition-all transform active:scale-95 shadow-xl"
                            >
                                Initiate Membership
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* GLOBAL SCROLL PROGRESS */}
            <div className="fixed top-0 left-0 w-full h-[4px] bg-slate-100/50 z-[100]">
                <motion.div 
                    className="h-full bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]" 
                    style={{ width: `${scrolled}%` }}
                ></motion.div>
            </div>
        </div>
    );
};

export default HomePage;