"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ValueScoreDisplay } from "@/components/value-score-display";

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.videoId as Id<"videos">;

  const [isGenerating, setIsGenerating] = useState(false);

  const video = useQuery(api.videos.get, { id: videoId });
  const transcript = useQuery(api.transcripts.getByVideoId, { video_id: videoId });
  const report = useQuery(api.reports.getByVideoId, { video_id: videoId });

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate report");
      }

      alert("Report generated successfully!");
      // Refresh will be handled by Convex reactivity
    } catch (err: any) {
      alert(err.message || "Failed to generate report");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!video) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Loading...</p>
      </div>
    );
  }

  const getContentTypeColor = (contentType: string) => {
    const colors: Record<string, string> = {
      tutorial: "bg-blue-200 text-blue-800",
      review: "bg-purple-200 text-purple-800",
      vlog: "bg-pink-200 text-pink-800",
      interview: "bg-green-200 text-green-800",
      lecture: "bg-yellow-200 text-yellow-800",
      other: "bg-gray-200 text-gray-800",
    };
    return colors[contentType] || "bg-gray-200 text-gray-800";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          ← Back
        </Button>

        {/* Video Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="mb-2">{video.title}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  {video.channel && <span>Channel: {video.channel}</span>}
                  <span>Added: {formatDate(video.created_at)}</span>
                  <Badge className={`${
                    video.status === "completed"
                      ? "bg-green-200 text-green-800"
                      : "bg-yellow-200 text-yellow-800"
                  }`}>
                    {video.status}
                  </Badge>
                </div>
              </div>
              {video.thumbnail && (
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-40 h-24 object-cover rounded ml-4"
                />
              )}
            </div>
          </CardHeader>
          {video.description && (
            <CardContent>
              <p className="text-sm text-gray-700">{video.description}</p>
            </CardContent>
          )}
        </Card>

        {/* Report or Generate Button */}
        {!report && !transcript && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600 mb-4">
                This video hasn't been transcribed yet.
              </p>
              <Button onClick={() => alert("Please start transcription from the dashboard")}>
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        )}

        {transcript && !report && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600 mb-4">
                Transcript is ready. Generate a report to analyze the content.
              </p>
              <Button onClick={handleGenerateReport} disabled={isGenerating}>
                {isGenerating ? "Generating..." : "Generate Report"}
              </Button>
            </CardContent>
          </Card>
        )}

        {report && (
          <>
            {/* Value Score - Prominent Display */}
            {report.value_score && (
              <div className="mb-6">
                <ValueScoreDisplay score={report.value_score} />
              </div>
            )}

            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Report</CardTitle>
                  <Badge className={getContentTypeColor(report.content_type)}>
                    {report.content_type}
                  </Badge>
                </div>
                {report.summary && (
                  <p className="text-sm text-gray-600 mt-2">{report.summary}</p>
                )}
              </CardHeader>
            </Card>

            {report.key_points && report.key_points.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Key Points</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {report.key_points.map((point, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-blue-600 mr-2 font-bold">•</span>
                        <span className="text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Full Report</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: report.markdown
                      .replace(/\n/g, "<br />")
                      .replace(/#{1,6} (.*?)(<br \/>|$)/g, (match, p1) => {
                        const level = match.split(" ")[0].length;
                        return `<h${level} class="font-bold text-gray-900 mt-4 mb-2">${p1}</h${level}>`;
                      }),
                  }}
                />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
