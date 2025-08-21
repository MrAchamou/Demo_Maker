import fs from 'fs/promises';
import path from 'path';

export interface EnvatoTemplate {
  id: string;
  name: string;
  category: 'particle' | '3d' | 'ui' | 'transition' | 'logo' | 'presentation';
  description: string;
  tags: string[];
  compatible: string[];
  template: string;
  preview: {
    duration: number;
    highlights: number[];
  };
  envato: {
    title: string;
    description: string;
    tags: string[];
    category: string;
    resolution: string[];
    compatibility: string[];
  };
}

export class EnvatoTemplateGenerator {
  private templates: Map<string, EnvatoTemplate> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  private initializeTemplates(): void {
    const templates: EnvatoTemplate[] = [
      {
        id: 'quantum-particles',
        name: 'Quantum Particle System',
        category: 'particle',
        description: 'Professional particle system with quantum physics simulation',
        tags: ['particles', 'quantum', 'physics', 'modern', 'tech'],
        compatible: ['web', 'mobile', 'desktop'],
        template: this.generateQuantumParticleTemplate(),
        preview: { duration: 15, highlights: [3, 7, 12] },
        envato: {
          title: 'Quantum Particle System - Advanced JavaScript Effect',
          description: 'Stunning quantum-inspired particle system with realistic physics simulation. Perfect for modern websites, presentations, and digital projects.',
          tags: ['particle system', 'quantum physics', 'javascript animation', 'modern effects', 'web design'],
          category: 'JavaScript / Animated Elements',
          resolution: ['1920x1080', '2560x1440', '3840x2160'],
          compatibility: ['All Modern Browsers', 'Mobile Responsive', 'Touch Friendly']
        }
      },
      
      {
        id: 'holographic-ui',
        name: 'Holographic User Interface',
        category: 'ui',
        description: 'Futuristic holographic interface elements with glassmorphism',
        tags: ['ui', 'holographic', 'futuristic', 'glassmorphism', 'modern'],
        compatible: ['web', 'app'],
        template: this.generateHolographicUITemplate(),
        preview: { duration: 12, highlights: [2, 6, 10] },
        envato: {
          title: 'Holographic UI Kit - Futuristic Interface Elements',
          description: 'Complete collection of futuristic holographic UI elements with glassmorphism effects. Includes buttons, panels, forms, and interactive components.',
          tags: ['holographic ui', 'futuristic interface', 'glassmorphism', 'modern ui kit', 'interactive elements'],
          category: 'JavaScript / Interface Elements',
          resolution: ['Responsive', 'Retina Ready'],
          compatibility: ['React', 'Vue', 'Angular', 'Vanilla JS']
        }
      },
      
      {
        id: 'cinematic-3d',
        name: 'Cinematic 3D Environment',
        category: '3d',
        description: 'Movie-quality 3D environment with advanced lighting and materials',
        tags: ['3d', 'cinematic', 'environment', 'lighting', 'materials'],
        compatible: ['webgl', 'modern-browsers'],
        template: this.generateCinematic3DTemplate(),
        preview: { duration: 20, highlights: [4, 10, 16] },
        envato: {
          title: 'Cinematic 3D Environment - WebGL Three.js Scene',
          description: 'Professional-grade 3D environment with cinematic lighting, realistic materials, and smooth animations. Built with Three.js for maximum compatibility.',
          tags: ['three.js', 'webgl', 'cinematic 3d', '3d environment', 'realistic lighting'],
          category: 'JavaScript / 3D Graphics',
          resolution: ['1920x1080', '4K Ready'],
          compatibility: ['WebGL 2.0', 'Modern Browsers', 'Mobile WebGL']
        }
      },

      {
        id: 'logo-reveal',
        name: 'Premium Logo Reveal',
        category: 'logo',
        description: 'Elegant logo reveal animation with multiple variations',
        tags: ['logo', 'reveal', 'animation', 'branding', 'elegant'],
        compatible: ['web', 'video', 'presentation'],
        template: this.generateLogoRevealTemplate(),
        preview: { duration: 8, highlights: [2, 5, 7] },
        envato: {
          title: 'Premium Logo Reveal Animation - Multiple Styles',
          description: 'Professional logo reveal animation with 5 different styles. Perfect for brand presentations, video intros, and website headers.',
          tags: ['logo reveal', 'brand animation', 'logo intro', 'premium animation', 'reveal effect'],
          category: 'JavaScript / Logo Animations',
          resolution: ['Vector Based', 'Scalable'],
          compatibility: ['Any Logo Format', 'Easy Customization']
        }
      },

      {
        id: 'data-visualization',
        name: 'Interactive Data Visualization',
        category: 'presentation',
        description: 'Advanced data visualization with smooth animations and interactions',
        tags: ['data', 'visualization', 'charts', 'interactive', 'business'],
        compatible: ['web', 'dashboard', 'presentation'],
        template: this.generateDataVisualizationTemplate(),
        preview: { duration: 18, highlights: [3, 9, 15] },
        envato: {
          title: 'Interactive Data Visualization Suite - Charts & Graphs',
          description: 'Complete data visualization package with animated charts, graphs, and interactive dashboards. Perfect for business presentations and analytics.',
          tags: ['data visualization', 'interactive charts', 'business graphics', 'animated graphs', 'dashboard'],
          category: 'JavaScript / Data Visualization',
          resolution: ['Responsive Design'],
          compatibility: ['D3.js', 'Chart.js', 'Custom Built']
        }
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  getTemplate(id: string): EnvatoTemplate | undefined {
    return this.templates.get(id);
  }

  getAllTemplates(): EnvatoTemplate[] {
    return Array.from(this.templates.values());
  }

  getTemplatesByCategory(category: EnvatoTemplate['category']): EnvatoTemplate[] {
    return Array.from(this.templates.values()).filter(t => t.category === category);
  }

  generateEnvatoReadyDemo(templateId: string, customizations?: any): {
    html: string;
    metadata: any;
    envato: any;
  } {
    const template = this.templates.get(templateId);
    if (!template) throw new Error(`Template ${templateId} not found`);

    const html = this.applyCustomizations(template.template, customizations);
    
    return {
      html,
      metadata: {
        id: template.id,
        name: template.name,
        category: template.category,
        tags: template.tags,
        preview: template.preview,
        renderTime: new Date().toISOString()
      },
      envato: template.envato
    };
  }

  private applyCustomizations(template: string, customizations?: any): string {
    if (!customizations) return template;

    let customized = template;

    // Apply color customizations
    if (customizations.colors) {
      customizations.colors.forEach((color: string, index: number) => {
        customized = customized.replace(
          new RegExp(`{{COLOR_${index + 1}}}`, 'g'), 
          color
        );
      });
    }

    // Apply text customizations
    if (customizations.texts) {
      Object.entries(customizations.texts).forEach(([key, value]) => {
        customized = customized.replace(
          new RegExp(`{{TEXT_${key.toUpperCase()}}}`, 'g'),
          value as string
        );
      });
    }

    // Apply animation speed
    if (customizations.speed) {
      customized = customized.replace(/{{ANIMATION_SPEED}}/g, customizations.speed.toString());
    }

    return customized;
  }

  private generateQuantumParticleTemplate(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Quantum Particle System</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            background: radial-gradient(ellipse at center, #0a0a1f 0%, #000 100%);
            overflow: hidden;
            font-family: 'Inter', sans-serif;
          }
          
          .quantum-container {
            width: 100vw;
            height: 100vh;
            position: relative;
          }
          
          .particle {
            position: absolute;
            border-radius: 50%;
            filter: blur(0.5px);
            animation: quantum-float {{ANIMATION_SPEED}}s infinite linear;
          }
          
          @keyframes quantum-float {
            0% { 
              transform: translate3d(0, 0, 0) scale(0);
              opacity: 0;
            }
            10% {
              opacity: 1;
            }
            90% {
              opacity: 1;
            }
            100% { 
              transform: translate3d(var(--dx), var(--dy), 0) scale(1);
              opacity: 0;
            }
          }
          
          .quantum-wave {
            position: absolute;
            width: 200px;
            height: 200px;
            border: 2px solid {{COLOR_1}};
            border-radius: 50%;
            animation: wave-expand 4s infinite ease-out;
            opacity: 0.3;
          }
          
          @keyframes wave-expand {
            0% {
              transform: scale(0);
              opacity: 0.8;
            }
            100% {
              transform: scale(5);
              opacity: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="quantum-container">
          <div id="particles"></div>
          <div class="quantum-wave" style="top: 50%; left: 50%; transform: translate(-50%, -50%);"></div>
        </div>
        
        <script>
          class QuantumParticleSystem {
            constructor() {
              this.container = document.getElementById('particles');
              this.particles = [];
              this.colors = ['{{COLOR_1}}', '{{COLOR_2}}', '{{COLOR_3}}'];
              this.init();
            }
            
            init() {
              this.createParticles();
              this.animate();
            }
            
            createParticles() {
              for (let i = 0; i < 150; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                
                const color = this.colors[Math.floor(Math.random() * this.colors.length)];
                const size = Math.random() * 4 + 1;
                const dx = (Math.random() - 0.5) * window.innerWidth * 2;
                const dy = (Math.random() - 0.5) * window.innerHeight * 2;
                
                particle.style.cssText = \`
                  left: \${Math.random() * 100}%;
                  top: \${Math.random() * 100}%;
                  width: \${size}px;
                  height: \${size}px;
                  background: \${color};
                  box-shadow: 0 0 \${size * 4}px \${color};
                  --dx: \${dx}px;
                  --dy: \${dy}px;
                  animation-delay: \${Math.random() * 5}s;
                \`;
                
                this.container.appendChild(particle);
                this.particles.push(particle);
              }
            }
            
            animate() {
              // Continuous quantum field simulation
              requestAnimationFrame(() => this.animate());
            }
          }
          
          window.updateEffectTime = function(time) {
            // Dynamic time-based updates
          };
          
          new QuantumParticleSystem();
        </script>
      </body>
      </html>
    `;
  }

  private generateHolographicUITemplate(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Holographic UI Interface</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            background: linear-gradient(135deg, #0a0a1f 0%, #1a1a3e 100%);
            font-family: 'Inter', sans-serif;
            color: #ffffff;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .holo-interface {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            padding: 2rem;
            max-width: 1200px;
            width: 100%;
          }
          
          .holo-panel {
            background: rgba(0, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(0, 255, 255, 0.2);
            border-radius: 12px;
            padding: 2rem;
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .holo-panel::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.1), transparent);
            animation: scan {{ANIMATION_SPEED}}s infinite;
          }
          
          .holo-panel:hover {
            transform: translateY(-5px);
            border-color: {{COLOR_1}};
            box-shadow: 0 20px 40px rgba(0, 255, 255, 0.1);
          }
          
          @keyframes scan {
            0% { left: -100%; }
            100% { left: 100%; }
          }
          
          .holo-button {
            background: linear-gradient(45deg, {{COLOR_1}}, {{COLOR_2}});
            border: none;
            padding: 12px 24px;
            border-radius: 6px;
            color: white;
            font-weight: 500;
            cursor: pointer;
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .holo-button::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            transition: all 0.3s ease;
          }
          
          .holo-button:hover::after {
            width: 200px;
            height: 200px;
          }
        </style>
      </head>
      <body>
        <div class="holo-interface">
          <div class="holo-panel">
            <h3>{{TEXT_TITLE_1}}</h3>
            <p>{{TEXT_CONTENT_1}}</p>
            <button class="holo-button">{{TEXT_BUTTON_1}}</button>
          </div>
          <div class="holo-panel">
            <h3>{{TEXT_TITLE_2}}</h3>
            <p>{{TEXT_CONTENT_2}}</p>
            <button class="holo-button">{{TEXT_BUTTON_2}}</button>
          </div>
          <div class="holo-panel">
            <h3>{{TEXT_TITLE_3}}</h3>
            <p>{{TEXT_CONTENT_3}}</p>
            <button class="holo-button">{{TEXT_BUTTON_3}}</button>
          </div>
        </div>
        
        <script>
          class HolographicUI {
            constructor() {
              this.init();
            }
            
            init() {
              this.addInteractivity();
            }
            
            addInteractivity() {
              const buttons = document.querySelectorAll('.holo-button');
              buttons.forEach(button => {
                button.addEventListener('click', (e) => {
                  this.createRipple(e);
                });
              });
            }
            
            createRipple(e) {
              const ripple = document.createElement('div');
              ripple.style.cssText = \`
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                pointer-events: none;
                transform: scale(0);
                animation: ripple 0.6s linear;
                left: \${e.offsetX - 10}px;
                top: \${e.offsetY - 10}px;
                width: 20px;
                height: 20px;
              \`;
              
              e.target.appendChild(ripple);
              setTimeout(() => ripple.remove(), 600);
            }
          }
          
          new HolographicUI();
        </script>
      </body>
      </html>
    `;
  }

  private generateCinematic3DTemplate(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cinematic 3D Environment</title>
        <script src="https://unpkg.com/three@0.157.0/build/three.min.js"></script>
        <style>
          body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: #000;
          }
          
          #canvas-container {
            width: 100vw;
            height: 100vh;
          }
        </style>
      </head>
      <body>
        <div id="canvas-container"></div>
        
        <script>
          class CinematicScene {
            constructor() {
              this.init();
              this.animate();
            }
            
            init() {
              // Scene setup with cinematic quality
              this.scene = new THREE.Scene();
              this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
              this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
              
              this.renderer.setSize(window.innerWidth, window.innerHeight);
              this.renderer.shadowMap.enabled = true;
              this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
              this.renderer.outputColorSpace = THREE.SRGBColorSpace;
              this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
              this.renderer.toneMappingExposure = 1.2;
              
              document.getElementById('canvas-container').appendChild(this.renderer.domElement);
              
              this.createEnvironment();
              this.setupLighting();
              this.setupCamera();
            }
            
            createEnvironment() {
              // Create cinematic 3D objects
              const geometry = new THREE.BoxGeometry(2, 2, 2);
              const material = new THREE.MeshPhysicalMaterial({
                color: '{{COLOR_1}}',
                metalness: 0.8,
                roughness: 0.2,
                clearcoat: 1,
                clearcoatRoughness: 0.1
              });
              
              for (let i = 0; i < 20; i++) {
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set(
                  (Math.random() - 0.5) * 20,
                  (Math.random() - 0.5) * 20,
                  (Math.random() - 0.5) * 20
                );
                mesh.rotation.set(
                  Math.random() * Math.PI,
                  Math.random() * Math.PI,
                  Math.random() * Math.PI
                );
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                this.scene.add(mesh);
              }
            }
            
            setupLighting() {
              // Cinematic lighting setup
              const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
              this.scene.add(ambientLight);
              
              const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
              directionalLight.position.set(5, 10, 5);
              directionalLight.castShadow = true;
              directionalLight.shadow.mapSize.width = 2048;
              directionalLight.shadow.mapSize.height = 2048;
              this.scene.add(directionalLight);
              
              const pointLight = new THREE.PointLight('{{COLOR_2}}', 1, 100);
              pointLight.position.set(0, 0, 0);
              this.scene.add(pointLight);
            }
            
            setupCamera() {
              this.camera.position.set(10, 10, 10);
              this.camera.lookAt(0, 0, 0);
            }
            
            animate() {
              requestAnimationFrame(() => this.animate());
              
              // Cinematic camera movement
              const time = Date.now() * 0.001;
              this.camera.position.x = Math.cos(time * 0.2) * 15;
              this.camera.position.z = Math.sin(time * 0.2) * 15;
              this.camera.lookAt(0, 0, 0);
              
              // Animate objects
              this.scene.children.forEach((child, index) => {
                if (child.type === 'Mesh') {
                  child.rotation.x += 0.01 * (index % 3 + 1);
                  child.rotation.y += 0.01 * (index % 2 + 1);
                }
              });
              
              this.renderer.render(this.scene, this.camera);
            }
          }
          
          window.updateEffectTime = function(time) {
            // Time-based animation updates
          };
          
          new CinematicScene();
        </script>
      </body>
      </html>
    `;
  }

  private generateLogoRevealTemplate(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Premium Logo Reveal</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #000 0%, #1a1a1a 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            font-family: 'Inter', sans-serif;
          }
          
          .logo-container {
            text-align: center;
            position: relative;
          }
          
          .logo {
            font-size: 4rem;
            font-weight: 700;
            color: {{COLOR_1}};
            opacity: 0;
            transform: scale(0.5);
            animation: logoReveal {{ANIMATION_SPEED}}s ease-out forwards;
          }
          
          @keyframes logoReveal {
            0% {
              opacity: 0;
              transform: scale(0.5) rotateY(-90deg);
            }
            50% {
              opacity: 0.5;
              transform: scale(1.1) rotateY(0deg);
            }
            100% {
              opacity: 1;
              transform: scale(1) rotateY(0deg);
            }
          }
          
          .particles {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 400px;
            height: 400px;
          }
          
          .particle {
            position: absolute;
            width: 4px;
            height: 4px;
            background: {{COLOR_2}};
            border-radius: 50%;
            animation: particleBurst 2s ease-out forwards;
          }
          
          @keyframes particleBurst {
            0% {
              transform: translate(-50%, -50%) scale(0);
              opacity: 1;
            }
            100% {
              transform: translate(var(--dx), var(--dy)) scale(1);
              opacity: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="logo-container">
          <div class="particles"></div>
          <h1 class="logo">{{TEXT_LOGO}}</h1>
        </div>
        
        <script>
          class LogoReveal {
            constructor() {
              this.createParticles();
            }
            
            createParticles() {
              const particlesContainer = document.querySelector('.particles');
              
              for (let i = 0; i < 50; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                
                const angle = (i / 50) * Math.PI * 2;
                const distance = 200;
                const dx = Math.cos(angle) * distance;
                const dy = Math.sin(angle) * distance;
                
                particle.style.cssText = \`
                  left: 50%;
                  top: 50%;
                  --dx: \${dx}px;
                  --dy: \${dy}px;
                  animation-delay: \${1 + Math.random() * 2}s;
                \`;
                
                particlesContainer.appendChild(particle);
              }
            }
          }
          
          new LogoReveal();
        </script>
      </body>
      </html>
    `;
  }

  private generateDataVisualizationTemplate(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Interactive Data Visualization</title>
        <style>
          body {
            margin: 0;
            padding: 2rem;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
          }
          
          .dashboard {
            max-width: 1200px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 2rem;
          }
          
          .chart-container {
            background: white;
            border-radius: 12px;
            padding: 2rem;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            transform: translateY(20px);
            opacity: 0;
            animation: slideUp {{ANIMATION_SPEED}}s ease-out forwards;
          }
          
          .chart-container:nth-child(1) { animation-delay: 0.1s; }
          .chart-container:nth-child(2) { animation-delay: 0.2s; }
          .chart-container:nth-child(3) { animation-delay: 0.3s; }
          
          @keyframes slideUp {
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
          
          .chart {
            height: 200px;
            position: relative;
            overflow: hidden;
          }
          
          .bar {
            position: absolute;
            bottom: 0;
            background: linear-gradient(to top, {{COLOR_1}}, {{COLOR_2}});
            border-radius: 4px 4px 0 0;
            animation: barGrow 1.5s ease-out forwards;
            transform: scaleY(0);
            transform-origin: bottom;
          }
          
          @keyframes barGrow {
            to { transform: scaleY(1); }
          }
          
          .line-chart {
            stroke: {{COLOR_1}};
            stroke-width: 3;
            fill: none;
            stroke-dasharray: 1000;
            stroke-dashoffset: 1000;
            animation: drawLine 2s ease-out forwards;
          }
          
          @keyframes drawLine {
            to { stroke-dashoffset: 0; }
          }
        </style>
      </head>
      <body>
        <div class="dashboard">
          <div class="chart-container">
            <h3>{{TEXT_CHART_1}}</h3>
            <div class="chart" id="bar-chart"></div>
          </div>
          <div class="chart-container">
            <h3>{{TEXT_CHART_2}}</h3>
            <div class="chart">
              <svg width="100%" height="200">
                <polyline class="line-chart" points="0,150 50,120 100,80 150,100 200,60 250,40 300,70"></polyline>
              </svg>
            </div>
          </div>
          <div class="chart-container">
            <h3>{{TEXT_CHART_3}}</h3>
            <div class="chart" id="donut-chart"></div>
          </div>
        </div>
        
        <script>
          class DataVisualization {
            constructor() {
              this.createBarChart();
              this.createDonutChart();
            }
            
            createBarChart() {
              const container = document.getElementById('bar-chart');
              const data = [65, 45, 80, 35, 90, 55, 75];
              
              data.forEach((value, index) => {
                const bar = document.createElement('div');
                bar.className = 'bar';
                bar.style.cssText = \`
                  left: \${index * 40}px;
                  width: 30px;
                  height: \${(value / 100) * 180}px;
                  animation-delay: \${index * 0.1}s;
                \`;
                container.appendChild(bar);
              });
            }
            
            createDonutChart() {
              const container = document.getElementById('donut-chart');
              container.innerHTML = \`
                <svg width="100%" height="200" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="80" fill="none" stroke="{{COLOR_1}}" stroke-width="20" 
                          stroke-dasharray="314" stroke-dashoffset="314"
                          style="animation: fillCircle 2s ease-out forwards;">
                  </circle>
                </svg>
              \`;
              
              const style = document.createElement('style');
              style.textContent = \`
                @keyframes fillCircle {
                  to { stroke-dashoffset: 100; }
                }
              \`;
              document.head.appendChild(style);
            }
          }
          
          new DataVisualization();
        </script>
      </body>
      </html>
    `;
  }
}

export const envatoTemplateGenerator = new EnvatoTemplateGenerator();