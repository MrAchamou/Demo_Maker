import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';

export interface VideoProcessingOptions {
  inputFrames: string[];
  outputPath: string;
  width: number;
  height: number;
  frameRate: number;
  bitrate: string;
  format: 'mp4' | 'gif' | 'webm';
  quality: 'low' | 'medium' | 'high' | '4k';
}

export class FFmpegProcessor {
  async processVideo(options: VideoProcessingOptions): Promise<string> {
    const outputFile = path.join(options.outputPath, `output.${options.format}`);
    
    return new Promise((resolve, reject) => {
      const command = ffmpeg();
      
      // Input pattern for frames
      const framePattern = path.join(path.dirname(options.inputFrames[0]), 'frame_%06d.png');
      command.input(framePattern);
      
      // Set frame rate
      command.inputFPS(options.frameRate);
      command.fps(options.frameRate);
      
      // Set output format specific options
      if (options.format === 'mp4') {
        command
          .videoCodec('libx264')
          .videoBitrate(options.bitrate)
          .outputOptions([
            '-pix_fmt yuv420p',
            '-preset medium',
            '-crf 23',
            '-movflags +faststart'
          ]);
      } else if (options.format === 'gif') {
        command
          .videoFilters([
            `scale=${options.width}:${options.height}:flags=lanczos`,
            'palettegen=reserve_transparent=0'
          ])
          .outputOptions([
            '-loop 0'
          ]);
      } else if (options.format === 'webm') {
        command
          .videoCodec('libvpx-vp9')
          .videoBitrate(options.bitrate)
          .outputOptions([
            '-crf 30',
            '-speed 2'
          ]);
      }
      
      // Set resolution
      command.size(`${options.width}x${options.height}`);
      
      // Set quality based on preset
      const qualitySettings = this.getQualitySettings(options.quality);
      command.outputOptions(qualitySettings);
      
      command
        .output(outputFile)
        .on('progress', (progress) => {
          console.log(`Processing: ${progress.percent}% done`);
        })
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          reject(err);
        })
        .on('end', () => {
          console.log('Video processing completed');
          resolve(outputFile);
        })
        .run();
    });
  }

  async generateThumbnail(videoPath: string, outputPath: string, timestamp = '00:00:01'): Promise<string> {
    const thumbnailPath = path.join(outputPath, 'thumbnail.jpg');
    
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .screenshots({
          timestamps: [timestamp],
          filename: 'thumbnail.jpg',
          folder: outputPath,
          size: '590x300' // Envato spec
        })
        .on('error', reject)
        .on('end', () => resolve(thumbnailPath));
    });
  }

  async generateGif(inputFrames: string[], outputPath: string, options: Partial<VideoProcessingOptions> = {}): Promise<string> {
    const gifPath = path.join(outputPath, 'preview.gif');
    
    return new Promise((resolve, reject) => {
      const framePattern = path.join(path.dirname(inputFrames[0]), 'frame_%06d.png');
      
      ffmpeg()
        .input(framePattern)
        .inputFPS(options.frameRate || 30)
        .videoFilters([
          `scale=${options.width || 800}:${options.height || 600}:flags=lanczos`,
          'split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse'
        ])
        .outputOptions([
          '-loop 0',
          '-r 15' // Reduce framerate for smaller GIF
        ])
        .output(gifPath)
        .on('error', reject)
        .on('end', () => resolve(gifPath))
        .run();
    });
  }

  async generateColorVariations(originalVideo: string, outputDir: string, colors: string[]): Promise<string[]> {
    const variations = [];
    
    for (let i = 0; i < colors.length; i++) {
      const color = colors[i];
      const outputPath = path.join(outputDir, `variation_${i + 1}.mp4`);
      
      try {
        await new Promise((resolve, reject) => {
          ffmpeg(originalVideo)
            .videoFilters([
              `colorbalance=rs=0.3:gs=0.1:bs=-0.2`, // Example color adjustment
              `hue=h=${i * 60}:s=1.2` // Hue shift based on variation
            ])
            .output(outputPath)
            .on('error', reject)
            .on('end', resolve)
            .run();
        });
        
        variations.push(outputPath);
      } catch (error) {
        console.error(`Failed to generate color variation ${i + 1}:`, error);
      }
    }
    
    return variations;
  }

  private getQualitySettings(quality: string): string[] {
    const settings = {
      low: ['-crf 32', '-preset ultrafast'],
      medium: ['-crf 23', '-preset medium'],
      high: ['-crf 18', '-preset slow'],
      '4k': ['-crf 15', '-preset veryslow', '-profile:v high']
    };
    
    return settings[quality as keyof typeof settings] || settings.medium;
  }

  async cleanupFrames(framePaths: string[]): Promise<void> {
    try {
      await Promise.all(
        framePaths.map(framePath => 
          fs.unlink(framePath).catch(err => 
            console.warn(`Failed to delete frame ${framePath}:`, err)
          )
        )
      );
    } catch (error) {
      console.error('Error cleaning up frames:', error);
    }
  }
}

export const ffmpegProcessor = new FFmpegProcessor();
