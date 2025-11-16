export interface VideoOptimizationOptions {
  videoCodec?: string;
  audioCodec?: string;
  crf?: number;
  preset?: 'ultrafast' | 'superfast' | 'veryfast' | 'faster' | 'fast' | 'medium' | 'slow' | 'slower' | 'veryslow';
  format?: 'mp4' | 'webm' | 'avi' | 'mkv';
  width?: number;
  height?: number;
  bitrate?: string;
  audioBitrate?: string;
  fps?: number;
}

export interface OptimizationResult {
  success: boolean;
  originalFile: string;
  optimizedFile: string;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
  duration?: number;
  error?: string;
}

export interface BulkOptimizationResult {
  success: boolean;
  results: OptimizationResult[];
  totalOriginalSize: number;
  totalOptimizedSize: number;
  totalCompressionRatio: number;
  zipFile?: string;
  error?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
