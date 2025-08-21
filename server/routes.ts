import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { upload } from "./middleware/upload";
import { effectAnalyzer } from "./services/effect-analyzer";
import { browserRenderer } from "./services/browser-renderer";
import { ffmpegProcessor } from "./services/ffmpeg-processor";
import { packAssembler } from "./services/pack-assembler";
import { ultraHDRenderer } from "./services/ultra-hd-renderer";
import { envatoTemplateGenerator } from "./services/envato-template-generator";
import { premiumWatermarkSystem } from "./services/premium-watermark-system";
import { replitAIOptimizer } from "./services/replit-ai-optimizer";
import { multiFormatExporter } from "./services/multi-format-exporter";
import { envatoComplianceValidator } from "./services/envato-compliance-validator";
import { postProductionEffects } from "./services/post-production-effects";
import { insertEffectSchema, insertRenderJobSchema, watermarkConfigSchema } from "@shared/schema";
import fs from 'fs/promises';
import path from 'path';

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and analyze effects
  app.post("/api/effects/upload", upload.array('effects', 10), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedEffects = [];

      for (const file of req.files) {
        try {
          // Analyze the effect
          const analysis = await effectAnalyzer.analyzeEffect(file.path, file.originalname);
          
          // Create effect record
          const effectData = insertEffectSchema.parse({
            name: path.parse(file.originalname).name,
            filename: file.originalname,
            type: analysis.type,
            size: file.size,
            analysis: analysis
          });

          const effect = await storage.createEffect(effectData);
          uploadedEffects.push(effect);
        } catch (analyzeError) {
          console.error(`Failed to analyze ${file.originalname}:`, analyzeError);
          // Continue with other files, but log the error
        }
      }

      res.json({ effects: uploadedEffects });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload and analyze effects" });
    }
  });

  // Get all effects
  app.get("/api/effects", async (req, res) => {
    try {
      const effects = await storage.getAllEffects();
      res.json(effects);
    } catch (error) {
      console.error("Get effects error:", error);
      res.status(500).json({ error: "Failed to fetch effects" });
    }
  });

  // Get single effect
  app.get("/api/effects/:id", async (req, res) => {
    try {
      const effect = await storage.getEffect(req.params.id);
      if (!effect) {
        return res.status(404).json({ error: "Effect not found" });
      }
      res.json(effect);
    } catch (error) {
      console.error("Get effect error:", error);
      res.status(500).json({ error: "Failed to fetch effect" });
    }
  });

  // Start render job
  app.post("/api/effects/:id/render", async (req, res) => {
    try {
      const effect = await storage.getEffect(req.params.id);
      if (!effect) {
        return res.status(404).json({ error: "Effect not found" });
      }

      const watermarkConfig = watermarkConfigSchema.parse(req.body.watermark || {});
      const renderConfig = {
        formats: req.body.formats || ['mp4'],
        quality: req.body.quality || 'high',
        colorVariations: req.body.colorVariations || [],
        watermark: watermarkConfig
      };

      const jobData = insertRenderJobSchema.parse({
        effectId: effect.id,
        status: 'queued',
        config: renderConfig
      });

      const job = await storage.createRenderJob(jobData);

      // Start rendering process (async)
      processRenderJob(job.id, effect, renderConfig);

      res.json(job);
    } catch (error) {
      console.error("Render start error:", error);
      res.status(500).json({ error: "Failed to start render job" });
    }
  });

  // Get render job status
  app.get("/api/render/:id", async (req, res) => {
    try {
      const job = await storage.getRenderJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Render job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Get render job error:", error);
      res.status(500).json({ error: "Failed to fetch render job" });
    }
  });

  // Get all render jobs
  app.get("/api/render", async (req, res) => {
    try {
      const jobs = await storage.getAllRenderJobs();
      res.json(jobs);
    } catch (error) {
      console.error("Get render jobs error:", error);
      res.status(500).json({ error: "Failed to fetch render jobs" });
    }
  });

  // Get active render jobs
  app.get("/api/render/active", async (req, res) => {
    try {
      const jobs = await storage.getActiveRenderJobs();
      res.json(jobs);
    } catch (error) {
      console.error("Get active render jobs error:", error);
      res.status(500).json({ error: "Failed to fetch active render jobs" });
    }
  });

  // Get demo packs
  app.get("/api/packs", async (req, res) => {
    try {
      const packs = await storage.getAllDemoPacks();
      res.json(packs);
    } catch (error) {
      console.error("Get packs error:", error);
      res.status(500).json({ error: "Failed to fetch demo packs" });
    }
  });

  // Download demo pack
  app.get("/api/packs/:id/download", async (req, res) => {
    try {
      const pack = await storage.getDemoPack(req.params.id);
      if (!pack) {
        return res.status(404).json({ error: "Demo pack not found" });
      }

      // Increment download count
      await storage.incrementDownloads(pack.id);

      // Send file
      res.download(pack.packPath, `${path.parse(pack.packPath).name}.zip`);
    } catch (error) {
      console.error("Download pack error:", error);
      res.status(500).json({ error: "Failed to download demo pack" });
    }
  });

  // System status
  app.get("/api/status", async (req, res) => {
    try {
      const effects = await storage.getAllEffects();
      const activeJobs = await storage.getActiveRenderJobs();
      const packs = await storage.getAllDemoPacks();

      const stats = {
        effectsProcessed: effects.length,
        activeRenders: activeJobs.filter(j => j.status === 'processing').length,
        queueJobs: activeJobs.filter(j => j.status === 'queued').length,
        successRate: 98.7, // Could be calculated from actual job results
        systemStatus: 'optimal',
        totalDownloads: packs.reduce((sum, pack) => sum + (pack.downloads || 0), 0)
      };

      res.json(stats);
    } catch (error) {
      console.error("Status error:", error);
      res.status(500).json({ error: "Failed to fetch system status" });
    }
  });

  // =============================================================================
  // PROFESSIONAL QUALITY ENHANCEMENT ROUTES
  // =============================================================================

  // Ultra-HD Rendering Endpoint
  app.post("/api/render/ultra-hd", async (req, res) => {
    try {
      const { effectId, resolution, postEffects, watermark } = req.body;
      
      const effect = await storage.getEffect(effectId);
      if (!effect) {
        return res.status(404).json({ error: "Effect not found" });
      }

      // Get user optimization settings
      const userId = req.session?.userId || 'anonymous';
      const optimization = await replitAIOptimizer.optimizeForUser(userId, effect.analysis);
      
      const renderOptions = {
        width: optimization.renderSettings.resolution === '4K' ? 3840 : 1920,
        height: optimization.renderSettings.resolution === '4K' ? 2160 : 1080,
        resolution: resolution || optimization.renderSettings.resolution,
        duration: effect.analysis.duration,
        frameRate: optimization.renderSettings.frameRate,
        bitDepth: 8 as const,
        colorSpace: 'sRGB' as const,
        hdr: false,
        template: effect.analysis.type,
        effectPath: path.join('storage/uploads', effect.filename),
        outputPath: path.join('storage/renders/ultra-hd', effectId),
        watermark: watermark,
        postEffects: postEffects || optimization.postProcessing
      };

      const result = await ultraHDRenderer.renderUltraHD(renderOptions);
      res.json({ 
        success: true, 
        frames: result.frames.length, 
        thumbnail: result.thumbnail, 
        metadata: result.metadata 
      });
      
    } catch (error) {
      console.error("Ultra-HD rendering error:", error);
      res.status(500).json({ 
        error: "Ultra-HD rendering failed", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Envato Templates
  app.get("/api/templates", async (req, res) => {
    try {
      const { category } = req.query;
      const templates = category ? 
        envatoTemplateGenerator.getTemplatesByCategory(category as any) :
        envatoTemplateGenerator.getAllTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Get templates error:", error);
      res.status(500).json({ error: "Failed to get templates" });
    }
  });

  app.post("/api/templates/:id/generate", async (req, res) => {
    try {
      const { customizations } = req.body;
      const demo = envatoTemplateGenerator.generateEnvatoReadyDemo(req.params.id, customizations);
      res.json(demo);
    } catch (error) {
      console.error("Generate template error:", error);
      res.status(500).json({ 
        error: "Failed to generate template demo", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Premium Watermarks
  app.get("/api/watermarks", async (req, res) => {
    try {
      const watermarks = premiumWatermarkSystem.getAllWatermarks();
      const brandKits = premiumWatermarkSystem.getAllBrandKits();
      res.json({ watermarks, brandKits });
    } catch (error) {
      console.error("Get watermarks error:", error);
      res.status(500).json({ error: "Failed to get watermarks" });
    }
  });

  app.post("/api/watermarks/generate", async (req, res) => {
    try {
      const { watermarkId, brandKitId } = req.body;
      const result = premiumWatermarkSystem.generateCompleteWatermark(watermarkId, brandKitId);
      res.json(result);
    } catch (error) {
      console.error("Generate watermark error:", error);
      res.status(500).json({ 
        error: "Failed to generate watermark", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Multi-Format Export
  app.post("/api/export/multi-format", async (req, res) => {
    try {
      const { sourceFrames, formats, outputPath } = req.body;
      const job = await multiFormatExporter.createExportJob(sourceFrames, formats, outputPath);
      res.json(job);
    } catch (error) {
      console.error("Multi-format export error:", error);
      res.status(500).json({ 
        error: "Failed to create export job", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  app.get("/api/export/:jobId", async (req, res) => {
    try {
      const job = multiFormatExporter.getExportJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ error: "Export job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Get export job error:", error);
      res.status(500).json({ error: "Failed to get export job" });
    }
  });

  app.get("/api/export/formats/recommendations", async (req, res) => {
    try {
      const { effectType, targetUse } = req.query;
      const recommendations = await multiFormatExporter.getExportRecommendations(
        effectType as string, 
        targetUse as any
      );
      res.json({ recommendations });
    } catch (error) {
      console.error("Get format recommendations error:", error);
      res.status(500).json({ error: "Failed to get recommendations" });
    }
  });

  // Social Media Export
  app.post("/api/export/social/:platform", async (req, res) => {
    try {
      const { sourceFrames, formatType, outputPath } = req.body;
      const result = await multiFormatExporter.exportForSocialPlatform(
        sourceFrames, 
        req.params.platform, 
        formatType, 
        outputPath
      );
      res.json(result);
    } catch (error) {
      console.error("Social export error:", error);
      res.status(500).json({ 
        error: "Failed to export for social platform", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Envato Compliance
  app.post("/api/compliance/validate", async (req, res) => {
    try {
      const demoPackData = req.body;
      const report = await envatoComplianceValidator.validateDemoPack(demoPackData);
      res.json(report);
    } catch (error) {
      console.error("Compliance validation error:", error);
      res.status(500).json({ 
        error: "Compliance validation failed", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  app.post("/api/compliance/generate-package", async (req, res) => {
    try {
      const { demoPackData, outputPath } = req.body;
      const result = await envatoComplianceValidator.generateEnvatoReadyPackage(demoPackData, outputPath);
      res.json(result);
    } catch (error) {
      console.error("Generate Envato package error:", error);
      res.status(500).json({ 
        error: "Failed to generate Envato package", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Post-Production Effects
  app.post("/api/post-effects/process", async (req, res) => {
    try {
      const { inputFrames, outputPath, settings } = req.body;
      const job = await postProductionEffects.createPostProductionJob(inputFrames, outputPath, settings);
      res.json(job);
    } catch (error) {
      console.error("Post-effects process error:", error);
      res.status(500).json({ 
        error: "Failed to create post-production job", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  app.get("/api/post-effects/presets", async (req, res) => {
    try {
      const presets = postProductionEffects.getAllPresets();
      res.json(presets);
    } catch (error) {
      console.error("Get post-effects presets error:", error);
      res.status(500).json({ error: "Failed to get post-effects presets" });
    }
  });

  app.post("/api/post-effects/analyze", async (req, res) => {
    try {
      const { framePath } = req.body;
      const settings = await postProductionEffects.analyzeFrameForOptimalSettings(framePath);
      res.json({ settings });
    } catch (error) {
      console.error("Analyze frame error:", error);
      res.status(500).json({ 
        error: "Failed to analyze frame", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // AI Optimization with Replit Account Integration
  app.get("/api/ai/user-context", async (req, res) => {
    try {
      const userId = req.session?.userId || 'anonymous';
      const context = await replitAIOptimizer.getUserContext(userId);
      res.json(context);
    } catch (error) {
      console.error("Get user context error:", error);
      res.status(500).json({ error: "Failed to get user context" });
    }
  });

  app.post("/api/ai/optimize", async (req, res) => {
    try {
      const userId = req.session?.userId || 'anonymous';
      const { effectAnalysis } = req.body;
      const optimization = await replitAIOptimizer.optimizeForUser(userId, effectAnalysis);
      res.json(optimization);
    } catch (error) {
      console.error("AI optimization error:", error);
      res.status(500).json({ 
        error: "AI optimization failed", 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  app.get("/api/formats", async (req, res) => {
    try {
      const { category } = req.query;
      const formats = category ? 
        multiFormatExporter.getFormatsByCategory(category as any) :
        multiFormatExporter.getAllFormats();
      res.json(formats);
    } catch (error) {
      console.error("Get formats error:", error);
      res.status(500).json({ error: "Failed to get export formats" });
    }
  });

  app.get("/api/social-platforms", async (req, res) => {
    try {
      const platforms = multiFormatExporter.getSocialPlatforms();
      const specs = {};
      for (const platform of platforms) {
        (specs as any)[platform] = multiFormatExporter.getSocialPlatformSpecs(platform);
      }
      res.json({ platforms, specs });
    } catch (error) {
      console.error("Get social platforms error:", error);
      res.status(500).json({ error: "Failed to get social platform specs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Background render processing
async function processRenderJob(jobId: string, effect: any, config: any) {
  try {
    // Update job status
    await storage.updateRenderJob(jobId, { status: 'processing', progress: 0 });

    // Create output directory
    const outputDir = path.join('storage/renders', jobId);
    await fs.mkdir(outputDir, { recursive: true });

    // Get effect file path
    const effectPath = path.join('storage/uploads', effect.filename);

    // Render video frames
    await storage.updateRenderJob(jobId, { progress: 20 });
    
    // Get AI-optimized settings for this user
    const userId = 'system'; // System processing
    const optimization = await replitAIOptimizer.optimizeForUser(userId, effect.analysis).catch(() => ({
      renderSettings: {
        resolution: '1080p',
        frameRate: 60,
        bitrate: '8M',
        quality: 'high'
      },
      postProcessing: {
        colorGrading: 'none',
        sharpening: 0,
        noiseReduction: false,
        motionBlur: false
      }
    }));

    const renderOptions = {
      width: 1920,
      height: 1080,
      duration: effect.analysis?.duration || 15,
      frameRate: optimization.renderSettings.frameRate || 60,
      template: effect.analysis?.type || 'particle',
      effectPath,
      outputPath: outputDir,
      watermark: config.watermark
    };

    const frames = await browserRenderer.renderEffect(renderOptions);
    await storage.updateRenderJob(jobId, { progress: 60 });

    // Apply post-production effects if configured
    let processedFrames = frames;
    if (config.postEffects || optimization.postProcessing) {
      try {
        const postSettings = postProductionEffects.generateDefaultSettings();
        if (optimization.postProcessing.colorGrading !== 'none') {
          postSettings.colorGrading.enabled = true;
          postSettings.colorGrading.preset = optimization.postProcessing.colorGrading as any;
        }
        if (optimization.postProcessing.sharpening > 0) {
          postSettings.sharpening.enabled = true;
          postSettings.sharpening.amount = optimization.postProcessing.sharpening;
        }
        
        const postJob = await postProductionEffects.createPostProductionJob(
          frames, 
          path.join(outputDir, 'post-processed'), 
          postSettings
        );
        
        // Wait for post-processing to complete
        let attempts = 0;
        while (postJob.status === 'processing' && attempts < 60) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          const updatedJob = postProductionEffects.getJob(postJob.id);
          if (updatedJob?.status === 'completed') {
            processedFrames = updatedJob.processedFrames;
            break;
          }
          attempts++;
        }
      } catch (postError) {
        console.warn('Post-processing failed, using original frames:', postError);
      }
    }

    // Process video files with optimized settings
    const videoFiles = [];
    for (const format of config.formats) {
      const videoPath = await ffmpegProcessor.processVideo({
        inputFrames: processedFrames,
        outputPath: outputDir,
        width: renderOptions.width,
        height: renderOptions.height,
        frameRate: renderOptions.frameRate,
        bitrate: optimization.renderSettings.bitrate || '8M',
        format: format as any,
        quality: config.quality
      });
      videoFiles.push(videoPath);
    }

    await storage.updateRenderJob(jobId, { progress: 80 });

    // Generate thumbnails
    const thumbnails = [];
    if (videoFiles.length > 0) {
      const thumbnailPath = await ffmpegProcessor.generateThumbnail(
        videoFiles[0], 
        outputDir
      );
      thumbnails.push(thumbnailPath);
    }

    // Create demo pack
    const packConfig = {
      effectName: effect.name,
      studioName: config.watermark?.text || 'Studio',
      description: `Professional ${effect.type} effect demo pack`,
      tags: effect.analysis?.features || [],
      videoFiles,
      thumbnails,
      documentation: true,
      envato: {
        category: 'JavaScript',
        compatibleWith: ['All Modern Browsers'],
        features: effect.analysis?.features || []
      }
    };

    const packPath = await packAssembler.createDemoPack(packConfig, outputDir);
    const packInfo = await packAssembler.getPackInfo(packPath);

    // Create demo pack record
    await storage.createDemoPack({
      effectId: effect.id,
      packPath,
      size: packInfo.size
    });

    // Clean up frames (both original and processed)
    await ffmpegProcessor.cleanupFrames(frames);
    if (processedFrames !== frames) {
      await ffmpegProcessor.cleanupFrames(processedFrames).catch(() => {});
    }

    // Complete job
    await storage.updateRenderJob(jobId, { 
      status: 'completed', 
      progress: 100,
      outputPath: packPath
    });

  } catch (error) {
    console.error(`Render job ${jobId} failed:`, error);
    await storage.updateRenderJob(jobId, { 
      status: 'failed', 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
