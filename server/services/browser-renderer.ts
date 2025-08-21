import * as puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';

export interface RenderOptions {
  width: number;
  height: number;
  duration: number; // in seconds
  frameRate: number;
  template: string;
  effectPath: string;
  outputPath: string;
  watermark?: {
    text: string;
    style: string;
    position: string;
    opacity: number;
  };
}

export class BrowserRenderer {
  private browser: puppeteer.Browser | null = null;

  async initialize() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-web-security',
          '--allow-running-insecure-content'
        ]
      });
    }
  }

  async renderEffect(options: RenderOptions): Promise<string[]> {
    await this.initialize();
    if (!this.browser) throw new Error('Browser not initialized');

    const page = await this.browser.newPage();
    
    try {
      // Set viewport
      await page.setViewport({
        width: options.width,
        height: options.height,
        deviceScaleFactor: 1
      });

      // Generate HTML template
      const html = await this.generateHTML(options);
      
      // Set content and wait for effect to load
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      // Wait for effect initialization
      await page.waitForTimeout(2000);

      // Capture frames for video
      const frames: string[] = [];
      const totalFrames = Math.floor(options.duration * options.frameRate);
      
      for (let i = 0; i < totalFrames; i++) {
        const timestamp = (i / options.frameRate) * 1000;
        
        // Update animation time if supported
        await page.evaluate((time: number) => {
          if ((window as any).updateEffectTime) {
            (window as any).updateEffectTime(time);
          }
        }, timestamp);

        // Small delay for frame update
        await page.waitForTimeout(1000 / options.frameRate);

        // Capture screenshot
        const screenshot = await page.screenshot({
          type: 'png',
          fullPage: false
        });

        const frameFilename = path.join(options.outputPath, `frame_${i.toString().padStart(6, '0')}.png`);
        await fs.writeFile(frameFilename, screenshot);
        frames.push(frameFilename);
      }

      // Also capture a high-quality thumbnail
      const thumbnail = await page.screenshot({
        type: 'png',
        quality: 100
      });
      
      const thumbnailPath = path.join(options.outputPath, 'thumbnail.png');
      await fs.writeFile(thumbnailPath, thumbnail);

      return frames;
    } finally {
      await page.close();
    }
  }

  private async generateHTML(options: RenderOptions): Promise<string> {
    const effectCode = await fs.readFile(options.effectPath, 'utf-8');
    const template = this.getTemplate(options.template);
    
    return template
      .replace('{{EFFECT_CODE}}', effectCode)
      .replace('{{WIDTH}}', options.width.toString())
      .replace('{{HEIGHT}}', options.height.toString())
      .replace('{{WATERMARK}}', this.generateWatermarkCSS(options.watermark));
  }

  private getTemplate(type: string): string {
    const templates = {
      particle: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { 
              margin: 0; 
              background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
              overflow: hidden;
              font-family: 'Inter', sans-serif;
            }
            canvas { 
              display: block; 
              width: {{WIDTH}}px; 
              height: {{HEIGHT}}px; 
            }
            {{WATERMARK}}
          </style>
        </head>
        <body>
          <div id="effect-container"></div>
          <script>
            window.updateEffectTime = function(time) {
              // Override this in effect code if time-based animation is supported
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
          <script src="https://unpkg.com/three@0.157.0/build/three.min.js"></script>
          <style>
            body { 
              margin: 0; 
              background: linear-gradient(45deg, #0c0c0c 0%, #2d1b3d 50%, #1e3a5f 100%);
              overflow: hidden;
            }
            canvas { 
              display: block; 
              width: {{WIDTH}}px; 
              height: {{HEIGHT}}px; 
            }
            {{WATERMARK}}
          </style>
        </head>
        <body>
          <div id="effect-container"></div>
          <script>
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
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            body { 
              margin: 0; 
              background: #f8fafc;
              font-family: 'Inter', sans-serif;
              width: {{WIDTH}}px; 
              height: {{HEIGHT}}px;
            }
            {{WATERMARK}}
          </style>
        </head>
        <body>
          <div id="effect-container" class="w-full h-full flex items-center justify-center">
            <!-- UI context will be injected here -->
          </div>
          <script>
            {{EFFECT_CODE}}
          </script>
        </body>
        </html>
      `,
      
      transition: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { 
              margin: 0; 
              background: linear-gradient(to right, #667eea 0%, #764ba2 100%);
              overflow: hidden;
              font-family: 'Inter', sans-serif;
              width: {{WIDTH}}px; 
              height: {{HEIGHT}}px;
            }
            {{WATERMARK}}
          </style>
        </head>
        <body>
          <div id="effect-container"></div>
          <script>
            {{EFFECT_CODE}}
          </script>
        </body>
        </html>
      `
    };

    return templates[type as keyof typeof templates] || templates.particle;
  }

  private generateWatermarkCSS(watermark?: RenderOptions['watermark']): string {
    if (!watermark) return '';
    
    const positions = {
      'top-left': 'top: 20px; left: 20px;',
      'top-right': 'top: 20px; right: 20px;',
      'bottom-left': 'bottom: 20px; left: 20px;',
      'bottom-right': 'bottom: 20px; right: 20px;',
      'center': 'top: 50%; left: 50%; transform: translate(-50%, -50%);'
    };

    const styles = {
      quantum: `
        background: linear-gradient(45deg, #00FFFF, #8B5CF6, #FF1493);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
      `,
      neon: `
        color: #00FFFF;
        text-shadow: 0 0 10px #00FFFF, 0 0 20px #00FFFF, 0 0 30px #00FFFF;
      `,
      glass: `
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        padding: 8px 16px;
        border-radius: 8px;
        color: white;
      `,
      minimal: `
        color: rgba(255, 255, 255, 0.8);
        font-weight: 300;
      `,
      corporate: `
        color: #333;
        background: rgba(255, 255, 255, 0.9);
        padding: 4px 12px;
        border-radius: 4px;
      `,
      artistic: `
        color: #FF1493;
        font-style: italic;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
      `
    };

    return `
      .watermark {
        position: absolute;
        ${positions[watermark.position as keyof typeof positions] || positions['bottom-right']}
        z-index: 1000;
        font-size: 14px;
        font-weight: 500;
        opacity: ${watermark.opacity};
        pointer-events: none;
        ${styles[watermark.style as keyof typeof styles] || styles.quantum}
      }
      .watermark::after {
        content: "${watermark.text}";
      }
    `;
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

export const browserRenderer = new BrowserRenderer();
