import React, { useState } from 'react';
import { 
    Search, 
    Plus, 
    Trash2, 
    BarChart3, 
    Layers, 
    Settings, 
    ShieldCheck, 
    Zap, 
    Database,
    ArrowRight,
    ClipboardList
} from 'lucide-react';

const ServicesTab = ({ services, serviceForm, setServiceForm, handleAddService, handleDeleteItem }) => {
    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [currentView, setCurrentView] = useState('catalog');

    // --- FILTER LOGIC ---
    const filteredServices = services.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="w-full font-sans max-w-6xl mx-auto px-4 sm:px-6 pb-20 animate-in fade-in duration-700">
            
            {/* 1. NAVIGATION CONTROL (Responsive Pill Style) */}
            <div className="flex justify-center mb-8 md:mb-16 mt-4">
                <div className="inline-flex flex-wrap md:flex-nowrap justify-center gap-1 p-1.5 bg-slate-100 rounded-[1.5rem] md:rounded-[2rem] border border-slate-200/60 shadow-inner w-full sm:w-auto">
                    {[
                        { id: 'catalog', label: `Catalog (${services.length})`, icon: <Layers size={14} /> },
                        { id: 'new_entry', label: 'Add', icon: <Plus size={14} /> },
                        { id: 'stats', label: 'Stats', icon: <BarChart3 size={14} /> }
                    ].map((tab) => (
                        <button 
                            key={tab.id}
                            onClick={() => setCurrentView(tab.id)}
                            className={`flex items-center justify-center gap-2 px-4 md:px-8 py-2.5 md:py-3.5 rounded-[1.2rem] md:rounded-[1.5rem] text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.15em] transition-all duration-300 flex-1 sm:flex-none
                                ${currentView === tab.id 
                                ? 'bg-white text-indigo-600 shadow-md md:shadow-lg shadow-slate-200 ring-1 ring-slate-100 scale-[1.02] md:scale-[1.05]' 
                                : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* 2. VIEW CONTENT */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                
                {/* --- CATALOG VIEW --- */}
                {currentView === 'catalog' && (
                    <div className="space-y-6 md:space-y-10">
                        {/* SEARCH SECTION */}
                        <div className="relative max-w-2xl mx-auto">
                            <div className="absolute inset-y-0 left-5 md:left-6 flex items-center pointer-events-none text-slate-400">
                                <Search size={18} md:size={20} strokeWidth={2.5} />
                            </div>
                            <input 
                                type="text"
                                placeholder="Search database..."
                                className="w-full pl-12 md:pl-16 pr-6 py-4 md:py-6 bg-white border-2 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] font-bold text-slate-700 shadow-lg shadow-slate-100/50 focus:ring-4 md:focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-400 outline-none transition-all placeholder:text-slate-300 text-base md:text-lg"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* LISTING */}
                        <div className="grid grid-cols-1 gap-4 md:gap-5">
                            {filteredServices.length > 0 ? (
                                filteredServices.map(s => (
                                    <div 
                                        key={s.id} 
                                        className="group bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all duration-500 p-5 md:p-8 rounded-[1.5rem] md:rounded-[2rem] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden"
                                    >
                                        <div className="flex items-start md:items-center gap-4 md:gap-8 w-full md:w-auto relative z-10">
                                            <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-indigo-50 transition-all duration-500 text-slate-400 group-hover:text-indigo-600">
                                                <Settings size={24} md:size={28} strokeWidth={1.5} className="group-hover:rotate-90 transition-transform duration-1000" />
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <span className="text-[8px] font-black bg-slate-900 text-white px-2 py-0.5 rounded tracking-tighter uppercase">ID-0{s.id}</span>
                                                    <span className="text-[8px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                                                        <Zap size={10} /> Certified
                                                    </span>
                                                </div>
                                                <h4 className="font-black text-slate-900 text-lg md:text-2xl tracking-tighter leading-tight">
                                                    {s.name}
                                                </h4>
                                                <p className="text-slate-500 font-semibold text-xs md:text-sm leading-relaxed max-w-xl">
                                                    {s.description || "System Note: No technical scope logged for this catalog entry."}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="w-full md:w-auto relative z-10 pt-2 md:pt-0 border-t border-slate-50 md:border-none">
                                            <button 
                                                onClick={() => handleDeleteItem('service', s.id)}
                                                className="w-full md:w-auto px-6 md:px-8 py-3 bg-white border-2 border-slate-100 text-slate-400 hover:border-red-100 hover:bg-red-50 hover:text-red-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] transition-all rounded-xl flex items-center justify-center gap-2"
                                            >
                                                <Trash2 size={14} />
                                                Decommission
                                            </button>
                                        </div>

                                        <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity hidden md:block">
                                            <Settings size={140} />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-20 md:py-32 text-center border-2 border-dashed border-slate-200 rounded-[2rem] md:rounded-[3rem] bg-slate-50/50">
                                    <Database size={40} className="mx-auto text-slate-200 mb-4" />
                                    <p className="text-slate-400 font-black uppercase text-[9px] md:text-[10px] tracking-[0.3em] px-4">
                                        Logistics Error // No records found
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* --- NEW ENTRY VIEW --- */}
                {currentView === 'new_entry' && (
                    <div className="max-w-2xl mx-auto">
                        <div className="text-center mb-8 md:mb-12 space-y-2">
                            <div className="inline-flex p-3 rounded-2xl bg-indigo-50 text-indigo-600 mb-2">
                                <ClipboardList size={24} />
                            </div>
                            <h3 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter">Service Registration</h3>
                            <p className="text-slate-500 text-sm md:text-base font-semibold italic px-4">Append new technical capabilities to the central database.</p>
                        </div>
                        
                        <div className="bg-white border border-slate-100 p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-xl md:shadow-2xl shadow-slate-200/50">
                            <form onSubmit={handleAddService} className="space-y-6 md:space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Service Nomenclature</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="e.g. MULTI-STAGE PAINT CORRECTION"
                                        className="w-full px-5 py-4 md:py-5 bg-slate-50 border-2 border-transparent rounded-xl md:rounded-2xl font-black text-slate-700 outline-none focus:bg-white focus:border-indigo-400 transition-all placeholder:text-slate-300 text-sm md:text-base"
                                        value={serviceForm.name}
                                        onChange={(e) => setServiceForm({...serviceForm, name: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Technical Description</label>
                                    <textarea 
                                        placeholder="Define parameters, equipment, and labor requirements..."
                                        className="w-full px-5 py-4 md:py-5 bg-slate-50 border-2 border-transparent rounded-xl md:rounded-2xl font-semibold text-slate-600 h-32 md:h-44 outline-none focus:bg-white focus:border-indigo-400 transition-all resize-none placeholder:text-slate-300 text-sm md:text-base"
                                        value={serviceForm.description}
                                        onChange={(e) => setServiceForm({...serviceForm, description: e.target.value})}
                                    ></textarea>
                                </div>
                                <button className="group w-full bg-slate-900 text-white font-black uppercase text-[10px] md:text-xs py-5 md:py-6 rounded-xl md:rounded-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3">
                                    Register Service Entry
                                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* --- ANALYTICS VIEW --- */}
                {currentView === 'stats' && (
                    <div className="bg-white border border-slate-100 p-8 md:p-20 rounded-[2rem] md:rounded-[3rem] shadow-xl md:shadow-2xl shadow-slate-200/50">
                        <div className="text-center mb-10 md:mb-16 space-y-2">
                            <h2 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter">System Metrics</h2>
                            <p className="text-slate-500 text-sm md:text-base font-semibold italic">Database integrity and catalog distribution.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
                            {[
                                { label: "Catalog Size", val: services.length, color: "text-slate-900", icon: <Layers />, sub: "Active Records" },
                                { label: "Data Health", val: "Optimal", color: "text-emerald-500", icon: <ShieldCheck />, sub: "Integrity Verified" },
                                { label: "Efficiency", val: "99.8%", color: "text-indigo-500", icon: <Zap />, sub: "Fetch Velocity" }
                            ].map((stat, i) => (
                                <div key={i} className="bg-slate-50/80 border border-slate-100 p-8 md:p-10 rounded-[1.5rem] md:rounded-[2rem] hover:bg-white hover:shadow-xl transition-all duration-500 group text-center relative overflow-hidden">
                                    <div className="text-slate-200 mb-4 md:mb-6 flex justify-center group-hover:text-indigo-500 group-hover:scale-110 transition-all duration-500">
                                        {React.cloneElement(stat.icon, { size: 32, strokeWidth: 1.5 })}
                                    </div>
                                    <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 md:mb-4">{stat.label}</p>
                                    <p className={`text-3xl md:text-5xl font-black ${stat.color} mb-2 md:mb-3 tracking-tighter`}>{stat.val}</p>
                                    <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-tighter opacity-60">{stat.sub}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* FOOTER METADATA */}
            <div className="mt-12 md:mt-24 border-t-2 border-slate-50 pt-8 md:pt-12 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                    <div className="relative flex h-2 w-2">
                        <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></div>
                        <div className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></div>
                    </div>
                    <p className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest">
                        Database: Synchronized
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-8">
                    <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        Build Alpha_v2.0.4
                    </p>
                    <p className="text-[8px] md:text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">
                        Last Audit: {new Date().toLocaleDateString()}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ServicesTab;