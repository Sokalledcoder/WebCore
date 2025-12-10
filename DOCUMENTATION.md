# WebCore — Technical Documentation

> **For AI Assistants & Developers**: This document provides comprehensive technical details for understanding, running, and extending the WebCore project.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Quick Start Guide](#quick-start-guide)
4. [Environment Setup](#environment-setup)
5. [Database Schema](#database-schema)
6. [API Reference](#api-reference)
7. [Frontend Components](#frontend-components)
8. [State Management](#state-management)
9. [Browser Extension](#browser-extension)
10. [Docker Deployment](#docker-deployment)
11. [Development Workflow](#development-workflow)
12. [Troubleshooting](#troubleshooting)

---

## Project Overview

**WebCore** is a personal knowledge management system designed for frictionless capture and organization of links, text notes, and images. It functions as a "second brain" where users can quickly save web content, organize it into thematic subjects, and visualize relationships using a mind map interface.

### Core Features

| Feature | Description |
|---------|-------------|
| **Quick Capture** | Add links, text, or images with minimal friction |
| **Voice Input** | OpenAI Whisper integration for voice-to-text notes |
| **Multi-link Paste** | Batch-paste multiple URLs from tab managers |
| **Subjects** | Hierarchical thematic organization |
| **Tags** | Quick labels across subjects |
| **Mind Map View** | Visual canvas with draggable nodes and connections |
| **Full-text Search** | Search across all content |
| **Data Export/Import** | JSON backup and restore |
| **Chrome Extension** | Capture from any webpage |

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Database** | SQLite via Prisma ORM |
| **Styling** | TailwindCSS + shadcn/ui |
| **State** | Zustand |
| **Voice** | OpenAI Whisper API |
| **Containerization** | Docker |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
├─────────────────────────────────────────────────────────────────┤
│  React Components (Next.js App Router)                          │
│  ├── QuickCapture.tsx     - Entry creation UI                   │
│  ├── EntryList.tsx        - Chronological feed                  │
│  ├── EntryCard.tsx        - Individual entry display/edit       │
│  ├── SubjectList.tsx      - Subject sidebar                     │
│  ├── SearchBar.tsx        - Full-text search                    │
│  ├── VoiceInput.tsx       - Whisper integration                 │
│  ├── DropZone.tsx         - Drag & drop file upload             │
│  └── DataManagement.tsx   - Export/Import UI                    │
│                                                                  │
│  State: Zustand Store (src/lib/store.ts)                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API LAYER (Next.js)                         │
├─────────────────────────────────────────────────────────────────┤
│  /api/entries          - CRUD for entries                       │
│  /api/entries/[id]     - Single entry operations                │
│  /api/entries/[id]/subjects - Entry-subject assignments         │
│  /api/subjects         - CRUD for subjects                      │
│  /api/subjects/[id]    - Single subject operations              │
│  /api/tags             - CRUD for tags                          │
│  /api/connections      - Mind map connections                   │
│  /api/search           - Full-text search                       │
│  /api/transcribe       - Whisper voice transcription            │
│  /api/metadata         - URL metadata extraction                │
│  /api/upload           - Image file uploads                     │
│  /api/export           - Data export                            │
│  /api/import           - Data import                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (SQLite)                            │
├─────────────────────────────────────────────────────────────────┤
│  Tables:                                                        │
│  ├── entries           - Core content (links, text, images)     │
│  ├── subjects          - Hierarchical categories                │
│  ├── tags              - Quick labels                           │
│  ├── entry_subjects    - Many-to-many junction                  │
│  ├── entry_tags        - Many-to-many junction                  │
│  └── entry_connections - Mind map relationships                 │
└─────────────────────────────────────────────────────────────────┘
```

### Directory Structure

```
/WebCore
├── prisma/
│   └── schema.prisma         # Database schema definition
├── src/
│   ├── app/
│   │   ├── api/              # API route handlers
│   │   │   ├── entries/      # Entry CRUD endpoints
│   │   │   ├── subjects/     # Subject CRUD endpoints
│   │   │   ├── tags/         # Tag CRUD endpoints
│   │   │   ├── connections/  # Mind map connections
│   │   │   ├── search/       # Full-text search
│   │   │   ├── transcribe/   # Whisper API proxy
│   │   │   ├── metadata/     # URL metadata extraction
│   │   │   ├── upload/       # Image uploads
│   │   │   ├── export/       # Data export
│   │   │   └── import/       # Data import
│   │   ├── subject/[id]/     # Subject detail pages
│   │   ├── entry/[id]/       # Entry detail pages (if exists)
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout
│   │   └── page.tsx          # Home page
│   ├── components/
│   │   ├── ui/               # shadcn/ui base components
│   │   ├── QuickCapture.tsx  # Entry creation
│   │   ├── EntryList.tsx     # Entry feed
│   │   ├── EntryCard.tsx     # Entry display/edit
│   │   ├── SubjectList.tsx   # Subject management
│   │   ├── SearchBar.tsx     # Search interface
│   │   ├── VoiceInput.tsx    # Voice recording
│   │   ├── DropZone.tsx      # File drag & drop
│   │   └── DataManagement.tsx# Export/Import
│   ├── hooks/                # Custom React hooks
│   └── lib/
│       ├── db.ts             # Prisma client singleton
│       ├── store.ts          # Zustand state store
│       ├── utils.ts          # Utility functions
│       └── whisper.ts        # Whisper API helpers
├── extension/                # Chrome extension
│   ├── manifest.json         # Extension config (Manifest V3)
│   ├── popup.html            # Popup UI
│   ├── popup.js              # Popup logic
│   ├── background.js         # Context menus & background tasks
│   └── icons/                # Extension icons
├── public/
│   └── uploads/              # Uploaded images
├── .env.example              # Environment template
├── Dockerfile                # Production container
├── docker-compose.yml        # Container orchestration
├── next.config.js            # Next.js configuration
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies & scripts
```

---

## Quick Start Guide

### Prerequisites

- **Node.js** 18+ (recommended: 20.x)
- **npm** 9+ or **pnpm**
- **OpenAI API Key** (optional, for voice transcription)

### Step-by-Step Setup

```bash
# 1. Clone the repository
git clone https://github.com/Sokalledcoder/WebCore.git
cd WebCore

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Edit .env and add your OpenAI API key (optional)
# OPENAI_API_KEY="sk-your-api-key-here"

# 5. Generate Prisma client
npm run db:generate

# 6. Initialize database
npm run db:push

# 7. Start development server
npm run dev
```

The application will be available at **http://localhost:3000**

### NPM Scripts Reference

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `next dev` | Start development server with hot reload |
| `build` | `next build` | Create production build |
| `start` | `next start` | Start production server |
| `lint` | `next lint` | Run ESLint |
| `db:generate` | `prisma generate` | Generate Prisma client |
| `db:push` | `prisma db push` | Push schema to database |
| `db:studio` | `prisma studio` | Open Prisma Studio GUI |
| `db:seed` | `tsx prisma/seed.ts` | Seed database with sample data |

---

## Environment Setup

### Required Environment Variables

Create a `.env` file in the project root:

```bash
# Database Configuration
# SQLite file path (relative to prisma folder)
DATABASE_URL="file:./dev.db"

# OpenAI API Key (required for voice transcription)
# Get your key from: https://platform.openai.com/api-keys
OPENAI_API_KEY="sk-your-api-key-here"
```

### Environment Variable Details

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | SQLite database file path. Format: `file:./path/to/db.db` |
| `OPENAI_API_KEY` | No* | OpenAI API key for Whisper transcription. *Required only for voice input feature. |

### Production Environment

For Docker deployment, environment variables are set in `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=production
  - DATABASE_URL=file:/app/data/webcore.db
  - OPENAI_API_KEY=${OPENAI_API_KEY}  # Pass from host
```

---

## Database Schema

### Entity Relationship Diagram

```
┌───────────────┐       ┌─────────────────┐       ┌───────────────┐
│    Subject    │       │  EntrySubject   │       │     Entry     │
├───────────────┤       ├─────────────────┤       ├───────────────┤
│ id (PK)       │◄──────│ subjectId (FK)  │       │ id (PK)       │
│ name          │       │ entryId (FK)    │──────►│ type          │
│ description   │       └─────────────────┘       │ content       │
│ color         │                                 │ title         │
│ parentId (FK) │───┐                             │ note          │
│ createdAt     │   │                             │ metadata      │
│ updatedAt     │◄──┘ (self-ref)                  │ positionX     │
└───────────────┘                                 │ positionY     │
                                                  │ createdAt     │
                                                  │ updatedAt     │
┌───────────────┐       ┌─────────────────┐       └───────┬───────┘
│     Tag       │       │    EntryTag     │               │
├───────────────┤       ├─────────────────┤               │
│ id (PK)       │◄──────│ tagId (FK)      │               │
│ name (unique) │       │ entryId (FK)    │───────────────┘
│ color         │       └─────────────────┘
│ createdAt     │
└───────────────┘       ┌─────────────────────┐
                        │  EntryConnection    │
                        ├─────────────────────┤
                        │ id (PK)             │
                        │ sourceId (FK)       │──────► Entry
                        │ targetId (FK)       │──────► Entry
                        │ label               │
                        │ subjectId           │
                        │ createdAt           │
                        └─────────────────────┘
```

### Model Definitions

#### Entry
The core content unit. Can be a link, text note, or image.

```typescript
{
  id: string;          // CUID primary key
  type: "link" | "text" | "image";
  content: string;     // URL, text content, or image path
  title: string | null;
  note: string | null; // User annotation
  metadata: string | null; // JSON string for extra data
  positionX: number | null; // Mind map X coordinate
  positionY: number | null; // Mind map Y coordinate
  createdAt: Date;
  updatedAt: Date;
}
```

#### Subject
Thematic container with hierarchical support.

```typescript
{
  id: string;
  name: string;
  description: string | null;
  color: string;       // Hex color for UI accent
  parentId: string | null; // For hierarchy
  createdAt: Date;
  updatedAt: Date;
}
```

#### Tag
Quick labels for cross-cutting organization.

```typescript
{
  id: string;
  name: string;        // Must be unique
  color: string;
  createdAt: Date;
}
```

#### EntryConnection
Relationships between entries for mind map visualization.

```typescript
{
  id: string;
  sourceId: string;    // Source entry
  targetId: string;    // Target entry
  label: string | null;
  subjectId: string | null; // Optional context
  createdAt: Date;
}
```

---

## API Reference

### Entries API

#### `GET /api/entries`
Retrieve entries with optional filtering.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `subjectId` | string | Filter by subject |
| `q` | string | Search query |
| `type` | string | Filter by type (link/text/image) |

**Response:** `Entry[]`

#### `POST /api/entries`
Create a new entry.

**Request Body:**
```json
{
  "type": "link",
  "content": "https://example.com",
  "title": "Example Site",
  "note": "Interesting article",
  "subjectIds": ["subject-id-1", "subject-id-2"]
}
```

**Response:** `Entry`

#### `GET /api/entries/[id]`
Get single entry by ID.

#### `PATCH /api/entries/[id]`
Update entry fields.

**Request Body:**
```json
{
  "title": "Updated Title",
  "note": "Updated note",
  "positionX": 100,
  "positionY": 200
}
```

#### `DELETE /api/entries/[id]`
Delete entry.

#### `POST /api/entries/[id]/subjects`
Add entry to a subject.

**Request Body:**
```json
{
  "subjectId": "subject-id"
}
```

#### `DELETE /api/entries/[id]/subjects`
Remove entry from a subject.

**Request Body:**
```json
{
  "subjectId": "subject-id"
}
```

---

### Subjects API

#### `GET /api/subjects`
List all subjects with entry counts.

**Response:**
```json
[
  {
    "id": "clp...",
    "name": "Research",
    "description": "Research materials",
    "color": "#3b82f6",
    "parentId": null,
    "_count": { "entries": 15 },
    "children": []
  }
]
```

#### `POST /api/subjects`
Create a new subject.

**Request Body:**
```json
{
  "name": "New Subject",
  "description": "Optional description",
  "color": "#3b82f6",
  "parentId": "parent-subject-id"
}
```

#### `GET /api/subjects/[id]`
Get subject with entries.

#### `PATCH /api/subjects/[id]`
Update subject.

#### `DELETE /api/subjects/[id]`
Delete subject (entries are preserved, just unlinked).

---

### Tags API

#### `GET /api/tags`
List all tags.

#### `POST /api/tags`
Create a new tag.

**Request Body:**
```json
{
  "name": "important",
  "color": "#ef4444"
}
```

---

### Search API

#### `GET /api/search?q=query`
Full-text search across entries.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Search query (required) |

**Response:** `Entry[]` (matching entries)

---

### Connections API

#### `GET /api/connections?subjectId=id`
Get mind map connections for a subject.

#### `POST /api/connections`
Create a connection between entries.

**Request Body:**
```json
{
  "sourceId": "entry-id-1",
  "targetId": "entry-id-2",
  "label": "Related to",
  "subjectId": "subject-id"
}
```

#### `DELETE /api/connections/[id]`
Delete a connection.

---

### Transcribe API

#### `POST /api/transcribe`
Transcribe audio using OpenAI Whisper.

**Request:** `multipart/form-data` with audio file

**Response:**
```json
{
  "text": "Transcribed text content"
}
```

---

### Metadata API

#### `GET /api/metadata?url=encoded-url`
Extract metadata from a URL (title, description, favicon).

**Response:**
```json
{
  "title": "Page Title",
  "description": "Page description",
  "image": "https://example.com/og-image.jpg",
  "favicon": "https://example.com/favicon.ico"
}
```

---

### Upload API

#### `POST /api/upload`
Upload an image file.

**Request:** `multipart/form-data` with image file

**Response:**
```json
{
  "path": "/uploads/filename.jpg"
}
```

---

### Export/Import API

#### `GET /api/export`
Export all data as JSON.

**Response:**
```json
{
  "version": "1.0",
  "exportedAt": "2024-01-01T00:00:00Z",
  "subjects": [...],
  "entries": [...],
  "tags": [...]
}
```

#### `POST /api/import`
Import data from JSON backup.

**Request Body:** Export JSON format

---

## Frontend Components

### Core Components

| Component | File | Purpose |
|-----------|------|---------|
| `QuickCapture` | `src/components/QuickCapture.tsx` | Main entry creation interface with voice input and multi-link detection |
| `EntryList` | `src/components/EntryList.tsx` | Chronological feed of entries |
| `EntryCard` | `src/components/EntryCard.tsx` | Individual entry display with edit/delete capabilities |
| `SubjectList` | `src/components/SubjectList.tsx` | Sidebar for subject navigation and management |
| `SearchBar` | `src/components/SearchBar.tsx` | Full-text search interface |
| `VoiceInput` | `src/components/VoiceInput.tsx` | Microphone button with Whisper integration |
| `DropZone` | `src/components/DropZone.tsx` | Drag & drop file upload area |
| `DataManagement` | `src/components/DataManagement.tsx` | Export/Import data UI |

### UI Components (shadcn/ui)

Located in `src/components/ui/`:
- `button.tsx` - Button variants
- `dialog.tsx` - Modal dialogs
- `dropdown-menu.tsx` - Dropdown menus
- `input.tsx` - Text inputs
- `label.tsx` - Form labels
- `scroll-area.tsx` - Custom scrollbars
- `separator.tsx` - Visual dividers
- `toast.tsx` - Toast notifications
- `tooltip.tsx` - Hover tooltips

---

## State Management

WebCore uses **Zustand** for client-side state management.

### Store Structure (`src/lib/store.ts`)

```typescript
interface AppState {
  // Data
  entries: Entry[];
  subjects: Subject[];
  tags: Tag[];

  // Loading states
  isLoadingEntries: boolean;
  isLoadingSubjects: boolean;
  isLoadingTags: boolean;

  // Filters
  activeSubjectId: string | null;
  searchQuery: string;

  // UI
  isQuickCaptureOpen: boolean;

  // Actions
  fetchEntries: (subjectId?, query?) => Promise<void>;
  fetchSubjects: () => Promise<void>;
  fetchTags: () => Promise<void>;
  addEntry: (entry) => void;
  updateEntry: (entry) => void;
  removeEntry: (id) => void;
  // ... more actions
}
```

### Usage in Components

```typescript
import { useAppStore } from "@/lib/store";

function MyComponent() {
  const { entries, fetchEntries, isLoadingEntries } = useAppStore();
  
  useEffect(() => {
    fetchEntries();
  }, []);

  // ...
}
```

---

## Browser Extension

The Chrome extension allows capturing content from any webpage.

### Installation

1. Open Chrome → `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/` folder

### Features

- **Popup capture**: Click extension icon → current page is pre-filled
- **Context menu**: Right-click to capture links, text selection, images, or pages
- **Keyboard shortcut**: `Ctrl+Shift+W` (configurable)

### Configuration

The extension connects to `http://localhost:3000` by default. Click the ⚙️ icon in the popup to change the server URL.

### Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension configuration (Manifest V3) |
| `popup.html` | Popup UI |
| `popup.js` | Popup logic and API calls |
| `background.js` | Context menu setup and handlers |

---

## Docker Deployment

### Quick Deploy

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Docker Configuration

**Dockerfile** features:
- Multi-stage build (builder + runner)
- Node.js 20 Alpine base
- Non-root user for security
- Standalone Next.js output
- SQLite persistence in `/app/data`

**docker-compose.yml** provides:
- Volume persistence for database and uploads
- Automatic restart
- Port 3000 mapping

### Production Deployment

For production, add your OpenAI key:

```yaml
# docker-compose.yml
services:
  webcore:
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
```

Then run with:
```bash
OPENAI_API_KEY=sk-your-key docker-compose up -d
```

---

## Development Workflow

### Making Changes

1. **Backend API changes**: Edit files in `src/app/api/`
2. **Frontend changes**: Edit components in `src/components/`
3. **Database changes**: 
   - Modify `prisma/schema.prisma`
   - Run `npm run db:push`
   - Run `npm run db:generate`

### Code Style

- TypeScript with strict mode
- ESLint + Prettier (run `npm run lint`)
- TailwindCSS for styling
- shadcn/ui component patterns

### Adding New Features

1. **New API endpoint**: Create folder in `src/app/api/[name]/route.ts`
2. **New component**: Add to `src/components/` 
3. **Database model**: Add to `prisma/schema.prisma`
4. **State**: Extend store in `src/lib/store.ts`

### Testing API Endpoints

Use curl or HTTPie:

```bash
# List entries
curl http://localhost:3000/api/entries

# Create entry
curl -X POST http://localhost:3000/api/entries \
  -H "Content-Type: application/json" \
  -d '{"type":"link","content":"https://example.com"}'

# Search
curl "http://localhost:3000/api/search?q=example"
```

---

## Troubleshooting

### Common Issues

#### "Database does not exist"
```bash
npm run db:push
```

#### "Prisma client not generated"
```bash
npm run db:generate
```

#### "OPENAI_API_KEY not set" (voice input fails)
Add your key to `.env`:
```
OPENAI_API_KEY=sk-your-key
```

#### "Port 3000 already in use"
```bash
# Find process
lsof -i :3000

# Kill it
kill -9 <PID>
```

#### Docker: "Database is locked"
This can happen with SQLite. Restart the container:
```bash
docker-compose restart
```

#### Extension not connecting
1. Check if WebCore server is running
2. Verify server URL in extension settings (⚙️ icon)
3. Ensure CORS is allowed (it is by default in development)

### Database Reset

To completely reset the database:

```bash
rm prisma/dev.db
npm run db:push
```

### View Database Contents

```bash
npm run db:studio
```
Opens Prisma Studio at http://localhost:5555

---

## License

MIT License - See LICENSE file for details.

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

*Documentation last updated: December 2024*
