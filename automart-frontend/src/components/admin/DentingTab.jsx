import React, { useState } from 'react';
import { 
    Camera, 
    FileText, 
    ChevronDown, 
    IndianRupee, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    ExternalLink, 
    Activity,
    Info,
    Send
} from 'lucide-react';

const DentingTab = ({ dentingRequests, quotePrice, setQuotePrice, handleGenerateQuote, setSelectedImg }) => {
    const API_BASE_URL = "http://127.0.0.1:8000";
    
    // --- STATE ---
    const [currentView, setCurrentView] = useState('pending'); // 'pending' or 'history'
    const [expandedId, setExpandedId] = useState(null);

    // --- LOGIC: SPLIT DATA ---
    const pendingRequests = dentingRequests.filter(req => 
        req.status?.toLowerCase() === 'pending' || !req.estimated_price || Number(req.estimated_price) <= 0
    );
    const quotedRequests = dentingRequests.filter(req => 
        req.status?.toLowerCase() !== 'pending' && req.estimated_price && Number(req.estimated_price) > 0
    );

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    // --- SUB-COMPONENT: RECORD LIST ---
    const RenderList = ({ data, type }) => {
        if (data.length === 0) {
            return (
                <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50 mx-2">
                    <div className="inline-flex p-4 rounded-full bg-white shadow-sm border border-slate-100 mb-4 text-slate-300">
                        <Activity size={32} />
                    </div>
                    <p className="text-slate-400 font-black uppercase text-[10px] tracking-[0.3em]">
                        Logistics Clear // No {type} units in queue
                    </p>
                </div>
            );
        }

        return (
            <div className="space-y-4 px-2 md:px-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {data.map(req => {
                    const isExpanded = expandedId === req.id;
                    
                    // Image URL Logic
                    const fallbackImg = "https://placehold.co/400x400/f1f5f9/94a3b8?text=Scan+Unavailable";
                    let imgUrl = fallbackImg;
                    if (req.damage_image) {
                        if (req.damage_image.startsWith('http')) {
                            imgUrl = req.damage_image;
                        } else {
                            const cleanBase = API_BASE_URL.replace(/\/$/, "");
                            const cleanPath = req.damage_image.startsWith('/') ? req.damage_image : `/${req.damage_image}`;
                            imgUrl = `${cleanBase}${cleanPath}`;
                        }
                    }

                    return (
                        <div 
                            key={req.id} 
                            className={`group transition-all duration-500 rounded-[1.5rem] border ${
                                isExpanded 
                                ? 'border-indigo-500 ring-4 ring-indigo-50 bg-white shadow-2xl translate-y-[-2px]' 
                                : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'
                            }`}
                        >
                            {/* CARD HEADER */}
                            <div 
                                className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:p-5 cursor-pointer gap-4"
                                onClick={() => toggleExpand(req.id)}
                            >
                                <div className="flex items-center gap-5 w-full md:w-auto">
                                    {/* THUMBNAIL HUD */}
                                    <div 
                                        className="relative w-16 h-16 md:w-20 md:h-20 rounded-2xl overflow-hidden bg-slate-900 border-2 border-white shadow-lg shrink-0 group-hover:shadow-indigo-200 transition-all duration-500"
                                        onClick={(e) => { e.stopPropagation(); setSelectedImg(imgUrl); }}
                                    >
                                        <img src={imgUrl} alt="Damage Scan" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end justify-center pb-2">
                                            <Camera size={14} className="text-white/80" />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded-md tracking-tighter">REQ-{req.id}</span>
                                            {type === 'pending' ? (
                                                <span className="flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                                                    <Clock size={10} className="animate-pulse" /> AWAITING VALUATION
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                                                    <CheckCircle2 size={10} /> TRANSMITTED
                                                </span>
                                            )}
                                        </div>
                                        <h4 className="font-black text-slate-900 text-lg tracking-tight group-hover:text-indigo-600 transition-colors">
                                            {req.vehicle_model || "Unidentified Unit"}
                                        </h4>
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center">
                                                <Info size={10} />
                                            </div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest">
                                                Client: <span className="text-slate-900 underline decoration-indigo-200 underline-offset-2">{req.user_username || 'Internal_Log'}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5">Estimated Cost</p>
                                        <p className={`text-xl font-black tracking-tighter ${type === 'pending' ? 'text-slate-300 italic' : 'text-slate-900'}`}>
                                            {type === 'pending' ? 'TBD' : `₹${Number(req.estimated_price).toLocaleString()}`}
                                        </p>
                                    </div>

                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${isExpanded ? 'bg-indigo-600 text-white rotate-180 shadow-xl shadow-indigo-100' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                                        <ChevronDown size={20} strokeWidth={3} />
                                    </div>
                                </div>
                            </div>

                            {/* EXPANDED CONTROL PANEL */}
                            {isExpanded && (
                                <div className="p-5 md:p-8 bg-slate-50/50 border-t border-slate-100 rounded-b-[1.5rem] grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-500">
                                    {/* REPORT BOX */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm text-indigo-500">
                                                <FileText size={16} />
                                            </div>
                                            <label className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Visual Damage Report</label>
                                        </div>
                                        <div className="relative">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 rounded-full opacity-20"></div>
                                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm ml-3">
                                                <p className="text-sm text-slate-600 font-semibold leading-relaxed italic">
                                                    "{req.description || 'System Note: No detailed client description provided. Automated scan pending manual verification.'}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* VALUATION ACTIONS */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm text-indigo-500">
                                                <IndianRupee size={16} />
                                            </div>
                                            <label className="text-[11px] font-black uppercase text-slate-500 tracking-widest">
                                                {type === 'pending' ? 'Terminal Quoting' : 'Transaction Summary'}
                                            </label>
                                        </div>

                                        {type === 'pending' ? (
                                            <div className="space-y-3">
                                                <div className="relative group/input">
                                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xl group-focus-within/input:text-indigo-600 transition-colors">₹</span>
                                                    <input 
                                                        type="number" 
                                                        placeholder="Enter Amount" 
                                                        value={quotePrice[req.id] || ''} 
                                                        onChange={(e) => setQuotePrice({...quotePrice, [req.id]: e.target.value})} 
                                                        className="w-full pl-12 pr-6 py-5 bg-white border-2 border-slate-100 rounded-2xl text-xl font-black shadow-sm focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-200"
                                                    />
                                                </div>
                                                <button 
                                                    onClick={() => handleGenerateQuote(req.id)}
                                                    className="w-full bg-slate-900 text-white rounded-2xl py-5 font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                                                >
                                                    <Send size={16} />
                                                    Transmit Quote
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 flex items-center justify-between shadow-xl shadow-indigo-100 relative overflow-hidden">
                                                <div className="absolute top-[-20px] right-[-20px] opacity-10">
                                                    <IndianRupee size={120} />
                                                </div>
                                                <div className="relative z-10">
                                                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em] mb-1">Authenticated Value</p>
                                                    <p className="text-4xl font-black text-white tracking-tighter">₹{Number(req.estimated_price).toLocaleString()}</p>
                                                </div>
                                                <div className="w-14 h-14 bg-white/10 backdrop-blur-md text-white rounded-2xl flex items-center justify-center border border-white/20 relative z-10">
                                                    <CheckCircle2 size={32} strokeWidth={2.5} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="w-full font-sans max-w-6xl mx-auto space-y-8 animate-in fade-in duration-1000">
            {/* 1. VIEW SWITCHER - MODERN PILL */}
            <div className="flex justify-center md:justify-start px-2">
                <div className="flex p-1.5 bg-slate-100 rounded-3xl border border-slate-200/60 shadow-inner">
                    <button 
                        onClick={() => setCurrentView('pending')}
                        className={`px-8 py-3 rounded-[1.25rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3
                            ${currentView === 'pending' 
                            ? 'bg-white text-indigo-600 shadow-lg shadow-slate-200 ring-1 ring-slate-100 scale-[1.05]' 
                            : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <div className={`w-2 h-2 rounded-full ${currentView === 'pending' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`}></div>
                        Live Queue ({pendingRequests.length})
                    </button>
                    <button 
                        onClick={() => setCurrentView('history')}
                        className={`px-8 py-3 rounded-[1.25rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3
                            ${currentView === 'history' 
                            ? 'bg-white text-indigo-600 shadow-lg shadow-slate-200 ring-1 ring-slate-100 scale-[1.05]' 
                            : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <div className={`w-2 h-2 rounded-full ${currentView === 'history' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                        Archive ({quotedRequests.length})
                    </button>
                </div>
            </div>

            {/* 2. HEADER HUD */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4 md:px-0">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Activity size={16} className="text-indigo-500" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">System Module 04</span>
                    </div>
                    <h3 className="text-4xl font-black text-slate-900 tracking-tighter">
                        {currentView === 'pending' ? 'Unit Assessment' : 'Valuation Logs'}
                    </h3>
                    <p className="text-slate-500 text-sm font-semibold italic">Bodywork authentication and digital quotation link.</p>
                </div>
                
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm group">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                        <Clock size={20} />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Interface Active</p>
                        <p className="text-xs font-black text-slate-900 tracking-tight">
                            SYNC_STAMP: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. LIST RENDERING */}
            <RenderList data={currentView === 'pending' ? pendingRequests : quotedRequests} type={currentView} />

            {/* 4. INDUSTRIAL FOOTER */}
            <div className="pt-12 pb-6 text-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">
                        Secure Bodywork Valuation Protocol // Unit 71
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DentingTab;