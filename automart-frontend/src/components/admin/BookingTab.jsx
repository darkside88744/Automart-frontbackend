import React, { useState } from 'react';
import { 
    Search, 
    X, 
    ChevronDown, 
    User, 
    Calendar, 
    Clock, 
    CreditCard, 
    Package, 
    Zap,
    History,
    CheckCircle2,
    Filter,
    ArrowUpRight,
    Wallet,
    Activity
} from 'lucide-react';

const BookingTab = ({ bookings, handleStatusChange, handlePaymentStatusChange }) => {
    const [currentView, setCurrentView] = useState('live'); 
    const [expandedId, setExpandedId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredBookings = bookings.filter(b => {
        const matchesSearch = 
            (b.vehicle_info || b.vehicle_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (b.user_username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.id.toString().includes(searchQuery);
        
        if (currentView === 'live') {
            return matchesSearch && b.status !== 'COMPLETED' && b.status !== 'CANCELLED';
        } else {
            return matchesSearch && (b.status === 'COMPLETED' || b.status === 'CANCELLED');
        }
    });

    const activeCount = bookings.filter(b => b.status !== 'COMPLETED' && b.status !== 'CANCELLED').length;
    const historyCount = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'CANCELLED').length;

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const RenderList = ({ data, type }) => {
        if (data.length === 0) {
            return (
                <div className="py-24 text-center rounded-[2.5rem] border-2 border-dashed border-slate-200 bg-slate-50/50 mx-2">
                    <div className="inline-flex p-5 rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 mb-5 text-indigo-500">
                        <Package size={32} />
                    </div>
                    <h4 className="text-slate-900 font-black uppercase text-xs tracking-[0.2em]">Zero Records Found</h4>
                    <p className="text-slate-400 font-bold text-[10px] uppercase mt-3 tracking-widest max-w-[240px] mx-auto leading-relaxed">
                        {searchQuery ? `Refine search for "${searchQuery}"` : `The ${type} database is currently idle.`}
                    </p>
                </div>
            );
        }

        return (
            <div className="space-y-3 md:space-y-4 px-2 md:px-0">
                {data.map(b => {
                    const isExpanded = expandedId === b.id;
                    const isPaid = b.payment_status === 'PAID';
                    
                    const statusStyles = {
                        'PENDING': 'bg-blue-50 text-blue-700 border-blue-200',
                        'IN_PROGRESS': 'bg-amber-50 text-amber-700 border-amber-200',
                        'COMPLETED': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                        'CANCELLED': 'bg-rose-50 text-rose-700 border-rose-200',
                    };

                    return (
                        <div 
                            key={b.id} 
                            className={`group transition-all duration-300 border overflow-hidden ${
                                isExpanded 
                                ? 'border-indigo-500 bg-white rounded-[1.5rem] md:rounded-[2rem] shadow-2xl shadow-indigo-200/40 ring-1 ring-indigo-500' 
                                : 'border-slate-200 bg-white rounded-2xl md:rounded-3xl hover:border-slate-300 hover:shadow-lg'
                            }`}
                        >
                            {/* HEADER ROW */}
                            <div 
                                className="p-4 md:p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                onClick={() => toggleExpand(b.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="flex flex-col items-center justify-center bg-slate-900 rounded-xl w-12 h-12 border border-white/10 shadow-md">
                                            <span className="text-[7px] font-black text-indigo-400 uppercase tracking-tighter">REF</span>
                                            <span className="text-xs font-black text-white">#{b.id.toString().slice(-4)}</span>
                                        </div>
                                        <div className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${isPaid ? 'bg-emerald-500' : 'bg-amber-500'} shadow-sm`}></div>
                                    </div>

                                    <div className="flex flex-col">
                                        <h4 className="font-black text-slate-900 text-sm md:text-base tracking-tight flex items-center gap-1.5">
                                            {b.vehicle_info || b.vehicle_name || 'Standard Unit'}
                                            <ArrowUpRight size={12} className="text-slate-300 group-hover:text-indigo-500" />
                                        </h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-50 rounded border border-slate-100">
                                                <User size={10} className="text-indigo-500" />
                                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{b.user_username || 'Guest'}</span>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded text-[8px] font-black border uppercase tracking-wider ${statusStyles[b.status]}`}>
                                                {b.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-slate-50 pt-3 sm:pt-0">
                                    <div className="flex flex-col text-left sm:text-right">
                                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 sm:justify-end">
                                            <Calendar size={12} className="text-slate-400" />
                                            {new Date(b.appointment_time).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Scheduled Slot</span>
                                    </div>
                                    <div className={`p-1.5 rounded-lg transition-all ${isExpanded ? 'bg-indigo-600 text-white rotate-180 shadow-md shadow-indigo-200' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                                        <ChevronDown size={16} />
                                    </div>
                                </div>
                            </div>

                            {/* DETAIL PANEL */}
                            {isExpanded && (
                                <div className="px-4 pb-4 md:px-6 md:pb-6 pt-1 bg-slate-50/50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                                    {/* Financials Card */}
                                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                                        <div className="flex justify-between items-start">
                                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Billable Total</p>
                                            <Wallet size={14} className="text-indigo-500" />
                                        </div>
                                        <div className="my-2 flex items-baseline gap-1">
                                            <span className="text-xs font-bold text-slate-400">₹</span>
                                            <span className="text-2xl font-black text-slate-900">
                                                {Number(b.final_amount || b.total_amount || 0).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${isPaid ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                            <CheckCircle2 size={12} /> {b.payment_status}
                                        </div>
                                    </div>

                                    {/* Status Update Card */}
                                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                                        <div className="flex justify-between items-start">
                                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Pipeline Status</p>
                                            <Activity size={14} className="text-amber-500" />
                                        </div>
                                        <div className="relative">
                                            <select 
                                                value={b.status} 
                                                onChange={(e) => handleStatusChange(b.id, e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black p-3 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 appearance-none cursor-pointer"
                                            >
                                                <option value="PENDING">PENDING REVIEW</option>
                                                <option value="IN_PROGRESS">WORK IN PROGRESS</option>
                                                <option value="COMPLETED">COMPLETE & CLOSE</option>
                                                <option value="CANCELLED">TERMINATE JOB</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                                        </div>
                                    </div>

                                    {/* Payment Update Card */}
                                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 lg:col-span-1 md:col-span-2">
                                        <div className="flex justify-between items-start">
                                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Financial Status</p>
                                            <CreditCard size={14} className="text-emerald-500" />
                                        </div>
                                        <div className="relative">
                                            <select 
                                                value={b.payment_status} 
                                                onChange={(e) => handlePaymentStatusChange(b.id, e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black p-3 outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 appearance-none cursor-pointer text-emerald-700"
                                            >
                                                <option value="PENDING">AWAITING FUNDS</option>
                                                <option value="PAID">PAYMENT RECEIVED</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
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
        <div className="w-full space-y-6 md:space-y-8 animate-in fade-in duration-500">
            {/* TOOLBAR */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-2 md:px-0">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                    <input 
                        type="text"
                        placeholder="Search ref, vehicle or user..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500">
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/60 overflow-x-auto no-scrollbar">
                    <button 
                        onClick={() => setCurrentView('live')}
                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center gap-2 whitespace-nowrap ${
                            currentView === 'live' ? 'bg-white text-indigo-600 shadow-md shadow-slate-200 scale-[1.02]' : 'text-slate-500'
                        }`}
                    >
                        <Zap size={14} className={currentView === 'live' ? 'fill-current' : ''} />
                        ACTIVE QUEUE ({activeCount})
                    </button>
                    <button 
                        onClick={() => setCurrentView('history')}
                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all flex items-center gap-2 whitespace-nowrap ${
                            currentView === 'history' ? 'bg-white text-indigo-600 shadow-md shadow-slate-200 scale-[1.02]' : 'text-slate-500'
                        }`}
                    >
                        <History size={14} />
                        ARCHIVE ({historyCount})
                    </button>
                </div>
            </div>

            {/* SECTION STATUS */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                    <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-[0.2em]">
                        {currentView === 'live' ? 'Pipeline Oversight' : 'Transaction History Archive'}
                    </h3>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 rounded-lg border border-emerald-100">
                    <Clock size={10} className="text-emerald-600" />
                    <span className="text-[9px] font-black text-emerald-700 tracking-tighter uppercase">Cloud Sync Active</span>
                </div>
            </div>

            <RenderList data={filteredBookings} type={currentView} />
        </div>
    );
};

export default BookingTab;