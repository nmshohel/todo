'use client';

import { useState } from 'react';
import { CheckCircle2, Server, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

interface HealthResponse {
  success: boolean;
  message: string;
  data: {
    uptime: number;
    timestamp: string;
    environment: string;
  };
}

export default function Home() {
  const [healthStatus, setHealthStatus] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkBackendHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiUrl}/health`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data: HealthResponse = await res.json();
      setHealthStatus(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to connect to backend server');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Todo &amp; Bill Management System
            </h1>
            <p className="text-sm text-slate-500">
              Phase 01: Setup &amp; Initialization Verified
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100 flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-emerald-900">Frontend Ready</h3>
              <p className="text-xs text-emerald-700 mt-0.5">Next.js App Router, Tailwind CSS &amp; shadcn/ui</p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-100 flex items-start space-x-3">
            <Server className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900">Backend Ready</h3>
              <p className="text-xs text-blue-700 mt-0.5">Express, TypeScript, Helmet &amp; CORS</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-800">Backend Health Check</h2>
              <p className="text-xs text-slate-500">
                Verify connection with backend API:{' '}
                <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">
                  {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/health
                </code>
              </p>
            </div>
            <button
              onClick={checkBackendHealth}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Checking...' : 'Check Health'}</span>
            </button>
          </div>

          {healthStatus && (
            <div className="p-4 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto space-y-1">
              <div className="text-emerald-400 font-semibold">{`// Health Check Response (200 OK):`}</div>
              <pre>{JSON.stringify(healthStatus, null, 2)}</pre>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <strong>Connection Error:</strong> {error}
              <div className="mt-1 text-slate-500">Ensure the backend server is running on port 5000 (`cd backend &amp;&amp; npm run dev`).</div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-400 flex justify-between items-center">
          <span>Single Source of Truth: <code>architecture.md</code></span>
          <span className="inline-flex items-center text-blue-600 font-medium">
            Next: Phase 02 <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </span>
        </div>
      </div>
    </main>
  );
}
