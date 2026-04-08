"use client"

import { useEffect, useRef, useState } from "react"
import "leaflet/dist/leaflet.css"

export default function MapView({ markers = [], center, onChange }: any) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined" || !mapRef.current || mapInstance.current) return

    const initMap = async () => {
      try {
        const L = (await import("leaflet")).default
        
        if (!mapRef.current) return;

        // Define custom marker icons
        const activeIcon = L.divIcon({
          className: '',
          html: `<div style="
            width: 14px; height: 14px;
            background: #8B5CF6;
            border: 2px solid #fff;
            border-radius: 50%;
            box-shadow: 0 0 8px 3px rgba(139,92,246,0.6);
          "></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          popupAnchor: [0, -10]
        })

        const historicalIcon = L.divIcon({
          className: '',
          html: `<div style="
            width: 10px; height: 10px;
            background: rgba(255,255,255,0.2);
            border: 1px solid rgba(255,255,255,0.3);
            border-radius: 50%;
          "></div>`,
          iconSize: [10, 10],
          iconAnchor: [5, 5],
          popupAnchor: [0, -8]
        })

        const customIcon = L.icon({
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
        })

        const initialCenter: [number, number] = center?.latitude ? [center.latitude, center.longitude] : (markers[0]?.latitude ? [markers[0].latitude, markers[0].longitude] : [20.5937, 78.9629])
        const initialZoom: number = center?.latitude ? 15 : (markers.length ? 10 : 5)

        mapInstance.current = L.map(mapRef.current, {
           zoomControl: false,
           attributionControl: false
        }).setView(initialCenter, initialZoom)
        
        // Use a nicer dark theme if possible, otherwise standard
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
        }).addTo(mapInstance.current)

        if (onChange) {
          mapInstance.current.on("click", (e: any) => {
            onChange(e.latlng.lat, e.latlng.lng);
          });
        }

        // Add markers
        const mapMarkers = markers.length > 0 ? markers : (center?.latitude ? [center] : []);
        
        mapMarkers.forEach((m: any) => {
          const lat = m.latitude || m.location?.latitude;
          const lng = m.longitude || m.location?.longitude;

          if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
            // Choose icon: active (purple dot) or historical (grey dot) or default
            let icon: any = customIcon;
            if (m.isActive === true) icon = activeIcon;
            else if (m.isActive === false) icon = historicalIcon;

            const marker = L.marker([lat, lng], { icon }).addTo(mapInstance.current);
            
            const severityColor = m.severity === 'Critical' ? '#f43f5e' : (m.severity === 'High' ? '#f59e0b' : '#3b82f6');
            
            marker.bindPopup(`
                <div style="color: #fff; padding: 12px; min-width: 200px; background: #0a0a0a; border-radius: 1rem;">
                  <div style="display: flex; justify-between; align-items: center; margin-bottom: 8px;">
                    <strong style="font-size: 10px; color: #8B5CF6; text-transform: uppercase; letter-spacing: 0.1em;">${m.title || m.ticketId || 'Grievance Entry'}</strong>
                    <span style="font-size: 8px; padding: 2px 6px; border: 1px solid ${severityColor}; color: ${severityColor}; border-radius: 4px; margin-left: auto;">${m.severity || 'Normal'}</span>
                  </div>
                  <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 900;">${m.city || 'Tracked Location'}</h4>
                  <p style="margin: 0 0 12px 0; font-size: 10px; color: #666; font-style: italic; line-height: 1.4;">"${m.description || 'Target Coordinates'}"</p>
                </div>
              `, {
                className: 'awaaz-custom-popup',
                maxWidth: 300
              })
          }
        })

        setIsReady(true)
      } catch (err) {
        console.error("Leaflet Init Error:", err)
      }
    }

    initMap()

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [markers, center])

  return (
    <div className="relative h-full w-full">
      <div 
        ref={mapRef} 
        className="h-full w-full rounded-[3rem] bg-[#111]" 
        style={{ zIndex: 1 }}
      />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-[10] rounded-[3rem]">
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">Initializing Satlink...</p>
        </div>
      )}
    </div>
  )
}
