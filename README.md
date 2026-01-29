# Congress Alignment Tracker

A web app that helps you discover which members of Congress align with your views on key legislation. Swipe through bills, indicate your position, and see which representatives vote the way you would.

## Features

- **Swipe-based voting** - Agree, disagree, or skip bills with intuitive swipe gestures or keyboard controls
- **Real-time scoring** - See how representatives align with your positions as you vote
- **Party breakdown** - View average alignment scores by party
- **Search & filter** - Filter results by name, party, or state
- **Detailed views** - Click any representative to see their vote breakdown on each bill
- **Shareable results** - Your selections are encoded in the URL for easy sharing

## Tech Stack

- **React Router 7** (Remix) - Full-stack React framework with SSR
- **React 19** - Latest React with concurrent features
- **TypeScript** - Full type safety
- **Tailwind CSS 4** - Utility-first styling
- **Vitest** - Unit testing
- **XLSX parsing** - Server-side spreadsheet processing

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn

### Environment Variables

Create a `.env` file with:

```env
# URL to the XLSX data source (Google Sheets export or direct link)
XLSX_SOURCE_URL=https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=xlsx

# Cache TTL in milliseconds (default: 24 hours)
CACHE_TTL_MS=86400000
```

If no `XLSX_SOURCE_URL` is set, the app will look for a local file at `data/*.xlsx` or fall back to mock data.

### Development

```bash
# Start dev server
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Type check
npm run typecheck

# Lint
npm run lint
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Data Source

The app expects an XLSX file

### Data Flow

1. **Server**: Fetches XLSX from URL or local file
2. **Parse**: Extracts bills, representatives, and votes
3. **Normalize**: Converts to typed Dataset
4. **Cache**: Stores in memory for 24 hours
5. **Client**: Receives dataset via loader, calculates scores client-side

## Keyboard Shortcuts

| Key           | Action                     |
| ------------- | -------------------------- |
| ← Arrow Left  | Disagree with current bill |
| → Arrow Right | Agree with current bill    |
| ↓ Arrow Down  | Skip current bill          |

## License

MIT
