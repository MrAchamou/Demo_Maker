import fs from 'fs/promises';
import path from 'path';

export interface ExportFormat {
  id: string;
  name: string;
  extension: string;
  mimeType: string;
  category: 'video' | 'image' | 'web' | 'social' | 'interactive';
  quality: 'low' | 'medium' | 'high' | 'lossless';
  compatibility: string[];
  settings: Record<string, any>;
}

export interface SocialPlatformSpec {
  platform: 'instagram' | 'tiktok' | 'youtube' | 'linkedin' | 'twitter' | 'facebook';
  formats: {
    story?: { width: number; height: number; duration: number; };
    post?: { width: number; height: number; duration: number; };
    reel?: { width: number; height: number; duration: number; };
    shorts?: { width: number; height: number; duration: number; };
  };
  requirements: {
    maxSize: number; // MB
    maxDuration: number; // seconds
    requiredCodecs: string[];
    aspectRatios: string[];
  };
}

export interface ExportJob {
  id: string;
  sourceFrames: string[];
  formats: string[];
  outputPath: string;
  progress: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  results: { format: string; path: string; size: number; }[];
  error?: string;
}

export class MultiFormatExporter {
  private formats: Map<string, ExportFormat> = new Map();
  private socialSpecs: Map<string, SocialPlatformSpec> = new Map();
  private exportJobs: Map<string, ExportJob> = new Map();

  constructor() {
    this.initializeFormats();
    this.initializeSocialSpecs();
  }

  private initializeFormats(): void {
    const formats: ExportFormat[] = [
      // Video Formats
      {
        id: 'mp4-h264',
        name: 'MP4 (H.264)',
        extension: 'mp4',
        mimeType: 'video/mp4',
        category: 'video',
        quality: 'high',
        compatibility: ['All Browsers', 'Mobile', 'Desktop', 'TV'],
        settings: {
          codec: 'libx264',
          profile: 'high',
          preset: 'medium',
          crf: 23,
          pixelFormat: 'yuv420p'
        }
      },

      {
        id: 'webm-vp9',
        name: 'WebM (VP9)',
        extension: 'webm',
        mimeType: 'video/webm',
        category: 'video',
        quality: 'high',
        compatibility: ['Modern Browsers', 'Chrome', 'Firefox'],
        settings: {
          codec: 'libvpx-vp9',
          crf: 30,
          speed: 2,
          pixelFormat: 'yuv420p'
        }
      },

      {
        id: 'mov-prores',
        name: 'MOV (ProRes)',
        extension: 'mov',
        mimeType: 'video/quicktime',
        category: 'video',
        quality: 'lossless',
        compatibility: ['Professional Video', 'Final Cut Pro', 'Adobe Premiere'],
        settings: {
          codec: 'prores_ks',
          profile: 'hq',
          pixelFormat: 'yuv422p10le'
        }
      },

      {
        id: 'gif-optimized',
        name: 'Animated GIF',
        extension: 'gif',
        mimeType: 'image/gif',
        category: 'image',
        quality: 'medium',
        compatibility: ['Universal', 'Email Safe', 'All Browsers'],
        settings: {
          palette: 'optimized',
          dither: 'floyd_steinberg',
          maxColors: 256,
          frameRate: 15
        }
      },

      // High-Quality Image Formats
      {
        id: 'png-sequence',
        name: 'PNG Sequence',
        extension: 'png',
        mimeType: 'image/png',
        category: 'image',
        quality: 'lossless',
        compatibility: ['Professional', 'After Effects', 'Photoshop'],
        settings: {
          compression: 9,
          colorType: 'rgb',
          bitDepth: 8
        }
      },

      {
        id: 'jpg-preview',
        name: 'JPEG Preview',
        extension: 'jpg',
        mimeType: 'image/jpeg',
        category: 'image',
        quality: 'high',
        compatibility: ['Universal', 'All Browsers', 'Social Media'],
        settings: {
          quality: 95,
          progressive: true,
          optimize: true
        }
      },

      {
        id: 'webp-animated',
        name: 'Animated WebP',
        extension: 'webp',
        mimeType: 'image/webp',
        category: 'image',
        quality: 'high',
        compatibility: ['Modern Browsers', 'Chrome', 'Edge'],
        settings: {
          quality: 85,
          method: 6,
          lossless: false
        }
      },

      {
        id: 'avif-animated',
        name: 'Animated AVIF',
        extension: 'avif',
        mimeType: 'image/avif',
        category: 'image',
        quality: 'high',
        compatibility: ['Latest Browsers', 'Chrome 85+', 'Firefox 93+'],
        settings: {
          quality: 80,
          speed: 8,
          tiles: '2x2'
        }
      },

      // Interactive Web Formats
      {
        id: 'html5-interactive',
        name: 'HTML5 Interactive',
        extension: 'html',
        mimeType: 'text/html',
        category: 'interactive',
        quality: 'high',
        compatibility: ['All Modern Browsers', 'Mobile Friendly'],
        settings: {
          includeControls: true,
          responsive: true,
          autoplay: false,
          preload: 'metadata'
        }
      },

      {
        id: 'webgl-demo',
        name: 'WebGL Interactive Demo',
        extension: 'html',
        mimeType: 'text/html',
        category: 'interactive',
        quality: 'high',
        compatibility: ['WebGL Supported Browsers'],
        settings: {
          webglVersion: 2,
          antialiasing: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance'
        }
      },

      {
        id: 'css3-animation',
        name: 'Pure CSS3 Animation',
        extension: 'html',
        mimeType: 'text/html',
        category: 'web',
        quality: 'high',
        compatibility: ['All Modern Browsers', 'No JavaScript Required'],
        settings: {
          useTransforms: true,
          hardwareAcceleration: true,
          fallbacks: true
        }
      }
    ];

    formats.forEach(format => {
      this.formats.set(format.id, format);
    });
  }

  private initializeSocialSpecs(): void {
    const socialSpecs: SocialPlatformSpec[] = [
      {
        platform: 'instagram',
        formats: {
          story: { width: 1080, height: 1920, duration: 15 },
          post: { width: 1080, height: 1080, duration: 60 },
          reel: { width: 1080, height: 1920, duration: 90 }
        },
        requirements: {
          maxSize: 100,
          maxDuration: 90,
          requiredCodecs: ['h264', 'h265'],
          aspectRatios: ['1:1', '9:16', '4:5']
        }
      },

      {
        platform: 'tiktok',
        formats: {
          post: { width: 1080, height: 1920, duration: 60 }
        },
        requirements: {
          maxSize: 500,
          maxDuration: 60,
          requiredCodecs: ['h264'],
          aspectRatios: ['9:16']
        }
      },

      {
        platform: 'youtube',
        formats: {
          shorts: { width: 1080, height: 1920, duration: 60 },
          post: { width: 1920, height: 1080, duration: 300 }
        },
        requirements: {
          maxSize: 2048,
          maxDuration: 300,
          requiredCodecs: ['h264', 'h265', 'vp9'],
          aspectRatios: ['16:9', '9:16', '4:3', '1:1']
        }
      },

      {
        platform: 'linkedin',
        formats: {
          post: { width: 1920, height: 1080, duration: 180 }
        },
        requirements: {
          maxSize: 200,
          maxDuration: 180,
          requiredCodecs: ['h264'],
          aspectRatios: ['16:9', '1:1']
        }
      },

      {
        platform: 'twitter',
        formats: {
          post: { width: 1920, height: 1080, duration: 140 }
        },
        requirements: {
          maxSize: 512,
          maxDuration: 140,
          requiredCodecs: ['h264'],
          aspectRatios: ['16:9', '1:1']
        }
      },

      {
        platform: 'facebook',
        formats: {
          post: { width: 1920, height: 1080, duration: 240 },
          story: { width: 1080, height: 1920, duration: 15 }
        },
        requirements: {
          maxSize: 1024,
          maxDuration: 240,
          requiredCodecs: ['h264'],
          aspectRatios: ['16:9', '9:16', '1:1', '4:5']
        }
      }
    ];

    socialSpecs.forEach(spec => {
      this.socialSpecs.set(spec.platform, spec);
    });
  }

  async createExportJob(
    sourceFrames: string[],
    formats: string[],
    outputPath: string
  ): Promise<ExportJob> {
    const job: ExportJob = {
      id: `export-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sourceFrames,
      formats,
      outputPath,
      progress: 0,
      status: 'pending',
      results: []
    };

    this.exportJobs.set(job.id, job);
    
    // Start export process
    this.processExportJob(job.id);
    
    return job;
  }

  private async processExportJob(jobId: string): Promise<void> {
    const job = this.exportJobs.get(jobId);
    if (!job) return;

    try {
      job.status = 'processing';
      
      for (let i = 0; i < job.formats.length; i++) {
        const formatId = job.formats[i];
        const format = this.formats.get(formatId);
        
        if (!format) {
          console.warn(`Format ${formatId} not found`);
          continue;
        }

        job.progress = (i / job.formats.length) * 100;
        
        const result = await this.exportToFormat(job.sourceFrames, format, job.outputPath);
        job.results.push(result);
      }

      job.progress = 100;
      job.status = 'completed';
      
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown export error';
    }

    this.exportJobs.set(jobId, job);
  }

  private async exportToFormat(
    sourceFrames: string[],
    format: ExportFormat,
    outputPath: string
  ): Promise<{ format: string; path: string; size: number; }> {
    const outputFile = path.join(outputPath, `export.${format.extension}`);
    
    switch (format.category) {
      case 'video':
        return await this.exportVideo(sourceFrames, format, outputFile);
      
      case 'image':
        if (format.id === 'png-sequence') {
          return await this.exportPNGSequence(sourceFrames, outputPath);
        } else {
          return await this.exportAnimatedImage(sourceFrames, format, outputFile);
        }
      
      case 'interactive':
      case 'web':
        return await this.exportInteractive(sourceFrames, format, outputFile);
      
      default:
        throw new Error(`Unsupported export category: ${format.category}`);
    }
  }

  private async exportVideo(
    sourceFrames: string[],
    format: ExportFormat,
    outputFile: string
  ): Promise<{ format: string; path: string; size: number; }> {
    // This would use FFmpeg or similar video processing library
    // For now, we'll simulate the export process
    
    console.log(`Exporting video: ${format.name} to ${outputFile}`);
    console.log(`Settings:`, format.settings);
    console.log(`Processing ${sourceFrames.length} frames`);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Create a placeholder file
    const placeholder = `Video export: ${format.name}\nFrames: ${sourceFrames.length}\nSettings: ${JSON.stringify(format.settings, null, 2)}`;
    await fs.writeFile(outputFile, placeholder);
    
    const stats = await fs.stat(outputFile);
    
    return {
      format: format.id,
      path: outputFile,
      size: stats.size
    };
  }

  private async exportAnimatedImage(
    sourceFrames: string[],
    format: ExportFormat,
    outputFile: string
  ): Promise<{ format: string; path: string; size: number; }> {
    console.log(`Exporting animated image: ${format.name} to ${outputFile}`);
    
    // This would use image processing libraries like Sharp or ImageMagick
    // For now, we'll simulate
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const placeholder = `Animated image export: ${format.name}\nFrames: ${sourceFrames.length}\nSettings: ${JSON.stringify(format.settings, null, 2)}`;
    await fs.writeFile(outputFile, placeholder);
    
    const stats = await fs.stat(outputFile);
    
    return {
      format: format.id,
      path: outputFile,
      size: stats.size
    };
  }

  private async exportPNGSequence(
    sourceFrames: string[],
    outputPath: string
  ): Promise<{ format: string; path: string; size: number; }> {
    const sequenceDir = path.join(outputPath, 'png-sequence');
    await fs.mkdir(sequenceDir, { recursive: true });
    
    console.log(`Exporting PNG sequence to ${sequenceDir}`);
    
    // Copy frames to sequence directory
    let totalSize = 0;
    for (let i = 0; i < sourceFrames.length; i++) {
      const targetPath = path.join(sequenceDir, `frame_${i.toString().padStart(6, '0')}.png`);
      try {
        await fs.copyFile(sourceFrames[i], targetPath);
        const stats = await fs.stat(targetPath);
        totalSize += stats.size;
      } catch (error) {
        console.warn(`Failed to copy frame ${i}:`, error);
      }
    }
    
    return {
      format: 'png-sequence',
      path: sequenceDir,
      size: totalSize
    };
  }

  private async exportInteractive(
    sourceFrames: string[],
    format: ExportFormat,
    outputFile: string
  ): Promise<{ format: string; path: string; size: number; }> {
    console.log(`Exporting interactive: ${format.name} to ${outputFile}`);
    
    let htmlContent = '';
    
    switch (format.id) {
      case 'html5-interactive':
        htmlContent = this.generateHTML5Interactive(sourceFrames, format);
        break;
      
      case 'webgl-demo':
        htmlContent = this.generateWebGLDemo(sourceFrames, format);
        break;
      
      case 'css3-animation':
        htmlContent = this.generateCSS3Animation(sourceFrames, format);
        break;
        
      default:
        htmlContent = this.generateBasicHTML(sourceFrames, format);
    }
    
    await fs.writeFile(outputFile, htmlContent);
    const stats = await fs.stat(outputFile);
    
    return {
      format: format.id,
      path: outputFile,
      size: stats.size
    };
  }

  private generateHTML5Interactive(sourceFrames: string[], format: ExportFormat): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Interactive Demo</title>
        <style>
          body { margin: 0; background: #000; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
          .demo-container { text-align: center; }
          video { max-width: 100%; height: auto; border-radius: 8px; }
          .controls { margin-top: 1rem; }
          button { padding: 10px 20px; margin: 0 5px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
          button:hover { background: #0056b3; }
        </style>
      </head>
      <body>
        <div class="demo-container">
          <video controls ${format.settings.autoplay ? 'autoplay' : ''} ${format.settings.preload === 'metadata' ? 'preload="metadata"' : ''}>
            <source src="demo.mp4" type="video/mp4">
            Your browser does not support the video tag.
          </video>
          ${format.settings.includeControls ? `
            <div class="controls">
              <button onclick="playPause()">Play/Pause</button>
              <button onclick="restart()">Restart</button>
              <button onclick="toggleFullscreen()">Fullscreen</button>
            </div>
          ` : ''}
        </div>
        
        <script>
          const video = document.querySelector('video');
          
          function playPause() {
            video.paused ? video.play() : video.pause();
          }
          
          function restart() {
            video.currentTime = 0;
            video.play();
          }
          
          function toggleFullscreen() {
            video.requestFullscreen ? video.requestFullscreen() : video.webkitRequestFullscreen();
          }
        </script>
      </body>
      </html>
    `;
  }

  private generateWebGLDemo(sourceFrames: string[], format: ExportFormat): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>WebGL Demo</title>
        <style>
          body { margin: 0; overflow: hidden; background: #000; }
          canvas { display: block; }
        </style>
      </head>
      <body>
        <canvas id="webgl-canvas"></canvas>
        
        <script>
          const canvas = document.getElementById('webgl-canvas');
          const gl = canvas.getContext('${format.settings.webglVersion === 2 ? 'webgl2' : 'webgl'}', {
            antialias: ${format.settings.antialiasing},
            preserveDrawingBuffer: ${format.settings.preserveDrawingBuffer},
            powerPreference: '${format.settings.powerPreference}'
          });
          
          if (!gl) {
            console.error('WebGL not supported');
            document.body.innerHTML = '<h1>WebGL not supported in your browser</h1>';
          } else {
            // Initialize WebGL demo
            function initWebGL() {
              canvas.width = window.innerWidth;
              canvas.height = window.innerHeight;
              gl.viewport(0, 0, canvas.width, canvas.height);
              
              // Demo rendering loop would go here
              animate();
            }
            
            function animate() {
              gl.clearColor(0, 0, 0, 1);
              gl.clear(gl.COLOR_BUFFER_BIT);
              
              // Render demo effect
              requestAnimationFrame(animate);
            }
            
            initWebGL();
          }
        </script>
      </body>
      </html>
    `;
  }

  private generateCSS3Animation(sourceFrames: string[], format: ExportFormat): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CSS3 Animation Demo</title>
        <style>
          body {
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            font-family: Arial, sans-serif;
          }
          
          .animation-container {
            position: relative;
            width: 400px;
            height: 300px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            overflow: hidden;
            ${format.settings.hardwareAcceleration ? 'transform: translate3d(0, 0, 0);' : ''}
          }
          
          .animated-element {
            position: absolute;
            width: 50px;
            height: 50px;
            background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
            border-radius: 50%;
            animation: cssAnimation 3s ease-in-out infinite;
            ${format.settings.useTransforms ? 'transform: translate3d(0, 0, 0);' : ''}
          }
          
          @keyframes cssAnimation {
            0%, 100% {
              transform: translate(0, 0) scale(1);
              opacity: 1;
            }
            25% {
              transform: translate(350px, 0) scale(1.2);
              opacity: 0.8;
            }
            50% {
              transform: translate(350px, 250px) scale(0.8);
              opacity: 0.6;
            }
            75% {
              transform: translate(0, 250px) scale(1.1);
              opacity: 0.8;
            }
          }
          
          ${format.settings.fallbacks ? `
            @supports not (transform: translate3d(0, 0, 0)) {
              .animated-element {
                animation: cssAnimationFallback 3s ease-in-out infinite;
              }
              
              @keyframes cssAnimationFallback {
                0%, 100% { left: 0; top: 0; }
                25% { left: 350px; top: 0; }
                50% { left: 350px; top: 250px; }
                75% { left: 0; top: 250px; }
              }
            }
          ` : ''}
        </style>
      </head>
      <body>
        <div class="animation-container">
          <div class="animated-element"></div>
        </div>
      </body>
      </html>
    `;
  }

  private generateBasicHTML(sourceFrames: string[], format: ExportFormat): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Demo Export</title>
      </head>
      <body>
        <h1>Demo Export: ${format.name}</h1>
        <p>Frames processed: ${sourceFrames.length}</p>
        <p>Format: ${format.extension}</p>
      </body>
      </html>
    `;
  }

  async exportForSocialPlatform(
    sourceFrames: string[],
    platform: string,
    formatType: string,
    outputPath: string
  ): Promise<{ format: string; path: string; size: number; specs: any; }> {
    const socialSpec = this.socialSpecs.get(platform);
    if (!socialSpec) {
      throw new Error(`Social platform ${platform} not supported`);
    }

    const formatSpec = socialSpec.formats[formatType as keyof typeof socialSpec.formats];
    if (!formatSpec) {
      throw new Error(`Format ${formatType} not available for ${platform}`);
    }

    // Create optimized format for social platform
    const optimizedFormat: ExportFormat = {
      id: `${platform}-${formatType}`,
      name: `${platform.charAt(0).toUpperCase() + platform.slice(1)} ${formatType.charAt(0).toUpperCase() + formatType.slice(1)}`,
      extension: 'mp4',
      mimeType: 'video/mp4',
      category: 'social',
      quality: 'high',
      compatibility: [platform],
      settings: {
        width: formatSpec.width,
        height: formatSpec.height,
        duration: formatSpec.duration,
        maxSize: socialSpec.requirements.maxSize * 1024 * 1024, // Convert MB to bytes
        codec: socialSpec.requirements.requiredCodecs[0],
        bitrate: this.calculateOptimalBitrate(formatSpec, socialSpec.requirements.maxSize)
      }
    };

    const result = await this.exportToFormat(sourceFrames, optimizedFormat, outputPath);
    
    return {
      ...result,
      specs: {
        platform,
        formatType,
        dimensions: `${formatSpec.width}x${formatSpec.height}`,
        maxDuration: formatSpec.duration,
        requirements: socialSpec.requirements
      }
    };
  }

  private calculateOptimalBitrate(formatSpec: any, maxSizeMB: number): string {
    // Calculate optimal bitrate to fit within size limits
    const durationSeconds = formatSpec.duration;
    const maxSizeBits = maxSizeMB * 8 * 1024 * 1024; // Convert MB to bits
    const optimalBitrate = Math.floor((maxSizeBits / durationSeconds) * 0.8); // 80% of theoretical max
    
    return `${Math.min(optimalBitrate, 10000000)}bps`; // Cap at 10Mbps
  }

  getExportJob(jobId: string): ExportJob | undefined {
    return this.exportJobs.get(jobId);
  }

  getAllFormats(): ExportFormat[] {
    return Array.from(this.formats.values());
  }

  getFormatsByCategory(category: ExportFormat['category']): ExportFormat[] {
    return Array.from(this.formats.values()).filter(f => f.category === category);
  }

  getSocialPlatforms(): string[] {
    return Array.from(this.socialSpecs.keys());
  }

  getSocialPlatformSpecs(platform: string): SocialPlatformSpec | undefined {
    return this.socialSpecs.get(platform);
  }

  async getExportRecommendations(
    effectType: string,
    targetUse: 'web' | 'social' | 'professional' | 'email'
  ): Promise<string[]> {
    const recommendations: Record<string, Record<string, string[]>> = {
      web: {
        particle: ['webm-vp9', 'mp4-h264', 'webp-animated'],
        '3d': ['mp4-h264', 'webgl-demo', 'webm-vp9'],
        ui: ['css3-animation', 'html5-interactive', 'webp-animated'],
        transition: ['webm-vp9', 'css3-animation', 'mp4-h264']
      },
      social: {
        particle: ['mp4-h264', 'gif-optimized'],
        '3d': ['mp4-h264'],
        ui: ['mp4-h264', 'gif-optimized'],
        transition: ['mp4-h264', 'gif-optimized']
      },
      professional: {
        particle: ['mov-prores', 'png-sequence', 'mp4-h264'],
        '3d': ['mov-prores', 'png-sequence', 'mp4-h264'],
        ui: ['png-sequence', 'mp4-h264'],
        transition: ['mov-prores', 'mp4-h264']
      },
      email: {
        particle: ['gif-optimized', 'jpg-preview'],
        '3d': ['gif-optimized', 'jpg-preview'],
        ui: ['gif-optimized', 'jpg-preview'],
        transition: ['gif-optimized', 'jpg-preview']
      }
    };

    return recommendations[targetUse]?.[effectType] || ['mp4-h264', 'gif-optimized'];
  }
}

export const multiFormatExporter = new MultiFormatExporter();