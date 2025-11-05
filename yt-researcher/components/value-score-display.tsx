"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface ValueScore {
  overall_score: number;
  recommendation: "watch" | "skim" | "skip";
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

interface ValueScoreDisplayProps {
  score: ValueScore;
  compact?: boolean;
}

export function ValueScoreDisplay({ score, compact = false }: ValueScoreDisplayProps) {
  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "watch":
        return "bg-green-100 text-green-800 border-green-300";
      case "skim":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "skip":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case "watch":
        return "👀";
      case "skim":
        return "⏩";
      case "skip":
        return "⏭️";
      default:
        return "📊";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-green-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getRecommendationIcon(score.recommendation)}</span>
          <Badge className={getRecommendationColor(score.recommendation)}>
            {score.recommendation.toUpperCase()}
          </Badge>
        </div>
        <div className={`text-2xl font-bold ${getScoreColor(score.overall_score)}`}>
          {score.overall_score}/100
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className={`${getRecommendationColor(score.recommendation)} border-b-2`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{getRecommendationIcon(score.recommendation)}</span>
            <div>
              <CardTitle className="text-2xl">
                {score.recommendation.charAt(0).toUpperCase() + score.recommendation.slice(1)}
              </CardTitle>
              <p className="text-sm opacity-80 mt-1">Value Score Recommendation</p>
            </div>
          </div>
          <div className={`text-5xl font-bold ${getScoreColor(score.overall_score)}`}>
            {score.overall_score}
            <span className="text-2xl opacity-60">/100</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Reasoning */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Why this recommendation?</h4>
          <p className="text-gray-700">{score.reasoning}</p>
        </div>

        {/* Criteria Breakdown */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Criteria Breakdown</h4>
          <div className="space-y-3">
            {Object.entries(score.criteria_scores).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 capitalize">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className={`font-semibold ${getScoreColor(value)}`}>
                    {value}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      value >= 75
                        ? "bg-green-500"
                        : value >= 40
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skim Timestamps */}
        {score.skim_timestamps && score.skim_timestamps.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">
              ⏩ Key Segments to Focus On
            </h4>
            <div className="space-y-2">
              {score.skim_timestamps.map((segment, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                >
                  <div className="flex-shrink-0">
                    <Badge variant="outline" className="bg-white">
                      {segment.start} - {segment.end}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700">{segment.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
