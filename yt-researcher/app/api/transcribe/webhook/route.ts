import { NextRequest, NextResponse } from 'next/server';
import { DoclingClient } from '@/lib/docling';
import { ClaudeClient } from '@/lib/claude';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/transcribe/webhook
 * Webhook receiver for Docling Apify transcription completion
 */
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // Extract run ID from webhook payload
    const runId = data.resource?.id;

    if (!runId) {
      return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 });
    }

    // Get transcription result
    const docling = new DoclingClient(process.env.DOCLING_APIFY_TOKEN!);
    const transcription = await docling.getTranscription(runId);

    if (!transcription) {
      return NextResponse.json(
        { error: 'Transcription not found' },
        { status: 404 }
      );
    }

    // Find the video by YouTube URL (you may need to store runId in video record)
    // For now, we'll process the transcription directly

    // TODO: Link transcription to video using stored runId mapping
    // This is a simplified version - in production, you'd store the runId
    // when starting transcription and look up the video_id here

    return NextResponse.json({
      success: true,
      message: 'Transcription received',
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}
