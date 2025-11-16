#!/usr/bin/env node

import { Command } from 'commander';
import path from 'path';
import fs from 'fs';
import { VideoOptimizer } from '../lib/services/videoOptimizer';
import { VideoOptimizationOptions } from '../types';
import { formatBytes, createZipArchive } from '../lib/utils/fileHandler';

const program = new Command();

program
  .name('video-optimizer')
  .description('CLI tool for optimizing videos for web')
  .version('1.0.0');

program
  .command('optimize')
  .description('Optimize a single video file')
  .argument('<input>', 'Input video file path')
  .option('-o, --output <path>', 'Output directory', './output')
  .option('-c, --codec <codec>', 'Video codec (libx264, libx265, libvpx, libvpx-vp9)', 'libx264')
  .option('-a, --audio-codec <codec>', 'Audio codec (aac, mp3, libopus, libvorbis)', 'aac')
  .option('--crf <number>', 'Constant Rate Factor (0-51, lower = better quality)', '23')
  .option('-p, --preset <preset>', 'Encoding preset (ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow)', 'medium')
  .option('-f, --format <format>', 'Output format (mp4, webm, avi, mkv)', 'mp4')
  .option('-w, --width <number>', 'Output width in pixels')
  .option('-h, --height <number>', 'Output height in pixels')
  .option('-b, --bitrate <bitrate>', 'Video bitrate (e.g., 1000k)')
  .option('--audio-bitrate <bitrate>', 'Audio bitrate (e.g., 128k)')
  .option('--fps <number>', 'Frames per second')
  .action(async (input, options) => {
    try {
      console.log('🎬 Starting video optimization...\n');

      const inputPath = path.resolve(input);
      if (!fs.existsSync(inputPath)) {
        console.error(`❌ Error: File not found: ${inputPath}`);
        process.exit(1);
      }

      const outputDir = path.resolve(options.output);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const optimizationOptions: VideoOptimizationOptions = {
        videoCodec: options.codec,
        audioCodec: options.audioCodec,
        crf: parseInt(options.crf),
        preset: options.preset,
        format: options.format,
      };

      if (options.width) optimizationOptions.width = parseInt(options.width);
      if (options.height) optimizationOptions.height = parseInt(options.height);
      if (options.bitrate) optimizationOptions.bitrate = options.bitrate;
      if (options.audioBitrate) optimizationOptions.audioBitrate = options.audioBitrate;
      if (options.fps) optimizationOptions.fps = parseInt(options.fps);

      const optimizer = new VideoOptimizer(outputDir);
      const result = await optimizer.optimizeVideo(inputPath, optimizationOptions);

      console.log('✅ Optimization complete!\n');
      console.log('📊 Results:');
      console.log(`   Original file: ${result.originalFile}`);
      console.log(`   Optimized file: ${result.optimizedFile}`);
      console.log(`   Original size: ${formatBytes(result.originalSize)}`);
      console.log(`   Optimized size: ${formatBytes(result.optimizedSize)}`);
      console.log(`   Compression: ${result.compressionRatio.toFixed(2)}%`);
      if (result.duration) {
        console.log(`   Duration: ${result.duration.toFixed(2)}s`);
      }
      console.log(`\n📁 Output: ${path.join(outputDir, result.optimizedFile)}`);
    } catch (error: any) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  });

program
  .command('bulk')
  .description('Optimize multiple video files')
  .argument('<input...>', 'Input video files or directories')
  .option('-o, --output <path>', 'Output directory', './output')
  .option('-c, --codec <codec>', 'Video codec', 'libx264')
  .option('-a, --audio-codec <codec>', 'Audio codec', 'aac')
  .option('--crf <number>', 'Constant Rate Factor (0-51)', '23')
  .option('-p, --preset <preset>', 'Encoding preset', 'medium')
  .option('-f, --format <format>', 'Output format', 'mp4')
  .option('-w, --width <number>', 'Output width in pixels')
  .option('-h, --height <number>', 'Output height in pixels')
  .option('-b, --bitrate <bitrate>', 'Video bitrate')
  .option('--audio-bitrate <bitrate>', 'Audio bitrate')
  .option('--fps <number>', 'Frames per second')
  .option('-z, --zip', 'Create zip archive of optimized files')
  .action(async (inputs, options) => {
    try {
      console.log('🎬 Starting bulk video optimization...\n');

      const files: string[] = [];
      for (const input of inputs) {
        const inputPath = path.resolve(input);
        if (fs.existsSync(inputPath)) {
          const stat = fs.statSync(inputPath);
          if (stat.isDirectory()) {
            const dirFiles = fs.readdirSync(inputPath)
              .filter(f => /\.(mp4|avi|mkv|mov|webm|flv|wmv|mpeg|mpg)$/i.test(f))
              .map(f => path.join(inputPath, f));
            files.push(...dirFiles);
          } else {
            files.push(inputPath);
          }
        }
      }

      if (files.length === 0) {
        console.error('❌ Error: No video files found');
        process.exit(1);
      }

      console.log(`📹 Found ${files.length} video file(s)\n`);

      const outputDir = path.resolve(options.output);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const optimizationOptions: VideoOptimizationOptions = {
        videoCodec: options.codec,
        audioCodec: options.audioCodec,
        crf: parseInt(options.crf),
        preset: options.preset,
        format: options.format,
      };

      if (options.width) optimizationOptions.width = parseInt(options.width);
      if (options.height) optimizationOptions.height = parseInt(options.height);
      if (options.bitrate) optimizationOptions.bitrate = options.bitrate;
      if (options.audioBitrate) optimizationOptions.audioBitrate = options.audioBitrate;
      if (options.fps) optimizationOptions.fps = parseInt(options.fps);

      const optimizer = new VideoOptimizer(outputDir);
      const results = await optimizer.optimizeBulk(files, optimizationOptions);

      let totalOriginalSize = 0;
      let totalOptimizedSize = 0;
      let successCount = 0;

      console.log('\n📊 Results:\n');
      results.forEach((result, index) => {
        if (result.success) {
          successCount++;
          console.log(`✅ [${index + 1}/${results.length}] ${result.originalFile}`);
          console.log(`   Size: ${formatBytes(result.originalSize)} → ${formatBytes(result.optimizedSize)}`);
          console.log(`   Compression: ${result.compressionRatio.toFixed(2)}%\n`);
        } else {
          console.log(`❌ [${index + 1}/${results.length}] ${result.originalFile}`);
          console.log(`   Error: ${result.error}\n`);
        }
        totalOriginalSize += result.originalSize;
        totalOptimizedSize += result.optimizedSize;
      });

      const totalCompressionRatio = totalOriginalSize > 0
        ? ((totalOriginalSize - totalOptimizedSize) / totalOriginalSize) * 100
        : 0;

      console.log('📈 Summary:');
      console.log(`   Successful: ${successCount}/${results.length}`);
      console.log(`   Total original size: ${formatBytes(totalOriginalSize)}`);
      console.log(`   Total optimized size: ${formatBytes(totalOptimizedSize)}`);
      console.log(`   Overall compression: ${totalCompressionRatio.toFixed(2)}%`);

      if (options.zip && successCount > 0) {
        console.log('\n📦 Creating zip archive...');
        const optimizedFiles = results
          .filter(r => r.success)
          .map(r => path.join(outputDir, r.optimizedFile));
        const zipPath = path.join(outputDir, `optimized_videos_${Date.now()}.zip`);
        await createZipArchive(optimizedFiles, zipPath);
        console.log(`✅ Archive created: ${zipPath}`);
      }

      console.log(`\n📁 Output directory: ${outputDir}`);
    } catch (error: any) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
