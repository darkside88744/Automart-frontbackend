import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Car, Send, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

const DentingPainting = () => {
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    
    const vehicle = JSON.parse(localStorage.getItem('user_vehicle'));

    // Handle Image Preview
    useEffect(() => {
        if (!image) {
            setPreview(null);
            return;
        }
        const objectUrl = URL.createObjectURL(image);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [image]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const token = localStorage.getItem('access_token');
        if (!token) {
            alert("Please login to request a quote.");
            navigate('/login');
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('description', description);
        if (image) formData.append('damage_image', image);
        formData.append('vehicle_make', vehicle?.make || 'Unknown');
        formData.append('vehicle_model', vehicle?.model || 'Vehicle');

        try {
            await api.post('/denting-requests/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Request Protocol Initiated. We will contact you shortly.");
            navigate('/home');
        } catch (err) {
            alert("Connection error. Protocol failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#f8fafc] flex flex-col items-center pt-20 pb-12 px-6 font-sans">
            
            {/* BACKGROUND ELEMENTS */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-slate-500/5 rounded-full blur-[120px]"></div>
            </div>

            <div className="relative z-10 w-full max-w-3xl">
                
                {/* BACK BUTTON */}
                <button 
                    onClick={() => navigate(-1)}
                    className="mb-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-colors group"
                >
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Terminal
                </button>

                {/* HEADER */}
                <header className="mb-12">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-[2px] w-8 bg-indigo-600 rounded-full" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600">Estimate_Protocol</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-slate-900 mb-6">
                        Denting & <br /> <span className="text-indigo-600">Painting.</span>
                    </h1>
                    
                    <div className="flex flex-wrap items-center gap-4">
                        <p className="text-slate-500 text-sm font-bold max-w-md leading-relaxed uppercase tracking-tight">
                            Document damage via visual evidence for a professional diagnostic quote within 24 hours.
                        </p>
                        
                        {vehicle && (
                            <motion.div 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="px-4 py-2 bg-slate-950 text-white rounded-xl flex items-center gap-3 shadow-lg shadow-slate-200"
                            >
                                <Car size={16} className="text-indigo-400" />
                                <span className="text-[10px] font-black uppercase tracking-widest">
                                    {vehicle.make} {vehicle.model}
                                </span>
                            </motion.div>
                        )}
                    </div>
                </header>

                {/* FORM CONTAINER */}
                <motion.main 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full"
                >
                    <form 
                        onSubmit={handleSubmit} 
                        className="bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 p-8 md:p-12 space-y-10"
                    >
                        {/* DESCRIPTION SECTION */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-end px-1">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                    01 // Damage_Report
                                </label>
                                <AlertCircle size={14} className="text-slate-200" />
                            </div>
                            <textarea 
                                rows="4" 
                                placeholder="DESCRIBE RADIUS OF DAMAGE AND SURFACE TEXTURE..."
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 focus:bg-white transition-all outline-none text-sm font-bold uppercase tracking-wide leading-relaxed"
                            />
                        </div>

                        {/* UPLOAD SECTION */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">
                                02 // Visual_Evidence
                            </label>
                            
                            <div className="relative group cursor-pointer">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={(e) => setImage(e.target.files[0])} 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                
                                <div className={`w-full min-h-[280px] border-2 border-dashed rounded-[2rem] transition-all flex flex-col items-center justify-center overflow-hidden
                                    ${preview ? 'border-indigo-600 bg-white' : 'border-slate-200 bg-slate-50 group-hover:border-indigo-400 group-hover:bg-indigo-50/30'}`}>
                                    
                                    <AnimatePresence mode="wait">
                                        {preview ? (
                                            <motion.div 
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="relative w-full h-[280px]"
                                            >
                                                <img src={preview} alt="Evidence preview" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full">
                                                        <Camera size={14} className="text-indigo-600" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-900">Replace Source</span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-4 p-8">
                                                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-indigo-600 border border-slate-100">
                                                    <Camera size={24} />
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Initialize Camera Upload</p>
                                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 italic">Optimized for: JPG, PNG, RAW</p>
                                                </div>
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>

                        {/* SUBMIT SECTION */}
                        <div className="pt-4">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-slate-950 hover:bg-indigo-600 text-white py-6 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] shadow-xl shadow-slate-200 hover:shadow-indigo-200 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 group"
                            >
                                <span className="flex items-center justify-center gap-3">
                                    {loading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Processing_Request
                                        </>
                                    ) : (
                                        <>
                                            Transmit Request
                                            <Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                        </>
                                    )}
                                </span>
                            </button>
                            
                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <CheckCircle2 size={16} className="text-emerald-500" />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Encrypted Data</span>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <CheckCircle2 size={16} className="text-emerald-500" />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Expert Review</span>
                                </div>
                            </div>
                        </div>
                    </form>
                </motion.main>

                {/* FOOTER */}
                <footer className="mt-12 text-center">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.25em] leading-loose max-w-sm mx-auto opacity-60">
                        All visual data processed through Automart Secure-Link. 
                        Estimates are preliminary and subject to physical inspection.
                    </p>
                </footer>
            </div>
        </div>
    );
};

export default DentingPainting;