# AI YouTube Researcher

Automated YouTube video analysis and report generation powered by AI. Transform any YouTube video into detailed, structured reports with automatic transcription, content classification, and intelligent summarization.

## Features

- **YouTube Integration**: Fetch video metadata and manage video queue
- **Automatic Transcription**: Powered by Docling Apify
- **AI Content Classification**: Claude Sonnet 4 identifies content type (tutorial, review, vlog, interview, lecture)
- **Smart Report Generation**: Tailored reports based on content type
- **AI Value Scoring**: Get instant recommendations - WATCH, SKIM, or SKIP based on:
  - Content quality and depth
  - Information density (value per minute)
  - Production quality
  - Uniqueness and originality
  - Practicality of information
  - Clarity of presentation
- **Intelligent Timestamps**: For "SKIM" recommendations, get specific timestamp ranges to focus on
- **Real-time Dashboard**: Track video processing status
- **Responsive UI**: Built with Next.js 14 and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Convex (real-time database)
- **Storage**: Neon Postgres (optional, for additional data)
- **APIs**:
  - YouTube Data API v3
  - Docling Apify (transcription)
  - Anthropic Claude Sonnet 4 (AI analysis)

## Prerequisites

- Node.js 18+ and npm
- YouTube Data API key ([Get one here](https://console.cloud.google.com/apis/credentials))
- Docling Apify token ([Sign up at Apify](https://apify.com))
- Anthropic API key ([Get one here](https://console.anthropic.com))
- Convex account ([Sign up at Convex](https://convex.dev))

## Quick Start

### 1. Install Dependencies

```bash
cd yt-researcher
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:

```env
# YouTube API
YOUTUBE_API_KEY=your_youtube_api_key_here
YOUTUBE_CLIENT_ID=your_youtube_client_id_here
YOUTUBE_CLIENT_SECRET=your_youtube_client_secret_here

# Docling Apify
DOCLING_APIFY_TOKEN=your_apify_token_here

# Anthropic Claude
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Convex
NEXT_PUBLIC_CONVEX_URL=your_convex_deployment_url_here
CONVEX_DEPLOYMENT=your_convex_deployment_here

# Optional: Neon Postgres
DATABASE_URL=your_neon_postgres_connection_string_here

# Base URL (for webhooks)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Set Up Convex

Initialize and deploy your Convex backend:

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to existing)
- Deploy your schema and functions
- Generate TypeScript types
- Start the Convex development server

Copy the deployment URL and add it to your `.env.local` as `NEXT_PUBLIC_CONVEX_URL`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Adding Videos

1. Go to the Dashboard
2. Paste a YouTube URL in the input field
3. Click "Add Video"
4. The system will:
   - Fetch video metadata from YouTube
   - Start transcription via Docling Apify
   - Update status in real-time

### Generating Reports

Once a video is transcribed:

1. Navigate to the video detail page
2. Click "Generate Report"
3. Claude will:
   - Classify the content type
   - Generate a tailored report
   - Extract key points and summary

### Viewing Reports

- View all reports in the Reports page
- Click on any report to see the full analysis
- Reports include:
  - **Value Score**: Overall score (0-100) and recommendation (WATCH/SKIM/SKIP)
  - **Criteria Breakdown**: Detailed scores for 6 quality metrics
  - **Smart Timestamps**: For SKIM recommendations, get 2-4 key segments to focus on
  - Content type classification
  - Summary and key points
  - Detailed markdown report

## Value Scoring System

Every video receives an AI-powered value score to help you decide if it's worth your time.

### Scoring Criteria (0-100 each)

1. **Content Quality** - Depth of information, accuracy, expertise demonstrated
2. **Information Density** - Value per minute (high insights vs. filler)
3. **Production Quality** - Audio/video quality, editing, professionalism
4. **Uniqueness** - Novel perspectives, rare insights vs. commonly available info
5. **Practicality** - Actionable takeaways, real-world applicability
6. **Clarity** - How well concepts are explained, organization, ease of understanding

### Recommendations

- **👀 WATCH (75-100)**: High-quality content worth watching in full
  - Exceptional information density
  - Unique insights or perspectives
  - Professional production
  - Clear, actionable takeaways

- **⏩ SKIM (40-74)**: Some valuable content, but can skip parts
  - Mixed quality with valuable segments
  - Includes 2-4 recommended timestamp ranges
  - Focus on key moments to save time
  - Good for quick overview

- **⏭️ SKIP (0-39)**: Low value, better alternatives likely available
  - Low information density (too much filler)
  - Common information easily found elsewhere
  - Poor production or unclear presentation
  - Limited actionable value

## Project Structure

```
yt-researcher/
├── app/
│   ├── api/
│   │   ├── youtube/         # YouTube video fetching
│   │   ├── transcribe/      # Transcription endpoints
│   │   └── reports/         # Report generation
│   ├── dashboard/           # Main dashboard UI
│   ├── reports/             # Reports listing and detail
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page
├── convex/
│   ├── schema.ts            # Database schema
│   ├── videos.ts            # Video queries/mutations
│   ├── transcripts.ts       # Transcript queries/mutations
│   └── reports.ts           # Report queries/mutations
├── lib/
│   ├── youtube.ts           # YouTube API client
│   ├── docling.ts           # Docling Apify client
│   ├── claude.ts            # Claude AI client
│   └── utils.ts             # Utility functions
├── components/
│   └── ui/                  # Reusable UI components
└── public/                  # Static assets
```

## Content Types

The AI automatically classifies videos into these types:

| Type | Icon | Report Format |
|------|------|---------------|
| **Tutorial** | 📚 | Step-by-step guide with timestamps |
| **Review** | ⭐ | Pros/cons analysis and verdict |
| **Vlog** | 📹 | Timeline of events and highlights |
| **Interview** | 🎤 | Q&A extraction with insights |
| **Lecture** | 🎓 | Comprehensive study notes |
| **Other** | 📄 | General summary and key points |

## API Endpoints

### POST /api/youtube
Add a YouTube video to the processing queue.

**Request:**
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

### GET /api/youtube/search?q=query
Search for YouTube videos.

### POST /api/transcribe
Start or check transcription status.

**Request:**
```json
{
  "videoId": "convex_video_id",
  "runId": "apify_run_id"  // optional
}
```

### POST /api/reports
Generate a report for a transcribed video.

**Request:**
```json
{
  "videoId": "convex_video_id"
}
```

### GET /api/reports?videoId=xxx
Get report for a specific video.

## Rate Limits & Quotas

- **YouTube API**: 10,000 units/day (free tier)
- **Docling Apify**: Pay per minute transcribed
- **Claude API**: Rate limits apply based on your plan
- **Convex**: Free tier includes 1GB storage

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

### Deploying

The application can be deployed to:
- **Vercel** (recommended for Next.js)
- **Netlify**
- **Any Node.js hosting platform**

Make sure to:
1. Set all environment variables in your hosting platform
2. Deploy your Convex backend: `npx convex deploy`
3. Update webhook URLs to use your production domain

## Troubleshooting

### Transcription Webhook Not Working

- Ensure `NEXT_PUBLIC_BASE_URL` is set to your public URL
- For local development, use a service like ngrok to expose localhost
- Check Apify webhook logs for errors

### Convex Connection Issues

- Verify `NEXT_PUBLIC_CONVEX_URL` is correct
- Run `npx convex dev` to ensure backend is deployed
- Check Convex dashboard for error logs

### YouTube API Quota Exceeded

- Monitor your quota in Google Cloud Console
- Consider implementing caching for repeated requests
- Upgrade to a paid plan if needed

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

MIT License - see LICENSE file for details

## Acknowledgments

- [Next.js](https://nextjs.org)
- [Convex](https://convex.dev)
- [Neon](https://neon.tech)
- [Docling Apify](https://apify.com/apify/docling)
- [Anthropic Claude](https://anthropic.com)
- [YouTube Data API](https://developers.google.com/youtube/v3)
