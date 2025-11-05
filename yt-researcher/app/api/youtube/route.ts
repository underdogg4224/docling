import { NextRequest, NextResponse } from 'next/server';
import { YouTubeClient } from '@/lib/youtube';
import { DoclingClient } from '@/lib/docling';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/youtube
 * Add a YouTube video to the processing queue
 */
export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Initialize YouTube client
    const youtube = new YouTubeClient(process.env.YOUTUBE_API_KEY!);

    // Fetch video details
    const video = await youtube.getVideoByUrl(url);

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    // Save to Convex
    const videoId = await convex.mutation(api.videos.create, {
      yt_id: video.id,
      title: video.title,
      url: video.url,
      description: video.description,
      thumbnail: video.thumbnail,
      channel: video.channel,
      duration: video.duration,
    });

    // Start transcription process
    const docling = new DoclingClient(process.env.DOCLING_APIFY_TOKEN!);
    const webhookUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/transcribe/webhook`;

    try {
      const runId = await docling.transcribeVideo(video.url, webhookUrl);

      // Update video status
      await convex.mutation(api.videos.updateStatus, {
        id: videoId,
        status: 'transcribing',
      });

      return NextResponse.json({
        success: true,
        videoId,
        runId,
        message: 'Video added and transcription started',
      });
    } catch (transcribeError) {
      console.error('Transcription error:', transcribeError);

      // Still return success but with a warning
      return NextResponse.json({
        success: true,
        videoId,
        warning: 'Video added but transcription failed to start',
      });
    }
  } catch (error) {
    console.error('Error processing video:', error);
    return NextResponse.json(
      { error: 'Failed to process video' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/youtube/search?q=query
 * Search for YouTube videos
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const youtube = new YouTubeClient(process.env.YOUTUBE_API_KEY!);
    const videos = await youtube.searchVideos(query, 10);

    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Error searching videos:', error);
    return NextResponse.json(
      { error: 'Failed to search videos' },
      { status: 500 }
    );
  }
}
