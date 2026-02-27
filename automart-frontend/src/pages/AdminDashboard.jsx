import React, { useEffect, useState } from 'react';
import api from '../api';
import axios from 'axios';
import { 
    ClipboardList, 
    Truck, 
    Wrench, 
    Settings, 
    Package, 
    Menu, 
    X, 
    LogOut,
    Bell,
    ChevronRight,
    Cpu,
    Monitor,
    UserPlus 
} from 'lucide-react';

// Sub-components
import StatsOverview from "../components/admin/StatsOverview";
import BookingTab from "../components/admin/BookingTab";
import OrdersTab from "../components/admin/OrdersTab";
import DentingTab from "../components/admin/DentingTab";
import ServicesTab from "../components/admin/ServicesTab";
import PartsTab from "../components/admin/PartsTab";
import WalkInEntry from "../components/admin/WalkInEntry"; 

const AdminDashboard = ({ activeTab: routeTab }) => {
    // --- AUTH & ROLES ---
    const isSuper = localStorage.getItem('is_superuser') === 'true';
    const isStaff = localStorage.getItem('is_staff') === 'true'; 
    const isMechanic = localStorage.getItem('is_mechanic') === 'true';
    const isBilling = localStorage.getItem('is_billing') === 'true';
    const isEcommerce = localStorage.getItem('is_ecommerce') === 'true';

    // --- STATE ---
    const [bookings, setBookings] = useState([]);
    const [partOrders, setPartOrders] = useState([]);
    const [dentingRequests, setDentingRequests] = useState([]);
    const [services, setServices] = useState([]);
    const [spareParts, setSpareParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const [activeTab, setActiveTab] = useState(routeTab || 'bookings');
    const [brandSearchQuery, setBrandSearchQuery] = useState(''); 
    const [selectedImg, setSelectedImg] = useState(null);
    const [quotePrice, setQuotePrice] = useState({});
    const [serviceForm, setServiceForm] = useState({ name: '', description: '', base_price: '' });
    
    const [partForm, setPartForm] = useState({
        id: null, name: '', brand: '', model: '', year: '', description: '', price: '', stock: 0, is_available: true, image: null 
    });

    const API_BASE_URL = "http://127.0.0.1:8000"; 

    useEffect(() => {
        if (routeTab) setActiveTab(routeTab);
    }, [routeTab]);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        try {
            const [bookingRes, dentingRes, serviceRes, partsRes, ordersRes] = await Promise.allSettled([
                api.get('/admin-bookings/'),
                api.get('/admin-denting/'),
                api.get('/services/'),
                api.get('/spare-parts/'),
                api.get('/admin-part-orders/')
            ]);

            if (bookingRes.status === 'fulfilled') setBookings(bookingRes.value.data);
            if (dentingRes.status === 'fulfilled') setDentingRequests(dentingRes.value.data);
            if (serviceRes.status === 'fulfilled') setServices(serviceRes.value.data);
            if (partsRes.status === 'fulfilled') setSpareParts(partsRes.value.data);
            if (ordersRes.status === 'fulfilled') setPartOrders(ordersRes.value.data);
        } catch (error) {
            console.error("Critical Admin Fetch Error:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- ACCESS CONTROL ---
    const canSeeTab = (tabName) => {
        if (isSuper || isStaff) return true;
        switch (tabName) {
            case 'walkin': return isMechanic || isBilling;
            case 'bookings': return isBilling; 
            case 'orders': return isEcommerce;
            case 'denting': return isMechanic;
            case 'services': return isMechanic;
            case 'parts': return isMechanic || isEcommerce;
            default: return false;
        }
    };

    const navItems = [
        { id: 'bookings', label: 'Operations', icon: <ClipboardList size={18} />, show: canSeeTab('bookings') },
        { id: 'walkin', label: 'Quick Entry', icon: <UserPlus size={18} />, show: canSeeTab('walkin') }, 
        { id: 'orders', label: 'Logistics', icon: <Truck size={18} />, show: canSeeTab('orders') },
        { id: 'denting', label: 'Fabrication', icon: <Wrench size={18} />, show: canSeeTab('denting') },
        { id: 'services', label: 'Procedures', icon: <Settings size={18} />, show: canSeeTab('services') },
        { id: 'parts', label: 'Inventory', icon: <Package size={18} />, show: canSeeTab('parts') },
    ].filter(t => t.show);

    // --- LOGIC HANDLERS ---
    const handleFinalizeBooking = async (bookingId, finalAmount) => {
        try {
            await api.post(`/admin-bookings/${bookingId}/finalize_booking/`, { final_amount: parseFloat(finalAmount) });
            fetchAdminData(); 
        } catch (err) { alert(err.response?.data?.error || "Finalization Error"); }
    };

    const handleStatusChange = async (id, newStatus) => {
        if (newStatus === 'COMPLETED') {
            const booking = bookings.find(b => b.id === id);
            const amount = prompt(`Enter final billing amount:`, booking?.total_amount);
            if (amount) handleFinalizeBooking(id, amount);
            return;
        }
        try {
            await api.patch(`/admin-bookings/${id}/`, { status: newStatus });
            setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
        } catch (err) { alert("Status Update Failed"); }
    };

    const handlePartOrderStatusChange = async (id, newStatus) => {
        try {
            await api.post(`/admin-part-orders/${id}/update_status/`, { status: newStatus });
            setPartOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
        } catch (err) { alert("Order Status Update Failed"); }
    };

    const handleGenerateQuote = async (requestId) => {
        const price = quotePrice[requestId];
        if (!price || price <= 0) return alert("Invalid Price");
        try {
            await api.patch(`/admin-denting/${requestId}/`, { estimated_price: price, status: 'Quoted' });
            fetchAdminData(); 
        } catch (err) { alert("Quote Error"); }
    };

    const handleAddService = async (e) => {
        e.preventDefault();
        try {
            await api.post('/services/', { ...serviceForm, base_price: 0 });
            setServiceForm({ name: '', description: '', base_price: '' });
            fetchAdminData();
        } catch (err) { alert("Service Add Error"); }
    };

    const handleAddPart = async (e) => {
        if (e) e.preventDefault();
        const formData = new FormData();
        Object.keys(partForm).forEach(key => {
            if (key !== 'id' && partForm[key] !== null) {
                if (key === 'image' && typeof partForm[key] === 'string') return;
                formData.append(key, partForm[key]);
            }
        });
        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${localStorage.getItem('access_token')}` } };
            if (partForm.id) {
                await axios.patch(`${API_BASE_URL}/api/spare-parts/${partForm.id}/`, formData, config);
            } else {
                await axios.post(`${API_BASE_URL}/api/spare-parts/`, formData, config);
            }
            setPartForm({ id: null, name: '', brand: '', model: '', year: '', description: '', price: '', stock: 0, is_available: true, image: null });
            fetchAdminData();
        } catch (err) { alert("Inventory Operation Failed"); }
    };

    const handleUpdatePart = async (id, data) => {
        try {
            await api.patch(`/spare-parts/${id}/`, data);
            fetchAdminData();
        } catch (err) { alert("Stock Update Failed"); }
    };

    const handleDeleteItem = async (type, id) => {
        if (!window.confirm("Confirm deletion?")) return;
        try {
            const endpoint = type === 'service' ? `/services/${id}/` : `/spare-parts/${id}/`;
            await api.delete(endpoint);
            fetchAdminData();
        } catch (err) { alert("Delete Failed"); }
    };

    // --- AGGREGATED STATS ---
    const stats = {
        totalRevenue: bookings.reduce((acc, curr) => (curr.payment_status === 'PAID' ? acc + Number(curr.final_amount || curr.total_amount || 0) : acc), 0),
        pendingServices: bookings.filter(b => b.status === 'PENDING').length,
        pendingQuotes: dentingRequests.filter(r => r.status?.toUpperCase().includes('PENDING')).length,
        lowStock: spareParts.filter(p => p.stock < 5).length
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                </div>
            </div>
            <span className="mt-6 text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">System Link Established</span>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F1F5F9] flex flex-col text-slate-900 selection:bg-indigo-100">
            
            {/* --- TOP HUD NAVIGATION --- */}
            <header className="sticky top-0 z-[100] bg-slate-900 border-b border-slate-800 px-4 py-3 lg:px-8 shadow-2xl">
                <div className="max-w-[1800px] mx-auto flex items-center justify-between">
                    
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col border-l-2 border-indigo-500 pl-3">
                            <span className="text-white font-black text-xs tracking-widest uppercase leading-none">Node_Admin</span>
                            <span className="text-indigo-400 text-[9px] font-bold tracking-[0.1em] uppercase mt-1 opacity-80">v2.0.48_stable</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1 bg-slate-800 rounded-md border border-slate-700">
                            <Monitor size={12} className="text-slate-500" />
                            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-tighter">Live_Feed</span>
                        </div>
                    </div>

                    <nav className="hidden lg:flex items-center gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shadow-inner">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`group relative flex items-center gap-2.5 px-6 py-2 rounded-lg transition-all duration-300 text-[10px] font-black uppercase tracking-widest overflow-hidden
                                    ${activeTab === item.id 
                                        ? 'bg-indigo-600 text-white shadow-lg translate-y-[-1px]' 
                                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/50'}`}
                            >
                                <span className={`${activeTab === item.id ? 'text-white' : 'text-slate-600 group-hover:text-indigo-400'} transition-colors`}>
                                    {React.cloneElement(item.icon, { size: 14 })}
                                </span>
                                {item.label}
                                {activeTab === item.id && (
                                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-white/20"></span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex flex-col items-end px-3">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Access_Level</span>
                            <span className="text-[10px] font-bold text-white uppercase">{isSuper ? 'Root_Super' : 'Operator_01'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button className="h-10 w-10 flex items-center justify-center text-slate-400 bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg transition-all border border-slate-700">
                                <Bell size={18} />
                            </button>
                            <button 
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="lg:hidden h-10 w-10 flex items-center justify-center text-white bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20"
                            >
                                <Menu size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* --- MAIN INTERFACE CONTENT --- */}
            <main className="flex-1 w-full max-w-[1800px] mx-auto p-4 sm:p-6 lg:p-10 space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-600 mb-1">
                            <Cpu size={14} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Core_Module</span>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
                            {navItems.find(n => n.id === activeTab)?.label || "Dashboard"}
                        </h1>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        Synchronized with Master_DB
                    </div>
                </div>

                <div className="grid grid-cols-1">
                    <StatsOverview stats={stats} />
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 overflow-hidden min-h-[600px]">
                    <div className="p-0 sm:p-2 lg:p-6">
                        <div className="bg-white p-4 sm:p-6 lg:p-8 animate-in fade-in zoom-in-95 duration-500">
                            {activeTab === 'bookings' && canSeeTab('bookings') && (
                                <BookingTab bookings={bookings} handleStatusChange={handleStatusChange} />
                            )}
                            
                            {/* --- WALK-IN COMPONENT --- */}
                            {activeTab === 'walkin' && canSeeTab('walkin') && (
                                <WalkInEntry onRecordCreated={fetchAdminData} />
                            )}

                            {activeTab === 'orders' && canSeeTab('orders') && (
                                <OrdersTab partOrders={partOrders} handlePartOrderStatusChange={handlePartOrderStatusChange} />
                            )}
                            {activeTab === 'denting' && canSeeTab('denting') && (
                                <DentingTab dentingRequests={dentingRequests} quotePrice={quotePrice} setQuotePrice={setQuotePrice} handleGenerateQuote={handleGenerateQuote} setSelectedImg={setSelectedImg} />
                            )}
                            {activeTab === 'services' && canSeeTab('services') && (
                                <ServicesTab services={services} serviceForm={serviceForm} setServiceForm={setServiceForm} handleAddService={handleAddService} handleDeleteItem={handleDeleteItem} />
                            )}
                            {activeTab === 'parts' && canSeeTab('parts') && (
                                <PartsTab 
                                    spareParts={spareParts} 
                                    partForm={partForm} 
                                    setPartForm={setPartForm} 
                                    handleAddPart={handleAddPart} 
                                    handleUpdatePart={handleUpdatePart}
                                    handleDeleteItem={handleDeleteItem} 
                                    brandSearchQuery={brandSearchQuery} 
                                    setBrandSearchQuery={setBrandSearchQuery} 
                                />
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* --- MOBILE NAVIGATION DRAWER --- */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-[200] lg:hidden">
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <div className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
                        <div className="p-6 bg-slate-900 flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-white font-black text-xs uppercase tracking-widest">System_Menu</span>
                                <span className="text-indigo-400 text-[8px] font-bold uppercase mt-1">Terminal Active</span>
                            </div>
                            <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-2 bg-slate-800 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all
                                        ${activeTab === item.id 
                                            ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                                            : 'bg-slate-50 text-slate-500 border border-slate-100'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`${activeTab === item.id ? 'text-white' : 'text-slate-400'}`}>
                                            {item.icon}
                                        </div>
                                        {item.label}
                                    </div>
                                    <ChevronRight size={14} className={activeTab === item.id ? 'opacity-100' : 'opacity-30'} />
                                </button>
                            ))}
                        </nav>

                        <div className="p-4 border-t border-slate-100">
                            <button className="w-full flex items-center justify-center gap-3 py-4 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest active:bg-red-600 transition-all">
                                <LogOut size={16} /> Terminate_Session
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- IMAGE LIGHTBOX --- */}
            {selectedImg && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/95 p-4 lg:p-20 animate-in fade-in duration-300" onClick={() => setSelectedImg(null)}>
                    <div className="relative w-full max-w-5xl">
                        <img src={selectedImg} className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-slate-800" alt="Detail View" />
                        <button className="absolute -top-4 -right-4 bg-white text-slate-900 p-3 rounded-full font-bold shadow-2xl hover:scale-110 transition-transform border border-slate-200">
                            <X size={20} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;