import React, { useState, useEffect } from 'react';
import { AppView, Jar, ReceiptData, UserSettings, PLAN_LIMITS } from './types';
import { Dashboard } from './components/Dashboard';
import { JarDetail } from './components/JarDetail';
import { UpgradeModal } from './components/UpgradeModal';
import { Settings } from './components/Settings';

const DATA_KEY = 'receipt_jar_data_v1';
const SETTINGS_KEY = 'receipt_jar_settings_v1';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [jars, setJars] = useState<Jar[]>([]);
  const [activeJarId, setActiveJarId] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  
  // Default Settings
  const [settings, setSettings] = useState<UserSettings>({
    plan: 'free',
    apiKey: ''
  });

  // Load data on mount
  useEffect(() => {
    const savedData = localStorage.getItem(DATA_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    
    if (savedData) {
      try { setJars(JSON.parse(savedData)); } catch (e) { console.error(e); }
    }
    if (savedSettings) {
      try { setSettings(JSON.parse(savedSettings)); } catch (e) { console.error(e); }
    }
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem(DATA_KEY, JSON.stringify(jars));
  }, [jars]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // --- Actions ---

  const createJar = (name: string, description: string) => {
    // Check Limits
    const limit = PLAN_LIMITS[settings.plan].maxJars;
    if (jars.length >= limit) {
        setShowUpgrade(true);
        return;
    }

    const newJar: Jar = {
      id: Date.now().toString(),
      name,
      description,
      createdAt: Date.now(),
      status: 'active',
      receipts: [],
    };
    setJars(prev => [newJar, ...prev]);
  };

  const openJar = (id: string) => {
    setActiveJarId(id);
    setView(AppView.JAR_DETAIL);
  };

  const goHome = () => {
    setActiveJarId(null);
    setView(AppView.DASHBOARD);
  };

  const goToSettings = () => {
    setView(AppView.SETTINGS);
  }

  const addReceiptToJar = (jarId: string, receipt: ReceiptData) => {
    // Check limits inside specific jar handled in JarDetail usually, 
    // but strictly logic here:
    setJars(prev => prev.map(jar => {
      if (jar.id === jarId) {
        return { ...jar, receipts: [receipt, ...jar.receipts] };
      }
      return jar;
    }));
  };

  const deleteReceipt = (jarId: string, receiptId: string) => {
     setJars(prev => prev.map(jar => {
      if (jar.id === jarId) {
        return { ...jar, receipts: jar.receipts.filter(r => r.id !== receiptId) };
      }
      return jar;
    }));
  }

  const deleteJar = (jarId: string) => {
      setJars(prev => prev.filter(j => j.id !== jarId));
      if (activeJarId === jarId) goHome();
  };

  const handleUpgrade = () => {
      // Fake upgrade flow for MVP
      setSettings(prev => ({ ...prev, plan: 'pro' }));
      setShowUpgrade(false);
      alert("Welcome to Pro! (Demo Mode)");
  };

  const resetAllData = () => {
      setJars([]);
      setSettings({ plan: 'free', apiKey: '' });
      localStorage.removeItem(DATA_KEY);
      localStorage.removeItem(SETTINGS_KEY);
      setView(AppView.DASHBOARD);
  };

  const activeJar = jars.find(j => j.id === activeJarId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-10">
      
      {view === AppView.DASHBOARD && (
        <Dashboard 
          jars={jars} 
          settings={settings}
          onCreateJar={createJar} 
          onOpenJar={openJar} 
          onDeleteJar={deleteJar}
          onOpenSettings={goToSettings}
          onTriggerUpgrade={() => setShowUpgrade(true)}
        />
      )}
      
      {view === AppView.JAR_DETAIL && activeJar && (
        <JarDetail 
          jar={activeJar} 
          settings={settings}
          onBack={goHome} 
          onAddReceipt={addReceiptToJar}
          onDeleteReceipt={deleteReceipt}
          onTriggerUpgrade={() => setShowUpgrade(true)}
        />
      )}

      {view === AppView.SETTINGS && (
        <Settings 
            settings={settings}
            onSave={(s) => setSettings(s)}
            onBack={goHome}
            onResetData={resetAllData}
        />
      )}

      {showUpgrade && (
          <UpgradeModal 
            onClose={() => setShowUpgrade(false)}
            onUpgrade={handleUpgrade}
          />
      )}

    </div>
  );
};

export default App;