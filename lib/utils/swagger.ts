import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Video Optimizer API',
      version: '1.0.0',
      description: 'API for optimizing videos for web with single and bulk upload capabilities',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://your-production-domain.com',
        description: 'Production server',
      },
    ],
    tags: [
      {
        name: 'Optimization',
        description: 'Video optimization endpoints',
      },
      {
        name: 'Download',
        description: 'File download endpoints',
      },
    ],
    components: {
      schemas: {
        VideoOptimizationOptions: {
          type: 'object',
          properties: {
            videoCodec: {
              type: 'string',
              enum: ['libx264', 'libx265', 'libvpx', 'libvpx-vp9'],
              default: 'libx264',
              description: 'Video codec to use',
            },
            audioCodec: {
              type: 'string',
              enum: ['aac', 'mp3', 'libopus', 'libvorbis'],
              default: 'aac',
              description: 'Audio codec to use',
            },
            crf: {
              type: 'number',
              minimum: 0,
              maximum: 51,
              default: 23,
              description: 'Constant Rate Factor (0-51, lower = better quality)',
            },
            preset: {
              type: 'string',
              enum: ['ultrafast', 'superfast', 'veryfast', 'faster', 'fast', 'medium', 'slow', 'slower', 'veryslow'],
              default: 'medium',
              description: 'Encoding preset (slower = better compression)',
            },
            format: {
              type: 'string',
              enum: ['mp4', 'webm', 'avi', 'mkv'],
              default: 'mp4',
              description: 'Output format',
            },
            width: {
              type: 'number',
              description: 'Output width in pixels',
            },
            height: {
              type: 'number',
              description: 'Output height in pixels',
            },
            bitrate: {
              type: 'string',
              description: 'Video bitrate (e.g., "1000k")',
            },
            audioBitrate: {
              type: 'string',
              description: 'Audio bitrate (e.g., "128k")',
            },
            fps: {
              type: 'number',
              description: 'Frames per second',
            },
          },
        },
        OptimizationResult: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
            },
            originalFile: {
              type: 'string',
            },
            optimizedFile: {
              type: 'string',
            },
            originalSize: {
              type: 'number',
            },
            optimizedSize: {
              type: 'number',
            },
            compressionRatio: {
              type: 'number',
            },
            duration: {
              type: 'number',
            },
            error: {
              type: 'string',
            },
          },
        },
        BulkOptimizationResult: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
            },
            results: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/OptimizationResult',
              },
            },
            totalOriginalSize: {
              type: 'number',
            },
            totalOptimizedSize: {
              type: 'number',
            },
            totalCompressionRatio: {
              type: 'number',
            },
            zipFile: {
              type: 'string',
            },
            error: {
              type: 'string',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              default: false,
            },
            error: {
              type: 'string',
            },
          },
        },
      },
    },
  },
  apis: ['./app/api/**/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
