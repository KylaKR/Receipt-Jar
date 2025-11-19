import React from 'react';
import { X, Check, Sparkles, Zap } from 'lucide-react';

interface UpgradeModalProps {
  onClose: () => void;
  onUpgrade: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ onClose, onUpgrade }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl shadow-indigo-500/20 overflow-hidden relative transform transition-all scale-100">
        
        {/* Header Graphic */}
        <div className="h-32 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute top-10 -left-10 w-40 h-40 bg-indigo-400/20 rounded-full blur-2xl"></div>
            
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-black/10 hover:bg-black/20 rounded-full transition-colors"
            >
                <X size={20} />
            </button>

            <div className="absolute bottom-0 left-0 w-full p-6 text-white">
                <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="text-amber-300 fill-amber-300" size={20} />
                    <span className="font-bold tracking-wider text-xs bg-white/20 px-2 py-0.5 rounded text-white">PRO PLAN</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight">Unlock Everything</h2>
            </div>
        </div>

        {/* Content */}
        <div className="p-6">
            <p className="text-slate-500 text-sm mb-6 font-medium">
                Remove limits and power up your freelance workflow with AI-driven features.
            </p>

            <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-slate-700">
                    <div className="p-1 rounded-full bg-indigo-100 text-indigo-600">
                        <Check size={14} strokeWidth={3} />
                    </div>
                    <span className="font-semibold text-sm">Unlimited Receipt Jars</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                    <div className="p-1 rounded-full bg-indigo-100 text-indigo-600">
                        <Check size={14} strokeWidth={3} />
                    </div>
                    <span className="font-semibold text-sm">Unlimited Receipts per Jar</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                    <div className="p-1 rounded-full bg-indigo-100 text-indigo-600">
                        <Check size={14} strokeWidth={3} />
                    </div>
                    <span className="font-semibold text-sm">Smart Currency Conversion</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                    <div className="p-1 rounded-full bg-indigo-100 text-indigo-600">
                        <Check size={14} strokeWidth={3} />
                    </div>
                    <span className="font-semibold text-sm">Cloud Sync (Coming Soon)</span>
                </div>
            </div>

            <button 
                onClick={onUpgrade}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-lg shadow-xl shadow-slate-900/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
                <Zap size={20} className="fill-yellow-400 text-yellow-400" />
                <span>Upgrade - $4.99/mo</span>
            </button>
            <p className="text-center text-xs text-slate-400 mt-3 font-medium">7-day free trial. Cancel anytime.</p>
        </div>
      </div>
    </div>
  );
};