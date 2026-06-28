"use client";

import { useEffect, useRef } from "react";
import { categoryColor } from "@/lib/categories";

// We load Leaflet from the npm package only on the client (no SSR).
export default function WasteMap({ logs, fullHeight = false }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerLayer = useRef(null);
  const leafletRef = useRef(null);

  // Initialise the map once.
  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current || mapInstance.current) return;
      leafletRef.current = L;

      // Default center: India (until we have points to fit to).
      const map = L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        scrollWheelZoom: true,
        zoomControl: true,
      });

      // CARTO Voyager tiles — colourful, road-rich, Google-Maps-like.
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 20,
        }
      ).addTo(map);

      mapInstance.current = map;
      markerLayer.current = L.layerGroup().addTo(map);
      renderMarkers();
    }

    initMap();

    // Keep the map filling its container when the layout shifts (e.g.
    // sidebar/bottom-nav switch at the responsive breakpoint).
    function handleResize() {
      mapInstance.current?.invalidateSize();
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render markers whenever logs change.
  useEffect(() => {
    renderMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs]);

  function renderMarkers() {
    const L = leafletRef.current;
    if (!L || !mapInstance.current || !markerLayer.current) return;

    markerLayer.current.clearLayers();

    const valid = logs.filter(
      (l) => typeof l.latitude === "number" && typeof l.longitude === "number"
    );
    if (valid.length === 0) return;

    const bounds = [];

    for (const log of valid) {
      const color = categoryColor(log.category);

      // Custom teardrop-style pin via divIcon (looks closer to Google pins).
      const icon = L.divIcon({
        className: "",
        html: `
          <div style="
            width:26px;height:26px;border-radius:50% 50% 50% 0;
            background:${color};transform:rotate(-45deg);
            border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);
            display:flex;align-items:center;justify-content:center;">
            <div style="width:8px;height:8px;border-radius:50%;background:#fff;transform:rotate(45deg);"></div>
          </div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -26],
      });

      const marker = L.marker([log.latitude, log.longitude], { icon });

      const dateStr = new Date(log.created_at).toLocaleString();
      const imgHtml = log.image_url
        ? `<img src="${log.image_url}" style="width:100%;border-radius:6px;margin-top:6px;max-height:120px;object-fit:cover;" />`
        : "";

      marker.bindPopup(`
        <div class="popup-cat">
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${color};"></span>
          ${log.category} · ${Number(log.weight).toFixed(1)} kg
        </div>
        <div class="popup-meta">${log.latitude.toFixed(5)}, ${log.longitude.toFixed(5)}</div>
        <div class="popup-meta">${dateStr}</div>
        ${imgHtml}
      `);

      marker.addTo(markerLayer.current);
      bounds.push([log.latitude, log.longitude]);
    }

    // Smoothly fit the map to all points.
    if (bounds.length === 1) {
      mapInstance.current.setView(bounds[0], 15);
    } else if (bounds.length > 1) {
      mapInstance.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }

  return (
    <div className={`panel ${fullHeight ? "map-page-panel" : ""}`}>
      <div className={`map-wrap ${fullHeight ? "full" : ""}`} ref={mapRef} />
    </div>
  );
}
