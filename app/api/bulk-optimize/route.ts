import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { VideoOptimizer } from '@/lib/services/videoOptimizer';
import {
  isValidVideoFile,
  ensureDirectoryExists,
  createZipArchive,
} from '@/lib/utils/fileHandler';
import { ApiResponse, BulkOptimizationResult, OptimizationResult } from '@/types';

export const config = {
  api: {
    bodyParser: false,
  },
};

const uploadDir = process.env.UPLOAD_DIR || './public/temp';
ensureDirectoryExists(uploadDir);

/**
 * @swagger
 * /api/bulk-optimize:
 *   post:
 *     summary: Optimize multiple video files
 *     tags: [Optimization]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - videos
 *             properties:
 *               videos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Video files to optimize
 *               videoCodec:
 *                 type: string
 *                 enum: [libx264, libx265, libvpx, libvpx-vp9]
 *               audioCodec:
 *                 type: string
 *                 enum: [aac, mp3, libopus, libvorbis]
 *               crf:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 51
 *               preset:
 *                 type: string
 *                 enum: [ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow]
 *               format:
 *                 type: string
 *                 enum: [mp4, webm, avi, mkv]
 *               width:
 *                 type: number
 *               height:
 *                 type: number
 *               bitrate:
 *                 type: string
 *               audioBitrate:
 *                 type: string
 *               fps:
 *                 type: number
 *     responses:
 *       200:
 *         description: Videos optimized successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                     data:
 *                       $ref: '#/components/schemas/BulkOptimizationResult'
 *                     downloadUrl:
 *                       type: string
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: NextRequest) {
  const tempFiles: string[] = [];
  const optimizedFiles: string[] = [];

  try {
    const formData = await req.formData();
    const files = formData.getAll('videos') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No video files provided',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Get optimization options
    const options: any = {};
    if (formData.get('videoCodec')) options.videoCodec = formData.get('videoCodec');
    if (formData.get('audioCodec')) options.audioCodec = formData.get('audioCodec');
    if (formData.get('crf')) options.crf = parseInt(formData.get('crf') as string);
    if (formData.get('preset')) options.preset = formData.get('preset');
    if (formData.get('format')) options.format = formData.get('format');
    if (formData.get('width')) options.width = parseInt(formData.get('width') as string);
    if (formData.get('height')) options.height = parseInt(formData.get('height') as string);
    if (formData.get('bitrate')) options.bitrate = formData.get('bitrate');
    if (formData.get('audioBitrate')) options.audioBitrate = formData.get('audioBitrate');
    if (formData.get('fps')) options.fps = parseInt(formData.get('fps') as string);

    // Save uploaded files
    for (const file of files) {
      if (!isValidVideoFile(file.name, file.type)) {
        continue; // Skip invalid files
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const tempFilePath = path.join(uploadDir, `upload_${Date.now()}_${file.name}`);
      fs.writeFileSync(tempFilePath, buffer);
      tempFiles.push(tempFilePath);
    }

    if (tempFiles.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No valid video files provided',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Optimize videos
    const optimizer = new VideoOptimizer(uploadDir);
    const results = await optimizer.optimizeBulk(tempFiles, options);

    // Calculate totals
    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;

    results.forEach((result) => {
      totalOriginalSize += result.originalSize;
      totalOptimizedSize += result.optimizedSize;
      if (result.success && result.optimizedFile) {
        optimizedFiles.push(path.join(uploadDir, result.optimizedFile));
      }
    });

    const totalCompressionRatio =
      totalOriginalSize > 0
        ? ((totalOriginalSize - totalOptimizedSize) / totalOriginalSize) * 100
        : 0;

    // Create zip file of optimized videos
    const zipFilename = `optimized_videos_${Date.now()}.zip`;
    const zipPath = path.join(uploadDir, zipFilename);
    await createZipArchive(optimizedFiles, zipPath);

    // Clean up uploaded files
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    });

    const bulkResult: BulkOptimizationResult = {
      success: true,
      results,
      totalOriginalSize,
      totalOptimizedSize,
      totalCompressionRatio: parseFloat(totalCompressionRatio.toFixed(2)),
      zipFile: zipFilename,
    };

    return NextResponse.json({
      success: true,
      data: bulkResult,
      downloadUrl: `/api/download/${zipFilename}`,
    } as ApiResponse<BulkOptimizationResult & { downloadUrl: string }>);
  } catch (error: any) {
    // Clean up on error
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    });
    optimizedFiles.forEach((file) => {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    });

    console.error('Error optimizing videos:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to optimize videos',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
