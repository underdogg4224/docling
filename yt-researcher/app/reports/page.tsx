"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default function ReportsPage() {
  const reports = useQuery(api.reports.list, { limit: 50 });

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

  const getContentTypeIcon = (contentType: string) => {
    const icons: Record<string, string> = {
      tutorial: "📚",
      review: "⭐",
      vlog: "📹",
      interview: "🎤",
      lecture: "🎓",
      other: "📄",
    };
    return icons[contentType] || "📄";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Reports</h1>

        {!reports ? (
          <p className="text-gray-500">Loading reports...</p>
        ) : reports.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">No reports yet. Add videos to generate reports!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {reports.map((report) => (
              <Link key={report._id} href={`/reports/${report.video_id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">
                          {getContentTypeIcon(report.content_type)}
                        </span>
                        <Badge className={getContentTypeColor(report.content_type)}>
                          {report.content_type}
                        </Badge>
                      </div>
                    </div>
                    <CardDescription className="text-xs text-gray-500 mt-2">
                      {formatDate(report.created_at)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {report.summary && (
                      <p className="text-sm text-gray-700 line-clamp-3 mb-4">
                        {report.summary}
                      </p>
                    )}
                    {report.key_points && report.key_points.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-gray-600 mb-2">
                          Key Points:
                        </h4>
                        <ul className="space-y-1">
                          {report.key_points.slice(0, 3).map((point, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-gray-600 line-clamp-1 flex items-start"
                            >
                              <span className="mr-2">•</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
