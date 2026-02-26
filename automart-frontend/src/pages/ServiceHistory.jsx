import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Search, 
  Calendar, 
  ChevronDown, 
  Download, 
  Edit3, 
  X, 
  Activity,
  ShieldCheck,
  Wrench
} from 'lucide-react';

const ServiceHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  // --- MODAL STATE ---
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editFormData, setEditFormData] = useState({
    odometer_reading: '',
    admin_notes: '',
    parts_replaced: ''
  });

  // --- ROLE CHECKS ---
  const isSuperuser = localStorage.getItem('is_superuser') === 'true';
  const isMechanic = localStorage.getItem('is_mechanic') === 'true';
  const isBilling = localStorage.getItem('is_billing') === 'true';
  const isStaff = localStorage.getItem('is_staff') === 'true';
  const hasStaffPrivileges = isSuperuser || isMechanic || isBilling || isStaff;
  const canEdit = hasStaffPrivileges;

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/history/');
      setHistory(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching history:", error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = useMemo(() => {
    return history.filter((record) => {
      const recordDate = new Date(record.completion_date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      if (start && recordDate < start) return false;
      if (end && recordDate > end) return false;

      const customerName = record.user_username || record.user?.username || "Unknown";
      const vehicleInfo = `${record.vehicle_make} ${record.vehicle_name || record.vehicle?.model || ''}`;
      const searchTarget = `${customerName} ${vehicleInfo} ${record.services_rendered}`.toLowerCase();
      
      return searchTarget.includes(searchQuery.toLowerCase());
    });
  }, [searchQuery, history, startDate, endDate]);

  // --- EDIT LOGIC ---
  const openEditModal = (e, record) => {
    e.stopPropagation();
    setSelectedRecord(record);
    setEditFormData({
      odometer_reading: record.odometer_reading || '',
      admin_notes: record.admin_notes || '',
      parts_replaced: record.parts_replaced || ''
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/history/${selectedRecord.id}/update/`, editFormData);
      setShowEditModal(false);
      fetchHistory();
    } catch (err) {
      alert("System update failed. Please check network connectivity.");
    }
  };

  const handleDownloadSequence = async (record) => {
    generateIndividualPDF(record);
    if (record.attachment_url) {
      window.open(record.attachment_url, '_blank');
    }
  };

  const generateIndividualPDF = (record) => {
    const doc = new jsPDF();
    const customer = record.user_username || record.user?.username || "N/A";
    
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('SERVICE INVOICE', 14, 25);
    
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    doc.text(`Report ID: LOG-${record.id}`, 160, 25);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Customer Details:', 14, 55);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${customer}`, 14, 62);
    doc.text(`Date: ${new Date(record.completion_date).toLocaleDateString()}`, 14, 69);

    doc.setFont(undefined, 'bold');
    doc.text('Vehicle Info:', 120, 55);
    doc.setFont(undefined, 'normal');
    doc.text(`Vehicle: ${record.vehicle_make} ${record.vehicle_name || ''}`, 120, 62);
    doc.text(`Odometer: ${record.odometer_reading} KM`, 120, 69);

    autoTable(doc, {
      startY: 85,
      head: [['Description', 'Quantity', 'Amount']],
      body: [[record.services_rendered, '1', `INR ${record.total_paid}`]],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }
    });

    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFont(undefined, 'bold');
    doc.text('Technician Notes:', 14, finalY);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text(record.admin_notes || "No notes provided.", 14, finalY + 7, { maxWidth: 180 });

    doc.save(`Invoice_LOG_${record.id}.pdf`);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text('Service Logbook Archive', 14, 22);
    autoTable(doc, {
      head: [["Date", "Customer", "Vehicle", "Cost"]],
      body: filteredHistory.map(r => [
        new Date(r.completion_date).toLocaleDateString(),
        r.user_username || "N/A",
        `${r.vehicle_make}`,
        `INR ${r.total_paid}`
      ]),
      startY: 30,
      headStyles: { fillColor: [15, 23, 42] },
    });
    doc.save('Logbook_Export.pdf');
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-[3px] border-slate-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
      <p className="font-bold text-[10px] uppercase tracking-[0.3em] text-slate-400">Synchronizing_Archive</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-950 pb-20 px-4 md:px-8 pt-24 font-sans selection:bg-indigo-100 selection:text-indigo-700">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER SECTION */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
               <div className="h-[2px] w-8 bg-indigo-600 rounded-full" />
               <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-600">Primary_Registry_v2.0</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-black tracking-tighter uppercase leading-none">
              Service <br /> <span className="text-indigo-600">Logbook.</span>
            </h1>
          </div>
          <button 
            onClick={generatePDF} 
            className="w-full lg:w-auto bg-slate-950 text-white px-8 py-4 text-[11px] font-bold uppercase tracking-widest rounded-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-200"
          >
            <Download size={16} />
            Export Master Archive
          </button>
        </header>

        {/* SEARCH & FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={16} />
            <input 
              type="text"
              placeholder="Search Identity/Vehicle..."
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold uppercase tracking-wider outline-none focus:border-indigo-600 transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative group">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="date"
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold uppercase outline-none focus:border-indigo-600 transition-all shadow-sm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="relative group">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="date"
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold uppercase outline-none focus:border-indigo-600 transition-all shadow-sm"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        {/* LOG ENTRIES */}
        <div className="space-y-4">
          {filteredHistory.length > 0 ? filteredHistory.map((record) => {
            const isOpen = expandedId === record.id;
            return (
              <div 
                key={record.id} 
                className={`bg-white border transition-all duration-300 rounded-[2rem] overflow-hidden ${
                  isOpen ? 'border-indigo-600 shadow-2xl shadow-indigo-100' : 'border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                {/* HEADER */}
                <div 
                  onClick={() => setExpandedId(isOpen ? null : record.id)} 
                  className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between cursor-pointer gap-6"
                >
                  <div className="flex gap-6 items-center w-full md:w-auto">
                    <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-colors ${
                      isOpen ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'
                    }`}>
                      <span className="text-xl font-black">{new Date(record.completion_date).getDate()}</span>
                      <span className="text-[8px] font-black uppercase">{new Date(record.completion_date).toLocaleString('en-US', {month: 'short'})}</span>
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-tight text-xl md:text-2xl">
                        {record.vehicle_make} <span className="text-indigo-600">{record.vehicle_name || record.vehicle?.model}</span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                         <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Client: {record.user_username || "Standard_User"}</span>
                         <span className="hidden md:block h-1 w-1 bg-slate-300 rounded-full"></span>
                         <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Entry_ID: {record.id}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                    <div className="text-left md:text-right">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Total_Settled</p>
                      <span className="font-black text-2xl text-slate-900">₹{record.total_paid}</span>
                    </div>
                    <div className={`w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center transition-all duration-500 ${
                      isOpen ? 'rotate-180 bg-slate-950 text-white' : 'bg-white text-slate-900'
                    }`}>
                      <ChevronDown size={18} />
                    </div>
                  </div>
                </div>

                {/* EXPANDABLE PROFILE */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div 
                      initial={{height: 0, opacity: 0}} 
                      animate={{height: 'auto', opacity: 1}} 
                      exit={{height: 0, opacity: 0}} 
                      className="overflow-hidden border-t border-slate-50"
                    >
                      <div className="p-6 md:p-8 bg-slate-50/50">
                        {/* DATA GRID */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            {[
                                {label: 'Odometer_Log', val: `${record.odometer_reading || 0} KM`, icon: <Activity size={14}/>},
                                {label: 'Hardware_Swaps', val: record.parts_replaced || 'None_Logged', icon: <Wrench size={14}/>},
                                {label: 'Technician', val: 'SYS_ADMIN', icon: <ShieldCheck size={14}/>},
                                {label: 'Status', val: 'Verified', color: 'text-emerald-600', icon: <Activity size={14}/>}
                            ].map(item => (
                                <div key={item.label} className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
                                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                                      {item.icon}
                                      <p className="text-[9px] font-black uppercase tracking-widest">{item.label}</p>
                                    </div>
                                    <p className={`text-xs font-bold uppercase truncate ${item.color || 'text-slate-900'}`}>{item.val}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          <div className="space-y-6">
                            <div>
                                <p className="text-[10px] font-black uppercase text-indigo-600 mb-4 tracking-widest flex items-center gap-2">
                                  Operations_Rendered
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {record.services_rendered?.split(',').map((s, i) => (
                                      <span key={i} className="text-[10px] bg-slate-950 text-white px-4 py-2 font-bold uppercase rounded-lg">
                                        {s.trim()}
                                      </span>
                                  ))}
                                </div>
                            </div>
                            
                            <div>
                                <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Technical_Assessment</p>
                                <div className="bg-white border-l-4 border-indigo-600 p-6 rounded-r-2xl shadow-sm">
                                    <p className="text-sm font-medium leading-relaxed italic text-slate-600 uppercase">
                                      "{record.admin_notes || "No diagnostic summary was submitted for this operation sequence."}"
                                    </p>
                                </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col justify-end gap-3">
                            <button 
                              onClick={() => handleDownloadSequence(record)} 
                              className="w-full bg-indigo-600 text-white py-5 px-8 text-[11px] font-bold uppercase tracking-widest rounded-2xl hover:bg-slate-950 transition-all flex items-center justify-between shadow-lg shadow-indigo-100"
                            >
                              Generate Invoice
                              <Download size={16} />
                            </button>
                            {canEdit && (
                              <button 
                                onClick={(e) => openEditModal(e, record)} 
                                className="w-full border border-slate-200 bg-white text-slate-950 py-5 px-8 text-[11px] font-bold uppercase tracking-widest rounded-2xl hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center justify-between"
                              >
                                Revise Entry
                                <Edit3 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }) : (
            <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
                <FileText className="mx-auto text-slate-200 mb-4" size={48} />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No_Records_Found_In_Selected_Range</p>
            </div>
          )}
        </div>
      </div>

      {/* --- ADMINISTRATIVE UPDATE MODAL --- */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{opacity: 0}} 
              animate={{opacity: 1}} 
              exit={{opacity: 0}} 
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" 
              onClick={() => setShowEditModal(false)} 
            />
            <motion.div 
              initial={{scale: 0.95, opacity: 0}} 
              animate={{scale: 1, opacity: 1}} 
              exit={{scale: 0.95, opacity: 0}} 
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100"
            >
              <div className="bg-slate-950 p-8 text-white flex justify-between items-center">
                <div>
                    <h2 className="font-black uppercase tracking-tight text-2xl">System Update</h2>
                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1">LOG-ID: {selectedRecord?.id}</p>
                </div>
                <button onClick={() => setShowEditModal(false)} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-red-500 transition-all">
                    <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest ml-1">Odometer (KM)</label>
                    <input 
                      type="number"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-bold outline-none focus:border-indigo-600 transition-all"
                      value={editFormData.odometer_reading}
                      onChange={(e) => setEditFormData({...editFormData, odometer_reading: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest ml-1">Parts Swapped</label>
                    <input 
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-bold outline-none focus:border-indigo-600 transition-all"
                      placeholder="e.g. Brake Pads"
                      value={editFormData.parts_replaced}
                      onChange={(e) => setEditFormData({...editFormData, parts_replaced: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-widest ml-1">Admin Notes</label>
                  <textarea 
                    rows="4"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-bold outline-none focus:border-indigo-600 transition-all"
                    placeholder="Enter diagnostic summary..."
                    value={editFormData.admin_notes}
                    onChange={(e) => setEditFormData({...editFormData, admin_notes: e.target.value})}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-4 border border-slate-200 text-[11px] font-bold uppercase rounded-xl hover:bg-slate-50">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white text-[11px] font-bold uppercase rounded-xl hover:bg-slate-950 transition-all shadow-lg shadow-indigo-100">Commit Update</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ServiceHistory;