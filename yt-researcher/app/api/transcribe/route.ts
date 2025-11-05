import { NextRequest, NextResponse } from 'next/server';
import { DoclingClient } from '@/lib/docling';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/transcribe
 * Manually trigger transcription for a video (or check status)
 */
export async function POST(req: NextRequest) {
  try {
    const { videoId, runId } = await req.json();

    if (!videoId && !runId) {
      return NextResponse.json(
        { error: 'videoId or runId is required' },
        { status: 400 }
      );
    }

    const docling = new DoclingClient(process.env.DOCLING_APIFY_TOKEN!);

    // If runId provided, check status and get result
    if (runId) {
      const status = await docling.getRunStatus(runId);

      if (status === 'SUCCEEDED') {
        const transcription = await docling.getTranscription(runId);

        if (transcription && videoId) {
          // Save transcription to Convex
          await convex.mutation(api.transcripts.create, {
            video_id: videoId as Id<'videos'>,
            text: transcription.text,
            language: transcription.language,
            duration: transcription.duration,
            segments: transcription.segments,
          });

          return NextResponse.json({
            success: true,
            status: 'completed',
            transcription,
          });
        }

        return NextResponse.json({
          success: true,
          status: 'completed',
          transcription,
        });
      }

      return NextResponse.json({
        success: true,
        status: status.toLowerCase(),
      });
    }

    // If only videoId provided, get video and start transcription
    if (videoId) {
      const video = await convex.query(api.videos.get, {
        id: videoId as Id<'videos'>,
      });

      if (!video) {
        return NextResponse.json({ error: 'Video not found' }, { status: 404 });
      }

      const newRunId = await docling.transcribeVideo(video.url);

      await convex.mutation(api.videos.updateStatus, {
        id: videoId as Id<'videos'>,
        status: 'transcribing',
      });

      return NextResponse.json({
        success: true,
        runId: newRunId,
        message: 'Transcription started',
      });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: 'Failed to process transcription' },
      { status: 500 }
    );
  }
}
