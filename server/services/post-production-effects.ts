import fs from 'fs/promises';
import path from 'path';

export interface PostEffectSettings {
  colorGrading: {
    enabled: boolean;
    preset: 'cinematic' | 'vibrant' | 'professional' | 'custom';
    brightness: number; // -100 to 100
    contrast: number; // -100 to 100
    saturation: number; // -100 to 100
    hue: number; // -180 to 180
    highlights: number; // -100 to 100
    shadows: number; // -100 to 100
    temperature: number; // -100 to 100 (warm/cool)
    tint: number; // -100 to 100 (magenta/green)
  };
  sharpening: {
    enabled: boolean;
    amount: number; // 0-300
    radius: number; // 0.1-10
    threshold: number; // 0-255
    mask: boolean;
  };
  noiseReduction: {
    enabled: boolean;
    luminance: number; // 0-100
    color: number; // 0-100
    sharpness: number; // 0-100
  };
  motionBlur: {
    enabled: boolean;
    amount: number; // 0-50 pixels
    angle: number; // 0-360 degrees
    quality: 'draft' | 'good' | 'best';
  };
  vignette: {
    enabled: boolean;
    amount: number; // 0-100
    roundness: number; // 0-100
    feather: number; // 0-100
    center: { x: number; y: number }; // 0-100 each
  };
  filmGrain: {
    enabled: boolean;
    amount: number; // 0-100
    size: number; // 0-100
    roughness: number; // 0-100
  };
  chromaticAberration: {
    enabled: boolean;
    amount: number; // 0-10
    direction: number; // 0-360 degrees
  };
  bloom: {
    enabled: boolean;
    threshold: number; // 0-1
    strength: number; // 0-3
    radius: number; // 0-10
  };
  lens: {
    distortion: number; // -100 to 100
    vignetting: number; // 0-100
    fringing: number; // 0-100
  };
}

export interface PostProductionJob {
  id: string;
  inputFrames: string[];
  outputPath: string;
  settings: PostEffectSettings;
  progress: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  processedFrames: string[];
  error?: string;
  processingTime: number;
}

export class PostProductionEffects {
  private jobs: Map<string, PostProductionJob> = new Map();
  private presets: Map<string, Partial<PostEffectSettings>> = new Map();

  constructor() {
    this.initializePresets();
  }

  private initializePresets(): void {
    const presets: Array<{ id: string; name: string; settings: Partial<PostEffectSettings> }> = [
      {
        id: 'cinematic',
        name: 'Cinematic Look',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'cinematic',
            brightness: -5,
            contrast: 15,
            saturation: 10,
            hue: 0,
            highlights: -20,
            shadows: 15,
            temperature: 5,
            tint: -2
          },
          vignette: {
            enabled: true,
            amount: 25,
            roundness: 50,
            feather: 80,
            center: { x: 50, y: 50 }
          },
          filmGrain: {
            enabled: true,
            amount: 15,
            size: 50,
            roughness: 40
          }
        }
      },
      
      {
        id: 'vibrant',
        name: 'Vibrant & Punchy',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'vibrant',
            brightness: 5,
            contrast: 25,
            saturation: 30,
            hue: 0,
            highlights: -10,
            shadows: 5,
            temperature: 0,
            tint: 0
          },
          sharpening: {
            enabled: true,
            amount: 120,
            radius: 1.0,
            threshold: 0,
            mask: false
          },
          bloom: {
            enabled: true,
            threshold: 0.8,
            strength: 0.5,
            radius: 2
          }
        }
      },
      
      {
        id: 'professional',
        name: 'Professional Grade',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'professional',
            brightness: 0,
            contrast: 10,
            saturation: 5,
            hue: 0,
            highlights: -5,
            shadows: 10,
            temperature: 0,
            tint: 0
          },
          sharpening: {
            enabled: true,
            amount: 80,
            radius: 0.8,
            threshold: 2,
            mask: true
          },
          noiseReduction: {
            enabled: true,
            luminance: 40,
            color: 25,
            sharpness: 50
          }
        }
      },
      
      {
        id: 'retro',
        name: 'Retro Aesthetic',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'custom',
            brightness: -10,
            contrast: 20,
            saturation: -15,
            hue: 5,
            highlights: -30,
            shadows: 20,
            temperature: 15,
            tint: -5
          },
          vignette: {
            enabled: true,
            amount: 40,
            roundness: 30,
            feather: 60,
            center: { x: 50, y: 50 }
          },
          filmGrain: {
            enabled: true,
            amount: 35,
            size: 70,
            roughness: 60
          },
          chromaticAberration: {
            enabled: true,
            amount: 2,
            direction: 45
          }
        }
      },
      
      {
        id: 'clean',
        name: 'Clean & Minimal',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'custom',
            brightness: 5,
            contrast: 5,
            saturation: -10,
            hue: 0,
            highlights: 0,
            shadows: 0,
            temperature: -5,
            tint: 0
          },
          noiseReduction: {
            enabled: true,
            luminance: 60,
            color: 40,
            sharpness: 70
          },
          sharpening: {
            enabled: true,
            amount: 60,
            radius: 0.6,
            threshold: 1,
            mask: true
          }
        }
      },
      
      {
        id: 'dramatic',
        name: 'Dramatic Impact',
        settings: {
          colorGrading: {
            enabled: true,
            preset: 'custom',
            brightness: -15,
            contrast: 40,
            saturation: 20,
            hue: 0,
            highlights: -40,
            shadows: 30,
            temperature: 0,
            tint: 0
          },
          vignette: {
            enabled: true,
            amount: 60,
            roundness: 40,
            feather: 70,
            center: { x: 50, y: 50 }
          },
          bloom: {
            enabled: true,
            threshold: 0.6,
            strength: 1.0,
            radius: 3
          },
          chromaticAberration: {
            enabled: true,
            amount: 1,
            direction: 0
          }
        }
      }
    ];

    presets.forEach(preset => {
      this.presets.set(preset.id, preset.settings);
    });
  }

  async createPostProductionJob(
    inputFrames: string[],
    outputPath: string,
    settings: PostEffectSettings
  ): Promise<PostProductionJob> {
    const job: PostProductionJob = {
      id: `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      inputFrames,
      outputPath,
      settings,
      progress: 0,
      status: 'pending',
      processedFrames: [],
      processingTime: 0
    };

    this.jobs.set(job.id, job);
    
    // Start processing
    this.processPostProductionJob(job.id);
    
    return job;
  }

  private async processPostProductionJob(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) return;

    const startTime = Date.now();

    try {
      job.status = 'processing';

      // Ensure output directory exists
      await fs.mkdir(job.outputPath, { recursive: true });

      for (let i = 0; i < job.inputFrames.length; i++) {
        const inputFrame = job.inputFrames[i];
        const outputFrame = path.join(
          job.outputPath,
          `processed_frame_${i.toString().padStart(6, '0')}.png`
        );

        // Process individual frame
        await this.processFrame(inputFrame, outputFrame, job.settings);
        
        job.processedFrames.push(outputFrame);
        job.progress = ((i + 1) / job.inputFrames.length) * 100;
      }

      job.status = 'completed';
      job.processingTime = Date.now() - startTime;

    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown post-production error';
      job.processingTime = Date.now() - startTime;
    }

    this.jobs.set(jobId, job);
  }

  private async processFrame(
    inputPath: string,
    outputPath: string,
    settings: PostEffectSettings
  ): Promise<void> {
    // This would integrate with image processing libraries like Sharp, ImageMagick, or OpenCV
    // For now, we'll simulate the processing with detailed logging
    
    console.log(`Processing frame: ${path.basename(inputPath)}`);
    
    // Simulate processing time based on enabled effects
    const processingTime = this.calculateProcessingTime(settings);
    await new Promise(resolve => setTimeout(resolve, processingTime));

    // Apply effects in optimal order
    const effectChain = this.buildEffectChain(settings);
    console.log(`Applied effects: ${effectChain.join(' → ')}`);

    // Copy input to output (placeholder - real implementation would process the image)
    try {
      await fs.copyFile(inputPath, outputPath);
    } catch (error) {
      console.warn(`Failed to process frame ${inputPath}:`, error);
      throw error;
    }
  }

  private calculateProcessingTime(settings: PostEffectSettings): number {
    let baseTime = 100; // Base processing time in ms

    if (settings.colorGrading?.enabled) baseTime += 50;
    if (settings.sharpening?.enabled) baseTime += 30;
    if (settings.noiseReduction?.enabled) baseTime += 200; // Most intensive
    if (settings.motionBlur?.enabled) baseTime += 100;
    if (settings.vignette?.enabled) baseTime += 20;
    if (settings.filmGrain?.enabled) baseTime += 40;
    if (settings.chromaticAberration?.enabled) baseTime += 60;
    if (settings.bloom?.enabled) baseTime += 80;

    return Math.min(baseTime, 800); // Cap at 800ms per frame
  }

  private buildEffectChain(settings: PostEffectSettings): string[] {
    const chain: string[] = [];

    // Optimal order for image processing
    if (settings.noiseReduction?.enabled) chain.push('Noise Reduction');
    if (settings.lens?.distortion) chain.push('Lens Correction');
    if (settings.colorGrading?.enabled) chain.push('Color Grading');
    if (settings.sharpening?.enabled) chain.push('Sharpening');
    if (settings.bloom?.enabled) chain.push('Bloom');
    if (settings.motionBlur?.enabled) chain.push('Motion Blur');
    if (settings.vignette?.enabled) chain.push('Vignette');
    if (settings.filmGrain?.enabled) chain.push('Film Grain');
    if (settings.chromaticAberration?.enabled) chain.push('Chromatic Aberration');

    return chain;
  }

  async applyPreset(presetId: string, currentSettings: PostEffectSettings): Promise<PostEffectSettings> {
    const preset = this.presets.get(presetId);
    if (!preset) {
      throw new Error(`Preset ${presetId} not found`);
    }

    // Deep merge preset with current settings
    return this.deepMerge(currentSettings, preset);
  }

  private deepMerge(target: any, source: any): any {
    const result = { ...target };
    
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    
    return result;
  }

  async createCustomPreset(
    id: string,
    name: string,
    settings: Partial<PostEffectSettings>
  ): Promise<void> {
    this.presets.set(id, settings);
    
    // In a real implementation, this would save to file or database
    console.log(`Created custom preset: ${name} (${id})`);
  }

  generateDefaultSettings(): PostEffectSettings {
    return {
      colorGrading: {
        enabled: false,
        preset: 'professional',
        brightness: 0,
        contrast: 0,
        saturation: 0,
        hue: 0,
        highlights: 0,
        shadows: 0,
        temperature: 0,
        tint: 0
      },
      sharpening: {
        enabled: false,
        amount: 100,
        radius: 1.0,
        threshold: 0,
        mask: false
      },
      noiseReduction: {
        enabled: false,
        luminance: 50,
        color: 25,
        sharpness: 50
      },
      motionBlur: {
        enabled: false,
        amount: 5,
        angle: 0,
        quality: 'good'
      },
      vignette: {
        enabled: false,
        amount: 50,
        roundness: 50,
        feather: 50,
        center: { x: 50, y: 50 }
      },
      filmGrain: {
        enabled: false,
        amount: 25,
        size: 50,
        roughness: 50
      },
      chromaticAberration: {
        enabled: false,
        amount: 1,
        direction: 0
      },
      bloom: {
        enabled: false,
        threshold: 0.8,
        strength: 0.5,
        radius: 2
      },
      lens: {
        distortion: 0,
        vignetting: 0,
        fringing: 0
      }
    };
  }

  async analyzeFrameForOptimalSettings(framePath: string): Promise<PostEffectSettings> {
    // Analyze frame characteristics to suggest optimal settings
    // This would use image analysis libraries in a real implementation
    
    console.log(`Analyzing frame: ${path.basename(framePath)}`);
    
    // Simulate analysis
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate optimized settings based on "analysis"
    const settings = this.generateDefaultSettings();
    
    // Example optimizations based on simulated analysis
    settings.colorGrading.enabled = true;
    settings.colorGrading.contrast = 10;
    settings.colorGrading.saturation = 5;
    
    settings.sharpening.enabled = true;
    settings.sharpening.amount = 80;
    
    settings.noiseReduction.enabled = true;
    settings.noiseReduction.luminance = 30;
    
    return settings;
  }

  async batchProcessWithPreset(
    inputFrames: string[],
    outputPath: string,
    presetId: string
  ): Promise<PostProductionJob> {
    const preset = this.presets.get(presetId);
    if (!preset) {
      throw new Error(`Preset ${presetId} not found`);
    }

    const defaultSettings = this.generateDefaultSettings();
    const settings = this.deepMerge(defaultSettings, preset) as PostEffectSettings;
    
    return this.createPostProductionJob(inputFrames, outputPath, settings);
  }

  async createColorGradingLUT(settings: PostEffectSettings['colorGrading']): Promise<string> {
    // Generate a Color Lookup Table (LUT) based on color grading settings
    // This would create a .cube file in a real implementation
    
    const lutData = {
      brightness: settings.brightness,
      contrast: settings.contrast,
      saturation: settings.saturation,
      hue: settings.hue,
      highlights: settings.highlights,
      shadows: settings.shadows,
      temperature: settings.temperature,
      tint: settings.tint,
      preset: settings.preset
    };

    const lutPath = `color-grading-${Date.now()}.json`;
    
    // In a real implementation, this would generate a proper LUT file
    console.log('Generated Color Grading LUT:', lutData);
    
    return lutPath;
  }

  getJob(jobId: string): PostProductionJob | undefined {
    return this.jobs.get(jobId);
  }

  getAllPresets(): Array<{ id: string; settings: Partial<PostEffectSettings> }> {
    return Array.from(this.presets.entries()).map(([id, settings]) => ({ id, settings }));
  }

  getPreset(id: string): Partial<PostEffectSettings> | undefined {
    return this.presets.get(id);
  }

  async estimateProcessingTime(
    frameCount: number,
    settings: PostEffectSettings
  ): Promise<number> {
    const timePerFrame = this.calculateProcessingTime(settings);
    return Math.round((timePerFrame * frameCount) / 1000); // Return in seconds
  }

  generateEffectPreview(settings: PostEffectSettings): {
    css: string;
    description: string;
  } {
    const effects: string[] = [];
    let css = '';

    if (settings.colorGrading?.enabled) {
      const brightness = (settings.colorGrading.brightness / 100) + 1;
      const contrast = (settings.colorGrading.contrast / 100) + 1;
      const saturate = (settings.colorGrading.saturation / 100) + 1;
      const hue = settings.colorGrading.hue;
      
      css += `brightness(${brightness}) contrast(${contrast}) saturate(${saturate}) hue-rotate(${hue}deg) `;
      effects.push('Color Grading');
    }

    if (settings.noiseReduction?.enabled) {
      effects.push('Noise Reduction');
    }

    if (settings.motionBlur?.enabled) {
      css += `blur(${settings.motionBlur.amount * 0.1}px) `;
      effects.push('Motion Blur');
    }

    if (settings.vignette?.enabled) {
      // Vignette would be applied as a radial gradient overlay
      effects.push('Vignette');
    }

    if (settings.bloom?.enabled) {
      effects.push('Bloom');
    }

    const description = effects.length > 0 ? 
      `Active effects: ${effects.join(', ')}` : 
      'No effects applied';

    return {
      css: css.trim(),
      description
    };
  }
}

export const postProductionEffects = new PostProductionEffects();