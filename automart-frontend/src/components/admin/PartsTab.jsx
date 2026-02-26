import React, { useState, useMemo } from 'react';
import { 
    Search, 
    Plus, 
    Trash2, 
    TrendingUp, 
    Package, 
    Settings2, 
    UploadCloud, 
    ShoppingCart, 
    RefreshCw, 
    Database,
    Tag,
    Truck,
    X
} from 'lucide-react';

const PartsTab = ({ 
    spareParts = [], 
    partForm, 
    setPartForm, 
    handleAddPart, 
    handleDeleteItem, 
    brandSearchQuery, 
    setBrandSearchQuery,
    handleUpdatePart 
}) => {
    const API_BASE_URL = "http://127.0.0.1:8000";
    const [activeTab, setActiveTab] = useState('inventory');
    const [modelSearchQuery, setModelSearchQuery] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // --- MOCK DATA FOR SUGGESTIONS ---
    const brandData = {
        "HONDA": { "Civic": ["2018", "2019"], "City": ["2015", "2016"] },
        "TOYOTA": { "Corolla": ["2017", "2018"], "Camry": ["2018", "2019"] },
        "BREMBO": { "Universal Performance": ["ALL_YEARS"] }
    };

    // --- FILTER LOGIC ---
    const filteredParts = useMemo(() => {
        return spareParts.filter(p => {
            const matchesBrandOrName = 
                (p.brand?.toLowerCase() || "").includes(brandSearchQuery.toLowerCase()) ||
                (p.name?.toLowerCase() || "").includes(brandSearchQuery.toLowerCase());
            const matchesModel = 
                (p.model?.toLowerCase() || "").includes(modelSearchQuery.toLowerCase());
            return matchesBrandOrName && matchesModel;
        });
    }, [spareParts, brandSearchQuery, modelSearchQuery]);

    // --- HANDLERS ---
    const prepareUpdate = (part) => {
        setPartForm({
            id: part.id,
            name: part.name,
            brand: part.brand,
            model: part.model || '',
            year: part.year || '',
            price: part.price,
            stock: part.stock,
            description: part.description || '',
            image: part.image 
        });
        setIsEditing(true);
        setActiveTab('new_entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setPartForm({ name: '', brand: '', model: '', year: '', price: '', stock: 0, description: '', image: null });
        setIsEditing(false);
    };

    const handleSellPart = (part) => {
        if (part.stock > 0) {
            handleUpdatePart(part.id, { ...part, stock: part.stock - 1 });
        }
    };

    return (
        <div className="w-full font-sans max-w-6xl mx-auto px-4 pb-20 pt-6 animate-in fade-in duration-700">
            
            {/* 1. NAVIGATION CONTROL (Scrollable on Mobile) */}
            <div className="flex justify-start md:justify-center mb-8 md:mb-16 overflow-x-auto no-scrollbar pb-4">
                <div className="inline-flex p-1.5 bg-slate-100 rounded-[2rem] border border-slate-200/60 shadow-inner whitespace-nowrap">
                    {[
                        { id: 'inventory', label: 'Stock', icon: <Package size={14} /> },
                        { id: 'new_entry', label: isEditing ? 'Editing' : 'Log Part', icon: <Plus size={14} /> },
                        { id: 'stats', label: 'Analytics', icon: <TrendingUp size={14} /> }
                    ].map((tab) => (
                        <button 
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                if (tab.id !== 'new_entry') resetForm();
                            }}
                            className={`flex items-center gap-2 px-6 md:px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300
                                ${activeTab === tab.id 
                                ? 'bg-white text-indigo-600 shadow-md ring-1 ring-slate-100 scale-[1.02]' 
                                : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                
                {/* --- INVENTORY LIST VIEW --- */}
                {activeTab === 'inventory' && (
                    <div className="space-y-6 md:space-y-10">
                        {/* SEARCH BARS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 max-w-4xl mx-auto">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500">
                                    <Search size={18} strokeWidth={2.5} />
                                </div>
                                <input 
                                    type="text" placeholder="Brand or Part Name..."
                                    className="w-full pl-14 pr-6 py-4 md:py-5 bg-white border-2 border-slate-100 rounded-2xl font-bold text-sm shadow-sm focus:border-indigo-400 outline-none transition-all"
                                    value={brandSearchQuery}
                                    onChange={(e) => setBrandSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500">
                                    <Truck size={18} strokeWidth={2.5} />
                                </div>
                                <input 
                                    type="text" placeholder="Specific Model..."
                                    className="w-full pl-14 pr-6 py-4 md:py-5 bg-white border-2 border-slate-100 rounded-2xl font-bold text-sm shadow-sm focus:border-indigo-400 outline-none transition-all"
                                    value={modelSearchQuery}
                                    onChange={(e) => setModelSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* PART CARDS */}
                        <div className="grid grid-cols-1 gap-4 md:gap-5">
                            {filteredParts.length > 0 ? filteredParts.map(p => (
                                <div key={p.id} className="group bg-white border border-slate-200 hover:border-indigo-400 transition-all duration-300 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                                    <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 w-full md:w-auto relative z-10 text-center md:text-left">
                                        <div className="w-24 h-24 md:w-28 md:h-28 bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-500">
                                            {p.image ? (
                                                <img src={typeof p.image === 'string' && p.image.startsWith('http') ? p.image : `${API_BASE_URL}${p.image}`} className="w-full h-full object-cover" alt={p.name} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
                                                    <Database size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-1 md:space-y-2">
                                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-2">
                                                <span className="bg-slate-900 text-white text-[8px] md:text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-widest">{p.brand}</span>
                                                <span className={`text-[8px] md:text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-widest flex items-center gap-1 ${p.stock <= 5 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                                    Stock: {p.stock}
                                                </span>
                                            </div>
                                            <h4 className="font-black text-slate-900 text-lg md:text-2xl tracking-tighter uppercase line-clamp-1">{p.name}</h4>
                                            <div className="flex items-center justify-center md:justify-start gap-3 md:gap-5">
                                                <p className="text-indigo-600 font-black text-lg md:text-xl">₹{Number(p.price).toLocaleString()}</p>
                                                <div className="h-3 w-[1px] bg-slate-200"></div>
                                                <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest">{p.model || 'Universal'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* ACTIONS - Responsive Stack */}
                                    <div className="flex flex-row md:flex-row items-center gap-2 w-full md:w-auto relative z-10 border-t md:border-t-0 pt-4 md:pt-0">
                                        <button 
                                            onClick={() => handleSellPart(p)} 
                                            disabled={p.stock <= 0} 
                                            className="flex-1 px-4 py-3 bg-slate-900 text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-emerald-600 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                                        >
                                            <ShoppingCart size={14} /> Sell
                                        </button>
                                        <button 
                                            onClick={() => prepareUpdate(p)} 
                                            className="flex-1 px-4 py-3 bg-white border-2 border-slate-100 text-slate-700 font-black uppercase text-[9px] tracking-widest rounded-xl hover:border-indigo-600 transition-all flex items-center justify-center gap-2"
                                        >
                                            <RefreshCw size={14} /> Update
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteItem('part', p.id)} 
                                            className="p-3 text-slate-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                    <Package size={48} className="mx-auto text-slate-200 mb-4" />
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No matching components found</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* --- REGISTER / UPDATE PART VIEW --- */}
                {activeTab === 'new_entry' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 px-2">
                            <div>
                                <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase">
                                    {isEditing ? 'Revise Component' : 'Inventory Log'}
                                </h3>
                                <p className="text-slate-500 font-semibold italic text-xs md:text-sm">Storage core registration protocol.</p>
                            </div>
                            {isEditing && (
                                <button onClick={resetForm} className="flex items-center justify-center gap-2 text-[10px] font-black text-red-500 bg-red-50 px-6 py-3 rounded-full border border-red-100 tracking-widest uppercase">
                                    <X size={14} /> Cancel Edit
                                </button>
                            )}
                        </div>

                        <div className="bg-white border border-slate-200 p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-xl shadow-slate-200/40">
                            <form onSubmit={(e) => {
                                handleAddPart(e);
                                setActiveTab('inventory');
                                resetForm();
                            }} className="space-y-6 md:space-y-10">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">01. Brand</label>
                                        <input list="brand-suggestions" className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-indigo-400 transition-all uppercase" placeholder="BREMBO" value={partForm.brand} onChange={(e) => setPartForm({ ...partForm, brand: e.target.value.toUpperCase() })} required />
                                        <datalist id="brand-suggestions">{Object.keys(brandData).map(b => <option key={b} value={b} />)}</datalist>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">02. Model</label>
                                        <input className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-indigo-400 transition-all uppercase" placeholder="CIVIC TYPE R" value={partForm.model} onChange={(e) => setPartForm({ ...partForm, model: e.target.value.toUpperCase() })} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">03. Year Range</label>
                                        <input className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-indigo-400 transition-all" placeholder="2020-2024" value={partForm.year} onChange={(e) => setPartForm({...partForm, year: e.target.value})} required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Component Name</label>
                                        <input className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-indigo-400 transition-all uppercase" placeholder="FRONT CERAMIC PADS" value={partForm.name} onChange={e => setPartForm({...partForm, name: e.target.value})} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Price (₹)</label>
                                        <input className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-indigo-400 transition-all" type="number" placeholder="0.00" value={partForm.price} onChange={e => setPartForm({...partForm, price: e.target.value})} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-emerald-600 tracking-widest ml-1">Stock Units</label>
                                        <input className="w-full px-5 py-3.5 bg-emerald-50 border-2 border-transparent rounded-xl font-black text-sm outline-none focus:bg-white focus:border-emerald-400 transition-all text-emerald-700" type="number" value={partForm.stock} onChange={e => setPartForm({...partForm, stock: parseInt(e.target.value)})} required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Visual Reference</label>
                                    <label className="flex flex-col items-center justify-center w-full h-32 md:h-44 bg-slate-50 border-3 border-dashed border-slate-200 rounded-3xl cursor-pointer hover:bg-slate-100 transition-all overflow-hidden text-center p-4">
                                        <UploadCloud size={28} className="text-slate-300 mb-2" />
                                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                            {partForm.image ? (typeof partForm.image === 'string' ? 'Keep Current Image' : partForm.image.name) : 'Upload JPG/PNG'}
                                        </span>
                                        <input type="file" className="hidden" accept="image/*" onChange={e => setPartForm({...partForm, image: e.target.files[0]})} />
                                    </label>
                                </div>

                                <button type="submit" className={`w-full text-white py-5 md:py-6 rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-[0.2em] transition-all shadow-lg ${isEditing ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-900 hover:bg-indigo-600'} active:scale-95`}>
                                    {isEditing ? 'Update Database' : 'Commit to Storage'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* --- ANALYTICS VIEW --- */}
                {activeTab === 'stats' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                                <Package size={12} /> Total SKUs
                            </p>
                            <h4 className="text-5xl font-black text-slate-900 tracking-tighter">{spareParts.length}</h4>
                        </div>
                        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                                <ShoppingCart size={12} /> Stock Value
                            </p>
                            <h4 className="text-3xl font-black text-slate-900 tracking-tighter">₹{spareParts.reduce((acc, curr) => acc + (Number(curr.price) * curr.stock), 0).toLocaleString()}</h4>
                        </div>
                        <div className="bg-slate-900 p-8 rounded-[2rem] relative overflow-hidden group text-white sm:col-span-2 md:col-span-1">
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2 text-indigo-300">
                                <TrendingUp size={12} /> Units On Hand
                            </p>
                            <h4 className="text-5xl font-black tracking-tighter">{spareParts.reduce((acc, curr) => acc + curr.stock, 0)}</h4>
                        </div>
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <div className="mt-20 border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 opacity-50">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Build Terminal_v2.0.4 // {new Date().toLocaleDateString()}
                </p>
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Connected</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PartsTab;