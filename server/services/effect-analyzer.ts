import fs from 'fs/promises';
import path from 'path';

export interface EffectAnalysis {
  type: 'particle' | '3d' | 'ui' | 'transition' | 'animation' | 'unknown';
  complexity: 'low' | 'medium' | 'high';
  features: string[];
  duration: number; // recommended duration in seconds
  colors: string[];
  technologies: string[];
  renderParams: {
    optimalResolution: string;
    frameRate: number;
    bitrate: string;
  };
}

export class EffectAnalyzer {
  async analyzeEffect(filePath: string, filename: string): Promise<EffectAnalysis> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const ext = path.extname(filename).toLowerCase();
      
      let analysis: EffectAnalysis = {
        type: 'unknown',
        complexity: 'medium',
        features: [],
        duration: 15,
        colors: [],
        technologies: [],
        renderParams: {
          optimalResolution: '1920x1080',
          frameRate: 60,
          bitrate: '8M'
        }
      };

      if (ext === '.js') {
        analysis = this.analyzeJavaScript(content);
      } else if (ext === '.css') {
        analysis = this.analyzeCSS(content);
      } else if (ext === '.json') {
        analysis = this.analyzeJSON(content);
      }

      // Enhance analysis with file-specific insights
      analysis.technologies.push(this.detectTechnologies(content));
      analysis.colors = this.extractColors(content);
      
      return analysis;
    } catch (error) {
      console.error('Error analyzing effect:', error);
      throw new Error('Failed to analyze effect');
    }
  }

  private analyzeJavaScript(content: string): EffectAnalysis {
    const analysis: EffectAnalysis = {
      type: 'unknown',
      complexity: 'medium',
      features: [],
      duration: 15,
      colors: [],
      technologies: [],
      renderParams: {
        optimalResolution: '1920x1080',
        frameRate: 60,
        bitrate: '8M'
      }
    };

    // Detect Three.js and 3D elements
    if (content.includes('THREE.') || content.includes('WebGLRenderer') || content.includes('PerspectiveCamera')) {
      analysis.type = '3d';
      analysis.complexity = 'high';
      analysis.features.push('3D Rendering', 'WebGL');
      analysis.duration = 20;
      analysis.renderParams.bitrate = '12M';
    }
    
    // Detect particle systems
    else if (content.includes('particle') || content.includes('Particle') || 
             content.includes('BufferGeometry') || content.includes('Points')) {
      analysis.type = 'particle';
      analysis.complexity = 'high';
      analysis.features.push('Particle System', 'Dynamic Animation');
      analysis.duration = 18;
      analysis.renderParams.bitrate = '10M';
    }
    
    // Detect UI elements
    else if (content.includes('querySelector') || content.includes('getElementById') ||
             content.includes('addEventListener') || content.includes('classList')) {
      analysis.type = 'ui';
      analysis.complexity = 'medium';
      analysis.features.push('DOM Manipulation', 'Interactive Elements');
      analysis.duration = 12;
    }
    
    // Detect transitions/animations
    else if (content.includes('animation') || content.includes('transition') ||
             content.includes('keyframes') || content.includes('requestAnimationFrame')) {
      analysis.type = 'transition';
      analysis.complexity = 'medium';
      analysis.features.push('CSS Animations', 'Smooth Transitions');
      analysis.duration = 10;
    }

    // Detect Canvas usage
    if (content.includes('canvas') || content.includes('getContext') || content.includes('ctx.')) {
      analysis.features.push('Canvas 2D');
      if (analysis.type === 'unknown') {
        analysis.type = 'animation';
      }
    }

    // Check for advanced features
    if (content.includes('shader') || content.includes('GLSL')) {
      analysis.features.push('Custom Shaders');
      analysis.complexity = 'high';
    }

    if (content.includes('physics') || content.includes('collision')) {
      analysis.features.push('Physics Simulation');
      analysis.complexity = 'high';
    }

    return analysis;
  }

  private analyzeCSS(content: string): EffectAnalysis {
    const analysis: EffectAnalysis = {
      type: 'transition',
      complexity: 'low',
      features: [],
      duration: 8,
      colors: [],
      technologies: ['CSS3'],
      renderParams: {
        optimalResolution: '1920x1080',
        frameRate: 30,
        bitrate: '5M'
      }
    };

    // Check for advanced CSS features
    if (content.includes('@keyframes')) {
      analysis.features.push('CSS Animations');
      analysis.complexity = 'medium';
      analysis.duration = 12;
    }

    if (content.includes('transform3d') || content.includes('perspective')) {
      analysis.features.push('3D Transforms');
      analysis.complexity = 'medium';
    }

    if (content.includes('backdrop-filter') || content.includes('filter:')) {
      analysis.features.push('Visual Filters');
      analysis.complexity = 'medium';
    }

    if (content.includes('clip-path') || content.includes('mask')) {
      analysis.features.push('Advanced Clipping');
      analysis.complexity = 'high';
    }

    return analysis;
  }

  private analyzeJSON(content: string): EffectAnalysis {
    try {
      const config = JSON.parse(content);
      
      return {
        type: config.type || 'animation',
        complexity: config.complexity || 'medium',
        features: config.features || ['Configuration-based'],
        duration: config.duration || 15,
        colors: config.colors || [],
        technologies: ['JSON Config'],
        renderParams: config.renderParams || {
          optimalResolution: '1920x1080',
          frameRate: 60,
          bitrate: '8M'
        }
      };
    } catch {
      return {
        type: 'unknown',
        complexity: 'low',
        features: ['Configuration'],
        duration: 10,
        colors: [],
        technologies: ['JSON'],
        renderParams: {
          optimalResolution: '1920x1080',
          frameRate: 30,
          bitrate: '5M'
        }
      };
    }
  }

  private detectTechnologies(content: string): string {
    const technologies = [];
    
    if (content.includes('React') || content.includes('jsx')) technologies.push('React');
    if (content.includes('Vue') || content.includes('vue')) technologies.push('Vue.js');
    if (content.includes('jQuery') || content.includes('$')) technologies.push('jQuery');
    if (content.includes('gsap') || content.includes('TweenMax')) technologies.push('GSAP');
    if (content.includes('anime') || content.includes('anime.js')) technologies.push('Anime.js');
    if (content.includes('lottie')) technologies.push('Lottie');
    if (content.includes('p5') || content.includes('createCanvas')) technologies.push('p5.js');
    
    return technologies.join(', ') || 'Vanilla JS';
  }

  private extractColors(content: string): string[] {
    const colors = [];
    
    // Extract hex colors
    const hexMatches = content.match(/#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})/g);
    if (hexMatches) colors.push(...hexMatches);
    
    // Extract rgb/rgba colors
    const rgbMatches = content.match(/rgba?\([^)]+\)/g);
    if (rgbMatches) colors.push(...rgbMatches);
    
    // Extract hsl colors
    const hslMatches = content.match(/hsla?\([^)]+\)/g);
    if (hslMatches) colors.push(...hslMatches);
    
    // Remove duplicates
    return Array.from(new Set(colors)).slice(0, 10);
  }
}

export const effectAnalyzer = new EffectAnalyzer();
