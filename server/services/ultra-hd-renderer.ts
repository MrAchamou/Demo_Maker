import * as puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';

export interface UltraHDRenderOptions {
  width: number;
  height: number;
  resolution: '1080p' | '1440p' | '4K' | '8K';
  duration: number;
  frameRate: number;
  bitDepth: 8 | 10 | 12;
  colorSpace: 'sRGB' | 'DCI-P3' | 'rec2020';
  hdr: boolean;
  template: string;
  effectPath: string;
  outputPath: string;
  watermark?: {
    type: 'text' | 'logo' | 'animated';
    content: string;
    style: string;
    position: string;
    opacity: number;
    animation?: string;
  };
  postEffects: {
    motionBlur: boolean;
    antiAliasing: 'none' | 'fxaa' | 'msaa' | 'ssaa';
    colorGrading: 'none' | 'cinematic' | 'vibrant' | 'professional';
    noiseReduction: boolean;
    sharpening: number; // 0-100
  };
}

export interface Resolution {
  width: number;
  height: number;
  bitrate: string;
  label: string;
}

export class UltraHDRenderer {
  private browser: puppeteer.Browser | null = null;
  
  private readonly RESOLUTIONS: Record<string, Resolution> = {
    '1080p': { width: 1920, height: 1080, bitrate: '8M', label: 'Full HD 1080p' },
    '1440p': { width: 2560, height: 1440, bitrate: '16M', label: 'Quad HD 1440p' },
    '4K': { width: 3840, height: 2160, bitrate: '35M', label: 'Ultra HD 4K' },
    '8K': { width: 7680, height: 4320, bitrate: '100M', label: 'Ultra HD 8K' }
  };

  async initialize() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-web-security',
          '--allow-running-insecure-content',
          '--enable-gpu',
          '--force-gpu-mem-available-mb=2048',
          '--enable-webgl',
          '--enable-accelerated-2d-canvas',
          '--enable-features=VaapiVideoDecoder',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding'
        ]
      });
    }
  }

  async renderUltraHD(options: UltraHDRenderOptions): Promise<{
    frames: string[];
    thumbnail: string;
    metadata: any;
  }> {
    await this.initialize();
    if (!this.browser) throw new Error('Browser not initialized');

    const resolution = this.RESOLUTIONS[options.resolution];
    const page = await this.browser.newPage();
    
    try {
      // Configure page for high-quality rendering
      await page.setViewport({
        width: resolution.width,
        height: resolution.height,
        deviceScaleFactor: options.resolution === '4K' ? 2 : options.resolution === '8K' ? 4 : 1,
        hasTouch: false,
        isMobile: false
      });

      // Set color profile and HDR if supported
      if (options.hdr) {
        await page.evaluateOnNewDocument(() => {
          Object.defineProperty(window.screen, 'colorDepth', { value: 30 });
          Object.defineProperty(window.screen, 'pixelDepth', { value: 30 });
        });
      }

      // Generate enhanced HTML template
      const html = await this.generateEnhancedHTML(options, resolution);
      
      // Set content with optimized loading
      await page.setContent(html, { 
        waitUntil: 'networkidle0',
        timeout: 30000 
      });
      
      // Wait for effect initialization and stabilization
      await page.waitForTimeout(3000);

      // Pre-warm GPU and shaders
      await this.preWarmRendering(page);

      // Capture ultra-high quality frames
      const frames: string[] = [];
      const totalFrames = Math.floor(options.duration * options.frameRate);
      const metadata: any = {
        resolution: options.resolution,
        totalFrames,
        colorSpace: options.colorSpace,
        hdr: options.hdr,
        renderTime: Date.now()
      };
      
      for (let i = 0; i < totalFrames; i++) {
        const timestamp = (i / options.frameRate) * 1000;
        
        // Update animation time with precise timing
        await page.evaluate((time: number) => {
          if ((window as any).updateEffectTime) {
            (window as any).updateEffectTime(time);
          }
          // Force repaint for smooth animation
          if ((window as any).requestAnimationFrame) {
            (window as any).requestAnimationFrame(() => {});
          }
        }, timestamp);

        // Precise frame timing
        await page.waitForTimeout(Math.max(1, 1000 / options.frameRate));

        // Apply post-effects in real-time
        if (options.postEffects.motionBlur && i > 0) {
          await this.applyMotionBlur(page, i, options.frameRate);
        }

        // Capture frame with maximum quality
        const screenshot = await page.screenshot({
          type: 'png',
          fullPage: false,
          optimizeForSpeed: false,
          captureBeyondViewport: false,
          clip: {
            x: 0,
            y: 0,
            width: resolution.width,
            height: resolution.height
          }
        });

        const frameFilename = path.join(
          options.outputPath, 
          `frame_${i.toString().padStart(8, '0')}.png`
        );
        await fs.writeFile(frameFilename, screenshot);
        frames.push(frameFilename);

        // Progress callback could go here
        if (i % Math.floor(totalFrames / 10) === 0) {
          console.log(`Ultra-HD Rendering Progress: ${Math.round((i / totalFrames) * 100)}%`);
        }
      }

      // Capture ultra-high quality thumbnail
      const thumbnail = await this.captureUltraHDThumbnail(page, options, resolution);

      // Apply post-processing to all frames if needed
      if (this.needsPostProcessing(options.postEffects)) {
        await this.applyBatchPostProcessing(frames, options.postEffects);
      }

      return { frames, thumbnail, metadata };
    } finally {
      await page.close();
    }
  }

  private async generateEnhancedHTML(options: UltraHDRenderOptions, resolution: Resolution): Promise<string> {
    const effectCode = await fs.readFile(options.effectPath, 'utf-8');
    const template = this.getEnhancedTemplate(options.template, resolution);
    
    return template
      .replace('{{EFFECT_CODE}}', effectCode)
      .replace('{{WIDTH}}', resolution.width.toString())
      .replace('{{HEIGHT}}', resolution.height.toString())
      .replace('{{COLOR_SPACE}}', this.getColorSpaceCSS(options.colorSpace))
      .replace('{{HDR_SETTINGS}}', options.hdr ? this.getHDRCSS() : '')
      .replace('{{WATERMARK}}', this.generateDynamicWatermarkCSS(options.watermark))
      .replace('{{POST_EFFECTS}}', this.generatePostEffectsCSS(options.postEffects));
  }

  private getEnhancedTemplate(type: string, resolution: Resolution): string {
    const baseStyles = `
      html, body {
        margin: 0;
        padding: 0;
        width: ${resolution.width}px;
        height: ${resolution.height}px;
        overflow: hidden;
        background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        image-rendering: -webkit-optimize-contrast;
        image-rendering: -moz-crisp-edges;
        image-rendering: pixelated;
        {{COLOR_SPACE}}
        {{HDR_SETTINGS}}
      }
      
      canvas {
        image-rendering: -webkit-optimize-contrast;
        image-rendering: -moz-crisp-edges;
        image-rendering: pixelated;
      }
      
      * {
        box-sizing: border-box;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      
      {{POST_EFFECTS}}
      {{WATERMARK}}
    `;

    const templates = {
      particle: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=${resolution.width}, height=${resolution.height}">
          <style>${baseStyles}</style>
        </head>
        <body>
          <div id="effect-container"></div>
          <script>
            // Ultra-HD particle system optimizations
            window.ULTRA_HD_MODE = true;
            window.RESOLUTION_SCALE = ${resolution.width / 1920};
            window.updateEffectTime = function(time) {
              // Override in effect code for time-based animation
            };
            {{EFFECT_CODE}}
          </script>
        </body>
        </html>
      `,
      
      '3d': `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=${resolution.width}, height=${resolution.height}">
          <script src="https://unpkg.com/three@0.157.0/build/three.min.js"></script>
          <style>${baseStyles}</style>
        </head>
        <body>
          <div id="effect-container"></div>
          <script>
            // Ultra-HD 3D optimizations
            window.ULTRA_HD_MODE = true;
            window.PIXEL_RATIO = ${resolution.width >= 3840 ? 2 : 1};
            window.ANTIALIAS = true;
            {{EFFECT_CODE}}
          </script>
        </body>
        </html>
      `,
      
      ui: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=${resolution.width}, height=${resolution.height}">
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            ${baseStyles}
            body { background: #f8fafc; }
          </style>
        </head>
        <body>
          <div id="effect-container" class="w-full h-full flex items-center justify-center">
            <!-- UI elements will be injected here -->
          </div>
          <script>
            window.ULTRA_HD_MODE = true;
            {{EFFECT_CODE}}
          </script>
        </body>
        </html>
      `
    };

    return templates[type as keyof typeof templates] || templates.particle;
  }

  private getColorSpaceCSS(colorSpace: string): string {
    const colorSpaces = {
      'sRGB': 'color-profile: sRGB;',
      'DCI-P3': 'color-profile: display-p3;',
      'rec2020': 'color-profile: rec2020;'
    };
    return colorSpaces[colorSpace as keyof typeof colorSpaces] || '';
  }

  private getHDRCSS(): string {
    return `
      @media (dynamic-range: high) {
        body {
          color-gamut: p3;
          background: color(display-p3 0.04 0.04 0.04);
        }
      }
    `;
  }

  private generateDynamicWatermarkCSS(watermark?: UltraHDRenderOptions['watermark']): string {
    if (!watermark) return '';
    
    const positions = {
      'top-left': 'top: 40px; left: 40px;',
      'top-right': 'top: 40px; right: 40px;',
      'bottom-left': 'bottom: 40px; left: 40px;',
      'bottom-right': 'bottom: 40px; right: 40px;',
      'center': 'top: 50%; left: 50%; transform: translate(-50%, -50%);'
    };

    const animations = {
      'glow-pulse': `
        @keyframes glowPulse {
          0%, 100% { filter: drop-shadow(0 0 20px currentColor); }
          50% { filter: drop-shadow(0 0 40px currentColor) brightness(1.2); }
        }
        animation: glowPulse 3s ease-in-out infinite;
      `,
      'fade': `
        @keyframes fadeInOut {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        animation: fadeInOut 2s ease-in-out infinite;
      `,
      'slide': `
        @keyframes slideIn {
          0% { transform: translateX(-100%); opacity: 0; }
          100% { transform: translateX(0); opacity: 0.7; }
        }
        animation: slideIn 1s ease-out forwards;
      `
    };

    return `
      .watermark {
        position: absolute;
        ${positions[watermark.position as keyof typeof positions] || positions['bottom-right']}
        z-index: 10000;
        font-size: clamp(14px, 2vw, 24px);
        font-weight: 600;
        opacity: ${watermark.opacity};
        pointer-events: none;
        mix-blend-mode: screen;
        ${watermark.animation ? animations[watermark.animation as keyof typeof animations] || '' : ''}
      }
      
      ${watermark.type === 'text' ? `
        .watermark::after {
          content: "${watermark.content}";
          background: linear-gradient(45deg, #00FFFF, #8B5CF6, #FF1493);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      ` : ''}
      
      ${watermark.type === 'logo' ? `
        .watermark {
          width: 120px;
          height: 40px;
          background: url('${watermark.content}') center/contain no-repeat;
        }
      ` : ''}
    `;
  }

  private generatePostEffectsCSS(postEffects: UltraHDRenderOptions['postEffects']): string {
    let css = '';
    
    if (postEffects.antiAliasing !== 'none') {
      css += `
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        canvas {
          image-rendering: -webkit-optimize-contrast;
        }
      `;
    }

    if (postEffects.colorGrading !== 'none') {
      const gradings = {
        'cinematic': 'filter: contrast(1.1) saturate(1.2) sepia(0.1);',
        'vibrant': 'filter: contrast(1.2) saturate(1.4) brightness(1.05);',
        'professional': 'filter: contrast(1.05) saturate(0.95) brightness(1.02);'
      };
      
      css += `
        #effect-container {
          ${gradings[postEffects.colorGrading as keyof typeof gradings] || ''}
        }
      `;
    }

    if (postEffects.sharpening > 0) {
      css += `
        #effect-container {
          filter: contrast(${1 + postEffects.sharpening / 200}) ${css.includes('filter:') ? '' : 'filter:'};
        }
      `;
    }

    return css;
  }

  private async preWarmRendering(page: puppeteer.Page): Promise<void> {
    await page.evaluate(() => {
      // Pre-warm WebGL context
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) {
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      
      // Pre-compile common shaders if THREE.js is available
      if ((window as any).THREE) {
        const renderer = new (window as any).THREE.WebGLRenderer();
        renderer.compile = true;
      }
    });
  }

  private async applyMotionBlur(page: puppeteer.Page, frameIndex: number, frameRate: number): Promise<void> {
    await page.evaluate((frame: number, fps: number) => {
      const blur = Math.min(5, frame / fps);
      const container = document.getElementById('effect-container');
      if (container) {
        container.style.filter = `motion-blur(${blur}px)`;
      }
    }, frameIndex, frameRate);
  }

  private async captureUltraHDThumbnail(
    page: puppeteer.Page, 
    options: UltraHDRenderOptions, 
    resolution: Resolution
  ): Promise<string> {
    // Wait for best moment (25% into animation)
    const bestMoment = options.duration * 0.25 * 1000;
    await page.evaluate((time: number) => {
      if ((window as any).updateEffectTime) {
        (window as any).updateEffectTime(time);
      }
    }, bestMoment);

    await page.waitForTimeout(500);

    const thumbnail = await page.screenshot({
      type: 'png',
      quality: 100,
      fullPage: false,
      optimizeForSpeed: false
    });
    
    const thumbnailPath = path.join(options.outputPath, 'thumbnail_uhd.png');
    await fs.writeFile(thumbnailPath, thumbnail);
    
    return thumbnailPath;
  }

  private needsPostProcessing(postEffects: UltraHDRenderOptions['postEffects']): boolean {
    return postEffects.noiseReduction || 
           postEffects.sharpening > 0 || 
           postEffects.colorGrading !== 'none';
  }

  private async applyBatchPostProcessing(
    frames: string[], 
    postEffects: UltraHDRenderOptions['postEffects']
  ): Promise<void> {
    // This would integrate with image processing libraries
    // For now, we log the intent
    console.log(`Applying post-processing to ${frames.length} frames:`, {
      noiseReduction: postEffects.noiseReduction,
      sharpening: postEffects.sharpening,
      colorGrading: postEffects.colorGrading
    });
  }

  async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

export const ultraHDRenderer = new UltraHDRenderer();