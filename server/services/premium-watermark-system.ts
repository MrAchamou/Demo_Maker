import fs from 'fs/promises';
import path from 'path';

export interface PremiumWatermark {
  id: string;
  type: 'text' | 'logo' | 'animated' | 'signature' | 'brand_kit';
  content: string | Buffer;
  style: 'quantum' | 'neon' | 'glass' | 'minimal' | 'corporate' | 'artistic' | 'cinematic';
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center' | 'floating';
  opacity: number;
  animation: 'none' | 'glow-pulse' | 'fade' | 'slide' | 'rotate' | 'scale' | 'morph';
  size: 'small' | 'medium' | 'large' | 'adaptive';
  colors: string[];
  timing: {
    delay: number;
    duration: number;
    repeat: boolean;
  };
  advanced: {
    blendMode: string;
    shadowEffect: boolean;
    particleTrail: boolean;
    reactToContent: boolean;
  };
}

export interface BrandKit {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string[];
  };
  fonts: {
    primary: string;
    secondary: string;
  };
  logo: {
    text: string;
    image?: Buffer;
    variations: string[];
  };
  signature: string;
  style: 'modern' | 'classic' | 'minimal' | 'bold' | 'elegant';
}

export class PremiumWatermarkSystem {
  private watermarks: Map<string, PremiumWatermark> = new Map();
  private brandKits: Map<string, BrandKit> = new Map();

  constructor() {
    this.initializeDefaults();
  }

  private initializeDefaults(): void {
    // Default premium watermarks
    const defaults: PremiumWatermark[] = [
      {
        id: 'quantum-signature',
        type: 'signature',
        content: 'QUANTUM STUDIOS',
        style: 'quantum',
        position: 'bottom-right',
        opacity: 0.8,
        animation: 'glow-pulse',
        size: 'medium',
        colors: ['#00FFFF', '#8B5CF6', '#FF1493'],
        timing: { delay: 0, duration: 3000, repeat: true },
        advanced: {
          blendMode: 'screen',
          shadowEffect: true,
          particleTrail: true,
          reactToContent: true
        }
      },
      
      {
        id: 'professional-brand',
        type: 'brand_kit',
        content: 'STUDIO NAME',
        style: 'corporate',
        position: 'bottom-left',
        opacity: 0.9,
        animation: 'fade',
        size: 'large',
        colors: ['#2563EB', '#1E40AF'],
        timing: { delay: 500, duration: 2000, repeat: false },
        advanced: {
          blendMode: 'multiply',
          shadowEffect: false,
          particleTrail: false,
          reactToContent: false
        }
      },

      {
        id: 'cinematic-logo',
        type: 'animated',
        content: 'CINEMATIC',
        style: 'cinematic',
        position: 'center',
        opacity: 0.7,
        animation: 'morph',
        size: 'adaptive',
        colors: ['#FFD700', '#FF6B35', '#FF8E53'],
        timing: { delay: 1000, duration: 4000, repeat: true },
        advanced: {
          blendMode: 'overlay',
          shadowEffect: true,
          particleTrail: true,
          reactToContent: true
        }
      }
    ];

    defaults.forEach(watermark => {
      this.watermarks.set(watermark.id, watermark);
    });

    // Initialize default brand kits
    this.initializeDefaultBrandKits();
  }

  private initializeDefaultBrandKits(): void {
    const defaultBrandKits: BrandKit[] = [
      {
        id: 'quantum-studios',
        name: 'Quantum Studios',
        colors: {
          primary: '#00FFFF',
          secondary: '#8B5CF6',
          accent: ['#FF1493', '#00FF7F', '#FFD700']
        },
        fonts: {
          primary: 'Inter',
          secondary: 'Roboto Mono'
        },
        logo: {
          text: 'QUANTUM STUDIOS',
          variations: ['Q', 'QS', 'QUANTUM']
        },
        signature: 'Created with Quantum Studios Technology',
        style: 'modern'
      },
      
      {
        id: 'professional-suite',
        name: 'Professional Suite',
        colors: {
          primary: '#1E40AF',
          secondary: '#0F172A',
          accent: ['#3B82F6', '#6366F1']
        },
        fonts: {
          primary: 'Helvetica Neue',
          secondary: 'Arial'
        },
        logo: {
          text: 'PROFESSIONAL',
          variations: ['PRO', 'PROF', 'PROFESSIONAL']
        },
        signature: 'Professional Grade Content',
        style: 'classic'
      }
    ];

    defaultBrandKits.forEach(kit => {
      this.brandKits.set(kit.id, kit);
    });
  }

  generateWatermarkCSS(watermark: PremiumWatermark, brandKit?: BrandKit): string {
    const resolvedColors = brandKit ? 
      [brandKit.colors.primary, brandKit.colors.secondary, ...brandKit.colors.accent] : 
      watermark.colors;

    const positions = {
      'top-left': 'top: 30px; left: 30px;',
      'top-right': 'top: 30px; right: 30px;',
      'bottom-left': 'bottom: 30px; left: 30px;',
      'bottom-right': 'bottom: 30px; right: 30px;',
      'center': 'top: 50%; left: 50%; transform: translate(-50%, -50%);',
      'floating': 'top: 20%; right: 10%; animation: float 6s ease-in-out infinite;'
    };

    const sizes = {
      'small': { fontSize: '12px', padding: '8px 12px', logoSize: '80px' },
      'medium': { fontSize: '16px', padding: '12px 18px', logoSize: '120px' },
      'large': { fontSize: '20px', padding: '16px 24px', logoSize: '160px' },
      'adaptive': { fontSize: 'clamp(12px, 2vw, 24px)', padding: 'clamp(8px, 1vw, 24px)', logoSize: 'clamp(80px, 8vw, 200px)' }
    };

    const styles = this.generateAdvancedStyles(watermark, resolvedColors);
    const animations = this.generateAdvancedAnimations(watermark);
    const sizeConfig = sizes[watermark.size];

    return `
      .premium-watermark {
        position: absolute;
        ${positions[watermark.position as keyof typeof positions]}
        z-index: 99999;
        font-size: ${sizeConfig.fontSize};
        padding: ${sizeConfig.padding};
        font-weight: 600;
        opacity: ${watermark.opacity};
        pointer-events: none;
        mix-blend-mode: ${watermark.advanced.blendMode};
        font-family: ${brandKit?.fonts.primary || 'Inter'}, sans-serif;
        ${styles}
        ${animations}
        ${watermark.advanced.shadowEffect ? this.generateShadowEffect(resolvedColors[0]) : ''}
      }
      
      ${watermark.advanced.particleTrail ? this.generateParticleTrail(resolvedColors) : ''}
      ${watermark.advanced.reactToContent ? this.generateContentReactive() : ''}
      ${this.generateFloatingAnimation()}
      
      .watermark-content {
        position: relative;
        display: inline-block;
      }
      
      ${watermark.type === 'animated' ? this.generateAnimatedTextEffects(resolvedColors) : ''}
      ${watermark.type === 'signature' ? this.generateSignatureEffects(resolvedColors) : ''}
      ${watermark.type === 'brand_kit' ? this.generateBrandKitEffects(brandKit, resolvedColors) : ''}
    `;
  }

  private generateAdvancedStyles(watermark: PremiumWatermark, colors: string[]): string {
    const styles = {
      quantum: `
        background: linear-gradient(45deg, ${colors.join(', ')});
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        background-size: 200% 200%;
        animation: quantumShift 4s ease-in-out infinite;
      `,
      
      neon: `
        color: ${colors[0]};
        text-shadow: 
          0 0 5px ${colors[0]}, 
          0 0 10px ${colors[0]}, 
          0 0 20px ${colors[0]}, 
          0 0 40px ${colors[0]};
        border: 2px solid ${colors[0]};
        border-radius: 8px;
      `,
      
      glass: `
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 12px;
        color: white;
        box-shadow: 
          0 8px 32px 0 rgba(31, 38, 135, 0.37),
          inset 0 0 0 1px rgba(255, 255, 255, 0.1);
      `,
      
      minimal: `
        color: ${colors[0]};
        font-weight: 300;
        letter-spacing: 2px;
        text-transform: uppercase;
      `,
      
      corporate: `
        background: linear-gradient(135deg, ${colors[0]} 0%, ${colors[1] || colors[0]} 100%);
        color: white;
        border-radius: 6px;
        text-transform: uppercase;
        letter-spacing: 1px;
        font-weight: 700;
      `,
      
      artistic: `
        background: linear-gradient(135deg, ${colors.join(', ')});
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        font-style: italic;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        transform: skew(-5deg);
      `,
      
      cinematic: `
        background: linear-gradient(45deg, 
          ${colors[0]} 0%, 
          ${colors[1] || colors[0]} 50%, 
          ${colors[2] || colors[1] || colors[0]} 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        background-size: 300% 300%;
        animation: cinematicGlow 3s ease-in-out infinite;
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 3px;
      `
    };

    return styles[watermark.style as keyof typeof styles] || styles.quantum;
  }

  private generateAdvancedAnimations(watermark: PremiumWatermark): string {
    const animations = {
      'none': '',
      
      'glow-pulse': `
        animation: glowPulse ${watermark.timing.duration}ms ease-in-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `,
      
      'fade': `
        animation: fadeInOut ${watermark.timing.duration}ms ease-in-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `,
      
      'slide': `
        animation: slideReveal ${watermark.timing.duration}ms ease-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `,
      
      'rotate': `
        animation: rotateReveal ${watermark.timing.duration}ms ease-in-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `,
      
      'scale': `
        animation: scaleReveal ${watermark.timing.duration}ms ease-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `,
      
      'morph': `
        animation: morphTransform ${watermark.timing.duration}ms ease-in-out ${watermark.timing.repeat ? 'infinite' : '1'};
        animation-delay: ${watermark.timing.delay}ms;
      `
    };

    return animations[watermark.animation as keyof typeof animations] || '';
  }

  private generateShadowEffect(color: string): string {
    return `
      filter: drop-shadow(0 4px 8px ${color}33) drop-shadow(0 0 12px ${color}22);
    `;
  }

  private generateParticleTrail(colors: string[]): string {
    return `
      .premium-watermark::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 200px;
        height: 200px;
        background: radial-gradient(circle, ${colors[0]}22 0%, transparent 70%);
        border-radius: 50%;
        transform: translate(-50%, -50%);
        animation: particleTrail 6s linear infinite;
        z-index: -1;
      }
      
      @keyframes particleTrail {
        0%, 100% { 
          transform: translate(-50%, -50%) scale(0);
          opacity: 0;
        }
        50% { 
          transform: translate(-50%, -50%) scale(1);
          opacity: 0.6;
        }
      }
    `;
  }

  private generateContentReactive(): string {
    return `
      @media (hover: hover) {
        .premium-watermark:hover {
          transform: scale(1.05);
          transition: transform 0.3s ease;
        }
      }
      
      @media (prefers-reduced-motion: reduce) {
        .premium-watermark {
          animation: none !important;
        }
      }
    `;
  }

  private generateFloatingAnimation(): string {
    return `
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      
      @keyframes quantumShift {
        0%, 100% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
      }
      
      @keyframes glowPulse {
        0%, 100% { filter: brightness(1) saturate(1); }
        50% { filter: brightness(1.3) saturate(1.5); }
      }
      
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translateY(20px); }
        20%, 80% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-20px); }
      }
      
      @keyframes slideReveal {
        0% { transform: translateX(-100%); opacity: 0; }
        100% { transform: translateX(0); opacity: 1; }
      }
      
      @keyframes rotateReveal {
        0% { transform: rotateY(-90deg) scale(0.5); opacity: 0; }
        100% { transform: rotateY(0deg) scale(1); opacity: 1; }
      }
      
      @keyframes scaleReveal {
        0% { transform: scale(0); opacity: 0; }
        50% { transform: scale(1.2); opacity: 0.8; }
        100% { transform: scale(1); opacity: 1; }
      }
      
      @keyframes morphTransform {
        0%, 100% { border-radius: 4px; }
        25% { border-radius: 50% 10px; }
        50% { border-radius: 10px 50%; }
        75% { border-radius: 50%; }
      }
      
      @keyframes cinematicGlow {
        0%, 100% { 
          background-position: 0% 50%;
          filter: brightness(1) contrast(1);
        }
        50% { 
          background-position: 100% 50%;
          filter: brightness(1.2) contrast(1.1);
        }
      }
    `;
  }

  private generateAnimatedTextEffects(colors: string[]): string {
    return `
      .watermark-content::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(90deg, 
          transparent 0%, 
          ${colors[0]}44 50%, 
          transparent 100%);
        animation: textScan 3s infinite;
      }
      
      @keyframes textScan {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
    `;
  }

  private generateSignatureEffects(colors: string[]): string {
    return `
      .watermark-content {
        position: relative;
        overflow: hidden;
      }
      
      .watermark-content::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        width: 100%;
        height: 2px;
        background: linear-gradient(90deg, transparent, ${colors[0]}, transparent);
        transform: translateY(-50%);
        animation: signatureWrite 2s ease-out forwards;
      }
      
      @keyframes signatureWrite {
        0% { width: 0%; }
        100% { width: 100%; }
      }
    `;
  }

  private generateBrandKitEffects(brandKit?: BrandKit, colors?: string[]): string {
    if (!brandKit) return '';
    
    return `
      .watermark-content {
        background: linear-gradient(135deg, ${brandKit.colors.primary}, ${brandKit.colors.secondary});
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        position: relative;
      }
      
      .watermark-content::after {
        content: "${brandKit.signature}";
        position: absolute;
        top: 100%;
        left: 0;
        font-size: 8px;
        color: ${brandKit.colors.secondary};
        opacity: 0.6;
        white-space: nowrap;
        font-family: ${brandKit.fonts.secondary};
      }
    `;
  }

  createCustomWatermark(config: Partial<PremiumWatermark>): PremiumWatermark {
    const watermark: PremiumWatermark = {
      id: config.id || `custom-${Date.now()}`,
      type: config.type || 'text',
      content: config.content || 'CUSTOM',
      style: config.style || 'quantum',
      position: config.position || 'bottom-right',
      opacity: config.opacity || 0.8,
      animation: config.animation || 'glow-pulse',
      size: config.size || 'medium',
      colors: config.colors || ['#00FFFF', '#8B5CF6'],
      timing: config.timing || { delay: 0, duration: 3000, repeat: true },
      advanced: config.advanced || {
        blendMode: 'screen',
        shadowEffect: true,
        particleTrail: false,
        reactToContent: true
      }
    };

    this.watermarks.set(watermark.id, watermark);
    return watermark;
  }

  createCustomBrandKit(config: Partial<BrandKit>): BrandKit {
    const brandKit: BrandKit = {
      id: config.id || `brand-${Date.now()}`,
      name: config.name || 'Custom Brand',
      colors: config.colors || {
        primary: '#0066CC',
        secondary: '#003366',
        accent: ['#00AAFF', '#0088CC']
      },
      fonts: config.fonts || {
        primary: 'Inter',
        secondary: 'Arial'
      },
      logo: config.logo || {
        text: 'BRAND',
        variations: ['B', 'BRAND']
      },
      signature: config.signature || 'Custom Brand Signature',
      style: config.style || 'modern'
    };

    this.brandKits.set(brandKit.id, brandKit);
    return brandKit;
  }

  getWatermark(id: string): PremiumWatermark | undefined {
    return this.watermarks.get(id);
  }

  getBrandKit(id: string): BrandKit | undefined {
    return this.brandKits.get(id);
  }

  getAllWatermarks(): PremiumWatermark[] {
    return Array.from(this.watermarks.values());
  }

  getAllBrandKits(): BrandKit[] {
    return Array.from(this.brandKits.values());
  }

  generateCompleteWatermark(watermarkId: string, brandKitId?: string): {
    css: string;
    html: string;
  } {
    const watermark = this.watermarks.get(watermarkId);
    if (!watermark) throw new Error(`Watermark ${watermarkId} not found`);

    const brandKit = brandKitId ? this.brandKits.get(brandKitId) : undefined;
    const css = this.generateWatermarkCSS(watermark, brandKit);
    
    const content = watermark.type === 'brand_kit' && brandKit ? 
      brandKit.logo.text : 
      watermark.content as string;

    const html = `
      <div class="premium-watermark">
        <div class="watermark-content">${content}</div>
      </div>
    `;

    return { css, html };
  }
}

export const premiumWatermarkSystem = new PremiumWatermarkSystem();