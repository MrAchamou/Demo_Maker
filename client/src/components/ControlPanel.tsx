import { motion } from 'framer-motion';
import { Sliders, Palette, Zap, Settings } from 'lucide-react';
import { useDemoStore } from '@/store/demoStore';

const presets = [
  { id: 'high-energy', name: 'High Energy', icon: '⚡', colors: ['from-cyan-500', 'to-blue-500'] },
  { id: 'elegant', name: 'Elegant', icon: '🌸', colors: ['from-purple-500', 'to-pink-500'] },
  { id: 'focused', name: 'Focused', icon: '🎯', colors: ['from-green-500', 'to-teal-500'] },
  { id: 'dramatic', name: 'Dramatic', icon: '🔥', colors: ['from-orange-500', 'to-red-500'] },
];

const colorPalettes = [
  '#00FFFF', // Cyan
  '#8B5CF6', // Purple  
  '#10B981', // Green
  '#F59E0B', // Orange
  '#EF4444', // Red
  '#F3F4F6', // Gray
];

export const ControlPanel = () => {
  const {
    controlParams,
    updateControlParams,
    selectedPreset,
    setSelectedPreset,
    selectedColors,
    setSelectedColors
  } = useDemoStore();

  const handleSliderChange = (param: keyof typeof controlParams, value: number) => {
    updateControlParams({ [param]: value });
  };

  const handlePresetClick = (presetId: string) => {
    setSelectedPreset(presetId);
    
    // Apply preset-specific parameter changes
    const presetConfigs = {
      'high-energy': { intensity: 95, speed: 180, particleCount: 8000, colorVibrance: 100 },
      'elegant': { intensity: 65, speed: 80, particleCount: 3000, colorVibrance: 75 },
      'focused': { intensity: 75, speed: 100, particleCount: 4000, colorVibrance: 85 },
      'dramatic': { intensity: 90, speed: 150, particleCount: 6000, colorVibrance: 95 },
    };
    
    const config = presetConfigs[presetId as keyof typeof presetConfigs];
    if (config) {
      updateControlParams(config);
    }
  };

  const handleColorToggle = (color: string) => {
    const newColors = selectedColors.includes(color)
      ? selectedColors.filter(c => c !== color)
      : [...selectedColors, color];
    setSelectedColors(newColors);
  };

  const ParameterSlider = ({ 
    label, 
    param, 
    min, 
    max, 
    unit = '%',
    color = 'primary'
  }: {
    label: string;
    param: keyof typeof controlParams;
    min: number;
    max: number;
    unit?: string;
    color?: string;
  }) => {
    const value = controlParams[param];
    const percentage = ((value - min) / (max - min)) * 100;
    
    const colorClasses = {
      primary: 'from-primary to-secondary',
      purple: 'from-purple-500 to-pink-500',
      green: 'from-green-500 to-cyan-500',
      orange: 'from-orange-500 to-red-500'
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-morphism bg-white/5 p-4 rounded-xl border border-white/10"
        data-testid={`slider-${param}`}
      >
        <div className="flex justify-between items-center mb-3">
          <span className="font-medium">{label}</span>
          <span className="text-primary font-mono">
            {param === 'speed' ? `${(value / 100).toFixed(1)}x` : `${value}${unit}`}
          </span>
        </div>
        <div className="relative">
          <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => handleSliderChange(param, parseInt(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
            data-testid={`slider-input-${param}`}
          />
          <div 
            className={`absolute top-0 left-0 h-2 bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses]} rounded-lg pointer-events-none`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-hologram mb-4">Mission Control</h2>
        <p className="text-white/70 text-lg">Fine-tune your effect parameters for optimal rendering</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Effect Parameters */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-primary">
            <Sliders className="w-5 h-5 inline mr-2" />
            Effect Parameters
          </h3>
          
          <div className="space-y-4">
            <ParameterSlider
              label="Intensity"
              param="intensity"
              min={0}
              max={100}
              color="primary"
            />
            
            <ParameterSlider
              label="Animation Speed"
              param="speed"
              min={50}
              max={200}
              unit="x"
              color="purple"
            />
            
            <ParameterSlider
              label="Particle Count"
              param="particleCount"
              min={1000}
              max={10000}
              unit=""
              color="green"
            />
            
            <ParameterSlider
              label="Color Vibrance"
              param="colorVibrance"
              min={0}
              max={100}
              color="orange"
            />
          </div>
        </div>

        {/* Presets and Colors */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-secondary">
            <Zap className="w-5 h-5 inline mr-2" />
            Effect Presets
          </h3>
          
          <div className="grid grid-cols-2 gap-4" data-testid="preset-grid">
            {presets.map((preset) => (
              <motion.button
                key={preset.id}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePresetClick(preset.id)}
                className={`glass-morphism p-4 rounded-xl border transition-all ${
                  selectedPreset === preset.id
                    ? 'border-primary/50 bg-primary/10'
                    : 'border-white/10 hover:border-primary/30'
                }`}
                data-testid={`preset-${preset.id}`}
              >
                <div className="text-2xl mb-2">{preset.icon}</div>
                <div className="font-medium text-sm">{preset.name}</div>
                <div className="text-xs text-white/60 mt-1">
                  {preset.id === 'high-energy' && 'Fast & Intense'}
                  {preset.id === 'elegant' && 'Smooth & Graceful'}
                  {preset.id === 'focused' && 'Minimal & Clean'}
                  {preset.id === 'dramatic' && 'Bold & Striking'}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Color Palette Selector */}
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <h4 className="font-medium mb-4 flex items-center">
              <Palette className="w-4 h-4 mr-2" />
              Color Variations
            </h4>
            <div className="grid grid-cols-6 gap-3" data-testid="color-palette">
              {colorPalettes.map((color) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleColorToggle(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    selectedColors.includes(color)
                      ? 'border-white shadow-lg scale-110'
                      : 'border-transparent hover:border-white/50'
                  }`}
                  style={{ backgroundColor: color }}
                  data-testid={`color-${color}`}
                />
              ))}
            </div>
            
            <div className="mt-4 text-sm text-white/60">
              Selected: {selectedColors.length} colors
            </div>
          </div>

          {/* Advanced Settings */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10"
          >
            <h4 className="font-medium mb-4 flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Advanced Settings
            </h4>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-primary bg-white/10 border-white/20 rounded focus:ring-primary"
                  data-testid="auto-optimize-checkbox"
                />
                <span className="text-sm">Auto-optimize for web</span>
              </label>
              
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-primary bg-white/10 border-white/20 rounded focus:ring-primary"
                  data-testid="gpu-acceleration-checkbox"
                />
                <span className="text-sm">GPU acceleration</span>
              </label>
              
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-primary bg-white/10 border-white/20 rounded focus:ring-primary"
                  data-testid="debug-mode-checkbox"
                />
                <span className="text-sm">Debug mode</span>
              </label>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
