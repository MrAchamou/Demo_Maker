import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Maximize, Monitor, Tablet, Smartphone } from 'lucide-react';
import { useDemoStore } from '@/store/demoStore';

// Simple animated preview without Three.js
const SimpleEffectPreview = ({ effectType }: { effectType: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = 400;
    canvas.height = 300;
    
    let animationId: number;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      // Clear canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw different effects based on type
      switch (effectType) {
        case 'particle':
          drawParticleEffect(ctx, elapsed);
          break;
        case '3d':
          draw3DEffect(ctx, elapsed);
          break;
        case 'ui':
          drawUIEffect(ctx, elapsed);
          break;
        case 'transition':
          drawTransitionEffect(ctx, elapsed);
          break;
        default:
          drawDefaultEffect(ctx, elapsed);
      }
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [effectType]);
  
  const drawParticleEffect = (ctx: CanvasRenderingContext2D, time: number) => {
    for (let i = 0; i < 20; i++) {
      const x = 200 + Math.sin(time + i) * 80;
      const y = 150 + Math.cos(time + i * 0.5) * 60;
      const size = 3 + Math.sin(time * 2 + i) * 2;
      
      ctx.fillStyle = `hsl(${180 + Math.sin(time + i) * 30}, 80%, 60%)`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  
  const draw3DEffect = (ctx: CanvasRenderingContext2D, time: number) => {
    const centerX = 200;
    const centerY = 150;
    const size = 50 + Math.sin(time) * 20;
    
    // Simple rotating square
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(time * 0.5);
    
    const gradient = ctx.createLinearGradient(-size, -size, size, size);
    gradient.addColorStop(0, '#8B5CF6');
    gradient.addColorStop(1, '#00FFFF');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(-size, -size, size * 2, size * 2);
    ctx.restore();
  };
  
  const drawUIEffect = (ctx: CanvasRenderingContext2D, time: number) => {
    const bars = [
      { y: 100, color: '#10B981' },
      { y: 150, color: '#F59E0B' },
      { y: 200, color: '#EF4444' }
    ];
    
    bars.forEach((bar, i) => {
      const width = 200 + Math.sin(time + i) * 100;
      ctx.fillStyle = bar.color;
      ctx.fillRect(100, bar.y, width, 20);
    });
  };
  
  const drawTransitionEffect = (ctx: CanvasRenderingContext2D, time: number) => {
    const progress = (Math.sin(time) + 1) / 2;
    
    // Animated gradient
    const gradient = ctx.createLinearGradient(0, 0, 400, 300);
    gradient.addColorStop(0, `hsl(${180 + progress * 60}, 80%, 60%)`);
    gradient.addColorStop(1, `hsl(${240 + progress * 60}, 80%, 60%)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 400, 300);
    
    // Moving circle
    const x = 50 + progress * 300;
    const y = 150;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
  };
  
  const drawDefaultEffect = (ctx: CanvasRenderingContext2D, time: number) => {
    const centerX = 200;
    const centerY = 150;
    
    for (let i = 0; i < 8; i++) {
      const angle = (time + i * Math.PI / 4) % (Math.PI * 2);
      const x = centerX + Math.cos(angle) * 80;
      const y = centerY + Math.sin(angle) * 80;
      const size = 10 + Math.sin(time * 2 + i) * 5;
      
      ctx.fillStyle = `hsl(${300 + Math.sin(time + i) * 60}, 80%, 60%)`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-lg"
      style={{ background: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(20,20,40,0.8) 100%)' }}
    />
  );
};

export const PreviewCanvas = () => {
  const { uploadedFiles, controlParams } = useDemoStore();
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showFPS, setShowFPS] = useState(false);
  const [loopAnimation, setLoopAnimation] = useState(true);

  // Get the first completed file for preview
  const previewEffect = uploadedFiles.find(file => file.status === 'completed');
  const effectType = previewEffect?.analysis?.type || 'particle';

  const deviceSizes = {
    desktop: { width: '100%', height: '100%', label: '1920x1080' },
    tablet: { width: '768px', height: '576px', label: '1024x768' },
    mobile: { width: '375px', height: '281px', label: '375x667' }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    setIsPlaying(true);
    // Reset animation time would go here
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-hologram mb-4">Live Preview</h2>
        <p className="text-white/70 text-lg">Real-time visualization of your effect with current settings</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Preview */}
        <div className="xl:col-span-2 space-y-6">
          <motion.div
            className="glass-morphism bg-black/50 rounded-2xl border border-white/10 relative overflow-hidden"
            style={{ 
              width: deviceSizes[selectedDevice].width, 
              aspectRatio: '16/9',
              maxWidth: '100%',
              margin: '0 auto'
            }}
            data-testid="preview-canvas-container"
          >
            {/* Canvas Preview */}
            <div className="w-full h-full flex items-center justify-center p-4">
              {previewEffect ? (
                <SimpleEffectPreview effectType={effectType} />
              ) : (
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4 animate-pulse-slow">✨</div>
                    <h3 className="text-2xl font-bold text-hologram mb-2">Effect Preview</h3>
                    <p className="text-white/60">Upload an effect to see preview...</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Preview Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handlePlayPause}
                  className="w-10 h-10 rounded-full glass-morphism bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  data-testid="play-pause-button"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleRestart}
                  className="w-10 h-10 rounded-full glass-morphism bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  data-testid="restart-button"
                >
                  <RotateCcw className="w-4 h-4" />
                </motion.button>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-white/60">00:12 / 00:20</span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-full glass-morphism bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  data-testid="fullscreen-button"
                >
                  <Maximize className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
          
          {/* Device Preview Variations */}
          <div className="grid grid-cols-3 gap-4" data-testid="device-preview-grid">
            {Object.entries(deviceSizes).map(([device, config]) => {
              const Icon = device === 'desktop' ? Monitor : device === 'tablet' ? Tablet : Smartphone;
              return (
                <motion.button
                  key={device}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDevice(device as any)}
                  className={`glass-morphism p-4 rounded-xl border transition-colors ${
                    selectedDevice === device
                      ? 'border-primary/50 bg-primary/10'
                      : 'border-white/10 hover:border-primary/30'
                  }`}
                  data-testid={`device-${device}`}
                >
                  <div className="aspect-video bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg mb-3 flex items-center justify-center">
                    <Icon className="text-primary text-xl" />
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-sm capitalize">{device}</div>
                    <div className="text-xs text-white/60">{config.label}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Preview Settings */}
        <div className="space-y-6">
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-primary">
              <Monitor className="w-4 h-4 inline mr-2" />
              Preview Settings
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Background</label>
                <select className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:border-primary focus:outline-none transition-colors">
                  <option>Dark Gradient</option>
                  <option>Light Mode</option>
                  <option>Transparent</option>
                  <option>Custom Image</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Playback Speed</label>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">0.5x</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={playbackSpeed}
                    onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                    className="flex-1"
                    data-testid="playback-speed-slider"
                  />
                  <span className="text-sm">2x</span>
                </div>
                <div className="text-center text-sm text-primary mt-1">{playbackSpeed}x</div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Loop Animation</span>
                <button
                  onClick={() => setLoopAnimation(!loopAnimation)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    loopAnimation ? 'bg-primary' : 'bg-gray-600'
                  }`}
                  data-testid="loop-animation-toggle"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      loopAnimation ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Show FPS</span>
                <button
                  onClick={() => setShowFPS(!showFPS)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    showFPS ? 'bg-primary' : 'bg-gray-600'
                  }`}
                  data-testid="show-fps-toggle"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      showFPS ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-secondary">
              <Monitor className="w-4 h-4 inline mr-2" />
              Performance
            </h3>
            
            <div className="space-y-3" data-testid="performance-metrics">
              <div className="flex justify-between">
                <span className="text-sm text-white/70">FPS</span>
                <span className="text-sm font-mono text-green-400">60</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">Memory</span>
                <span className="text-sm font-mono text-yellow-400">124 MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">GPU Usage</span>
                <span className="text-sm font-mono text-primary">67%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-white/70">Render Time</span>
                <span className="text-sm font-mono text-secondary">2.3s</span>
              </div>
            </div>
          </div>

          {/* Effect Parameters Display */}
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h3 className="font-bold mb-4 text-accent">Current Parameters</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/70">Intensity</span>
                <span className="text-primary">{controlParams.intensity}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Speed</span>
                <span className="text-secondary">{(controlParams.speed / 100).toFixed(1)}x</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Particles</span>
                <span className="text-accent">{controlParams.particleCount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Vibrance</span>
                <span className="text-green-400">{controlParams.colorVibrance}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};