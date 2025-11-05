/**
 * Claude AI Integration
 * Handles content classification and report generation
 */

import Anthropic from '@anthropic-ai/sdk';

export type ContentType = 'tutorial' | 'review' | 'vlog' | 'interview' | 'lecture' | 'other';
export type ValueRecommendation = 'watch' | 'skim' | 'skip';

export interface ClassificationResult {
  contentType: ContentType;
  confidence: number;
  reasoning: string;
}

export interface ReportResult {
  markdown: string;
  summary: string;
  keyPoints: string[];
}

export interface ValueScoreResult {
  overall_score: number; // 0-100
  recommendation: ValueRecommendation;
  criteria_scores: {
    content_quality: number;
    information_density: number;
    production_quality: number;
    uniqueness: number;
    practicality: number;
    clarity: number;
  };
  reasoning: string;
  skim_timestamps?: Array<{
    start: string;
    end: string;
    reason: string;
  }>;
}

export class ClaudeClient {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  /**
   * Classify video content type based on transcript
   */
  async classifyContent(
    title: string,
    description: string,
    transcript: string
  ): Promise<ClassificationResult> {
    const prompt = `You are a video content classifier. Analyze the following YouTube video and classify it into ONE of these categories:

1. **tutorial** - Step-by-step instructional content teaching how to do something
2. **review** - Product, service, or content review with opinions and evaluations
3. **vlog** - Personal diary-style content or lifestyle documentation
4. **interview** - Conversation between interviewer and interviewee(s)
5. **lecture** - Educational content presenting information on a topic
6. **other** - Content that doesn't fit the above categories

Video Title: ${title}

Video Description: ${description}

Transcript (first 3000 chars): ${transcript.substring(0, 3000)}

Respond in JSON format:
{
  "contentType": "tutorial|review|vlog|interview|lecture|other",
  "confidence": 0.0-1.0,
  "reasoning": "Brief explanation of why you chose this classification"
}`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);
    return result as ClassificationResult;
  }

  /**
   * Generate a report based on content type
   */
  async generateReport(
    contentType: ContentType,
    title: string,
    description: string,
    transcript: string,
    channelName: string
  ): Promise<ReportResult> {
    const templates = {
      tutorial: `Create a comprehensive step-by-step guide based on this tutorial video. Include:
- Overview of what will be learned
- Prerequisites
- Detailed steps with timestamps
- Tips and best practices
- Common pitfalls to avoid
- Conclusion and next steps`,

      review: `Create a detailed review summary including:
- Product/service being reviewed
- Key features discussed
- Pros (with timestamps)
- Cons (with timestamps)
- Reviewer's verdict/recommendation
- Price/value assessment (if mentioned)
- Who this is for`,

      vlog: `Create a timeline summary of this vlog including:
- Brief overview
- Timeline of events/topics with timestamps
- Key moments or highlights
- People/places mentioned
- Overall theme or takeaway`,

      interview: `Create a Q&A extraction with:
- Overview of the interview
- Background on the interviewee
- Key questions and answers (with timestamps)
- Main insights and takeaways
- Notable quotes
- Conclusion`,

      lecture: `Create comprehensive study notes including:
- Topic overview
- Key concepts explained (with timestamps)
- Important definitions
- Examples and case studies mentioned
- Summary of main points
- Further learning resources (if mentioned)`,

      other: `Create a general summary including:
- Content overview
- Main topics covered (with timestamps)
- Key points and insights
- Notable moments
- Conclusion`,
    };

    const template = templates[contentType];

    const prompt = `You are creating a detailed report for a YouTube video.

Video Title: ${title}
Channel: ${channelName}
Content Type: ${contentType}
Description: ${description}

Full Transcript:
${transcript}

${template}

Format the report in clean Markdown with proper headings, bullet points, and timestamp references where appropriate. Also provide:
1. A brief summary (2-3 sentences)
2. Key points as a bulleted list (3-5 main takeaways)

Respond in JSON format:
{
  "markdown": "Full markdown report here",
  "summary": "Brief 2-3 sentence summary",
  "keyPoints": ["Point 1", "Point 2", "Point 3"]
}`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);
    return result as ReportResult;
  }

  /**
   * Calculate value score for a video
   * Determines whether to WATCH, SKIM, or SKIP based on multiple criteria
   */
  async calculateValueScore(
    title: string,
    description: string,
    transcript: string,
    contentType: ContentType,
    duration: number
  ): Promise<ValueScoreResult> {
    const prompt = `You are a video value analyzer. Your job is to help users decide whether a video is worth their time by scoring it on multiple criteria and providing a recommendation.

Video Title: ${title}
Content Type: ${contentType}
Duration: ${Math.floor(duration / 60)} minutes ${duration % 60} seconds
Description: ${description}

Full Transcript:
${transcript}

Analyze this video and score it on the following criteria (0-100 for each):

1. **Content Quality** - Depth of information, accuracy, expertise demonstrated
2. **Information Density** - Amount of valuable information per minute (high = lots of insights, low = filler/fluff)
3. **Production Quality** - Audio/video quality, editing, professionalism (infer from transcript quality/structure)
4. **Uniqueness** - Novelty of perspective, rare insights, vs. commonly available information
5. **Practicality** - Actionable takeaways, real-world applicability
6. **Clarity** - How well concepts are explained, organization, ease of understanding

Based on these scores, provide:
- **Overall Score** (0-100): Weighted average emphasizing content quality and information density
- **Recommendation**:
  - "watch" (75-100): High-quality content worth watching in full
  - "skim" (40-74): Some valuable content, but can skip parts. Provide 2-4 key timestamp ranges to focus on
  - "skip" (0-39): Low value, better alternatives likely available
- **Reasoning**: 2-3 sentence explanation of your recommendation

Respond in JSON format:
{
  "overall_score": 85,
  "recommendation": "watch|skim|skip",
  "criteria_scores": {
    "content_quality": 90,
    "information_density": 75,
    "production_quality": 85,
    "uniqueness": 80,
    "practicality": 88,
    "clarity": 92
  },
  "reasoning": "Clear explanation of why this recommendation makes sense",
  "skim_timestamps": [
    {
      "start": "2:15",
      "end": "5:30",
      "reason": "Core concept explanation"
    }
  ]
}

Note: Only include "skim_timestamps" if recommendation is "skim". Provide 2-4 most valuable segments.`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);
    return result as ValueScoreResult;
  }
}
