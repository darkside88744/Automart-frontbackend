import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Menu, 
    X, 
    LogOut, 
    Shield, 
    LayoutDashboard, 
    Car, 
    Wrench, 
    Settings, 
    ShoppingBag, 
    History,
    Activity,
    ChevronRight,
    Package,
    Home
} from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    
    // --- AUTH & ROLE CHECKS ---
    const isAuthenticated = !!localStorage.getItem('access_token');
    const isGuest = localStorage.getItem('is_guest') === 'true';
    
    const rawVehicle = localStorage.getItem('user_vehicle');
    let vehicle = null;
    try {
        vehicle = rawVehicle ? JSON.parse(rawVehicle) : null;
    } catch (e) {
        console.error("Error parsing vehicle data", e);
    }

    const isSuper = localStorage.getItem('is_superuser') === 'true'; 
    const isStaff = localStorage.getItem('is_staff') === 'true'; 
    const isMechanic = localStorage.getItem('is_mechanic') === 'true';
    const isBilling = localStorage.getItem('is_billing') === 'true';
    const isEcommerce = localStorage.getItem('is_ecommerce') === 'true';

    const hasAdminAccess = isSuper || isStaff || isMechanic || isBilling || isEcommerce;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close menu on route change
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.clear();
        setIsMenuOpen(false);
        navigate('/login');
        window.location.reload(); 
    };

    const isActive = (path) => location.pathname === path;

    const getRoleInfo = () => {
        if (isSuper) return { label: 'ROOT ADMIN', color: 'bg-indigo-600' };
        if (isStaff) return { label: 'STAFF OPS', color: 'bg-blue-600' };
        if (isMechanic) return { label: 'ENGINEERING', color: 'bg-slate-800' };
        if (isBilling) return { label: 'FINANCE', color: 'bg-emerald-600' };
        if (isEcommerce) return { label: 'LOGISTICS', color: 'bg-indigo-500' };
        return null;
    };
    const role = getRoleInfo();

    return (
        <nav className={`fixed top-0 left-0 right-0 z-[100] w-full transition-all duration-300 ${
            scrolled 
            ? 'py-2 bg-white border-b-2 border-slate-200 shadow-md' 
            : 'py-4 bg-white border-b border-slate-100'
        }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-14">
                    
                    {/* --- BRAND --- */}
                    <Link to={hasAdminAccess ? "/admin-panel" : "/"} className="flex items-center gap-3 shrink-0 group">
                        <div className="bg-slate-950 p-2 rounded-lg transition-all group-active:scale-95">
                            <Activity className="text-white" size={18} />
                        </div>
                        <div className="flex flex-col">
                            <div className="flex items-center">
                                <span className="text-lg font-black tracking-tighter text-slate-950 uppercase leading-none">AUTO</span>
                                <span className="text-lg font-bold tracking-tighter text-indigo-600 uppercase leading-none">MART</span>
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400">Registry v2.0</span>
                        </div>
                    </Link>

                    {/* --- DESKTOP NAV --- */}
                    <div className="hidden md:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                        {hasAdminAccess ? (
                            <>
                                <NavLink to="/admin-panel" active={isActive('/admin-panel')}>Command</NavLink>
                                {(isMechanic || isSuper || isBilling || isStaff) && (
                                    <NavLink to="/admin/records" active={isActive('/admin/records')}>Records</NavLink>
                                )}
                                {isSuper && <NavLink to="/admin/staff" active={isActive('/admin/staff')}>Staff</NavLink>}
                            </>
                        ) : (
                            <>
                                {isAuthenticated && !isGuest && (
                                    <>
                                        <NavLink to="/home" active={isActive('/home')}>Home</NavLink>
                                        <NavLink to="/services" active={isActive('/services')}>Services</NavLink>
                                        <NavLink to="/parts" active={isActive('/parts')}>Hardware</NavLink>
                                        <NavLink to="/dashboard" active={isActive('/dashboard')}>Garage</NavLink>
                                        <NavLink to="/history" active={isActive('/history')}>Logs</NavLink>
                                    </>
                                )}
                            </>
                        )}
                    </div>

                    {/* --- ACTION AREA --- */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Status Badges - Hidden on small mobile */}
                        <div className="hidden sm:block">
                            {role ? (
                                <div className={`px-3 py-1.5 rounded-lg ${role.color} text-white text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm`}>
                                    <Shield size={10} />
                                    {role.label}
                                </div>
                            ) : (vehicle && (
                                <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
                                    <Car size={10} className="text-indigo-600" />
                                    <span className="hidden lg:inline">{vehicle.make} / {vehicle.model}</span>
                                    <span className="lg:hidden">{vehicle.make}</span>
                                </div>
                            ))}
                        </div>

                        {/* Auth Button */}
                        {(isAuthenticated || isGuest) ? (
                            <button 
                                onClick={handleLogout}
                                className="h-10 w-10 flex items-center justify-center bg-white border-2 border-slate-100 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all"
                                title="Logout"
                            >
                                <LogOut size={18} />
                            </button>
                        ) : (
                            <Link 
                                to="/login" 
                                className="bg-slate-950 text-white px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all active:scale-95"
                            >
                                Sign In
                            </Link>
                        )}

                        {/* Mobile Toggle */}
                        <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)} 
                            className="md:hidden h-10 w-10 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 active:bg-slate-200 transition-colors"
                        >
                            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* --- MOBILE PANEL --- */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="md:hidden bg-white border-b-4 border-slate-100 shadow-xl"
                    >
                        <div className="p-4 space-y-2">
                            {/* Mobile Role Badge */}
                            {role && (
                                <div className={`${role.color} p-3 rounded-xl text-white flex items-center justify-between mb-4`}>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{role.label}</span>
                                    <Shield size={16} />
                                </div>
                            )}

                            {hasAdminAccess ? (
                                <>
                                    <MobileNavLink to="/admin-panel" icon={<LayoutDashboard size={18}/>}>Command Center</MobileNavLink>
                                    {(isBilling || isSuper || isStaff) && <MobileNavLink to="/admin/records" icon={<History size={18}/>}>Records Database</MobileNavLink>}
                                    {(isEcommerce || isSuper || isStaff) && <MobileNavLink to="/admin/orders" icon={<Package size={18}/>}>Hardware Queue</MobileNavLink>}
                                    {isSuper && <MobileNavLink to="/admin/staff" icon={<Settings size={18}/>}>Personnel Registry</MobileNavLink>}
                                </>
                            ) : (
                                <>
                                    <MobileNavLink to="/home" icon={<Home size={18}/>}>System Home</MobileNavLink>
                                    <MobileNavLink to="/services" icon={<Wrench size={18}/>}>Services</MobileNavLink>
                                    {isAuthenticated && !isGuest && (
                                        <>
                                            <MobileNavLink to="/parts" icon={<ShoppingBag size={18}/>}>Hardware Store</MobileNavLink>
                                            <MobileNavLink to="/dashboard" icon={<Car size={18}/>}>Asset Status</MobileNavLink>
                                            <MobileNavLink to="/history" icon={<History size={18}/>}>Service Logs</MobileNavLink>
                                        </>
                                    )}
                                </>
                            )}
                            
                            {isAuthenticated && (
                                <button 
                                    onClick={handleLogout} 
                                    className="w-full mt-4 p-4 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:bg-red-600 transition-colors"
                                >
                                    <LogOut size={16} />
                                    Terminate Session
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

// --- SUBCOMPONENTS ---

const NavLink = ({ to, children, active }) => (
    <Link 
        to={to} 
        className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg
            ${active 
                ? 'text-indigo-600 bg-white shadow-sm ring-1 ring-slate-200' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'}`}
    >
        {children}
    </Link>
);

const MobileNavLink = ({ to, children, icon, onClick }) => {
    const location = useLocation();
    const active = location.pathname === to;

    return (
        <Link 
            to={to} 
            onClick={onClick} 
            className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all active:scale-[0.98]
                ${active 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                    : 'bg-slate-50 border-slate-100 text-slate-700'}`}
        >
            <div className="flex items-center gap-3">
                <span className={`${active ? 'text-indigo-600' : 'text-slate-400'}`}>{icon}</span>
                <span className="text-xs font-black uppercase tracking-tight">{children}</span>
            </div>
            <ChevronRight size={16} className={`${active ? 'text-indigo-400' : 'text-slate-300'}`} />
        </Link>
    );
};

export default Navbar;