import fs from 'fs';
import path from 'path';
import formidable, { File } from 'formidable';
import { NextRequest } from 'next/server';
import archiver from 'archiver';

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
  'video/webm',
  'video/avi',
];

export const ALLOWED_VIDEO_EXTENSIONS = [
  '.mp4',
  '.mpeg',
  '.mpg',
  '.mov',
  '.avi',
  '.mkv',
  '.webm',
  '.flv',
  '.wmv',
];

export function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function isValidVideoFile(filename: string, mimetype?: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  const isValidExtension = ALLOWED_VIDEO_EXTENSIONS.includes(ext);
  const isValidMimeType = mimetype ? ALLOWED_VIDEO_TYPES.includes(mimetype) : true;

  return isValidExtension && isValidMimeType;
}

export function getFileSize(filePath: string): number {
  if (fs.existsSync(filePath)) {
    return fs.statSync(filePath).size;
  }
  return 0;
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function cleanupOldFiles(dirPath: string, maxAgeMinutes: number = 60): void {
  if (!fs.existsSync(dirPath)) return;

  const now = Date.now();
  const maxAge = maxAgeMinutes * 60 * 1000;

  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    const stats = fs.statSync(filePath);

    if (now - stats.mtimeMs > maxAge) {
      fs.unlinkSync(filePath);
      console.log(`Cleaned up old file: ${file}`);
    }
  });
}

export async function createZipArchive(
  files: string[],
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', {
      zlib: { level: 9 },
    });

    output.on('close', () => {
      console.log(`Archive created: ${archive.pointer()} total bytes`);
      resolve();
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);

    files.forEach((file) => {
      if (fs.existsSync(file)) {
        archive.file(file, { name: path.basename(file) });
      }
    });

    archive.finalize();
  });
}

export function deleteFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export function deleteFiles(filePaths: string[]): void {
  filePaths.forEach((filePath) => deleteFile(filePath));
}
