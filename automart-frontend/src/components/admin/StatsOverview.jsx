import React from 'react';
import { motion } from 'framer-motion';
import { 
    IndianRupee, 
    Wrench, 
    FileText, 
    PackageSearch, 
    ShieldCheck, 
    Activity,
    TrendingUp
} from 'lucide-react';

const StatsOverview = ({ stats }) => {
    // --- ROLE CHECKS ---
    const isSuper = localStorage.getItem('is_superuser') === 'true';
    const isMechanic = localStorage.getItem('is_mechanic') === 'true';
    const isBilling = localStorage.getItem('is_billing') === 'true';
    const isEcommerce = localStorage.getItem('is_ecommerce') === 'true';

    const themeConfig = {
        indigo: {
            bg: 'bg-indigo-50/50',
            icon: 'bg-indigo-600 text-white',
            border: 'group-hover:border-indigo-200',
            dot: 'bg-indigo-500',
            ring: 'bg-indigo-400'
        },
        slate: {
            bg: 'bg-slate-50/50',
            icon: 'bg-slate-800 text-white',
            border: 'group-hover:border-slate-300',
            dot: 'bg-slate-500',
            ring: 'bg-slate-400'
        },
        blue: {
            bg: 'bg-blue-50/50',
            icon: 'bg-blue-600 text-white',
            border: 'group-hover:border-blue-200',
            dot: 'bg-blue-500',
            ring: 'bg-blue-400'
        },
        amber: {
            bg: 'bg-amber-50/50',
            icon: 'bg-amber-600 text-white',
            border: 'group-hover:border-amber-200',
            dot: 'bg-amber-500',
            ring: 'bg-amber-400'
        }
    };

    const statCards = [
        {
            id: 'revenue',
            label: 'Revenue',
            subLabel: 'This Month',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            icon: <IndianRupee size={16} />,
            theme: 'indigo',
            show: isSuper || isBilling
        },
        {
            id: 'services',
            label: 'Workshop',
            subLabel: 'Active Jobs',
            value: stats.pendingServices,
            icon: <Wrench size={16} />,
            theme: 'slate',
            show: isSuper || isMechanic || isBilling
        },
        {
            id: 'quotes',
            label: 'Quotes',
            subLabel: 'Pending',
            value: stats.pendingQuotes,
            icon: <FileText size={16} />,
            theme: 'blue',
            show: isSuper || isMechanic
        },
        {
            id: 'stock',
            label: 'Inventory',
            subLabel: 'Low Stock',
            value: stats.lowStock,
            icon: <PackageSearch size={16} />,
            theme: 'amber',
            show: isSuper || isMechanic || isEcommerce
        }
    ];

    const visibleCards = statCards.filter(card => card.show);

    return (
        <section className="w-full px-1">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                {visibleCards.map((card, index) => {
                    const style = themeConfig[card.theme];
                    
                    return (
                        <motion.div 
                            key={card.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ y: -2 }}
                            className={`group relative bg-white border border-slate-200 p-4 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${style.border}`}
                        >
                            {/* Compact Layout */}
                            <div className="relative z-10 flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <div className={`p-2 rounded-lg ${style.icon} shadow-sm`}>
                                        {card.icon}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className={`relative flex h-1.5 w-1.5`}>
                                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.ring}`}></span>
                                            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${style.dot}`}></span>
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex flex-col">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">
                                            {card.label}
                                        </p>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight">
                                            {card.value}
                                        </h3>
                                    </div>
                                    
                                    <div className="flex items-center gap-1 mt-1">
                                        <TrendingUp size={10} className="text-emerald-500" />
                                        <span className="text-[9px] font-medium text-slate-400 italic">
                                            {card.subLabel}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Corner Element */}
                            <div className={`absolute -right-2 -bottom-2 w-12 h-12 rounded-full opacity-5 transition-transform duration-500 group-hover:scale-150 ${style.bg}`}></div>
                        </motion.div>
                    );
                })}

                {/* Secure Empty State (Compact) */}
                {visibleCards.length === 0 && (
                    <div className="col-span-full py-10 bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center">
                        <ShieldCheck size={20} className="text-slate-300 mb-2" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Access Restricted</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default StatsOverview;