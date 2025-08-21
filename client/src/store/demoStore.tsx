import { createContext, useContext, ReactNode, useState } from 'react';
import { WatermarkConfig } from '@shared/schema';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'analyzing' | 'completed' | 'error';
  analysis?: any;
  progress: number;
}

export interface RenderJob {
  id: string;
  effectId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  outputPath?: string;
}

export interface DemoPack {
  id: string;
  effectId: string;
  name: string;
  size: number;
  downloads: number;
  createdAt: string;
  packPath: string;
  preview?: string;
}

export interface SystemStats {
  effectsProcessed: number;
  activeRenders: number;
  queueJobs: number;
  successRate: number;
  systemStatus: 'optimal' | 'warning' | 'error';
  totalDownloads: number;
}

interface DemoStore {
  // UI State
  activeTab: string;
  isLoading: boolean;
  
  // Files
  uploadedFiles: UploadedFile[];
  
  // Watermark Configuration
  watermarkConfig: WatermarkConfig;
  
  // Render Jobs
  renderJobs: RenderJob[];
  
  // Demo Packs
  demoPacks: DemoPack[];
  
  // System Stats
  systemStats: SystemStats;
  
  // Control Panel State
  controlParams: {
    intensity: number;
    speed: number;
    particleCount: number;
    colorVibrance: number;
  };
  
  selectedPreset: string;
  selectedColors: string[];
  
  // Actions
  setActiveTab: (tab: string) => void;
  setLoading: (loading: boolean) => void;
  
  // File Actions
  addUploadedFile: (file: UploadedFile) => void;
  updateFileStatus: (fileId: string, status: UploadedFile['status'], analysis?: any) => void;
  removeFile: (fileId: string) => void;
  
  // Watermark Actions
  updateWatermarkConfig: (config: Partial<WatermarkConfig>) => void;
  
  // Render Actions
  addRenderJob: (job: RenderJob) => void;
  updateRenderJob: (jobId: string, updates: Partial<RenderJob>) => void;
  
  // Demo Pack Actions
  setDemoPacks: (packs: DemoPack[]) => void;
  addDemoPack: (pack: DemoPack) => void;
  
  // System Actions
  setSystemStats: (stats: SystemStats) => void;
  
  // Control Actions
  updateControlParams: (params: Partial<DemoStore['controlParams']>) => void;
  setSelectedPreset: (preset: string) => void;
  setSelectedColors: (colors: string[]) => void;
}

const DemoContext = createContext<DemoStore | null>(null);

export const useDemoStore = (): DemoStore => {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemoStore must be used within a DemoProvider');
  }
  return context;
};

export const DemoProvider = ({ children }: { children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState('upload');
  const [isLoading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>({
    text: 'QUANTUM STUDIOS',
    style: 'quantum',
    position: 'bottom-right',
    opacity: 0.7,
    animation: 'glow-pulse'
  });
  const [renderJobs, setRenderJobs] = useState<RenderJob[]>([]);
  const [demoPacks, setDemoPacks] = useState<DemoPack[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats>({
    effectsProcessed: 0,
    activeRenders: 0,
    queueJobs: 0,
    successRate: 98.7,
    systemStatus: 'optimal',
    totalDownloads: 0
  });
  const [controlParams, setControlParams] = useState({
    intensity: 85,
    speed: 120,
    particleCount: 5000,
    colorVibrance: 92
  });
  const [selectedPreset, setSelectedPreset] = useState('quantum');
  const [selectedColors, setSelectedColors] = useState(['#00FFFF', '#8B5CF6', '#FF1493']);

  const store: DemoStore = {
    activeTab,
    isLoading,
    uploadedFiles,
    watermarkConfig,
    renderJobs,
    demoPacks,
    systemStats,
    controlParams,
    selectedPreset,
    selectedColors,
    
    setActiveTab,
    setLoading,
    
    addUploadedFile: (file: UploadedFile) => {
      setUploadedFiles(prev => [...prev, file]);
    },
    
    updateFileStatus: (fileId: string, status: UploadedFile['status'], analysis?: any) => {
      setUploadedFiles(prev => prev.map(file =>
        file.id === fileId ? { ...file, status, analysis } : file
      ));
    },
    
    removeFile: (fileId: string) => {
      setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
    },
    
    updateWatermarkConfig: (config: Partial<WatermarkConfig>) => {
      setWatermarkConfig(prev => ({ ...prev, ...config }));
    },
    
    addRenderJob: (job: RenderJob) => {
      setRenderJobs(prev => [job, ...prev]);
    },
    
    updateRenderJob: (jobId: string, updates: Partial<RenderJob>) => {
      setRenderJobs(prev => prev.map(job =>
        job.id === jobId ? { ...job, ...updates } : job
      ));
    },
    
    setDemoPacks: (packs: DemoPack[]) => {
      setDemoPacks(packs);
    },
    
    addDemoPack: (pack: DemoPack) => {
      setDemoPacks(prev => [pack, ...prev]);
    },
    
    setSystemStats,
    
    updateControlParams: (params: Partial<typeof controlParams>) => {
      setControlParams(prev => ({ ...prev, ...params }));
    },
    
    setSelectedPreset,
    setSelectedColors
  };

  return (
    <DemoContext.Provider value={store}>
      {children}
    </DemoContext.Provider>
  );
};