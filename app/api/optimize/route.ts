import { NextRequest, NextResponse } from 'next/server';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { VideoOptimizer } from '@/lib/services/videoOptimizer';
import { isValidVideoFile, ensureDirectoryExists } from '@/lib/utils/fileHandler';
import { ApiResponse, OptimizationResult } from '@/types';

export const config = {
  api: {
    bodyParser: false,
  },
};

const uploadDir = process.env.UPLOAD_DIR || './public/temp';
ensureDirectoryExists(uploadDir);

/**
 * @swagger
 * /api/optimize:
 *   post:
 *     summary: Optimize a single video file
 *     tags: [Optimization]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - video
 *             properties:
 *               video:
 *                 type: string
 *                 format: binary
 *                 description: Video file to optimize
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
 *         description: Video optimized successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                     data:
 *                       $ref: '#/components/schemas/OptimizationResult'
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
  try {
    const formData = await req.formData();
    const file = formData.get('video') as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'No video file provided',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Validate file type
    if (!isValidVideoFile(file.name, file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid file type. Only video files are allowed.',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Save uploaded file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const tempFilePath = path.join(uploadDir, `upload_${Date.now()}_${file.name}`);
    fs.writeFileSync(tempFilePath, buffer);

    // Get optimization options from form data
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

    // Optimize video
    const optimizer = new VideoOptimizer(uploadDir);
    const result = await optimizer.optimizeVideo(tempFilePath, options);

    // Clean up uploaded file
    fs.unlinkSync(tempFilePath);

    return NextResponse.json({
      success: true,
      data: result,
      downloadUrl: `/api/download/${result.optimizedFile}`,
    } as ApiResponse<OptimizationResult & { downloadUrl: string }>);
  } catch (error: any) {
    console.error('Error optimizing video:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to optimize video',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
