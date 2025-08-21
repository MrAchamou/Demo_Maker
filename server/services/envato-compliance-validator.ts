import fs from 'fs/promises';
import path from 'path';

export interface EnvatoStandards {
  video: {
    minResolution: { width: number; height: number; };
    maxDuration: number;
    requiredFormats: string[];
    requiredCodecs: string[];
    minBitrate: string;
    maxFileSize: number; // MB
  };
  preview: {
    duration: number;
    watermarkRequired: boolean;
    previewPoints: number[];
    thumbnailRequired: boolean;
    thumbnailSize: { width: number; height: number; };
  };
  documentation: {
    readmeRequired: boolean;
    installationGuide: boolean;
    browserSupport: boolean;
    changelogRequired: boolean;
  };
  metadata: {
    requiredTags: number;
    maxTags: number;
    titleLength: { min: number; max: number; };
    descriptionLength: { min: number; max: number; };
    categoryRequired: boolean;
  };
  licensing: {
    licenseFile: boolean;
    attributionRequired: boolean;
    commercialUse: boolean;
  };
}

export interface ComplianceReport {
  overallScore: number;
  status: 'passed' | 'failed' | 'warning';
  categories: {
    video: ComplianceCategory;
    preview: ComplianceCategory;
    documentation: ComplianceCategory;
    metadata: ComplianceCategory;
    licensing: ComplianceCategory;
  };
  suggestions: ComplianceSuggestion[];
  readyForSubmission: boolean;
}

export interface ComplianceCategory {
  score: number;
  status: 'passed' | 'failed' | 'warning';
  checks: ComplianceCheck[];
}

export interface ComplianceCheck {
  id: string;
  name: string;
  status: 'passed' | 'failed' | 'warning';
  message: string;
  severity: 'critical' | 'important' | 'minor';
  autoFixable: boolean;
}

export interface ComplianceSuggestion {
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
  autoFix?: () => Promise<void>;
}

export interface DemoPackData {
  videoFiles: Array<{ path: string; format: string; size: number; duration: number; resolution: string; }>;
  previewFiles: Array<{ path: string; type: 'video' | 'image'; duration?: number; }>;
  documentation: Array<{ path: string; type: string; }>;
  metadata: {
    title: string;
    description: string;
    tags: string[];
    category: string;
    compatibility: string[];
  };
  sourceFiles: Array<{ path: string; type: string; }>;
}

export class EnvatoComplianceValidator {
  private standards: EnvatoStandards;

  constructor() {
    this.standards = this.initializeEnvatoStandards();
  }

  private initializeEnvatoStandards(): EnvatoStandards {
    return {
      video: {
        minResolution: { width: 1920, height: 1080 },
        maxDuration: 300, // 5 minutes
        requiredFormats: ['mp4'],
        requiredCodecs: ['h264', 'h265'],
        minBitrate: '5M',
        maxFileSize: 500 // 500MB
      },
      preview: {
        duration: 30,
        watermarkRequired: false, // Envato handles watermarks for previews
        previewPoints: [0.1, 0.3, 0.6, 0.9], // Show key moments
        thumbnailRequired: true,
        thumbnailSize: { width: 590, height: 300 }
      },
      documentation: {
        readmeRequired: true,
        installationGuide: true,
        browserSupport: true,
        changelogRequired: false
      },
      metadata: {
        requiredTags: 5,
        maxTags: 15,
        titleLength: { min: 10, max: 100 },
        descriptionLength: { min: 100, max: 2000 },
        categoryRequired: true
      },
      licensing: {
        licenseFile: true,
        attributionRequired: false,
        commercialUse: true
      }
    };
  }

  async validateDemoPack(demoPackData: DemoPackData): Promise<ComplianceReport> {
    const videoCompliance = await this.validateVideo(demoPackData.videoFiles);
    const previewCompliance = await this.validatePreview(demoPackData.previewFiles);
    const documentationCompliance = await this.validateDocumentation(demoPackData.documentation);
    const metadataCompliance = await this.validateMetadata(demoPackData.metadata);
    const licensingCompliance = await this.validateLicensing(demoPackData.sourceFiles);

    const categories = {
      video: videoCompliance,
      preview: previewCompliance,
      documentation: documentationCompliance,
      metadata: metadataCompliance,
      licensing: licensingCompliance
    };

    const overallScore = this.calculateOverallScore(categories);
    const status = this.determineOverallStatus(categories);
    const suggestions = this.generateComplianceSuggestions(categories);
    const readyForSubmission = this.isReadyForSubmission(categories);

    return {
      overallScore,
      status,
      categories,
      suggestions,
      readyForSubmission
    };
  }

  private async validateVideo(videoFiles: DemoPackData['videoFiles']): Promise<ComplianceCategory> {
    const checks: ComplianceCheck[] = [];

    // Check if at least one video file exists
    checks.push({
      id: 'video-exists',
      name: 'Video Files Present',
      status: videoFiles.length > 0 ? 'passed' : 'failed',
      message: videoFiles.length > 0 ? 
        `${videoFiles.length} video file(s) found` : 
        'No video files found. At least one video file is required.',
      severity: 'critical',
      autoFixable: false
    });

    for (const video of videoFiles) {
      // Resolution check
      const [width, height] = video.resolution.split('x').map(Number);
      const resolutionValid = width >= this.standards.video.minResolution.width && 
                             height >= this.standards.video.minResolution.height;
      
      checks.push({
        id: `resolution-${video.path}`,
        name: `Resolution Check - ${path.basename(video.path)}`,
        status: resolutionValid ? 'passed' : 'failed',
        message: resolutionValid ? 
          `Resolution ${video.resolution} meets minimum requirements` :
          `Resolution ${video.resolution} is below minimum ${this.standards.video.minResolution.width}x${this.standards.video.minResolution.height}`,
        severity: 'critical',
        autoFixable: true
      });

      // Duration check
      const durationValid = video.duration <= this.standards.video.maxDuration;
      checks.push({
        id: `duration-${video.path}`,
        name: `Duration Check - ${path.basename(video.path)}`,
        status: durationValid ? 'passed' : 'failed',
        message: durationValid ? 
          `Duration ${video.duration}s is within limits` :
          `Duration ${video.duration}s exceeds maximum ${this.standards.video.maxDuration}s`,
        severity: 'important',
        autoFixable: true
      });

      // File size check
      const sizeValid = video.size <= this.standards.video.maxFileSize * 1024 * 1024;
      checks.push({
        id: `size-${video.path}`,
        name: `File Size Check - ${path.basename(video.path)}`,
        status: sizeValid ? 'passed' : 'warning',
        message: sizeValid ? 
          `File size ${Math.round(video.size / 1024 / 1024)}MB is acceptable` :
          `File size ${Math.round(video.size / 1024 / 1024)}MB may be too large for some users`,
        severity: 'minor',
        autoFixable: true
      });

      // Format check
      const formatValid = this.standards.video.requiredFormats.includes(video.format.toLowerCase());
      checks.push({
        id: `format-${video.path}`,
        name: `Format Check - ${path.basename(video.path)}`,
        status: formatValid ? 'passed' : 'failed',
        message: formatValid ? 
          `Format ${video.format} is supported` :
          `Format ${video.format} is not in required formats: ${this.standards.video.requiredFormats.join(', ')}`,
        severity: 'critical',
        autoFixable: true
      });
    }

    return this.createComplianceCategory(checks);
  }

  private async validatePreview(previewFiles: DemoPackData['previewFiles']): Promise<ComplianceCategory> {
    const checks: ComplianceCheck[] = [];

    // Check if preview files exist
    checks.push({
      id: 'preview-exists',
      name: 'Preview Files Present',
      status: previewFiles.length > 0 ? 'passed' : 'failed',
      message: previewFiles.length > 0 ? 
        `${previewFiles.length} preview file(s) found` : 
        'No preview files found. Preview files help customers understand your product.',
      severity: 'important',
      autoFixable: true
    });

    // Check for thumbnail
    const hasThumbnail = previewFiles.some(file => 
      file.type === 'image' && path.basename(file.path).toLowerCase().includes('thumb')
    );
    
    checks.push({
      id: 'thumbnail-exists',
      name: 'Thumbnail Present',
      status: hasThumbnail ? 'passed' : 'warning',
      message: hasThumbnail ? 
        'Thumbnail image found' : 
        'No thumbnail image found. A thumbnail helps attract customers.',
      severity: 'important',
      autoFixable: true
    });

    // Check preview duration
    const previewVideos = previewFiles.filter(file => file.type === 'video');
    for (const preview of previewVideos) {
      if (preview.duration) {
        const durationValid = preview.duration <= this.standards.preview.duration;
        checks.push({
          id: `preview-duration-${preview.path}`,
          name: `Preview Duration - ${path.basename(preview.path)}`,
          status: durationValid ? 'passed' : 'warning',
          message: durationValid ? 
            `Preview duration ${preview.duration}s is optimal` :
            `Preview duration ${preview.duration}s is longer than recommended ${this.standards.preview.duration}s`,
          severity: 'minor',
          autoFixable: true
        });
      }
    }

    return this.createComplianceCategory(checks);
  }

  private async validateDocumentation(documentation: DemoPackData['documentation']): Promise<ComplianceCategory> {
    const checks: ComplianceCheck[] = [];

    // Check for README
    const hasReadme = documentation.some(doc => 
      path.basename(doc.path).toLowerCase().startsWith('readme')
    );
    
    checks.push({
      id: 'readme-exists',
      name: 'README File Present',
      status: hasReadme ? 'passed' : 'failed',
      message: hasReadme ? 
        'README file found' : 
        'README file is required. It should explain installation and usage.',
      severity: 'critical',
      autoFixable: true
    });

    // Check for installation guide
    const hasInstallGuide = documentation.some(doc => 
      doc.path.toLowerCase().includes('install') || 
      doc.path.toLowerCase().includes('setup')
    );
    
    checks.push({
      id: 'install-guide-exists',
      name: 'Installation Guide Present',
      status: hasInstallGuide ? 'passed' : 'warning',
      message: hasInstallGuide ? 
        'Installation guide found' : 
        'Consider adding an installation/setup guide for users.',
      severity: 'important',
      autoFixable: true
    });

    // Check for browser support documentation
    const hasBrowserSupport = documentation.some(doc => 
      doc.path.toLowerCase().includes('browser') || 
      doc.path.toLowerCase().includes('compatibility')
    );
    
    checks.push({
      id: 'browser-support-exists',
      name: 'Browser Support Documentation',
      status: hasBrowserSupport ? 'passed' : 'warning',
      message: hasBrowserSupport ? 
        'Browser support documentation found' : 
        'Consider documenting browser compatibility requirements.',
      severity: 'minor',
      autoFixable: true
    });

    // Check for license file
    const hasLicense = documentation.some(doc => 
      doc.path.toLowerCase().includes('license')
    );
    
    checks.push({
      id: 'license-exists',
      name: 'License File Present',
      status: hasLicense ? 'passed' : 'warning',
      message: hasLicense ? 
        'License file found' : 
        'Consider including a license file to clarify usage rights.',
      severity: 'important',
      autoFixable: true
    });

    return this.createComplianceCategory(checks);
  }

  private async validateMetadata(metadata: DemoPackData['metadata']): Promise<ComplianceCategory> {
    const checks: ComplianceCheck[] = [];

    // Title length check
    const titleValid = metadata.title.length >= this.standards.metadata.titleLength.min && 
                      metadata.title.length <= this.standards.metadata.titleLength.max;
    
    checks.push({
      id: 'title-length',
      name: 'Title Length',
      status: titleValid ? 'passed' : 'failed',
      message: titleValid ? 
        `Title length (${metadata.title.length}) is optimal` : 
        `Title length (${metadata.title.length}) should be between ${this.standards.metadata.titleLength.min}-${this.standards.metadata.titleLength.max} characters`,
      severity: 'critical',
      autoFixable: false
    });

    // Description length check
    const descriptionValid = metadata.description.length >= this.standards.metadata.descriptionLength.min && 
                            metadata.description.length <= this.standards.metadata.descriptionLength.max;
    
    checks.push({
      id: 'description-length',
      name: 'Description Length',
      status: descriptionValid ? 'passed' : 'failed',
      message: descriptionValid ? 
        `Description length (${metadata.description.length}) is optimal` : 
        `Description length (${metadata.description.length}) should be between ${this.standards.metadata.descriptionLength.min}-${this.standards.metadata.descriptionLength.max} characters`,
      severity: 'critical',
      autoFixable: false
    });

    // Tags count check
    const tagsValid = metadata.tags.length >= this.standards.metadata.requiredTags && 
                     metadata.tags.length <= this.standards.metadata.maxTags;
    
    checks.push({
      id: 'tags-count',
      name: 'Tags Count',
      status: tagsValid ? 'passed' : 'warning',
      message: tagsValid ? 
        `Tag count (${metadata.tags.length}) is optimal` : 
        `Tag count (${metadata.tags.length}) should be between ${this.standards.metadata.requiredTags}-${this.standards.metadata.maxTags}`,
      severity: 'important',
      autoFixable: true
    });

    // Category check
    const categoryValid = metadata.category && metadata.category.trim().length > 0;
    checks.push({
      id: 'category-set',
      name: 'Category Specified',
      status: categoryValid ? 'passed' : 'failed',
      message: categoryValid ? 
        `Category: ${metadata.category}` : 
        'Category is required for proper classification',
      severity: 'critical',
      autoFixable: false
    });

    // Compatibility list check
    const compatibilityValid = metadata.compatibility && metadata.compatibility.length > 0;
    checks.push({
      id: 'compatibility-specified',
      name: 'Compatibility Information',
      status: compatibilityValid ? 'passed' : 'warning',
      message: compatibilityValid ? 
        `Compatibility: ${metadata.compatibility.join(', ')}` : 
        'Consider specifying browser/device compatibility',
      severity: 'minor',
      autoFixable: true
    });

    return this.createComplianceCategory(checks);
  }

  private async validateLicensing(sourceFiles: DemoPackData['sourceFiles']): Promise<ComplianceCategory> {
    const checks: ComplianceCheck[] = [];

    // Check if source files are included
    const hasSourceFiles = sourceFiles.length > 0;
    checks.push({
      id: 'source-files-included',
      name: 'Source Files Included',
      status: hasSourceFiles ? 'passed' : 'failed',
      message: hasSourceFiles ? 
        `${sourceFiles.length} source file(s) included` : 
        'Source files are required for Envato submissions',
      severity: 'critical',
      autoFixable: false
    });

    // Check for JavaScript/CSS files
    const hasWebFiles = sourceFiles.some(file => 
      file.type === 'js' || file.type === 'css' || file.type === 'html'
    );
    
    checks.push({
      id: 'web-files-included',
      name: 'Web Source Files',
      status: hasWebFiles ? 'passed' : 'warning',
      message: hasWebFiles ? 
        'Web source files (JS/CSS/HTML) found' : 
        'Consider including web source files for customization',
      severity: 'important',
      autoFixable: false
    });

    // Check for minified vs unminified versions
    const hasUnminified = sourceFiles.some(file => 
      file.path.includes('.js') && !file.path.includes('.min.js')
    );
    
    checks.push({
      id: 'unminified-sources',
      name: 'Unminified Sources Available',
      status: hasUnminified ? 'passed' : 'warning',
      message: hasUnminified ? 
        'Unminified source files available for customization' : 
        'Consider providing unminified source files',
      severity: 'minor',
      autoFixable: false
    });

    return this.createComplianceCategory(checks);
  }

  private createComplianceCategory(checks: ComplianceCheck[]): ComplianceCategory {
    const totalChecks = checks.length;
    const passedChecks = checks.filter(check => check.status === 'passed').length;
    const failedChecks = checks.filter(check => check.status === 'failed').length;
    const warningChecks = checks.filter(check => check.status === 'warning').length;

    const score = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;
    
    let status: 'passed' | 'failed' | 'warning';
    if (failedChecks > 0) {
      status = 'failed';
    } else if (warningChecks > 0) {
      status = 'warning';
    } else {
      status = 'passed';
    }

    return { score, status, checks };
  }

  private calculateOverallScore(categories: ComplianceReport['categories']): number {
    const weights = {
      video: 0.3,
      preview: 0.2,
      documentation: 0.2,
      metadata: 0.2,
      licensing: 0.1
    };

    let totalScore = 0;
    let totalWeight = 0;

    Object.entries(categories).forEach(([category, data]) => {
      const weight = weights[category as keyof typeof weights];
      totalScore += data.score * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
  }

  private determineOverallStatus(categories: ComplianceReport['categories']): 'passed' | 'failed' | 'warning' {
    const hasFailed = Object.values(categories).some(category => category.status === 'failed');
    const hasWarnings = Object.values(categories).some(category => category.status === 'warning');

    if (hasFailed) return 'failed';
    if (hasWarnings) return 'warning';
    return 'passed';
  }

  private generateComplianceSuggestions(categories: ComplianceReport['categories']): ComplianceSuggestion[] {
    const suggestions: ComplianceSuggestion[] = [];

    Object.entries(categories).forEach(([categoryName, category]) => {
      category.checks.forEach(check => {
        if (check.status === 'failed' || check.status === 'warning') {
          const priority = check.severity === 'critical' ? 'high' : 
                          check.severity === 'important' ? 'medium' : 'low';

          suggestions.push({
            category: categoryName,
            priority,
            title: check.name,
            description: check.message,
            action: this.getActionForCheck(check),
            ...(check.autoFixable && { autoFix: () => this.autoFixCheck(check) })
          });
        }
      });
    });

    return suggestions.sort((a, b) => {
      const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  private getActionForCheck(check: ComplianceCheck): string {
    const actions: Record<string, string> = {
      'video-exists': 'Upload at least one video file demonstrating your effect',
      'resolution-': 'Re-render video at minimum 1920x1080 resolution',
      'duration-': 'Trim video to maximum 5 minutes duration',
      'size-': 'Compress video to reduce file size',
      'format-': 'Convert video to MP4 format with H.264 codec',
      'preview-exists': 'Create preview images or short video clips',
      'thumbnail-exists': 'Design an attractive thumbnail image (590x300px)',
      'preview-duration-': 'Trim preview to 30 seconds or less',
      'readme-exists': 'Create a README file with installation and usage instructions',
      'install-guide-exists': 'Add installation/setup guide to documentation',
      'browser-support-exists': 'Document browser compatibility requirements',
      'license-exists': 'Include appropriate license file',
      'title-length': 'Adjust title to be between 10-100 characters',
      'description-length': 'Expand description to 100-2000 characters',
      'tags-count': 'Add more relevant tags (5-15 tags recommended)',
      'category-set': 'Select appropriate category for your item',
      'compatibility-specified': 'List supported browsers and devices',
      'source-files-included': 'Include all source files (HTML, CSS, JS)',
      'web-files-included': 'Provide web source files for customization',
      'unminified-sources': 'Include unminified source code'
    };

    const matchingAction = Object.entries(actions).find(([key]) => check.id.startsWith(key));
    return matchingAction ? matchingAction[1] : 'Address this compliance issue';
  }

  private async autoFixCheck(check: ComplianceCheck): Promise<void> {
    console.log(`Auto-fixing check: ${check.id}`);
    // Implementation would depend on the specific check
    // This is a placeholder for auto-fix functionality
  }

  private isReadyForSubmission(categories: ComplianceReport['categories']): boolean {
    // Check if all critical issues are resolved
    const criticalIssues = Object.values(categories).some(category =>
      category.checks.some(check => 
        check.status === 'failed' && check.severity === 'critical'
      )
    );

    return !criticalIssues;
  }

  async generateEnvatoReadyPackage(
    demoPackData: DemoPackData,
    outputPath: string
  ): Promise<{
    packagePath: string;
    manifest: any;
    complianceReport: ComplianceReport;
  }> {
    // Validate compliance first
    const complianceReport = await this.validateDemoPack(demoPackData);
    
    if (!complianceReport.readyForSubmission) {
      throw new Error('Demo pack is not ready for Envato submission. Please fix critical issues first.');
    }

    // Create package structure
    const packageDir = path.join(outputPath, 'envato-ready-package');
    await fs.mkdir(packageDir, { recursive: true });

    // Create standard Envato directory structure
    const directories = [
      'Demo',
      'Source Files',
      'Documentation',
      'Preview Images'
    ];

    for (const dir of directories) {
      await fs.mkdir(path.join(packageDir, dir), { recursive: true });
    }

    // Generate README
    const readme = this.generateEnvatoReadme(demoPackData, complianceReport);
    await fs.writeFile(path.join(packageDir, 'Documentation', 'README.txt'), readme);

    // Generate item description
    const itemDescription = this.generateItemDescription(demoPackData);
    await fs.writeFile(path.join(packageDir, 'Documentation', 'Item-Description.txt'), itemDescription);

    // Generate installation guide
    const installGuide = this.generateInstallationGuide(demoPackData);
    await fs.writeFile(path.join(packageDir, 'Documentation', 'Installation-Guide.txt'), installGuide);

    // Generate browser compatibility list
    const browserCompatibility = this.generateBrowserCompatibility(demoPackData);
    await fs.writeFile(path.join(packageDir, 'Documentation', 'Browser-Compatibility.txt'), browserCompatibility);

    // Create manifest
    const manifest = {
      name: demoPackData.metadata.title,
      version: '1.0.0',
      description: demoPackData.metadata.description,
      category: demoPackData.metadata.category,
      tags: demoPackData.metadata.tags,
      compatibility: demoPackData.metadata.compatibility,
      files: {
        demo: demoPackData.videoFiles.map(f => path.basename(f.path)),
        source: demoPackData.sourceFiles.map(f => path.basename(f.path)),
        preview: demoPackData.previewFiles.map(f => path.basename(f.path)),
        documentation: ['README.txt', 'Installation-Guide.txt', 'Browser-Compatibility.txt', 'Item-Description.txt']
      },
      compliance: complianceReport,
      createdAt: new Date().toISOString(),
      envatoReady: true
    };

    await fs.writeFile(
      path.join(packageDir, 'manifest.json'), 
      JSON.stringify(manifest, null, 2)
    );

    return {
      packagePath: packageDir,
      manifest,
      complianceReport
    };
  }

  private generateEnvatoReadme(demoPackData: DemoPackData, complianceReport: ComplianceReport): string {
    return `
${demoPackData.metadata.title}
${'='.repeat(demoPackData.metadata.title.length)}

${demoPackData.metadata.description}

FEATURES
--------
${demoPackData.metadata.tags.map(tag => `• ${tag}`).join('\n')}

INSTALLATION
------------
1. Extract all files from the archive
2. Upload the demo files to your web server
3. Open the HTML file in your browser
4. Customize the effect parameters as needed

BROWSER COMPATIBILITY
---------------------
${demoPackData.metadata.compatibility.join(', ')}

FILES INCLUDED
--------------
• Demo Files: ${demoPackData.videoFiles.length} video demo(s)
• Source Files: ${demoPackData.sourceFiles.length} source file(s)
• Documentation: Installation guide and compatibility information

SUPPORT
-------
For support and questions, please contact us through the item comments.

COMPLIANCE SCORE
---------------
Overall Score: ${complianceReport.overallScore}%
Status: ${complianceReport.status.toUpperCase()}

This package has been validated for Envato marketplace standards.

VERSION HISTORY
---------------
v1.0.0 - Initial release

---
Created with DemoMaker Professional
`.trim();
  }

  private generateItemDescription(demoPackData: DemoPackData): string {
    return `
${demoPackData.metadata.title}

${demoPackData.metadata.description}

Key Features:
${demoPackData.metadata.tags.map(tag => `✓ ${tag}`).join('\n')}

What You Get:
• High-quality demo videos
• Complete source code
• Easy to customize
• Well-documented
• Browser compatible

Perfect for:
• Web developers
• Digital agencies
• Creative professionals
• Anyone looking for ${demoPackData.metadata.category.toLowerCase()} effects

Technical Specifications:
• Format: ${demoPackData.videoFiles.map(v => v.format).join(', ')}
• Resolution: ${demoPackData.videoFiles.map(v => v.resolution).join(', ')}
• Compatibility: ${demoPackData.metadata.compatibility.join(', ')}
• File Size: ${Math.round(demoPackData.videoFiles.reduce((sum, v) => sum + v.size, 0) / 1024 / 1024)}MB

Installation is quick and easy - just follow the included documentation!
`.trim();
  }

  private generateInstallationGuide(demoPackData: DemoPackData): string {
    return `
INSTALLATION GUIDE
==================

Quick Start:
1. Extract all files from the downloaded package
2. Upload the demo files to your web server
3. Open the main HTML file in your web browser
4. The effect should start automatically

Customization:
1. Open the source files in your code editor
2. Modify the configuration parameters
3. Adjust colors, speeds, and other properties
4. Save and refresh to see changes

File Structure:
• Demo/ - Contains the demo videos and previews
• Source Files/ - Contains the customizable source code
• Documentation/ - Contains this guide and other documentation

Browser Requirements:
${demoPackData.metadata.compatibility.map(browser => `• ${browser}`).join('\n')}

Troubleshooting:
• Ensure all files are uploaded to the same directory
• Check browser console for any error messages
• Verify that JavaScript is enabled in your browser
• Test in different browsers if issues persist

Support:
If you encounter any issues, please check the documentation first.
For additional support, contact us through the item page.
`.trim();
  }

  private generateBrowserCompatibility(demoPackData: DemoPackData): string {
    return `
BROWSER COMPATIBILITY
=====================

Supported Browsers:
${demoPackData.metadata.compatibility.map(browser => `✓ ${browser}`).join('\n')}

Minimum Requirements:
• Modern browser with JavaScript enabled
• HTML5 support
• CSS3 support
• WebGL support (for 3D effects)

Performance Notes:
• Best performance on desktop browsers
• Mobile performance may vary
• Hardware acceleration recommended for complex effects

Testing Checklist:
□ Chrome (latest version)
□ Firefox (latest version)  
□ Safari (latest version)
□ Edge (latest version)
□ Mobile browsers (iOS Safari, Chrome Mobile)

Known Limitations:
• Internet Explorer not supported
• Some mobile browsers may have reduced performance
• WebGL effects require compatible graphics hardware

Fallback Options:
• Graceful degradation for unsupported features
• Alternative rendering methods when needed
• Progressive enhancement approach
`.trim();
  }

  getEnvatoStandards(): EnvatoStandards {
    return this.standards;
  }

  updateStandards(partialStandards: Partial<EnvatoStandards>): void {
    this.standards = { ...this.standards, ...partialStandards };
  }
}

export const envatoComplianceValidator = new EnvatoComplianceValidator();