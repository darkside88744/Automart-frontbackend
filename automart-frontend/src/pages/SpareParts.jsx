import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    ChevronRight, 
    X, 
    CheckCircle2, 
    AlertCircle, 
    ShoppingBag, 
    ShieldCheck, 
    Truck,
    Filter,
    ArrowRight,
    Cpu,
    CreditCard
} from 'lucide-react';

const SpareParts = () => {
    const [parts, setParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [onlyShowMatched, setOnlyShowMatched] = useState(true); 
    const navigate = useNavigate();
    
    const stripe = useStripe();
    const elements = useElements();

    const [selectedPart, setSelectedPart] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [userData, setUserData] = useState({ phone: '', address: '', city: '', pin: '' });

    const getVehicleData = () => {
        try {
            const data = localStorage.getItem('user_vehicle');
            return data ? JSON.parse(data) : null;
        } catch (e) { return null; }
    };
    const vehicle = getVehicleData();

    useEffect(() => {
        fetchParts();
    }, []);

    const fetchParts = async () => {
        setLoading(true);
        try {
            const response = await api.get('/spare-parts/'); 
            setParts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error fetching parts:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDetail = (part) => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            navigate('/login');
            return;
        }
        setSelectedPart(part);
        setQuantity(1); 
        setShowDetail(true);
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;
        if (selectedPart.stock < quantity) {
            alert("INSUFFICIENT_STOCK_PROTOCOL_ERROR");
            return;
        }

        setProcessing(true);
        try {
            const { data } = await api.post('/part-orders/checkout/', {
                part_id: selectedPart.id,
                quantity: quantity,
                vehicle_id: vehicle?.id,
                phone_number: userData.phone,
                shipping_address: `${userData.address}, ${userData.city}, ${userData.pin}`,
            });

            const result = await stripe.confirmCardPayment(data.clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: localStorage.getItem('username') || 'Authorized User',
                        phone: userData.phone,
                    },
                },
            });

            if (result.error) {
                alert(result.error.message);
                setProcessing(false);
            } else if (result.paymentIntent.status === 'succeeded') {
                await api.post(`/part-orders/${data.order_id}/verify_part_payment/`, {
                    payment_intent_id: result.paymentIntent.id
                });
                navigate('/dashboard'); 
            }
        } catch (err) {
            alert(err.response?.data?.error || "PROTOCOL_FAILURE: TRANSACTION_ABORTED");
        } finally {
            setProcessing(false);
        }
    };

    const filteredParts = parts.filter(part => {
        const search = searchQuery.toLowerCase().trim();
        const matchesSearch = 
            part.name?.toLowerCase().includes(search) ||
            part.brand?.toLowerCase().includes(search) ||
            part.model?.toLowerCase().includes(search);

        const vMake = vehicle?.make?.toLowerCase().trim() || "";
        const vModel = vehicle?.model?.toLowerCase().trim() || "";
        const pMake = (part.make || part.brand || "").toLowerCase().trim();
        const pModel = (part.model || "").toLowerCase().trim();

        const isMatchedVehicle = vehicle && pMake === vMake && pModel.includes(vModel);

        if (onlyShowMatched && vehicle) return matchesSearch && isMatchedVehicle;
        return matchesSearch;
    });

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FBFCFE]">
            <div className="flex space-x-2">
                <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce"></div>
            </div>
            <p className="mt-6 text-[10px] font-black text-slate-400 tracking-[0.3em] uppercase">Inventory_Sync_Active</p>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-[#FBFCFE] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white overflow-x-hidden">
            
            {/* AMBIENT BACKGROUND */}
            <div className="fixed top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-50/40 rounded-full blur-[120px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-slate-100/60 rounded-full blur-[120px] pointer-events-none -z-10"></div>

            <div className="max-w-7xl mx-auto px-6 pt-12 pb-24">
                
                {/* HEADER SECTION */}
                <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-16 border-b border-slate-100 pb-16">
                    <div className="max-w-3xl">
                        <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] mb-6"
                        >
                            <ShoppingBag size={14} />
                            <span>Logistics Division</span>
                            <ChevronRight size={10} className="text-slate-300" />
                            <span className="text-slate-400">Inventory Catalog</span>
                        </motion.div>
                        
                        <h1 className="text-5xl md:text-8xl font-black tracking-tight text-slate-950 mb-8 leading-[0.85] italic uppercase">
                            Spare <br /> 
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Parts.</span>
                        </h1>
                        
                        <p className="text-sm md:text-base text-slate-500 leading-relaxed max-w-xl font-medium">
                            {onlyShowMatched && vehicle 
                                ? `Engineered components strictly calibrated for the ${vehicle.make} ${vehicle.model} chassis system.`
                                : "The global technical repository for high-performance automotive components and OEM certified spares."}
                        </p>
                    </div>

                    <div className="flex flex-col items-start lg:items-end gap-6">
                        {vehicle && (
                            <button 
                                onClick={() => setOnlyShowMatched(!onlyShowMatched)}
                                className={`flex items-center gap-3 px-8 py-4 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-widest ${
                                    onlyShowMatched 
                                    ? 'bg-slate-950 border-slate-950 text-white shadow-xl shadow-indigo-100' 
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-600'
                                }`}
                            >
                                <Filter size={14} />
                                {onlyShowMatched ? `CHASSIS_LOCK: ${vehicle.model}` : 'DISENGAGE_FILTER'}
                            </button>
                        )}
                        <div className="flex items-center gap-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                            <div className="flex items-center gap-2"><ShieldCheck size={12} className="text-indigo-600"/> OEM_VERIFIED</div>
                            <div className="flex items-center gap-2"><Truck size={12} className="text-indigo-600"/> GLOBAL_LOGISTICS</div>
                        </div>
                    </div>
                </header>

                {/* SEARCH INTERFACE */}
                <div className="relative mb-20 group">
                    <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none">
                        <Search className="text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={20} />
                    </div>
                    <input 
                        type="text" 
                        placeholder={`INITIATE SEARCH: ${onlyShowMatched ? vehicle?.model : 'GLOBAL_CATALOG'}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-3xl pl-20 pr-10 py-7 text-sm font-bold shadow-[0_15px_40px_rgba(0,0,0,0.03)] focus:ring-4 focus:ring-indigo-50/50 focus:border-indigo-500 transition-all outline-none placeholder:text-slate-300 tracking-wide"
                    />
                </div>

                {/* PARTS GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredParts.map((part) => (
                        <motion.div 
                            key={part.id}
                            layout
                            whileHover={{ y: -10 }}
                            onClick={() => handleOpenDetail(part)}
                            className="group bg-white rounded-[2rem] border border-slate-100 overflow-hidden cursor-pointer transition-all hover:shadow-[0_30px_60px_rgba(0,0,0,0.06)] hover:border-indigo-100"
                        >
                            <div className="relative aspect-square bg-[#F8FAFC] flex items-center justify-center p-10">
                                {vehicle && part.make?.toLowerCase().trim() === vehicle.make?.toLowerCase().trim() && (
                                    <div className="absolute top-6 left-6 bg-indigo-600 text-white text-[8px] font-black px-4 py-1.5 rounded-full shadow-lg z-10 tracking-[0.2em] uppercase">
                                        CHASSIS_MATCH
                                    </div>
                                )}
                                <img 
                                    src={part.image || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=600'} 
                                    alt={part.name} 
                                    className={`w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110 ${part.stock === 0 ? 'grayscale opacity-30' : ''}`} 
                                />
                                {part.stock <= 0 && (
                                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] bg-white px-5 py-2.5 rounded-full border border-slate-200 shadow-sm">DEPLETED</span>
                                    </div>
                                )}
                            </div>

                            <div className="p-8">
                                <div className="flex justify-between items-start mb-3">
                                    <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{part.brand || 'APEX_OEM'}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{part.make} {part.model}</p>
                                </div>
                                <h3 className="text-lg font-bold text-slate-950 mb-8 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight uppercase italic">
                                    {part.name}
                                </h3>
                                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                                    <span className="text-xl font-black text-slate-950 tracking-tighter">₹{part.price.toLocaleString()}</span>
                                    <div className="w-10 h-10 bg-slate-950 text-white rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-all transform group-hover:rotate-[-45deg] shadow-lg shadow-slate-200">
                                        <ArrowRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredParts.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-32 text-center rounded-[3rem] bg-white border border-slate-100 shadow-sm">
                        <div className="inline-flex p-8 rounded-full bg-slate-50 text-slate-200 mb-8">
                            <AlertCircle size={48} />
                        </div>
                        <h3 className="text-xl font-black text-slate-950 uppercase tracking-tight">Zero Matches Found</h3>
                        <p className="text-slate-400 mt-3 text-sm font-medium">Search criteria yielded no technical results.</p>
                        {onlyShowMatched && (
                            <button 
                                onClick={() => setOnlyShowMatched(false)}
                                className="mt-10 px-10 py-4 bg-slate-950 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
                            >
                                DISENGAGE_LOCK
                            </button>
                        )}
                    </motion.div>
                )}
            </div>

            {/* PRODUCT DETAIL & CHECKOUT MODAL */}
            <AnimatePresence>
                {showDetail && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-8">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => !processing && setShowDetail(false)}
                            className="absolute inset-0 bg-slate-950/40 backdrop-blur-xl"
                        />
                        
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-white w-full max-w-6xl md:rounded-[3rem] overflow-hidden flex flex-col lg:flex-row shadow-2xl h-full md:h-auto md:min-h-[750px] max-h-screen md:max-h-[90vh]"
                        >
                            {/* LEFT SIDE: PRODUCT VISUAL */}
                            <div className="w-full lg:w-[50%] bg-[#F8FAFC] p-10 md:p-20 flex flex-col relative">
                                <button onClick={() => setShowDetail(false)} className="lg:hidden absolute top-8 right-8 p-3 bg-white rounded-full shadow-xl">
                                    <X size={20} />
                                </button>

                                <div className="flex items-center gap-2 text-indigo-600 font-black text-[9px] tracking-[0.3em] mb-8 uppercase">
                                    <Cpu size={14} />
                                    {selectedPart?.make?.toLowerCase() === vehicle?.make?.toLowerCase() ? 'Verified System Calibration' : `Compatibility: ${selectedPart?.make}`}
                                </div>
                                <h2 className="text-4xl md:text-6xl font-black text-slate-950 mb-10 leading-[0.9] tracking-tighter uppercase italic">
                                    {selectedPart?.name}
                                </h2>
                                
                                <div className="grid grid-cols-2 gap-4 mb-12">
                                    <div className="bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Availability</p>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${selectedPart?.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`}></div>
                                            <span className="text-[10px] font-black uppercase tracking-wide">{selectedPart?.stock > 0 ? `${selectedPart.stock} UNITS` : 'BACKORDERED'}</span>
                                        </div>
                                    </div>
                                    <div className="bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Logistics</p>
                                        <span className="text-[10px] font-black uppercase tracking-wide flex items-center gap-2"><Truck size={12} className="text-indigo-600"/> EXPRESS_48H</span>
                                    </div>
                                </div>

                                <div className="mt-auto flex items-center justify-center p-12 bg-white rounded-[2rem] border border-slate-100 shadow-inner group">
                                    <img src={selectedPart?.image} className="max-h-[280px] object-contain transition-transform duration-700 group-hover:scale-110" alt="part" />
                                </div>
                            </div>

                            {/* RIGHT SIDE: CHECKOUT FORM */}
                            <div className="w-full lg:w-[50%] bg-white p-10 md:p-20 border-l border-slate-100 overflow-y-auto">
                                <div className="hidden lg:flex justify-end mb-12">
                                    <button onClick={() => setShowDetail(false)} className="p-3 hover:bg-slate-50 rounded-full transition-colors text-slate-300 hover:text-slate-950">
                                        <X size={24} />
                                    </button>
                                </div>

                                <form onSubmit={handlePlaceOrder} className="space-y-10">
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantity</span>
                                            <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden">
                                                <button type="button" className="px-5 py-2 text-sm font-black hover:bg-slate-50" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                                                <span className="px-6 text-sm font-black border-x border-slate-200 min-w-[3rem] text-center">{quantity}</span>
                                                <button type="button" className="px-5 py-2 text-sm font-black hover:bg-slate-50" onClick={() => setQuantity(Math.min(selectedPart?.stock, quantity + 1))}>+</button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Contact</label>
                                                <input required type="tel" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-indigo-500" value={userData.phone} onChange={(e) => setUserData({...userData, phone: e.target.value})} placeholder="+91" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Pin Code</label>
                                                <input required type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-indigo-500" value={userData.pin} onChange={(e) => setUserData({...userData, pin: e.target.value})} placeholder="000000" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination_Address</label>
                                            <input required type="text" className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-indigo-500" value={userData.address} onChange={(e) => setUserData({...userData, address: e.target.value})} placeholder="Apt, Street, Sector" />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                            <CreditCard size={12} className="text-indigo-600" /> Secure Payment Protocol
                                        </div>
                                        <div className="p-6 bg-[#F8FAFC] border border-slate-100 rounded-2xl">
                                            <CardElement options={{ style: { base: { fontSize: '14px', fontWeight: '700', color: '#0f172a', '::placeholder': { color: '#94a3b8' } } } }} />
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-slate-100">
                                        <div className="flex items-center justify-between mb-8">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Invoice</span>
                                            <span className="text-4xl font-black text-indigo-600 tracking-tighter">₹{(selectedPart?.price * quantity).toLocaleString()}</span>
                                        </div>

                                        <button 
                                            disabled={processing || !stripe || selectedPart?.stock === 0}
                                            type="submit"
                                            className="group relative w-full bg-slate-950 text-white py-7 rounded-[1.2rem] text-[10px] font-black uppercase tracking-[0.3em] overflow-hidden transition-all duration-300 disabled:opacity-30 active:scale-95 shadow-2xl shadow-slate-100"
                                        >
                                            <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                            <span className="relative z-10">
                                                {processing ? 'EXECUTING_PROTOCOL...' : 'Authorize Transaction'}
                                            </span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SpareParts;