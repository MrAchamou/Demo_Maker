# DemoMaker - Automated Visual Effects Demo Pack Generator

## Overview

DemoMaker is a professional tool for automating the generation of demo packs for JavaScript/CSS visual effects, specifically designed for Envato marketplaces (CodeCanyon, VideoHive). The application provides a complete workflow from effect upload through automated analysis, rendering, and packaging into market-ready demo packs.

The system handles 185+ visual effects with AI-powered analysis, automatically generating multiple output formats (MP4 previews, JPG thumbnails, GIF animations, color variations) while maintaining professional quality standards for marketplace submission.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript running on Vite for fast development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: Zustand for global application state (file uploads, render jobs, watermark configs)
- **3D Rendering**: React Three Fiber with Three.js for real-time effect previews
- **Animations**: Framer Motion for smooth UI transitions and micro-interactions
- **Data Fetching**: TanStack Query for server state management with real-time updates

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **File Processing**: Multi-service architecture with specialized processors:
  - Effect Analyzer: AST parsing and automatic categorization
  - Browser Renderer: Puppeteer-based automated screenshot/video capture
  - FFmpeg Processor: Video encoding, compression, and format conversion
  - Pack Assembler: ZIP generation with marketplace metadata
- **File Uploads**: Multer middleware with validation and storage management
- **Queue System**: In-memory job processing for render operations

### Data Storage Solutions
- **Primary Database**: PostgreSQL for structured data (effects, render jobs, demo packs, users)
- **File Storage**: Local filesystem with organized directory structure for uploads and outputs
- **Session Management**: Express sessions with PostgreSQL store
- **Schema Management**: Drizzle with migrations for database versioning

### Processing Pipeline
The application follows a multi-stage processing pipeline:
1. **Upload & Analysis**: Files are uploaded, validated, and analyzed for type/complexity
2. **Template Generation**: Dynamic HTML/CSS templates created based on effect type
3. **Automated Rendering**: Puppeteer captures multiple angles and variations
4. **Video Processing**: FFmpeg handles format conversion and optimization
5. **Pack Assembly**: Files are packaged with metadata and documentation

### External Dependencies
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)
- **Puppeteer**: Headless browser automation for effect rendering
- **FFmpeg**: Video processing and format conversion (fluent-ffmpeg)
- **Radix UI**: Accessible component primitives for UI elements
- **Three.js**: 3D graphics and WebGL rendering for effect previews
- **Archiver**: ZIP file creation for demo pack distribution

The architecture emphasizes automated workflows, professional output quality, and scalability to handle multiple concurrent render operations while maintaining marketplace compliance standards.