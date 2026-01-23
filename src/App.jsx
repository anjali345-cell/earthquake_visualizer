import React, { useEffect, useState } from "react";
import { Menu, X, Activity, MapPin, Clock, TrendingUp } from "lucide-react";
import MapView from "./MapView"; // Your existing MapView component

const USGS_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

function formatDate(date) {
  return date.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export default function App() {
  const [data, setData] = useState(null);
  const [minMag, setMinMag] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchData = () => {
      fetch(USGS_URL)
        .then((res) => res.json())
        .then((json) => {
          setData(json);
          setError(null);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    };

    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const filtered = data?.features.filter((f) => {
    const mag = f.properties.mag ?? 0;
    const place = f.properties.place ?? "";
    if (mag < minMag) return false;
    if (searchText && !place.toLowerCase().includes(searchText.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 text-slate-900">
      {/* Animated Header */}
      <header className="relative p-3 md:p-4 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white flex items-center justify-between shadow-lg overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-32 -translate-y-32 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl translate-x-32 translate-y-32 animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <Activity className="animate-pulse" size={24} />
            <h1 className="text-lg md:text-xl font-bold tracking-tight">Earthquake Visualizer</h1>
          </div>
          <p className="text-xs md:text-sm opacity-90 mt-0.5">
            Real-time seismic activity monitoring
          </p>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden relative z-10 p-2 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-110 active:scale-95"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      <main className="flex flex-1 min-h-0 relative">
        {/* Desktop Sidebar with animations */}
        <aside className="hidden md:flex w-80 p-4 bg-white/80 backdrop-blur-md border-r border-gray-200/50 flex-col gap-4 overflow-y-auto shadow-xl">
          {/* Filters Section */}
          <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={18} className="text-cyan-600" />
              <h3 className="font-semibold text-sm">Magnitude Filter</h3>
            </div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum: <span className="text-cyan-600 font-bold">{minMag.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min="0"
              max="8"
              step="0.1"
              value={minMag}
              onChange={(e) => setMinMag(parseFloat(e.target.value))}
              className="w-full h-2 bg-gradient-to-r from-cyan-200 to-blue-400 rounded-lg appearance-none cursor-pointer accent-cyan-600 hover:scale-105 transition-transform"
            />
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={18} className="text-cyan-600" />
              <h3 className="font-semibold text-sm">Location Filter</h3>
            </div>
            <input
              type="text"
              placeholder="e.g. California, Japan"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full border-2 border-gray-200 focus:border-cyan-500 rounded-lg px-3 py-2 text-sm transition-all duration-300 focus:ring-2 focus:ring-cyan-200 outline-none"
            />
          </div>

          <button
            onClick={() => {
              setMinMag(0);
              setSearchText("");
            }}
            className="px-4 py-2.5 text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
          >
            Reset Filters
          </button>

          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-600 animate-pulse">
              <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <span className="ml-2">Loading data...</span>
            </div>
          )}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded text-red-700 text-sm animate-shake">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!loading && !error && (
            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-4 rounded-xl shadow-sm border border-cyan-100 space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total events (24h):</span>
                <span className="font-bold text-cyan-700 text-lg">{data?.features.length ?? 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">After filters:</span>
                <span className="font-bold text-blue-700 text-lg">{filtered?.length ?? 0}</span>
              </div>
              <div className="pt-2 border-t border-cyan-200 flex items-center gap-2 text-xs text-gray-600">
                <Clock size={14} />
                <span>{formatDate(new Date())}</span>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold mb-3 text-gray-800">Magnitude Scale</h3>
            <div className="space-y-2 text-xs">
              {[
                { color: '#fca5a5', label: '< 3.0 (Minor)', delay: '0s' },
                { color: '#f87171', label: '3.0 - 3.9 (Light)', delay: '0.1s' },
                { color: '#dc2626', label: '4.0 - 4.9 (Moderate)', delay: '0.2s' },
                { color: '#b91c1c', label: '≥ 5.0 (Strong)', delay: '0.3s' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 hover:translate-x-1 transition-transform duration-300" style={{ animationDelay: item.delay }}>
                  <div className="w-4 h-4 rounded-full shadow-sm animate-pulse" style={{ backgroundColor: item.color, animationDelay: item.delay }}></div>
                  <span className="text-gray-700">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Mobile Split View */}
        <div className={`md:hidden flex ${sidebarOpen ? 'flex-col' : 'flex-col'} w-full h-full`}>
          <aside className={`${sidebarOpen ? 'flex' : 'hidden'} flex-col gap-3 bg-white/90 backdrop-blur-md border-b border-gray-200/50 p-3 overflow-y-auto transition-all duration-500 shadow-lg`}
            style={{ height: sidebarOpen ? '50%' : '0%' }}>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-cyan-600 animate-pulse" />
                <h2 className="text-base font-bold">Controls</h2>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-all duration-300 hover:rotate-90"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-3 rounded-lg border border-cyan-100">
              <label className="block text-xs font-medium mb-1.5 text-gray-700">
                Minimum Magnitude: <span className="text-cyan-600 font-bold">{minMag.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="8"
                step="0.1"
                value={minMag}
                onChange={(e) => setMinMag(parseFloat(e.target.value))}
                className="w-full h-2 bg-gradient-to-r from-cyan-200 to-blue-400 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
            </div>

            <div className="bg-gradient-to-br from-white to-gray-50 p-3 rounded-lg border border-gray-100">
              <label className="block text-xs font-medium mb-1.5 text-gray-700">Filter by Location</label>
              <input
                type="text"
                placeholder="e.g. California, Japan"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full border-2 border-gray-200 focus:border-cyan-500 rounded-lg px-2 py-1.5 text-sm transition-all duration-300 focus:ring-2 focus:ring-cyan-200 outline-none"
              />
            </div>

            <button
              onClick={() => {
                setMinMag(0);
                setSearchText("");
              }}
              className="px-3 py-2 text-xs font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-md hover:scale-105 active:scale-95"
            >
              Reset Filters
            </button>

            {loading && (
              <div className="flex items-center gap-2 text-xs text-gray-600 animate-pulse">
                <div className="w-1.5 h-1.5 bg-cyan-600 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-1.5 h-1.5 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <span className="ml-1">Loading...</span>
              </div>
            )}
            {error && <p className="text-red-600 text-xs bg-red-50 p-2 rounded">Error: {error}</p>}

            {!loading && !error && (
              <div className="text-xs bg-gradient-to-br from-cyan-50 to-blue-50 p-3 rounded-lg border border-cyan-100 space-y-1.5">
                <div className="flex justify-between">
                  <span>Total (24h):</span>
                  <strong className="text-cyan-700">{data?.features.length ?? 0}</strong>
                </div>
                <div className="flex justify-between">
                  <span>After filters:</span>
                  <strong className="text-blue-700">{filtered?.length ?? 0}</strong>
                </div>
              </div>
            )}

            <div className="bg-white p-3 rounded-lg border border-gray-100">
              <h3 className="text-xs font-semibold mb-2">Magnitude Scale</h3>
              <div className="space-y-1.5 text-xs">
                {[
                  { color: '#fca5a5', label: '< 3.0' },
                  { color: '#f87171', label: '3.0 - 3.9' },
                  { color: '#dc2626', label: '4.0 - 4.9' },
                  { color: '#b91c1c', label: '≥ 5.0' }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <section className={`${sidebarOpen ? 'flex-1' : 'h-full'} relative overflow-hidden`}>
            <div className="absolute inset-0 animate-fade-in">
              <MapView events={filtered ?? []} />
            </div>
          </section>
        </div>

        {/* Desktop Map */}
        <section className="hidden md:flex flex-1 relative overflow-hidden">
          <div className="absolute inset-0 animate-fade-in">
            <MapView events={filtered ?? []} />
          </div>
        </section>
      </main>

      {/* Animated Footer */}
      <footer className="p-2 text-xs text-center bg-white/80 backdrop-blur-md border-t border-gray-200/50 shadow-lg">
        <span className="text-gray-600">Data: USGS Earthquake Hazards Program — </span>
        <a
          href="https://earthquake.usgs.gov/"
          target="_blank"
          rel="noreferrer"
          className="text-cyan-600 hover:text-cyan-700 underline hover:no-underline transition-all duration-300 font-medium"
        >
          earthquake.usgs.gov
        </a>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-in;
        }
      `}</style>
    </div>
  );
}