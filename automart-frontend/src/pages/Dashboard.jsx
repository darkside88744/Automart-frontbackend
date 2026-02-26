import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import Checkout from './Checkout'; 
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Wrench, 
    Camera, 
    Package, 
    RefreshCw, 
    Plus, 
    Clock, 
    CheckCircle2, 
    X,
    ArrowRight,
    CreditCard,
    History,
    Shield,
    ChevronRight
} from 'lucide-react';

const Dashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [partOrders, setPartOrders] = useState([]);
    const [dentingRequests, setDentingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    const [activeTab, setActiveTab] = useState('bookings'); 
    const [showCheckout, setShowCheckout] = useState(false);
    const [activeBookingId, setActiveBookingId] = useState(null);

    const navigate = useNavigate();
    const API_BASE_URL = "http://127.0.0.1:8000";

    const fetchAllData = useCallback(async (quiet = false) => {
        if (!quiet) setLoading(true);
        else setIsRefreshing(true);

        try {
            const [bookingsRes, partsRes, dentingRes] = await Promise.allSettled([
                api.get('/bookings/'),
                api.get('/part-orders/'),
                api.get('/denting-requests/')
            ]);
            
            setBookings(bookingsRes.status === 'fulfilled' ? bookingsRes.value.data : []);
            setPartOrders(partsRes.status === 'fulfilled' ? partsRes.value.data : []);
            setDentingRequests(dentingRes.status === 'fulfilled' ? dentingRes.value.data : []);

            if (bookingsRes.status === 'rejected' && bookingsRes.reason.response?.status === 401) {
                navigate('/login');
            }
        } catch (err) {
            console.error("Dashboard fetch error:", err);
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Confirm cancellation of this hardware procurement?")) return;
        try {
            await api.post(`/part-orders/${orderId}/cancel_order/`);
            fetchAllData(true); 
        } catch (err) {
            alert(err.response?.data?.error || "An error occurred.");
        }
    };

    const handlePaymentClick = (bookingId) => {
        setActiveBookingId(bookingId);
        setShowCheckout(true);
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFDFF]">
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full mb-6"
            />
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">Loading Intelligence...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FDFDFF] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-700 pb-20 overflow-x-hidden">
            {/* AMBIENT BACKGROUND ELEMENTS */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-indigo-50/60 rounded-full blur-[100px]" />
                <div className="absolute bottom-[10%] left-[-5%] w-[250px] md:w-[500px] h-[250px] md:h-[500px] bg-blue-50/50 rounded-full blur-[100px]" />
            </div>

            {/* Payment Modal */}
            <AnimatePresence>
                {showCheckout && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 md:p-6"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            className="w-full max-w-xl bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden"
                        >
                            <button 
                                onClick={() => setShowCheckout(false)}
                                className="absolute right-6 top-6 md:right-8 md:top-8 p-2 text-slate-400 hover:text-red-500 transition-colors z-10 bg-slate-50 rounded-full"
                            >
                                <X size={20} />
                            </button>
                            <Checkout 
                                bookingId={activeBookingId} 
                                onSuccess={() => { setShowCheckout(false); fetchAllData(true); }} 
                                onCancel={() => setShowCheckout(false)} 
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10 pt-16 md:pt-24">
                
                {/* Header Section */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 md:mb-16">
                    <div className="space-y-4">
                        <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-3"
                        >
                            <div className="h-[2px] w-8 bg-indigo-600"></div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-600">User Dashboard</span>
                        </motion.div>
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-950 leading-[1.1]"
                        >
                            Manage <span className="text-indigo-600">Assets.</span>
                        </motion.h1>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => fetchAllData(true)}
                            className={`p-4 md:p-5 bg-white border border-slate-200 rounded-2xl md:rounded-3xl hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 transition-all ${isRefreshing ? 'animate-spin text-indigo-600' : 'text-slate-500'}`}
                        >
                            <RefreshCw size={20} />
                        </button>
                        <button 
                            onClick={() => navigate('/services')} 
                            className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-950 text-white px-6 md:px-10 py-4 md:py-5 rounded-2xl md:rounded-3xl text-[11px] font-bold uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-slate-900/10 transition-all active:scale-95"
                        >
                            <Plus size={18} />
                            New Request
                        </button>
                    </div>
                </header>

                {/* Navigation Tabs - Horizontal Scroll on Mobile */}
                <div className="overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 mb-10 md:mb-12">
                    <div className="flex p-1.5 bg-slate-100/80 backdrop-blur-md rounded-[2rem] w-max md:w-fit border border-slate-200/50">
                        {[
                            { id: 'bookings', label: 'Mechanical', icon: Wrench, count: bookings.length },
                            { id: 'quotes', label: 'Bodywork', icon: Camera, count: dentingRequests.length },
                            { id: 'parts', label: 'Hardware', icon: Package, count: partOrders.length }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-6 md:px-8 py-3 md:py-4 rounded-[1.6rem] transition-all duration-300 whitespace-nowrap ${
                                    activeTab === tab.id 
                                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/50' 
                                    : 'text-slate-500 hover:text-slate-900'
                                }`}
                            >
                                <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">{tab.label}</span>
                                <span className={`text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <motion.div 
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="min-h-[400px]"
                >
                    {/* MECHANICAL TAB */}
                    {activeTab === 'bookings' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-8">
                            {bookings.length === 0 ? (
                                <div className="lg:col-span-2"><EmptyState message="No Mechanical History" /></div>
                            ) : (
                                bookings.map(b => (
                                    <div key={b.id} className="group bg-white rounded-[2.5rem] p-6 md:p-10 border border-slate-100 shadow-xl shadow-slate-200/30 hover:border-indigo-100 transition-all flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 md:w-14 md:h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                                                        <History size={24} />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-slate-950 text-lg uppercase tracking-tight leading-tight">
                                                            {b.service_names?.join(' + ') || 'Service Session'}
                                                        </h3>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mt-1.5">
                                                            <Clock size={12} className="text-indigo-400" /> {new Date(b.appointment_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                                                    b.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                                }`}>
                                                    {b.status}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-end justify-between pt-8 border-t border-slate-50">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grand Total</p>
                                                <p className="text-3xl font-black text-slate-950 tracking-tighter">₹{Number(b.final_amount || b.total_amount || 0).toLocaleString()}</p>
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${b.payment_status === 'PAID' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                                                        {b.payment_status === 'PAID' ? 'Transaction Settled' : 'Payment Due'}
                                                    </p>
                                                </div>
                                            </div>
                                            {b.status === 'COMPLETED' && b.payment_status !== 'PAID' ? (
                                                <button 
                                                    onClick={() => handlePaymentClick(b.id)} 
                                                    className="bg-indigo-600 text-white px-6 md:px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-950 transition-all shadow-lg shadow-indigo-200 flex items-center gap-3"
                                                >
                                                    <CreditCard size={16} /> Pay Now
                                                </button>
                                            ) : (
                                                <div className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-all cursor-pointer">
                                                    <ChevronRight size={20} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* BODYWORK TAB */}
                    {activeTab === 'quotes' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {dentingRequests.length === 0 ? (
                                <div className="lg:col-span-3"><EmptyState message="No Aesthetic Requests" /></div>
                            ) : (
                                dentingRequests.map(req => (
                                    <div key={req.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/30 group hover:border-indigo-100 transition-all">
                                        <div className="aspect-[16/10] overflow-hidden bg-slate-100 relative">
                                            <img 
                                                src={req.damage_image ? (req.damage_image.startsWith('http') ? req.damage_image : `${API_BASE_URL}${req.damage_image}`) : "https://via.placeholder.com/400x300"} 
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                                alt="Vehicle Damage"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-slate-950 text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-sm">
                                                ID: {req.id}
                                            </div>
                                        </div>
                                        <div className="p-8">
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600">{req.vehicle_model}</h4>
                                            </div>
                                            <p className="text-slate-500 text-sm mb-8 line-clamp-2 leading-relaxed font-medium min-h-[40px] italic">"{req.description}"</p>
                                            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Estimated Quote</span>
                                                <span className="text-2xl font-black tracking-tighter text-slate-950">
                                                    {req.estimated_price ? `₹${Number(req.estimated_price).toLocaleString()}` : "PENDING"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* HARDWARE TAB */}
                    {activeTab === 'parts' && (
                        <div className="bg-white rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/30 overflow-hidden">
                            {/* Desktop View Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/50">
                                            <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Procurement Item</th>
                                            <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Qty</th>
                                            <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                            <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Value</th>
                                            <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {partOrders.length === 0 ? (
                                            <tr><td colSpan="5"><EmptyState message="No Orders Found" /></td></tr>
                                        ) : (
                                            partOrders.map(order => (
                                                <tr key={order.id} className="hover:bg-indigo-50/20 transition-colors group">
                                                    <td className="px-10 py-8">
                                                        <p className="font-bold text-slate-950 text-base uppercase tracking-tight">{order.part_details?.name}</p>
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1.5">Serial: PRT-{order.id}</p>
                                                    </td>
                                                    <td className="px-10 py-8 text-center">
                                                        <span className="px-4 py-2 bg-slate-50 rounded-xl text-xs font-black text-slate-900 border border-slate-100">
                                                            {order.quantity ?? order.qty ?? 1}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className={`w-2 h-2 rounded-full ${order.status === 'Cancelled' ? 'bg-red-500' : 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]'}`} />
                                                            <span className={`text-[10px] font-black uppercase tracking-widest ${order.status === 'Cancelled' ? 'text-red-600' : 'text-slate-900'}`}>
                                                                {order.status}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <span className="font-black text-slate-950 text-lg tracking-tighter">
                                                            ₹{((order.part_details?.price || 0) * (order.quantity ?? order.qty ?? 1)).toLocaleString()}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-8 text-right">
                                                        {(order.status === 'Pending' || order.status === 'Confirmed') ? (
                                                            <button 
                                                                onClick={() => handleCancelOrder(order.id)}
                                                                className="text-[10px] font-black text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-all uppercase tracking-widest"
                                                            >
                                                                Void
                                                            </button>
                                                        ) : (
                                                            <CheckCircle2 size={20} className="text-slate-200 ml-auto" />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile View Cards */}
                            <div className="md:hidden divide-y divide-slate-100">
                                {partOrders.length === 0 ? (
                                    <EmptyState message="No Orders Found" />
                                ) : (
                                    partOrders.map(order => (
                                        <div key={order.id} className="p-6 space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-bold text-slate-950 uppercase tracking-tight">{order.part_details?.name}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: PRT-{order.id}</p>
                                                </div>
                                                <div className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase border ${order.status === 'Cancelled' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-indigo-50 border-indigo-100 text-indigo-600'}`}>
                                                    {order.status}
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-4">
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">Qty: <span className="text-slate-950">{order.quantity ?? order.qty ?? 1}</span></div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">Total: <span className="text-slate-950">₹{((order.part_details?.price || 0) * (order.quantity ?? order.qty ?? 1)).toLocaleString()}</span></div>
                                                </div>
                                                {(order.status === 'Pending' || order.status === 'Confirmed') && (
                                                    <button onClick={() => handleCancelOrder(order.id)} className="text-[10px] font-black text-red-500 uppercase tracking-widest underline underline-offset-4">Cancel</button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

const EmptyState = ({ message }) => (
    <div className="py-20 md:py-32 bg-white rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-6">
        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-6">
            <Shield size={28} strokeWidth={1.5} />
        </div>
        <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6">{message}</p>
        <button className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-50 px-6 py-3 rounded-xl transition-all border border-indigo-100">
            Initiate System Check
        </button>
    </div>
);

export default Dashboard;