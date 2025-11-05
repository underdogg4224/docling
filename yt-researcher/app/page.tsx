import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Transform YouTube Videos into Insights
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Automatically transcribe, classify, and generate detailed reports for any YouTube video
          using AI-powered analysis.
        </p>

        <div className="flex justify-center space-x-4 mb-12">
          <Link href="/dashboard">
            <Button size="lg">Get Started</Button>
          </Link>
          <Link href="/reports">
            <Button size="lg" variant="outline">
              View Reports
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-4">📹</div>
            <h3 className="text-lg font-semibold mb-2">Add Videos</h3>
            <p className="text-gray-600">
              Paste any YouTube URL or search for videos to analyze
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-lg font-semibold mb-2">AI Processing</h3>
            <p className="text-gray-600">
              Automatic transcription, content classification, and analysis
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-semibold mb-2">Get Reports</h3>
            <p className="text-gray-600">
              Receive detailed reports tailored to the content type
            </p>
          </div>
        </div>

        <div className="mt-16 p-8 bg-white rounded-lg shadow-sm text-left">
          <h2 className="text-2xl font-bold mb-4">Content Types</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-900">📚 Tutorial</h4>
              <p className="text-sm text-gray-600">Step-by-step guide with timestamps</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">⭐ Review</h4>
              <p className="text-sm text-gray-600">Pros, cons, and verdict summary</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">📹 Vlog</h4>
              <p className="text-sm text-gray-600">Timeline of events and highlights</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">🎤 Interview</h4>
              <p className="text-sm text-gray-600">Q&A extraction with key insights</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">🎓 Lecture</h4>
              <p className="text-sm text-gray-600">Comprehensive study notes</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">📄 Other</h4>
              <p className="text-sm text-gray-600">General summary and key points</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
