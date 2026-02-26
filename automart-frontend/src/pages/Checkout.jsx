import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { ShieldCheck, Lock, CreditCard, ChevronRight, X, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

// Replace with your actual Stripe Publishable Key
const stripePromise = loadStripe('pk_test_51SpK2EE5GxpJRwm9M3l1phKA2d86F4NjFMxzExgrQb9w9s2L6r6U2zzoAiIgci2JWulXTcp5O9m2xyrRAt2y6Jgz00adiwk3CM');

const PaymentForm = ({ bookingId, onSuccess, onCancel }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [bookingAmount, setBookingAmount] = useState(null);

    useEffect(() => {
        const fetchAmount = async () => {
            try {
                const { data } = await api.get(`/bookings/${bookingId}/`);
                setBookingAmount(data.final_amount || data.total_amount);
            } catch (err) {
                console.error("Error fetching booking amount:", err);
            }
        };
        fetchAmount();
    }, [bookingId]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements) return;

        setLoading(true);
        setErrorMessage(null);

        try {
            const { data } = await api.post(`/bookings/${bookingId}/create_payment_intent/`);
            const clientSecret = data.clientSecret;

            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: { name: 'Apex Customer' },
                },
            });

            if (result.error) {
                setErrorMessage(result.error.message);
                setLoading(false);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    const verifyRes = await api.post(`/bookings/${bookingId}/verify_payment/`, {
                        payment_intent_id: result.paymentIntent.id,
                    });
                    if (verifyRes.data.status === 'Payment Verified') {
                        onSuccess();
                    }
                }
            }
        } catch (err) {
            const msg = err.response?.data?.error || "Transaction Protocol Failed.";
            setErrorMessage(msg);
            setLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-xl bg-white rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] border border-slate-200"
        >
            {/* Header / Brand Bar */}
            <div className="bg-slate-950 p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 rounded-full blur-3xl"></div>
                
                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <ShieldCheck size={16} className="text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Secure Encrypted Session</span>
                        </div>
                        <h2 className="text-3xl font-black tracking-tight uppercase italic">Checkout<span className="text-indigo-500">.</span></h2>
                    </div>
                    <button 
                        onClick={onCancel}
                        className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors text-slate-400"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mt-8 flex items-end justify-between">
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Liability</p>
                        <div className="text-4xl font-bold tracking-tighter">
                            ₹{bookingAmount ? Number(bookingAmount).toLocaleString('en-IN') : '---'}
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Asset ID</p>
                        <p className="text-xs font-mono text-indigo-400">#{bookingId.toString().padStart(6, '0')}</p>
                    </div>
                </div>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8">
                <div>
                    <div className="flex items-center gap-2 mb-6">
                        <div className="h-[1px] flex-grow bg-slate-100"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Payment Method</span>
                        <div className="h-[1px] flex-grow bg-slate-100"></div>
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                            <CreditCard size={12} /> Card Configuration
                        </label>
                        <div className="group transition-all duration-300 border-2 border-slate-100 rounded-2xl p-4 bg-slate-50/50 focus-within:border-indigo-500/30 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-indigo-500/5">
                            <CardElement options={{
                                style: {
                                    base: {
                                        fontSize: '16px',
                                        color: '#0f172a', // slate-900
                                        fontFamily: 'system-ui, sans-serif',
                                        '::placeholder': { color: '#94a3b8' },
                                    },
                                    invalid: { color: '#ef4444' },
                                },
                            }} />
                        </div>
                    </div>
                </div>

                {errorMessage && (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 text-red-600"
                    >
                        <Activity size={18} />
                        <p className="text-xs font-bold uppercase tracking-tight">{errorMessage}</p>
                    </motion.div>
                )}

                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        type="submit"
                        disabled={!stripe || loading || !bookingAmount}
                        className="flex-[2] relative group overflow-hidden bg-slate-950 text-white px-8 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 shadow-xl shadow-slate-900/20"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-3">
                            {loading ? "Processing Encryption..." : "Execute Payment"}
                            {!loading && <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />}
                        </span>
                        {!loading && <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>}
                    </button>
                    
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-8 py-5 bg-slate-50 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-100 transition-all"
                    >
                        Abort
                    </button>
                </div>

                <div className="flex items-center justify-center gap-6 pt-4">
                    <div className="flex items-center gap-2 opacity-30 grayscale hover:grayscale-0 transition-all cursor-default">
                        <Lock size={12} />
                        <span className="text-[9px] font-black uppercase tracking-widest">SSL_256BIT</span>
                    </div>
                    <div className="h-4 w-[1px] bg-slate-200"></div>
                    <div className="flex items-center gap-2 opacity-30 grayscale hover:grayscale-0 transition-all cursor-default">
                        <CreditCard size={12} />
                        <span className="text-[9px] font-black uppercase tracking-widest">PCI_COMPLIANT</span>
                    </div>
                </div>
            </form>
        </motion.div>
    );
};

const Checkout = ({ bookingId, onSuccess, onCancel }) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
            {/* Backdrop with extreme blur to match Homepage blobs */}
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onCancel}
                className="absolute inset-0 bg-slate-950/40 backdrop-blur-xl"
            />
            
            <Elements stripe={stripePromise}>
                <PaymentForm 
                    bookingId={bookingId} 
                    onSuccess={onSuccess} 
                    onCancel={onCancel} 
                />
            </Elements>
        </div>
    );
};

export default Checkout;