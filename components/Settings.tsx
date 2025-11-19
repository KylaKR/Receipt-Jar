import React, { useState, useEffect } from 'react';
import { ArrowLeft, Key, ShieldCheck, Trash2, Save } from 'lucide-react';
import { UserSettings, PlanType } from '../types';

interface SettingsProps {
  settings: UserSettings;
  onSave: (newSettings: UserSettings) => void;
  onBack: () => void;
  onResetData: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave, onBack, onResetData }) => {
  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  
  const handleSave = () => {
    onSave({
        ...settings,
        apiKey: apiKey.trim()
    });
    onBack();
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white sticky top-0 z-10 border-b border-slate-200 px-4 h-16 flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-slate-900">Settings</h1>
      </header>

      <div className="p-6 space-y-8">
        
        {/* Plan Status */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Your Plan</h2>
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-2xl font-black text-slate-900 uppercase">{settings.plan}</div>
                    <div className="text-sm text-slate-500 font-medium">
                        {settings.plan === 'free' ? 'Basic limits apply' : 'Unlimited access'}
                    </div>
                </div>
                {settings.plan === 'free' && (
                    <div className="px-3 py-1 bg-indigo-100 text-indigo-700 font-bold text-xs rounded-full">
                        CURRENT
                    </div>
                )}
            </div>
        </div>

        {/* API Configuration */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
             <div className="flex items-center gap-2 mb-4">
                <Key className="text-indigo-600" size={20} />
                <h2 className="text-lg font-bold text-slate-900">Gemini API Key</h2>
             </div>
             
             <p className="text-sm text-slate-500 mb-4 leading-relaxed">
                To keep the app free, you can use your own Google Gemini API key. 
                Get one for free at <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-indigo-600 font-bold underline">Google AI Studio</a>.
             </p>

             <div className="relative">
                <input 
                    type="password" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Paste your API key here"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                <div className="absolute right-4 top-4 text-slate-300">
                    <ShieldCheck size={20} />
                </div>
             </div>
             <p className="text-xs text-slate-400 mt-2">Your key is stored locally on your device.</p>
        </div>

        {/* Data Management */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Danger Zone</h2>
            <button 
                onClick={() => {
                    if(confirm("Are you sure? This will delete ALL your receipts and jars permanently.")) {
                        onResetData();
                    }
                }}
                className="w-full py-3 border-2 border-rose-100 text-rose-600 font-bold rounded-xl hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
            >
                <Trash2 size={18} />
                <span>Reset All Data</span>
            </button>
        </div>

        <button 
            onClick={handleSave}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
            <Save size={20} />
            <span>Save Settings</span>
        </button>

      </div>
    </div>
  );
};