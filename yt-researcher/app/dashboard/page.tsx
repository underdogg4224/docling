"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDuration } from "@/lib/utils";
import Link from "next/link";

export default function DashboardPage() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videos = useQuery(api.videos.list, { limit: 50 });

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add video");
      }

      setUrl("");
      alert("Video added successfully! Transcription is in progress.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-gray-200 text-gray-800",
      transcribing: "bg-blue-200 text-blue-800",
      classifying: "bg-purple-200 text-purple-800",
      generating: "bg-yellow-200 text-yellow-800",
      completed: "bg-green-200 text-green-800",
      failed: "bg-red-200 text-red-800",
    };
    return colors[status] || "bg-gray-200 text-gray-800";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        {/* Add Video Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Add YouTube Video</CardTitle>
            <CardDescription>
              Paste a YouTube URL to start transcription and analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVideo} className="flex gap-4">
              <Input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="flex-1"
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Adding..." : "Add Video"}
              </Button>
            </form>
            {error && (
              <p className="text-sm text-red-600 mt-2">{error}</p>
            )}
          </CardContent>
        </Card>

        {/* Videos Table */}
        <Card>
          <CardHeader>
            <CardTitle>Videos</CardTitle>
            <CardDescription>All videos in the processing queue</CardDescription>
          </CardHeader>
          <CardContent>
            {!videos ? (
              <p className="text-gray-500">Loading videos...</p>
            ) : videos.length === 0 ? (
              <p className="text-gray-500">No videos yet. Add one above!</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">
                        Video
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">
                        Channel
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">
                        Added
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {videos.map((video) => (
                      <tr key={video._id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {video.thumbnail && (
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="w-16 h-12 object-cover rounded"
                              />
                            )}
                            <div>
                              <a
                                href={video.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-gray-900 hover:text-blue-600 line-clamp-1"
                              >
                                {video.title}
                              </a>
                              {video.duration && (
                                <p className="text-sm text-gray-500">
                                  {formatDuration(video.duration)}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {video.channel || "Unknown"}
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusColor(video.status)}>
                            {video.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatDate(video.created_at)}
                        </td>
                        <td className="py-3 px-4">
                          {video.status === "completed" ? (
                            <Link href={`/reports/${video._id}`}>
                              <Button size="sm" variant="outline">
                                View Report
                              </Button>
                            </Link>
                          ) : video.status === "pending" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                try {
                                  await fetch("/api/transcribe", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ videoId: video._id }),
                                  });
                                  alert("Transcription started!");
                                } catch (err) {
                                  alert("Failed to start transcription");
                                }
                              }}
                            >
                              Start
                            </Button>
                          ) : (
                            <span className="text-sm text-gray-500">Processing...</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
