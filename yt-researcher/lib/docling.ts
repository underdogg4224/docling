/**
 * Docling Apify Integration
 * Handles YouTube video transcription via Apify
 */

export interface TranscriptionSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  text: string;
  language?: string;
  duration?: number;
  segments?: TranscriptionSegment[];
}

export class DoclingClient {
  private apifyToken: string;
  private actorId = 'apify/docling'; // Docling actor ID
  private baseUrl = 'https://api.apify.com/v2';

  constructor(apifyToken: string) {
    this.apifyToken = apifyToken;
  }

  /**
   * Start a transcription task for a YouTube video
   */
  async transcribeVideo(youtubeUrl: string, webhookUrl?: string): Promise<string> {
    try {
      const input = {
        videoUrl: youtubeUrl,
        includeTimestamps: true,
        language: 'auto',
      };

      const url = `${this.baseUrl}/acts/${this.actorId}/runs?token=${this.apifyToken}${
        webhookUrl ? `&webhooks=[{"eventTypes":["ACTOR.RUN.SUCCEEDED"],"requestUrl":"${webhookUrl}"}]` : ''
      }`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        throw new Error(`Apify API error: ${response.status}`);
      }

      const data = await response.json();
      return data.data.id; // Return run ID
    } catch (error) {
      console.error('Error starting transcription:', error);
      throw error;
    }
  }

  /**
   * Get the status of a transcription run
   */
  async getRunStatus(runId: string): Promise<string> {
    try {
      const url = `${this.baseUrl}/actor-runs/${runId}?token=${this.apifyToken}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Apify API error: ${response.status}`);
      }

      const data = await response.json();
      return data.data.status; // READY, RUNNING, SUCCEEDED, FAILED, etc.
    } catch (error) {
      console.error('Error getting run status:', error);
      throw error;
    }
  }

  /**
   * Get the transcription result from a completed run
   */
  async getTranscription(runId: string): Promise<TranscriptionResult | null> {
    try {
      // First check if run is complete
      const status = await this.getRunStatus(runId);
      if (status !== 'SUCCEEDED') {
        return null;
      }

      // Get the dataset (output) from the run
      const url = `${this.baseUrl}/actor-runs/${runId}/dataset/items?token=${this.apifyToken}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Apify API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data || data.length === 0) {
        return null;
      }

      // Parse the result (format may vary based on Docling output)
      const result = data[0];

      return {
        text: result.transcript || result.text || '',
        language: result.language,
        duration: result.duration,
        segments: result.segments || result.timestampedSegments,
      };
    } catch (error) {
      console.error('Error getting transcription:', error);
      throw error;
    }
  }

  /**
   * Wait for transcription to complete (with polling)
   */
  async waitForTranscription(
    runId: string,
    maxWaitTime: number = 600000, // 10 minutes
    pollInterval: number = 5000 // 5 seconds
  ): Promise<TranscriptionResult | null> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitTime) {
      const status = await this.getRunStatus(runId);

      if (status === 'SUCCEEDED') {
        return await this.getTranscription(runId);
      }

      if (status === 'FAILED' || status === 'ABORTED') {
        throw new Error(`Transcription failed with status: ${status}`);
      }

      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }

    throw new Error('Transcription timeout');
  }
}
