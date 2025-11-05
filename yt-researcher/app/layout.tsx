import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/convex-client-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI YouTube Researcher",
  description: "Automated YouTube video analysis and report generation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ConvexClientProvider>
          <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
            <nav className="border-b bg-white">
              <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h1 className="text-2xl font-bold text-gray-900">
                      AI YouTube Researcher
                    </h1>
                  </div>
                  <div className="flex items-center space-x-4">
                    <a
                      href="/dashboard"
                      className="text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      Dashboard
                    </a>
                    <a
                      href="/reports"
                      className="text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      Reports
                    </a>
                  </div>
                </div>
              </div>
            </nav>
            <main>{children}</main>
          </div>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
