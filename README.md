# 🎬 Video Optimizer for Web

A production-ready Next.js application for optimizing videos for web usage with support for single/bulk uploads and CLI operations.

## ✨ Features

- 🚀 **Single & Bulk Video Optimization** - Optimize one or multiple videos at once
- 🎨 **Beautiful Web Interface** - Modern, responsive UI built with Next.js and Tailwind CSS
- 📦 **Bulk Download** - Download multiple optimized videos as a ZIP archive
- 🔧 **CLI Tool** - Command-line interface for terminal-based optimization
- 📚 **API Documentation** - Interactive Swagger/OpenAPI documentation
- 🐳 **Docker Support** - Ready-to-deploy Docker configuration
- ⚙️ **Customizable Settings** - Full control over video codec, quality, format, and more
- 🗄️ **No Database Required** - Simple file-based storage

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Video Processing:** FFmpeg (fluent-ffmpeg)
- **API Documentation:** Swagger/OpenAPI
- **File Handling:** Formidable
- **CLI:** Commander.js
- **Containerization:** Docker

## 📋 Prerequisites

- Node.js 20.x or higher
- FFmpeg (automatically installed via @ffmpeg-installer/ffmpeg)
- npm or yarn

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd optimize-video

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

### Using Docker

```bash
# Build the image
docker build -t video-optimizer .

# Run the container
docker run -p 3000:3000 \
  -v $(pwd)/public/temp:/app/public/temp \
  video-optimizer
```

## 💻 Usage

### Web Interface

1. Navigate to [http://localhost:3000](http://localhost:3000)
2. Choose between Single File or Bulk Upload mode
3. Select video file(s) to optimize
4. Configure optimization settings (codec, quality, format, etc.)
5. Click "Optimize Video" and wait for processing
6. Download the optimized video(s)

### API Endpoints

#### Optimize Single Video

```bash
curl -X POST http://localhost:3000/api/optimize \
  -F "video=@/path/to/video.mp4" \
  -F "videoCodec=libx264" \
  -F "crf=23" \
  -F "preset=medium" \
  -F "format=mp4"
```

#### Optimize Multiple Videos

```bash
curl -X POST http://localhost:3000/api/bulk-optimize \
  -F "videos=@/path/to/video1.mp4" \
  -F "videos=@/path/to/video2.mp4" \
  -F "videoCodec=libx264" \
  -F "crf=23"
```

#### Download Optimized Video

```bash
curl -O http://localhost:3000/api/download/{filename}
```

### CLI Usage

#### Optimize Single Video

```bash
npm run optimize -- optimize input.mp4 \
  -o ./output \
  -c libx264 \
  -a aac \
  --crf 23 \
  -p medium \
  -f mp4 \
  -w 1920 \
  -h 1080
```

#### Optimize Multiple Videos

```bash
npm run optimize -- bulk video1.mp4 video2.mp4 video3.mp4 \
  -o ./output \
  -c libx264 \
  --crf 23 \
  -p medium \
  -z
```

#### Optimize All Videos in Directory

```bash
npm run optimize -- bulk /path/to/videos/ \
  -o ./output \
  -c libx264 \
  -z
```

### CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `-o, --output <path>` | Output directory | `./output` |
| `-c, --codec <codec>` | Video codec (libx264, libx265, libvpx, libvpx-vp9) | `libx264` |
| `-a, --audio-codec <codec>` | Audio codec (aac, mp3, libopus, libvorbis) | `aac` |
| `--crf <number>` | Constant Rate Factor (0-51, lower = better quality) | `23` |
| `-p, --preset <preset>` | Encoding preset | `medium` |
| `-f, --format <format>` | Output format (mp4, webm, avi, mkv) | `mp4` |
| `-w, --width <number>` | Output width in pixels | Auto |
| `-h, --height <number>` | Output height in pixels | Auto |
| `-b, --bitrate <bitrate>` | Video bitrate (e.g., 1000k) | Auto |
| `--audio-bitrate <bitrate>` | Audio bitrate (e.g., 128k) | Auto |
| `--fps <number>` | Frames per second | Auto |
| `-z, --zip` | Create zip archive (bulk only) | `false` |

## 📚 API Documentation

Interactive API documentation is available at:

- **Swagger UI:** [http://localhost:3000/docs](http://localhost:3000/docs)
- **OpenAPI Spec:** [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# Upload Configuration
MAX_FILE_SIZE=500000000
UPLOAD_DIR=./public/temp

# Video Optimization Settings
DEFAULT_VIDEO_CODEC=libx264
DEFAULT_AUDIO_CODEC=aac
DEFAULT_CRF=23
DEFAULT_PRESET=medium
DEFAULT_FORMAT=mp4

# Output Settings
OUTPUT_DIR=./public/temp
```

### Optimization Presets

| Preset | Speed | Compression | Use Case |
|--------|-------|-------------|----------|
| ultrafast | Fastest | Lowest | Testing, live streaming |
| superfast | Very Fast | Low | Quick optimization |
| veryfast | Fast | Medium-Low | General use |
| faster | Fast | Medium | General use |
| fast | Moderate | Medium | Balanced |
| medium | Moderate | Good | **Recommended** |
| slow | Slow | Better | High quality needed |
| slower | Very Slow | Best | Maximum quality |
| veryslow | Slowest | Best | Archive, distribution |

### CRF (Constant Rate Factor) Guide

| CRF Value | Quality | Use Case |
|-----------|---------|----------|
| 0-17 | Visually lossless | Archive, master copies |
| 18-23 | High quality | **Recommended for web** |
| 24-28 | Medium quality | Streaming, mobile |
| 29-51 | Low quality | Low bandwidth scenarios |

## 📁 Project Structure

```
optimize-video/
├── app/
│   ├── api/
│   │   ├── optimize/          # Single video optimization endpoint
│   │   ├── bulk-optimize/     # Bulk video optimization endpoint
│   │   ├── download/          # File download endpoint
│   │   └── docs/              # Swagger spec endpoint
│   ├── docs/                  # Swagger UI page
│   └── page.tsx               # Main application page
├── cli/
│   └── optimize.ts            # CLI tool
├── lib/
│   ├── services/
│   │   └── videoOptimizer.ts  # Video optimization service
│   └── utils/
│       ├── fileHandler.ts     # File handling utilities
│       └── swagger.ts         # Swagger configuration
├── types/
│   └── index.ts               # TypeScript type definitions
├── public/
│   └── temp/                  # Temporary file storage
├── .env.example               # Environment variables template
├── Dockerfile                 # Docker configuration
├── docker-compose.yml         # Docker Compose configuration
└── package.json               # Project dependencies
```

## 🔒 Security Considerations

- File size limits enforced (500MB default)
- File type validation (video files only)
- Path traversal protection
- Automatic cleanup of old files
- No database = reduced attack surface

## 🎯 Supported Video Formats

### Input Formats
- MP4 (.mp4)
- AVI (.avi)
- MKV (.mkv)
- MOV (.mov)
- WebM (.webm)
- FLV (.flv)
- WMV (.wmv)
- MPEG (.mpeg, .mpg)

### Output Formats
- MP4 (H.264, H.265)
- WebM (VP8, VP9)
- AVI
- MKV

## 🔧 Troubleshooting

### Common Issues

**Issue: "FFmpeg not found"**
- Solution: The package includes @ffmpeg-installer/ffmpeg which automatically installs FFmpeg binaries

**Issue: "File too large"**
- Solution: Adjust `MAX_FILE_SIZE` in `.env` file

**Issue: "Out of memory during optimization"**
- Solution: Use faster preset or increase Node.js memory limit:
  ```bash
  NODE_OPTIONS="--max-old-space-size=4096" npm start
  ```

**Issue: "Permission denied writing to temp directory"**
- Solution: Ensure `public/temp` directory has write permissions:
  ```bash
  chmod 755 public/temp
  ```

## 📈 Performance Tips

1. **Use appropriate presets:** `medium` is recommended for most cases
2. **Adjust CRF:** Higher CRF (lower quality) = faster processing
3. **Limit resolution:** Specify width/height to reduce processing time
4. **Use hardware acceleration:** Enable if available in FFmpeg build
5. **Process in batches:** For bulk operations, process in smaller batches

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [FFmpeg](https://ffmpeg.org/) - Video processing
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Swagger UI](https://swagger.io/tools/swagger-ui/) - API documentation

## 📧 Support

For issues and questions:
- Open an issue on GitHub
- Check the Swagger documentation at `/docs`

---

Made with ❤️ using Next.js and FFmpeg
