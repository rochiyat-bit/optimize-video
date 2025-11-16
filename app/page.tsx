'use client';

import { useState } from 'react';
import Link from 'next/link';

interface OptimizationOptions {
  videoCodec: string;
  audioCodec: string;
  crf: number;
  preset: string;
  format: string;
  width?: number;
  height?: number;
  bitrate?: string;
  audioBitrate?: string;
  fps?: number;
}

interface Result {
  success: boolean;
  originalFile: string;
  optimizedFile: string;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
  downloadUrl?: string;
}

export default function Home() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [options, setOptions] = useState<OptimizationOptions>({
    videoCodec: 'libx264',
    audioCodec: 'aac',
    crf: 23,
    preset: 'medium',
    format: 'mp4',
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files);
    setResults([]);
    setDownloadUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files || files.length === 0) return;

    setLoading(true);
    setResults([]);
    setDownloadUrl('');

    try {
      const formData = new FormData();

      if (bulkMode) {
        Array.from(files).forEach((file) => {
          formData.append('videos', file);
        });
      } else {
        formData.append('video', files[0]);
      }

      // Add optimization options
      Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          formData.append(key, value.toString());
        }
      });

      const endpoint = bulkMode ? '/api/bulk-optimize' : '/api/optimize';
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        if (bulkMode) {
          setResults(data.data.results);
          setDownloadUrl(data.downloadUrl);
        } else {
          setResults([data.data]);
          setDownloadUrl(data.downloadUrl);
        }
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎬 Video Optimizer
          </h1>
          <p className="text-lg text-gray-600">
            Optimize your videos for web with ease
          </p>
          <div className="mt-4 flex justify-center gap-4">
            <Link
              href="/docs"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              📚 API Documentation
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-gray-700">
                  Upload Mode
                </label>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      checked={!bulkMode}
                      onChange={() => setBulkMode(false)}
                      className="form-radio h-4 w-4 text-blue-600"
                    />
                    <span className="ml-2">Single File</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      checked={bulkMode}
                      onChange={() => setBulkMode(true)}
                      className="form-radio h-4 w-4 text-blue-600"
                    />
                    <span className="ml-2">Bulk Upload</span>
                  </label>
                </div>
              </div>

              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-blue-400 transition-colors">
                <div className="space-y-1 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                      <span>Upload video{bulkMode ? 's' : ''}</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="video/*"
                        multiple={bulkMode}
                        onChange={handleFileChange}
                        required
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    MP4, MOV, AVI, MKV, WebM up to 500MB
                  </p>
                </div>
              </div>

              {files && files.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-700 font-medium mb-2">
                    Selected file{files.length > 1 ? 's' : ''}:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {Array.from(files).map((file, index) => (
                      <li key={index}>
                        📹 {file.name} ({formatBytes(file.size)})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Optimization Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Video Codec
                  </label>
                  <select
                    value={options.videoCodec}
                    onChange={(e) =>
                      setOptions({ ...options, videoCodec: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="libx264">H.264 (libx264)</option>
                    <option value="libx265">H.265 (libx265)</option>
                    <option value="libvpx">VP8 (libvpx)</option>
                    <option value="libvpx-vp9">VP9 (libvpx-vp9)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Audio Codec
                  </label>
                  <select
                    value={options.audioCodec}
                    onChange={(e) =>
                      setOptions({ ...options, audioCodec: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="aac">AAC</option>
                    <option value="mp3">MP3</option>
                    <option value="libopus">Opus</option>
                    <option value="libvorbis">Vorbis</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    CRF (Quality: 0-51, lower = better)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="51"
                    value={options.crf}
                    onChange={(e) =>
                      setOptions({ ...options, crf: parseInt(e.target.value) })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Preset
                  </label>
                  <select
                    value={options.preset}
                    onChange={(e) =>
                      setOptions({ ...options, preset: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="ultrafast">Ultrafast</option>
                    <option value="superfast">Superfast</option>
                    <option value="veryfast">Veryfast</option>
                    <option value="faster">Faster</option>
                    <option value="fast">Fast</option>
                    <option value="medium">Medium</option>
                    <option value="slow">Slow</option>
                    <option value="slower">Slower</option>
                    <option value="veryslow">Veryslow</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Output Format
                  </label>
                  <select
                    value={options.format}
                    onChange={(e) =>
                      setOptions({ ...options, format: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="mp4">MP4</option>
                    <option value="webm">WebM</option>
                    <option value="avi">AVI</option>
                    <option value="mkv">MKV</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Width (optional)
                  </label>
                  <input
                    type="number"
                    value={options.width || ''}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        width: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    placeholder="Auto"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Height (optional)
                  </label>
                  <input
                    type="number"
                    value={options.height || ''}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        height: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    placeholder="Auto"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Video Bitrate (optional, e.g., 1000k)
                  </label>
                  <input
                    type="text"
                    value={options.bitrate || ''}
                    onChange={(e) =>
                      setOptions({ ...options, bitrate: e.target.value })
                    }
                    placeholder="Auto"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading || !files}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Optimizing...
                  </>
                ) : (
                  '🚀 Optimize Video'
                )}
              </button>
            </div>
          </form>

          {results.length > 0 && (
            <div className="mt-8 border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                ✅ Results
              </h3>

              <div className="space-y-4">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {result.originalFile}
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Original:</span>
                            <span className="ml-2 font-medium">
                              {formatBytes(result.originalSize)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Optimized:</span>
                            <span className="ml-2 font-medium">
                              {formatBytes(result.optimizedSize)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Compression:</span>
                            <span className="ml-2 font-medium text-green-600">
                              {result.compressionRatio.toFixed(2)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {downloadUrl && (
                <div className="mt-6 text-center">
                  <a
                    href={downloadUrl}
                    download
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    📥 Download {bulkMode ? 'All (ZIP)' : 'Optimized Video'}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            Made with ❤️ using Next.js and FFmpeg |{' '}
            <Link href="/docs" className="text-blue-600 hover:text-blue-800">
              View API Documentation
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
