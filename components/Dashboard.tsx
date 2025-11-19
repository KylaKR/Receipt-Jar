import React, { useState } from 'react';
import { Jar, UserSettings, PLAN_LIMITS } from '../types';
import { Plus, Briefcase, Calendar, Trash2, ChevronRight, Sparkles, Settings as SettingsIcon, Lock } from 'lucide-react';

interface DashboardProps {
  jars: Jar[];
  settings: UserSettings;
  onCreateJar: (name: string, desc: string) => void;
  onOpenJar: (id: string) => void;
  onDeleteJar: (id: string) => void;
  onOpenSettings: () => void;
  onTriggerUpgrade: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
    jars, settings, onCreateJar, onOpenJar, onDeleteJar, onOpenSettings, onTriggerUpgrade 
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const limit = PLAN_LIMITS[settings.plan].maxJars;
  const isLimitReached = jars.length >= limit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateJar(newName, newDesc);
    setNewName('');
    setNewDesc('');
    setIsCreating(false);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <header className="flex justify-between items-center mb-8 pt-4">
        <div>
          <div className="flex items-center gap-2">
             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Receipt Jar</h1>
             {settings.plan === 'pro' && <span className="bg-indigo-100 text-indigo-600 text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wide">PRO</span>}
          </div>
          <p className="text-sm text-slate-500 font-medium mt-1">Freelance Expense Tracker</p>
        </div>
        <button 
            onClick={onOpenSettings}
            className="h-12 w-12 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all"
        >
          <SettingsIcon size={20} />
        </button>
      </header>

      {/* Usage Bar (Free Plan Only) */}
      {settings.plan === 'free' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-8">
             <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Free Plan Usage</span>
                 <span className="text-xs font-bold text-slate-600">{jars.length} / {limit} Jars</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                 <div 
                    className={`h-full rounded-full transition-all duration-500 ${isLimitReached ? 'bg-amber-400' : 'bg-indigo-500'}`} 
                    style={{ width: `${(jars.length / limit) * 100}%`}}
                 ></div>
             </div>
             <button 
                onClick={onTriggerUpgrade}
                className="w-full py-2 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
             >
                <Sparkles size={14} className="text-amber-300" />
                <span>Upgrade to Unlimited</span>
             </button>
          </div>
      )}

      {/* Create New Jar Card/Form */}
      {isCreating ? (
        <div className="bg-white rounded-3xl shadow-xl shadow-indigo-500/10 p-6 mb-8 border border-indigo-50 animate-fade-in-up transform transition-all">
          <div className="flex items-center gap-2 mb-5 text-indigo-600">
            <Sparkles size={18} />
            <h3 className="text-lg font-bold tracking-tight">New Trip Jar</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trip / Project Name</label>
              <input
                type="text"
                placeholder="e.g. Tokyo Design Sprint"
                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-semibold text-slate-800 placeholder-slate-300"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Flights, food and metro"
                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 placeholder-slate-300"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="flex-1 py-4 rounded-xl text-slate-500 font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all active:scale-95"
              >
                Create Jar
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          onClick={() => {
              if (isLimitReached) {
                  onTriggerUpgrade();
              } else {
                  setIsCreating(true);
              }
          }}
          className={`w-full py-5 mb-8 border-2 border-dashed rounded-3xl font-semibold flex items-center justify-center gap-3 transition-all group ${
              isLimitReached 
              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-pointer hover:bg-slate-100' 
              : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 text-slate-400 hover:text-indigo-600'
          }`}
        >
          <div className={`p-2 rounded-full transition-colors ${isLimitReached ? 'bg-slate-200 text-slate-500' : 'bg-slate-100 group-hover:bg-indigo-100'}`}>
             {isLimitReached ? <Lock size={20} /> : <Plus size={20} />}
          </div>
          <span>{isLimitReached ? "Limit Reached (3 Jars)" : "New Trip Jar"}</span>
        </button>
      )}

      {/* List of Jars */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Jars</h2>
            <span className="text-xs font-medium text-slate-300">{jars.length} Total</span>
        </div>
        
        {jars.length === 0 && !isCreating && (
          <div className="text-center py-16 px-6">
            <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Briefcase className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium text-lg mb-2">No trips yet</p>
            <p className="text-sm text-slate-400">Create a jar to start collecting receipts.</p>
          </div>
        )}

        {jars.map((jar) => (
          <div
            key={jar.id}
            className="group bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden cursor-pointer"
            onClick={() => onOpenJar(jar.id)}
          >
            <div className="flex justify-between items-start relative z-10">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                   <h3 className="text-xl font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">{jar.name}</h3>
                </div>
                <p className="text-sm text-slate-500 mb-5 line-clamp-1">{jar.description || "No description"}</p>
                
                <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full">
                    <Calendar size={12} />
                    <span>{new Date(jar.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full">
                     <span>{jar.receipts.length} Receipts</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                  <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if(confirm('Delete this jar and all receipts inside?')) onDeleteJar(jar.id);
                    }}
                    className="mt-4 p-2 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
              </div>
            </div>
            
            {/* Decorative glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 rounded-bl-full z-0 pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
};