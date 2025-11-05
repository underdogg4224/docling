/**
 * Claude AI Integration
 * Handles content classification and report generation
 */

import Anthropic from '@anthropic-ai/sdk';

export type ContentType = 'tutorial' | 'review' | 'vlog' | 'interview' | 'lecture' | 'other';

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
}
