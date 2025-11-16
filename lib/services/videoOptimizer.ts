import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import fs from 'fs';
import path from 'path';
import { VideoOptimizationOptions, OptimizationResult } from '@/types';

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export class VideoOptimizer {
  private outputDir: string;

  constructor(outputDir: string = './public/temp') {
    this.outputDir = outputDir;
    this.ensureOutputDir();
  }

  private ensureOutputDir(): void {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async optimizeVideo(
    inputPath: string,
    options: VideoOptimizationOptions = {}
  ): Promise<OptimizationResult> {
    return new Promise((resolve, reject) => {
      const {
        videoCodec = process.env.DEFAULT_VIDEO_CODEC || 'libx264',
        audioCodec = process.env.DEFAULT_AUDIO_CODEC || 'aac',
        crf = parseInt(process.env.DEFAULT_CRF || '23'),
        preset = (process.env.DEFAULT_PRESET as any) || 'medium',
        format = process.env.DEFAULT_FORMAT || 'mp4',
        width,
        height,
        bitrate,
        audioBitrate,
        fps,
      } = options;

      const inputFilename = path.basename(inputPath);
      const outputFilename = `optimized_${Date.now()}_${inputFilename.replace(
        path.extname(inputFilename),
        `.${format}`
      )}`;
      const outputPath = path.join(this.outputDir, outputFilename);

      const originalSize = fs.statSync(inputPath).size;

      const command = ffmpeg(inputPath)
        .videoCodec(videoCodec)
        .audioCodec(audioCodec)
        .outputOptions([
          `-crf ${crf}`,
          `-preset ${preset}`,
        ]);

      // Add optional parameters
      if (width && height) {
        command.size(`${width}x${height}`);
      } else if (width) {
        command.size(`${width}x?`);
      } else if (height) {
        command.size(`?x${height}`);
      }

      if (bitrate) {
        command.videoBitrate(bitrate);
      }

      if (audioBitrate) {
        command.audioBitrate(audioBitrate);
      }

      if (fps) {
        command.fps(fps);
      }

      let duration = 0;

      command
        .on('codecData', (data) => {
          duration = this.parseTime(data.duration);
        })
        .on('progress', (progress) => {
          if (progress.percent) {
            console.log(`Processing: ${Math.round(progress.percent)}% done`);
          }
        })
        .on('end', () => {
          const optimizedSize = fs.statSync(outputPath).size;
          const compressionRatio =
            ((originalSize - optimizedSize) / originalSize) * 100;

          resolve({
            success: true,
            originalFile: inputFilename,
            optimizedFile: outputFilename,
            originalSize,
            optimizedSize,
            compressionRatio: parseFloat(compressionRatio.toFixed(2)),
            duration,
          });
        })
        .on('error', (err) => {
          reject({
            success: false,
            originalFile: inputFilename,
            optimizedFile: '',
            originalSize,
            optimizedSize: 0,
            compressionRatio: 0,
            error: err.message,
          });
        })
        .save(outputPath);
    });
  }

  async optimizeBulk(
    inputPaths: string[],
    options: VideoOptimizationOptions = {}
  ): Promise<OptimizationResult[]> {
    const results: OptimizationResult[] = [];

    for (const inputPath of inputPaths) {
      try {
        const result = await this.optimizeVideo(inputPath, options);
        results.push(result);
      } catch (error: any) {
        results.push({
          success: false,
          originalFile: path.basename(inputPath),
          optimizedFile: '',
          originalSize: fs.existsSync(inputPath) ? fs.statSync(inputPath).size : 0,
          optimizedSize: 0,
          compressionRatio: 0,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  private parseTime(time: string): number {
    const parts = time.split(':');
    if (parts.length === 3) {
      const hours = parseFloat(parts[0]);
      const minutes = parseFloat(parts[1]);
      const seconds = parseFloat(parts[2]);
      return hours * 3600 + minutes * 60 + seconds;
    }
    return parseFloat(time) || 0;
  }

  async getVideoMetadata(inputPath: string): Promise<any> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          resolve(metadata);
        }
      });
    });
  }

  cleanup(filePath: string): void {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

export default VideoOptimizer;
