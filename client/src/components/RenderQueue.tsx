import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, BarChart3, Server, Zap, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useDemoStore } from '@/store/demoStore';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface RenderJobWithEffect extends RenderJob {
  effect?: {
    id: string;
    name: string;
    type: string;
  };
}

interface RenderJob {
  id: string;
  effectId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  outputPath?: string;
}

export const RenderQueue = () => {
  const { uploadedFiles, watermarkConfig } = useDemoStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFormats, setSelectedFormats] = useState(['mp4']);
  const [selectedQuality, setSelectedQuality] = useState('high');
  const [selectedColors, setSelectedColors] = useState(['#00FFFF']);

  // Fetch render jobs
  const { data: renderJobs = [], isLoading } = useQuery({
    queryKey: ['/api/render'],
    refetchInterval: 2000, // Refresh every 2 seconds
  });

  // Fetch active jobs for real-time updates
  const { data: activeJobs = [] } = useQuery({
    queryKey: ['/api/render/active'],
    refetchInterval: 1000, // Refresh every second for active jobs
  });

  // Start render mutation
  const startRenderMutation = useMutation({
    mutationFn: async (effectId: string) => {
      const response = await apiRequest('POST', `/api/effects/${effectId}/render`, {
        formats: selectedFormats,
        quality: selectedQuality,
        colorVariations: selectedColors,
        watermark: watermarkConfig
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/render'] });
      toast({
        title: "Render Started",
        description: `Render job queued successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Render Failed",
        description: "Failed to start render job",
        variant: "destructive",
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing':
        return 'border-primary/50 bg-primary/10';
      case 'queued':
        return 'border-yellow-400/50 bg-yellow-400/10';
      case 'completed':
        return 'border-green-400/50 bg-green-400/10';
      case 'failed':
        return 'border-red-400/50 bg-red-400/10';
      default:
        return 'border-white/10 bg-white/5';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      case 'queued':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const handleFormatToggle = (format: string) => {
    setSelectedFormats(prev => 
      prev.includes(format) 
        ? prev.filter(f => f !== format)
        : [...prev, format]
    );
  };

  const handleStartBatchRender = () => {
    const completedEffects = uploadedFiles.filter(file => file.status === 'completed');
    if (completedEffects.length === 0) {
      toast({
        title: "No Effects Ready",
        description: "Upload and analyze effects before rendering",
        variant: "destructive",
      });
      return;
    }

    // Start render for the first completed effect (in a real app, you'd handle multiple)
    if (completedEffects[0]?.analysis?.id) {
      startRenderMutation.mutate(completedEffects[0].analysis.id);
    }
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-hologram mb-4">Quantum Renderer</h2>
        <p className="text-white/70 text-lg">Generate professional demo packs for Envato marketplaces</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Render Configuration */}
        <div className="space-y-6">
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-primary">
              <Play className="w-4 h-4 inline mr-2" />
              Output Formats
            </h3>
            
            <div className="space-y-3" data-testid="output-formats">
              {[
                { id: 'mp4', label: 'MP4 Video (1920x1080)', required: true },
                { id: 'jpg', label: 'Thumbnail Images (590x300)', envato: true },
                { id: 'gif', label: 'Animated GIF', social: true },
                { id: '4k', label: '4K Version (3840x2160)', premium: true }
              ].map((format) => (
                <label key={format.id} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedFormats.includes(format.id)}
                    onChange={() => handleFormatToggle(format.id)}
                    disabled={format.required}
                    className="w-4 h-4 text-primary bg-white/10 border-white/20 rounded focus:ring-primary"
                    data-testid={`format-${format.id}`}
                  />
                  <span className="flex-1">{format.label}</span>
                  {format.required && <span className="text-sm text-white/60">Required</span>}
                  {format.envato && <span className="text-sm text-white/60">Envato Spec</span>}
                  {format.social && <span className="text-sm text-white/60">Social Media</span>}
                  {format.premium && <span className="text-sm text-white/60">Premium</span>}
                </label>
              ))}
            </div>
          </div>

          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-secondary">
              <BarChart3 className="w-4 h-4 inline mr-2" />
              Quality Settings
            </h3>
            
            <div className="space-y-3">
              {[
                { id: 'medium', label: 'Standard Quality', desc: 'Balanced size and quality' },
                { id: 'high', label: 'High Quality', desc: 'Best for most uses' },
                { id: '4k', label: 'Ultra Quality', desc: 'Maximum quality, larger files' }
              ].map((quality) => (
                <label key={quality.id} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="quality"
                    value={quality.id}
                    checked={selectedQuality === quality.id}
                    onChange={(e) => setSelectedQuality(e.target.value)}
                    className="w-4 h-4 text-primary bg-white/10 border-white/20 focus:ring-primary"
                    data-testid={`quality-${quality.id}`}
                  />
                  <div className="flex-1">
                    <div className="font-medium">{quality.label}</div>
                    <div className="text-sm text-white/60">{quality.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-accent">
              <span className="text-lg mr-2">🎨</span>
              Color Variations
            </h3>
            
            <div className="grid grid-cols-3 gap-3 mb-4" data-testid="color-variations">
              {['#00FFFF', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#6B7280'].map((color) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setSelectedColors(prev => 
                      prev.includes(color) 
                        ? prev.filter(c => c !== color)
                        : [...prev, color]
                    );
                  }}
                  className={`aspect-square rounded-lg border-2 transition-all ${
                    selectedColors.includes(color)
                      ? 'border-white shadow-lg scale-110'
                      : 'border-transparent hover:border-white/50'
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-variation-${color}`}
                />
              ))}
            </div>
            
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 text-primary bg-white/10 border-white/20 rounded focus:ring-primary"
              />
              <span>Generate all variations automatically</span>
            </label>
          </div>
        </div>

        {/* Render Queue */}
        <div className="space-y-6">
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-pink-400">
              <Zap className="w-4 h-4 inline mr-2" />
              Render Queue
            </h3>
            
            <div className="space-y-3 mb-6" data-testid="render-queue-list">
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : renderJobs.length === 0 ? (
                <div className="text-center text-white/60 p-8">
                  No render jobs in queue
                </div>
              ) : (
                renderJobs.slice(0, 5).map((job: RenderJob, index: number) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-lg border ${getStatusColor(job.status)}`}
                    data-testid={`render-job-${job.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Effect #{job.effectId.slice(-6)}</span>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(job.status)}
                        <span className="text-sm capitalize">{job.status}</span>
                      </div>
                    </div>
                    
                    {job.status === 'processing' && (
                      <>
                        <div className="h-2 bg-black/30 rounded-full overflow-hidden mb-2">
                          <motion.div
                            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${job.progress}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-white/60">
                          <span>{job.progress}% complete</span>
                          <span>~{Math.max(1, Math.ceil((100 - job.progress) / 10))}m remaining</span>
                        </div>
                      </>
                    )}
                    
                    {job.status === 'queued' && (
                      <div className="text-xs text-white/60">
                        Position #{index + 1} in queue
                      </div>
                    )}
                    
                    {job.status === 'failed' && job.error && (
                      <div className="text-xs text-red-400 mt-2">
                        Error: {job.error}
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStartBatchRender}
              disabled={startRenderMutation.isPending || uploadedFiles.filter(f => f.status === 'completed').length === 0}
              className="w-full px-4 py-3 bg-gradient-to-r from-primary to-secondary rounded-lg font-medium hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="start-batch-render"
            >
              {startRenderMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
                  Starting Render...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 inline mr-2" />
                  Start Batch Render
                </>
              )}
            </motion.button>
          </div>

          {/* System Status */}
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-green-400">
              <Server className="w-4 h-4 inline mr-2" />
              System Status
            </h3>
            
            <div className="space-y-3" data-testid="system-status">
              <div className="flex justify-between">
                <span className="text-sm text-white/70">CPU Usage</span>
                <span className="text-sm font-mono text-yellow-400">74%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">Memory</span>
                <span className="text-sm font-mono text-green-400">6.2/16 GB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">GPU</span>
                <span className="text-sm font-mono text-primary">89%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">Active Workers</span>
                <span className="text-sm font-mono text-secondary">
                  {activeJobs.filter(j => j.status === 'processing').length}/4
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">Queue Length</span>
                <span className="text-sm font-mono text-accent">
                  {activeJobs.filter(j => j.status === 'queued').length}
                </span>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-sm text-green-400">System Running Optimally</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
