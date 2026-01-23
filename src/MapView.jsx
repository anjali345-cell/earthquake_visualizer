import React from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

function magToRadius(mag) {
    return Math.max(2, mag * 2)
}

function magToColor(mag) {
    if (mag >= 5) return '#b91c1c'
    if (mag >= 4) return '#dc2626'
    if (mag >= 3) return '#f87171'
    return '#fca5a5'
}


export default function MapView({ events }) {
    const center = [20, 0]
    const zoom = 2


    return (
        <MapContainer center={center} zoom={zoom} scrollWheelZoom className="h-full w-full">
            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {events.map((e) => {
                const [lng, lat, depth] = e.geometry.coordinates
                const mag = e.properties.mag ?? 0
                const time = new Date(e.properties.time) 


                return (
                    <CircleMarker
                        key={e.id}
                        center={[lat, lng]}
                        radius={magToRadius(mag)}
                        pathOptions={{ color: magToColor(mag), fillOpacity: 0.7 }}
                    >
                        <Popup>
                            <div className="min-w-[180px] text-sm">
                                <div className="font-semibold">{e.properties.place}</div>
                                <div>Magnitude: {mag}</div>
                                <div>Depth: {depth} km</div>
                                <div>Time: {time.toUTCString()}</div>
                                <a href={e.properties.url} target="_blank" className="text-cyan-600 underline">Details</a>
                            </div>
                            
                        </Popup>
                    </CircleMarker>
                )
            })}
        </MapContainer>
    )
}