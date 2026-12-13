import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

const DEFAULT_CENTER = [34.02, -6.84];

function MapView({ markers = [], height = '360px' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return undefined;
    }

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
    }).setView(DEFAULT_CENTER, 8);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resize_timeout = setTimeout(() => map.invalidateSize(), 0);

    return () => {
      clearTimeout(resize_timeout);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !layerRef.current) {
      return;
    }

    layerRef.current.clearLayers();

    const valid_markers = markers.filter((marker) => {
      return (
        Number.isFinite(Number(marker.lat)) &&
        Number.isFinite(Number(marker.lng))
      );
    });

    valid_markers.forEach((marker) => {
      const circle = L.circleMarker([Number(marker.lat), Number(marker.lng)], {
        radius: 9,
        color: marker.color || '#1f2937',
        fillColor: marker.color || '#1f2937',
        fillOpacity: 0.85,
        weight: 2,
      });

      const popup = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = marker.label || 'Point';
      popup.appendChild(title);

      if (marker.description) {
        const description = document.createElement('p');
        description.textContent = marker.description;
        description.style.margin = '6px 0 0';
        popup.appendChild(description);
      }

      circle.bindPopup(popup);
      circle.addTo(layerRef.current);
    });

    if (valid_markers.length === 1) {
      mapRef.current.setView(
        [Number(valid_markers[0].lat), Number(valid_markers[0].lng)],
        13,
      );
    } else if (valid_markers.length > 1) {
      const bounds = valid_markers.map((marker) => [
        Number(marker.lat),
        Number(marker.lng),
      ]);
      mapRef.current.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [markers]);

  return <div className="map-view" ref={containerRef} style={{ height }} />;
}

export default MapView;
