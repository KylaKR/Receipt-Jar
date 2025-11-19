import React, { useState, useRef } from 'react';
import { Jar, ReceiptData, AIReceiptExtraction, UserSettings, PLAN_LIMITS } from '../types';
import { ArrowLeft, FileText, Camera, Loader2, Trash2, Receipt as ReceiptIcon, CheckCircle2, Lock } from 'lucide-react';
import { analyzeReceiptImage } from '../services/geminiService';
import { generateReimbursementReport } from '../services/pdfService';

interface JarDetailProps {
  jar: Jar;
  settings: UserSettings;
  onBack: () => void;
  onAddReceipt: (jarId: string, receipt: ReceiptData) => void;
  onDeleteReceipt: (jarId: string, receiptId: string) => void;
  onTriggerUpgrade: () => void;
}

export const JarDetail: React.FC<JarDetailProps> = ({ 
    jar, settings, onBack, onAddReceipt, onDeleteReceipt, onTriggerUpgrade 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  
  // Edit form state
  const [editData, setEditData] = useState<AIReceiptExtraction>({
    merchantName: '',
    amount: 0,
    currency: 'CNY',
    date: '',
    category: 'Other'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const receiptLimit = PLAN_LIMITS[settings.plan].maxReceiptsPerJar;
  const isLimitReached = jar.receipts.length >= receiptLimit;

  // Group totals by currency
  const totals = jar.receipts.reduce((acc, r) => {
    const curr = r.currency || 'CNY';
    acc[curr] = (acc[curr] || 0) + r.amount;
    return acc;
  }, {} as Record<string, number>);

  // Create a display string
  const totalDisplay = Object.keys(totals).length > 0 
    ? Object.entries(totals).map(([curr, amt]) => `${(amt as number).toFixed(2)} ${curr}`).join(' + ')
    : '0.00';

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (isLimitReached) {
        onTriggerUpgrade();
        event.target.value = ''; // Reset
        return;
    }

    setIsProcessing(true);
    
    // 1. Resize/Compress Image
    const reader = new FileReader();
    reader.onload = async (e) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024; 
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        setPendingImage(compressedBase64);

        // 2. Send to Gemini
        try {
          const extraction = await analyzeReceiptImage(compressedBase64);
          setEditData(extraction);
          setShowPreview(true);
        } catch (error: any) {
          console.error(error);
          if (error.message && error.message.includes("API Key is missing")) {
             alert("Missing API Key. Please go to Settings to add your free Gemini API Key.");
          } else {
             alert("Failed to analyze receipt. Please try again manually.");
          }
        } finally {
          setIsProcessing(false);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
    
    event.target.value = '';
  };

  const handleSaveReceipt = () => {
    if (!pendingImage) return;
    
    const newReceipt: ReceiptData = {
      id: Date.now().toString(),
      merchantName: editData.merchantName,
      amount: Number(editData.amount),
      currency: editData.currency,
      date: editData.date,
      category: editData.category,
      imageUrl: pendingImage,
      createdAt: Date.now(),
    };

    onAddReceipt(jar.id, newReceipt);
    setShowPreview(false);
    setPendingImage(null);
  };

  const handleGenerateReport = () => {
    generateReimbursementReport(jar);
  };

  // --- Loading Overlay ---
  if (isProcessing) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-white/90 backdrop-blur-sm">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
          <div className="bg-white p-6 rounded-3xl shadow-2xl relative z-10">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-2">Analyzing...</h2>
        <p className="text-center text-slate-500 max-w-xs font-medium">
          Reading receipt details, dates, and currencies.
        </p>
      </div>
    );
  }

  // --- Edit/Preview Modal ---
  if (showPreview && pendingImage) {
    return (
      <div className="fixed inset-0 bg-slate-50 z-50 flex flex-col overflow-y-auto no-scrollbar">
        <div className="p-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 flex justify-between items-center border-b border-slate-100">
          <button onClick={() => setShowPreview(false)} className="text-slate-500 font-medium hover:text-slate-800 px-2">Cancel</button>
          <h2 className="font-bold text-slate-800">Confirm Details</h2>
          <button onClick={handleSaveReceipt} className="text-indigo-600 font-bold px-2 py-1 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">Save</button>
        </div>
        
        <div className="p-6 flex flex-col gap-6 pb-20">
          <div className="rounded-3xl overflow-hidden shadow-2xl shadow-slate-200 border-4 border-white">
             <img src={pendingImage} alt="Receipt" className="w-full object-cover" />
          </div>
          
          <div className="space-y-5 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
             <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm uppercase tracking-wider pb-2 border-b border-slate-50 mb-2">
                <CheckCircle2 size={16} />
                <span>Extracted Info</span>
             </div>

             <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Merchant / Place</label>
              <input 
                type="text" 
                value={editData.merchantName} 
                onChange={e => setEditData({...editData, merchantName: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
              />
            </div>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Amount</label>
                    <input 
                        type="number" 
                        value={editData.amount} 
                        onChange={e => setEditData({...editData, amount: parseFloat(e.target.value)})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                    />
                </div>
                <div className="w-28">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Currency</label>
                    <select 
                        value={editData.currency}
                        onChange={e => setEditData({...editData, currency: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        {['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD', 'TWD', 'KRW', 'THB', 'SGD', 'AUD', 'CAD'].map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Date</label>
                    <input 
                        type="date" 
                        value={editData.date} 
                        onChange={e => setEditData({...editData, date: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                    <select 
                        value={editData.category} 
                        onChange={e => setEditData({...editData, category: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="Food">Food & Dining</option>
                        <option value="Transport">Transport</option>
                        <option value="Accommodation">Accommodation</option>
                        <option value="Supplies">Supplies</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Main Detail View ---
  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-200/60">
        <div className="px-4 h-16 flex items-center justify-between">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="text-center flex-1 px-2">
             <h1 className="font-bold text-slate-900 truncate max-w-[200px] mx-auto">{jar.name}</h1>
             <p className="text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent truncate max-w-[240px] mx-auto">
                Total: {totalDisplay}
             </p>
          </div>
          <button 
            onClick={handleGenerateReport}
            disabled={jar.receipts.length === 0}
            className={`p-2 rounded-full transition-all ${jar.receipts.length === 0 ? 'text-slate-300' : 'text-indigo-600 hover:bg-indigo-50 hover:scale-110 active:scale-95'}`}
            title="Download Report"
          >
            <FileText size={24} />
          </button>
        </div>
      </header>

      {/* Receipt List */}
      <div className="flex-1 p-5 space-y-4">
        {jar.receipts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="bg-white p-6 rounded-3xl shadow-xl shadow-indigo-500/5 mb-6 transform rotate-12">
                    <ReceiptIcon size={48} className="text-indigo-300" />
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-2">It's empty here</h3>
                <p className="text-slate-400 text-sm max-w-[200px]">Snap a photo of your first receipt to get started.</p>
            </div>
        ) : (
            jar.receipts.map((receipt, idx) => (
                <div key={receipt.id} className="group bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all flex gap-4 items-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-xl flex-shrink-0 overflow-hidden border border-slate-100">
                        <img src={receipt.imageUrl} alt="receipt" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-slate-800 truncate text-sm">{receipt.merchantName}</h4>
                            <span className="font-bold text-indigo-600 text-sm whitespace-nowrap bg-indigo-50 px-2 py-0.5 rounded-md">
                                {receipt.amount.toFixed(2)} <span className="text-xs">{receipt.currency}</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border border-slate-100 px-1.5 rounded">{receipt.category}</span>
                            <span className="text-xs text-slate-400">{receipt.date}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => {
                            if(confirm("Delete this receipt?")) onDeleteReceipt(jar.id, receipt.id);
                        }}
                        className="p-2 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            ))
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      <div className="sticky bottom-8 w-full flex justify-center pointer-events-none z-30">
         <div className="pointer-events-auto">
             {isLimitReached ? (
                <button 
                    onClick={onTriggerUpgrade}
                    className="group flex items-center justify-center px-6 h-16 bg-slate-800 rounded-full shadow-xl shadow-slate-900/40 text-white cursor-pointer hover:scale-105 hover:bg-slate-900 transition-all duration-300 active:scale-95 gap-2"
                >
                    <Lock size={20} className="text-amber-400" />
                    <span className="font-bold pr-1">Limit Reached</span>
                </button>
             ) : (
                <label className="group flex items-center justify-center w-18 h-18 p-5 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-full shadow-xl shadow-indigo-500/40 text-white cursor-pointer hover:scale-110 hover:shadow-indigo-500/60 transition-all duration-300 active:scale-95 ring-4 ring-white">
                    <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment" 
                        className="hidden" 
                        onChange={handleFileSelect}
                        ref={fileInputRef}
                    />
                    <Camera size={32} className="group-hover:rotate-12 transition-transform" />
                </label>
             )}
         </div>
      </div>
    </div>
  );
};