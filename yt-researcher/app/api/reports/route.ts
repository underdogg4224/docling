import { NextRequest, NextResponse } from 'next/server';
import { ClaudeClient } from '@/lib/claude';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/reports
 * Generate a report for a video
 */
export async function POST(req: NextRequest) {
  try {
    const { videoId } = await req.json();

    if (!videoId) {
      return NextResponse.json({ error: 'videoId is required' }, { status: 400 });
    }

    // Get video
    const video = await convex.query(api.videos.get, {
      id: videoId as Id<'videos'>,
    });

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    // Get transcript
    const transcript = await convex.query(api.transcripts.getByVideoId, {
      video_id: videoId as Id<'videos'>,
    });

    if (!transcript) {
      return NextResponse.json(
        { error: 'Transcript not found. Please transcribe the video first.' },
        { status: 404 }
      );
    }

    // Update video status
    await convex.mutation(api.videos.updateStatus, {
      id: videoId as Id<'videos'>,
      status: 'classifying',
    });

    // Initialize Claude client
    const claude = new ClaudeClient(process.env.ANTHROPIC_API_KEY!);

    // Step 1: Classify content
    const classification = await claude.classifyContent(
      video.title,
      video.description || '',
      transcript.text
    );

    // Update status
    await convex.mutation(api.videos.updateStatus, {
      id: videoId as Id<'videos'>,
      status: 'generating',
    });

    // Step 2: Calculate value score
    const valueScore = await claude.calculateValueScore(
      video.title,
      video.description || '',
      transcript.text,
      classification.contentType,
      video.duration || 0
    );

    // Step 3: Generate report
    const report = await claude.generateReport(
      classification.contentType,
      video.title,
      video.description || '',
      transcript.text,
      video.channel || 'Unknown'
    );

    // Save report to Convex
    const reportId = await convex.mutation(api.reports.create, {
      video_id: videoId as Id<'videos'>,
      content_type: classification.contentType,
      markdown: report.markdown,
      summary: report.summary,
      key_points: report.keyPoints,
      value_score: valueScore,
      metadata: {
        classification: {
          confidence: classification.confidence,
          reasoning: classification.reasoning,
        },
      },
    });

    return NextResponse.json({
      success: true,
      reportId,
      contentType: classification.contentType,
      message: 'Report generated successfully',
    });
  } catch (error) {
    console.error('Report generation error:', error);

    // Try to update video status to failed
    try {
      if (req.json) {
        const { videoId } = await req.json();
        if (videoId) {
          await convex.mutation(api.videos.updateStatus, {
            id: videoId as Id<'videos'>,
            status: 'failed',
          });
        }
      }
    } catch {}

    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/reports?videoId=xxx
 * Get report for a video
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const videoId = searchParams.get('videoId');

    if (!videoId) {
      return NextResponse.json({ error: 'videoId is required' }, { status: 400 });
    }

    const report = await convex.query(api.reports.getByVideoId, {
      video_id: videoId as Id<'videos'>,
    });

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json({ report });
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json(
      { error: 'Failed to fetch report' },
      { status: 500 }
    );
  }
}
