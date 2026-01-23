import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const USGS_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

const earthquakeIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [25, 25],
});

function MapView({ events }) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      scrollWheelZoom={true}
      className="h-full w-full"
    > <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {events.map((f) => {
        const [lon, lat, depth] = f.geometry.coordinates;
        const { mag, place } = f.properties;
        return (
          <Marker key={f.id} position={[lat, lon]} icon={earthquakeIcon}> <Popup> <div> <h2 className="font-semibold text-lg">Magnitude: {mag}</h2> <p>{place}</p> <p>Depth: {depth} km</p> </div> </Popup> </Marker>
        );
      })} </MapContainer>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [minMag, setMinMag] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  fetchData(); // initial load

  const interval = setInterval(fetchData, 60000); // refresh every 60s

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

  return (<div className="flex flex-col h-screen bg-gray-50 text-slate-900"> <header className="p-4 bg-gradient-to-r from-cyan-600 to-blue-500 text-white"> <h1 className="text-xl font-semibold">Earthquake Visualizer</h1> <p className="text-sm opacity-90">
    Recent earthquakes (last 24 hours) — USGS data </p> </header>
    <main className="flex flex-1 min-h-0">
      <aside className="w-80 p-4 bg-white border-r border-gray-200 flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium">
            Minimum Magnitude: {minMag}
          </label>
          <input
            type="range"
            min="0"
            max="8"
            step="0.1"
            value={minMag}
            onChange={(e) => setMinMag(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Filter by Location</label>
          <input
            type="text"
            placeholder="e.g. California, Japan"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="mt-1 w-full border border-gray-300 rounded px-2 py-1 text-sm"
          />
        </div>

        <button
          onClick={() => {
            setMinMag(0);
            setSearchText("");
          }}
          className="px-3 py-1 text-sm bg-cyan-600 text-white rounded hover:bg-cyan-700"
        >
          Reset Filters
        </button>

        {loading && <p>Loading earthquake data...</p>}
        {error && <p className="text-red-600">Error: {error}</p>}

        {!loading && !error && (
          <div className="text-sm">
            <p>
              Total events (24h):{" "}
              <strong>{data?.features.length ?? 0}</strong>
            </p>
            <p>
              Shown after filters: <strong>{filtered?.length ?? 0}</strong>
            </p>
            <p>
              Last updated: <strong>{format(new Date(), "PPPpp")}</strong>
            </p>
          </div>
        )}
      </aside>

      <section className="flex-1">
        <MapView events={filtered ?? []} />
      </section>
    </main>

    <footer className="p-2 text-xs text-center bg-white border-t">
      Data: USGS Earthquake Hazards Program —{" "}
      <a
        href="https://earthquake.usgs.gov/"
        target="_blank"
        rel="noreferrer"
        className="text-cyan-600 underline"
      >
        earthquake.usgs.gov
      </a>
    </footer>
  </div>
  );

}
