import React, { useState } from 'react';
import { 
    Search, 
    X, 
    ChevronDown, 
    Truck, 
    User, 
    Package, 
    FileText, 
    CheckCircle2, 
    AlertCircle, 
    Clock, 
    MapPin,
    ArrowRight
} from 'lucide-react';

const OrdersTab = ({ partOrders, handlePartOrderStatusChange }) => {
    // --- STATE ---
    const [currentView, setCurrentView] = useState('active'); 
    const [expandedId, setExpandedId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // --- LOGIC: FILTERING & SEARCH ---
    const filteredOrders = partOrders.filter(o => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
            o.id.toString().includes(query) ||
            (o.user_username || '').toLowerCase().includes(query) ||
            (o.part_details?.name || o.part_name || '').toLowerCase().includes(query);

        if (currentView === 'active') {
            return matchesSearch && o.status !== 'Delivered' && o.status !== 'Cancelled';
        } else {
            return matchesSearch && (o.status === 'Delivered' || o.status === 'Cancelled');
        }
    });

    const activeCount = partOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    const historyCount = partOrders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled').length;

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const getStatusStyle = (status) => {
        const s = status?.toLowerCase();
        if (s === 'delivered') return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10';
        if (s === 'processing' || s === 'shipped') return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10';
        if (s === 'pending') return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10';
        return 'bg-slate-50 text-slate-700 border-slate-200 ring-slate-500/10';
    };

    const downloadOrderPDF = (order) => {
        const printContent = `
            <html>
                <head>
                    <title>Manifest_${order.id}</title>
                    <style>
                        body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
                        .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
                        .status-badge { background: #f1f5f9; padding: 4px 12px; border-radius: 6px; font-weight: 800; font-size: 12px; }
                        .section { margin-bottom: 24px; }
                        .label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 0.05em; }
                        .value { font-size: 15px; font-weight: 600; color: #0f172a; margin-top: 4px; }
                        .footer { margin-top: 60px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8; text-align: center; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1 style="margin:0; font-size: 24px;">ORDER_MANIFEST <span style="color:#6366f1">#${order.id}</span></h1>
                        <div class="status-badge">${order.status.toUpperCase()}</div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
                        <div class="section">
                            <div class="label">Client Entity</div>
                            <div class="value">${order.user_username || 'GUEST_USER'}</div>
                        </div>
                        <div class="section">
                            <div class="label">Date Generated</div>
                            <div class="value">${new Date().toLocaleDateString()}</div>
                        </div>
                    </div>
                    <div class="section">
                        <div class="label">SKU / Component Name</div>
                        <div class="value">${order.part_details?.name || order.part_name}</div>
                    </div>
                    <div class="section">
                        <div class="label">Delivery Coordinates</div>
                        <div class="value">${order.shipping_address || 'Workshop Pickup'}</div>
                    </div>
                    <div class="footer">
                        LOGISTICS UNIT 71 | SECURE SYSTEM GENERATED DOCUMENT
                    </div>
                </body>
            </html>
        `;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    };

    const RenderList = ({ data, type }) => {
        if (data.length === 0) {
            return (
                <div className="py-24 text-center rounded-[2rem] border-2 border-dashed border-slate-200 bg-slate-50/50 mx-2 md:mx-0">
                    <div className="inline-flex p-4 rounded-2xl bg-white shadow-sm border border-slate-100 mb-4 text-slate-300">
                        <Package size={32} />
                    </div>
                    <h4 className="text-slate-900 font-bold text-sm">No {type} orders found</h4>
                    <p className="text-slate-500 text-xs mt-1 max-w-[200px] mx-auto">Try adjusting your filters or search query.</p>
                </div>
            );
        }

        return (
            <div className="space-y-3 px-2 md:px-0">
                {data.map(o => {
                    const isExpanded = expandedId === o.id;
                    const statusStyles = getStatusStyle(o.status);
                    
                    return (
                        <div 
                            key={o.id} 
                            className={`group transition-all duration-300 border ${
                                isExpanded 
                                ? 'border-indigo-400 bg-white rounded-2xl shadow-xl shadow-indigo-100/50' 
                                : 'border-slate-200 bg-white rounded-2xl hover:border-slate-300 hover:shadow-md'
                            }`}
                        >
                            {/* CARD HEADER */}
                            <div 
                                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-5 cursor-pointer gap-4"
                                onClick={() => toggleExpand(o.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border font-black text-[10px] shrink-0 ${statusStyles}`}>
                                        <span className="opacity-50 text-[8px]">ID</span>
                                        {o.id.toString().slice(-3)}
                                    </div>

                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm md:text-base leading-tight">
                                            {o.part_details?.name || o.part_name || 'Generic Component'}
                                        </h4>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 rounded text-[9px] font-bold text-slate-600 uppercase tracking-tight">
                                                <User size={10} /> {o.user_username || 'Guest'}
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">•</span>
                                            <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">Ref: #{o.id}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                                    <div className={`px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-wider ring-4 ${statusStyles}`}>
                                        {o.status}
                                    </div>
                                    
                                    <div className={`p-1.5 rounded-lg transition-all ${isExpanded ? 'bg-indigo-600 text-white rotate-180' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                                        <ChevronDown size={16} />
                                    </div>
                                </div>
                            </div>

                            {/* EXPANDED PANEL */}
                            {isExpanded && (
                                <div className="p-4 md:p-6 bg-slate-50/50 border-t border-slate-100 rounded-b-2xl grid grid-cols-1 md:grid-cols-3 gap-5 animate-in slide-in-from-top-2 duration-300">
                                    {/* Column 1: Control */}
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                                        <div className="flex items-center gap-2 text-indigo-600">
                                            <Truck size={14} />
                                            <label className="text-[10px] font-black uppercase tracking-wider">Logistics Control</label>
                                        </div>
                                        <div className="relative">
                                            <select 
                                                value={o.status} 
                                                onChange={(e) => handlePartOrderStatusChange(o.id, e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                                            >
                                                <option value="Pending">Pending Approval</option>
                                                <option value="Processing">Processing Order</option>
                                                <option value="Shipped">Dispatched / Shipped</option>
                                                <option value="Delivered">Mark Delivered</option>
                                                <option value="Cancelled">Void / Cancelled</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                                        </div>
                                    </div>

                                    {/* Column 2: Shipping */}
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <MapPin size={14} />
                                            <label className="text-[10px] font-black uppercase tracking-wider">Destination</label>
                                        </div>
                                        <div className="p-3 bg-slate-50 rounded-lg min-h-[44px] flex items-center">
                                            <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                                                {o.shipping_address || 'Local Workshop Pickup'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Column 3: Actions */}
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 text-slate-400 mb-3">
                                                <FileText size={14} />
                                                <label className="text-[10px] font-black uppercase tracking-wider">Documents</label>
                                            </div>
                                            <button 
                                                onClick={() => downloadOrderPDF(o)}
                                                className="w-full bg-slate-900 text-white rounded-lg py-3 px-4 text-xs font-bold hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
                                            >
                                                <FileText size={14} />
                                                Generate Manifest
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-center gap-4 pt-2">
                                            <div className="flex flex-col items-center">
                                                <span className="text-[8px] font-black text-slate-300 uppercase">Payment</span>
                                                <span className={`text-[10px] font-bold ${o.payment_status === 'PAID' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                    {o.payment_status || 'AWAITING'}
                                                </span>
                                            </div>
                                        </div>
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
        <div className="w-full max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
            {/* TOOLBAR */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-2 md:px-0">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                    <input 
                        type="text"
                        placeholder="Search Component, Customer, or Order ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500">
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/60 shrink-0">
                    <button 
                        onClick={() => setCurrentView('active')}
                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center gap-2 ${
                            currentView === 'active' ? 'bg-white text-indigo-600 shadow-md scale-[1.02]' : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        PIPELINE ({activeCount})
                    </button>
                    <button 
                        onClick={() => setCurrentView('archive')}
                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center gap-2 ${
                            currentView === 'archive' ? 'bg-white text-indigo-600 shadow-md scale-[1.02]' : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        HISTORY ({historyCount})
                    </button>
                </div>
            </div>

            {/* STATUS HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                    <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-[0.2em]">
                        {currentView === 'active' ? 'Operational Results' : 'System Log Archive'}
                    </h3>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-full border border-slate-200">
                    <Clock size={10} className="text-slate-400" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Last Sync: Just Now</span>
                </div>
            </div>

            <RenderList data={filteredOrders} type={currentView} />
        </div>
    );
};

export default OrdersTab;