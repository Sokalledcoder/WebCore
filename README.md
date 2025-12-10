<div align="center">

# WebCore

### Personal Knowledge Hub

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A frictionless personal knowledge management system for organizing links, notes, and ideas.

[Features](#features) • [Quick Start](#getting-started) • [Documentation](./DOCUMENTATION.md) • [Chrome Extension](#chrome-extension)

</div>

---

## Features

| Feature | Description |
|---------|-------------|
| **Quick Capture** | Add links, text notes, or images with minimal friction |
| **Voice Input** | OpenAI Whisper integration for voice-to-text notes |
| **Multi-link Paste** | Batch-paste multiple URLs from tab managers |
| **Subjects** | Hierarchical thematic organization |
| **Tags** | Quick labels across subjects |
| **Mind Map View** | Visual canvas with draggable nodes and connections |
| **Full-text Search** | Search across all content |
| **Data Export/Import** | JSON backup and restore |
| **Chrome Extension** | Capture from any webpage |
| **Dark Theme** | Clean, minimal dark UI |

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Database** | SQLite via Prisma ORM |
| **Styling** | TailwindCSS + shadcn/ui |
| **State** | Zustand |
| **Voice** | OpenAI Whisper API |
| **Containerization** | Docker |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

Copy the example environment file and add your OpenAI API key:

```bash
cp .env.example .env
```

Edit `.env` and set your `OPENAI_API_KEY` (required for voice input).

### 3. Initialize the database

```bash
npm run db:generate
npm run db:push
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/webcore
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/
│   │   ├── api/            # API routes
│   │   ├── subject/[id]/   # Subject pages
│   │   └── page.tsx        # Home page
│   ├── components/
│   │   ├── ui/             # Base UI components
│   │   └── *.tsx           # Feature components
│   ├── hooks/              # Custom React hooks
│   └── lib/                # Utilities and database
├── .env                    # Environment variables
└── package.json
```

## API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/entries` | GET | List entries (filterable) |
| `/api/entries` | POST | Create entry |
| `/api/entries/[id]` | GET/PATCH/DELETE | CRUD single entry |
| `/api/entries/[id]/subjects` | POST/DELETE | Add/remove from subject |
| `/api/subjects` | GET/POST | List/create subjects |
| `/api/subjects/[id]` | GET/PATCH/DELETE | CRUD single subject |
| `/api/search` | GET | Full-text search |
| `/api/transcribe` | POST | Whisper transcription |

## Usage Tips

- **Paste multiple URLs**: Copy several links from your browser or tab manager and paste them all at once
- **Voice input**: Click the microphone icon, speak, and click again to transcribe
- **Mind map**: Go to any subject and click "Mind Map" to arrange entries visually
- **Quick search**: Use the search bar to find any entry by content, title, or notes

## Chrome Extension

A Chrome extension is included for capturing content directly from your browser.

### Installation

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `extension/` folder

### Usage

- **Click icon**: Current page URL is pre-filled
- **Right-click menu**: Capture links, text selections, images, or pages
- **Keyboard**: `Ctrl+Shift+W` to open popup

See [extension/README.md](./extension/README.md) for full documentation.

## Docker Deployment

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

The app will be available at http://localhost:3000 with persistent storage for the database and uploads.

## Documentation

For comprehensive technical documentation including:
- Complete API reference
- Database schema details
- Architecture overview
- Component documentation
- Development workflow

See **[DOCUMENTATION.md](./DOCUMENTATION.md)**

## Future Enhancements

- [ ] Mobile-responsive design improvements
- [ ] Keyboard shortcuts
- [ ] AI-powered content suggestions
- [ ] Collaborative sharing
- [ ] Browser sync

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with determination and lots of coffee

</div>
