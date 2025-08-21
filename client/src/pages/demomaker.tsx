import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ParticleSystem } from '@/components/ParticleSystem';
import { UploadZone } from '@/components/UploadZone';
import { ControlPanel } from '@/components/ControlPanel';
import { PreviewCanvas } from '@/components/PreviewCanvas';
import { RenderQueue } from '@/components/RenderQueue';
import { ResultsGallery } from '@/components/ResultsGallery';
import { useDemoStore } from '@/store/demoStore';
import { Box, Activity, BarChart3, Settings, Upload, Eye, Play, Download } from 'lucide-react';

const DemoMaker = () => {
  const { activeTab, setActiveTab, setSystemStats } = useDemoStore();
  const [isLoaded, setIsLoaded] = useState(false);

  // Fetch system status
  const { data: systemStatus } = useQuery({
    queryKey: ['/api/status'],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  useEffect(() => {
    if (systemStatus) {
      setSystemStats(systemStatus);
    }
  }, [systemStatus, setSystemStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 2000);
    
    return () => clearTimeout(timer);
  }, []);

  const tabs = [
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'controls', label: 'Controls', icon: Settings },
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'render', label: 'Render', icon: Play },
    { id: 'results', label: 'Results', icon: Download }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'upload':
        return <UploadZone />;
      case 'controls':
        return <ControlPanel />;
      case 'preview':
        return <PreviewCanvas />;
      case 'render':
        return <RenderQueue />;
      case 'results':
        return <ResultsGallery />;
      default:
        return <UploadZone />;
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-black text-white">
      {/* Particle System Background */}
      <ParticleSystem />
      
      {/* Header */}
      <header className="relative z-10 p-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Box className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-hologram">DemoMaker</h1>
              <p className="text-sm text-white/60">Quantum Effect Studio</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 glass-morphism bg-white/5 rounded-lg border border-white/10">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-sm">System Optimal</span>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gradient-to-r from-primary to-secondary rounded-lg font-medium"
              data-testid="settings-button"
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Settings
            </motion.button>
          </div>
        </div>
      </header>

      {/* Stats Dashboard */}
      <section className="relative z-10 px-6 mb-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-morphism bg-white/5 rounded-xl p-6 border border-white/10 hover:border-primary/50 transition-colors"
              data-testid="stat-effects-processed"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Effects Processed</p>
                  <p className="text-2xl font-bold text-primary">
                    {systemStatus?.effectsProcessed || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Activity className="text-primary" />
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-morphism bg-white/5 rounded-xl p-6 border border-white/10 hover:border-secondary/50 transition-colors"
              data-testid="stat-active-renders"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Active Renders</p>
                  <p className="text-2xl font-bold text-secondary">
                    {systemStatus?.activeRenders || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
                  <Play className="text-secondary" />
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-morphism bg-white/5 rounded-xl p-6 border border-white/10 hover:border-accent/50 transition-colors"
              data-testid="stat-queue-jobs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Queue Jobs</p>
                  <p className="text-2xl font-bold text-accent">
                    {systemStatus?.queueJobs || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center">
                  <BarChart3 className="text-accent" />
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-morphism bg-white/5 rounded-xl p-6 border border-white/10 hover:border-green-400/50 transition-colors"
              data-testid="stat-success-rate"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Success Rate</p>
                  <p className="text-2xl font-bold text-green-400">
                    {systemStatus?.successRate || 98.7}%
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Activity className="text-green-400" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Interface */}
      <main className="relative z-10 px-6 pb-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass-morphism bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
            {/* Tab Navigation */}
            <div className="flex border-b border-white/10" data-testid="tab-navigation">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-6 py-4 font-medium transition-all relative flex items-center space-x-2 ${
                      activeTab === tab.id 
                        ? 'text-primary' 
                        : 'text-white/60 hover:text-white'
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                    data-testid={`tab-${tab.id}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
            
            {/* Tab Content */}
            <div className="p-8 min-h-[600px]">
              {isLoaded ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderTabContent()}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="flex items-center justify-center h-96">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent"
                    data-testid="loading-spinner"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Global Visual Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary animate-pulse" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-secondary to-accent animate-pulse" />
      </div>
    </div>
  );
};

export default DemoMaker;
