import { useEffect, useRef } from 'react';
import L from 'leaflet';

const TASHKENT_CENTER = [41.3111, 69.2797];

const TILE_URLS = {
  light: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  dark: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
};

function createBusIcon(bus, isSelected) {
  const cls = [
    'bus-marker',
    isSelected ? 'selected' : '',
    bus.status === 'at_stop' ? 'at-stop' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const html = `
    <div class="${cls}">
      <div class="bus-marker-pill" style="background:${bus.routeColor}">
        <span>${bus.routeNumber}</span>
      </div>
      <div class="bus-arrow-wrap" style="transform: rotate(${bus.bearing}deg)">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="${bus.routeColor}" stroke="#ffffff" stroke-width="2.5">
          <polygon points="12 2 21 20 12 16 3 20 12 2" />
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'bus-leaflet-icon',
    html,
    iconSize: [44, 40],
    iconAnchor: [22, 20],
  });
}

function createStopIcon(isSelected, isOnActiveRoute) {
  const cls = [
    'stop-dot',
    isSelected ? 'selected' : '',
    !isSelected && isOnActiveRoute ? 'on-route' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const size = isSelected ? 22 : 16;
  return L.divIcon({
    className: 'stop-leaflet-icon',
    html: `<div class="${cls}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function TransitMap({
  stops,
  routes,
  buses,
  theme,
  showStops,
  showBuses,
  selectedStopId,
  selectedBusId,
  selectedRouteNumber,
  focusTarget,
  onSelectStop,
  onSelectBus,
  onMapReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const stopMarkersRef = useRef(new Map());
  const busMarkersRef = useRef(new Map());

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: TASHKENT_CENTER,
      zoom: 13,
      zoomControl: false,
    });

    const tileLayer = L.tileLayer(TILE_URLS[theme] || TILE_URLS.light, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: theme === 'dark' ? 'dark-map-tiles' : '',
    }).addTo(map);

    const routeLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    routeLayerRef.current = routeLayer;

    onMapReady?.(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch tile layer class when theme changes
  useEffect(() => {
    if (!tileLayerRef.current) return;
    const container = tileLayerRef.current.getContainer();
    if (container) {
      container.classList.toggle('dark-map-tiles', theme === 'dark');
    }
  }, [theme]);

  // Fly to focusTarget when requested
  useEffect(() => {
    if (!mapRef.current || !focusTarget) return;
    mapRef.current.flyTo([focusTarget.lat, focusTarget.lng], focusTarget.zoom || 15, {
      duration: 0.7,
    });
  }, [focusTarget]);

  // Draw active route polylines
  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const selectedBus = buses.find((b) => b.busId === selectedBusId);
    const activeRouteNumbers = new Set();

    if (selectedRouteNumber) activeRouteNumbers.add(selectedRouteNumber);
    if (selectedBus) activeRouteNumbers.add(selectedBus.routeNumber);
    if (selectedStopId && !selectedRouteNumber && !selectedBus) {
      const stop = stops.find((s) => s.stopId === selectedStopId);
      stop?.routes?.forEach((r) => activeRouteNumbers.add(r));
    }

    routes.forEach((route) => {
      const isHighlighted = activeRouteNumbers.has(route.routeNumber);
      const latLngs = route.path.map((p) => [p.lat, p.lng]);

      if (activeRouteNumbers.size === 0) {
        // Subtle background lines for all routes
        L.polyline(latLngs, {
          color: route.color,
          weight: 3,
          opacity: 0.28,
        }).addTo(layer);
      } else if (isHighlighted) {
        // Outer glow + crisp line
        L.polyline(latLngs, {
          color: '#ffffff',
          weight: 9,
          opacity: 0.85,
        }).addTo(layer);
        L.polyline(latLngs, {
          color: route.color,
          weight: 5,
          opacity: 0.95,
        }).addTo(layer);
      }
    });
  }, [routes, stops, buses, selectedRouteNumber, selectedBusId, selectedStopId]);

  // Render / update Stop markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const selectedRouteObj = routes.find((r) => r.routeNumber === selectedRouteNumber);
    const activeStopSet = new Set(selectedRouteObj?.stopIds || []);

    if (!showStops) {
      stopMarkersRef.current.forEach((m) => m.remove());
      stopMarkersRef.current.clear();
      return;
    }

    const currentIds = new Set(stops.map((s) => s.stopId));
    // Remove stale
    for (const [id, marker] of stopMarkersRef.current.entries()) {
      if (!currentIds.has(id)) {
        marker.remove();
        stopMarkersRef.current.delete(id);
      }
    }

    stops.forEach((stop) => {
      const isSelected = stop.stopId === selectedStopId;
      const isOnRoute = activeStopSet.has(stop.stopId);
      const icon = createStopIcon(isSelected, isOnRoute);

      let marker = stopMarkersRef.current.get(stop.stopId);
      if (!marker) {
        marker = L.marker([stop.lat, stop.lng], {
          icon,
          zIndexOffset: isSelected ? 700 : 200,
        }).addTo(map);

        marker.bindTooltip(
          `<strong>${stop.name}</strong><br/><span style="font-size:11px;opacity:0.8">Yo'nalishlar: ${stop.routes.join(', ')}</span>`,
          { direction: 'top', offset: [0, -10] }
        );
        marker.on('click', () => onSelectStop(stop.stopId));
        stopMarkersRef.current.set(stop.stopId, marker);
      } else {
        marker.setIcon(icon);
        marker.setZIndexOffset(isSelected ? 700 : 200);
      }
    });
  }, [stops, routes, showStops, selectedStopId, selectedRouteNumber, onSelectStop]);

  // Render / smoothly update Bus markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!showBuses) {
      busMarkersRef.current.forEach((m) => m.remove());
      busMarkersRef.current.clear();
      return;
    }

    const visibleBuses = selectedRouteNumber
      ? buses.filter((b) => b.routeNumber === selectedRouteNumber)
      : buses;

    const visibleIds = new Set(visibleBuses.map((b) => b.busId));
    for (const [id, marker] of busMarkersRef.current.entries()) {
      if (!visibleIds.has(id)) {
        marker.remove();
        busMarkersRef.current.delete(id);
      }
    }

    visibleBuses.forEach((bus) => {
      const isSelected = bus.busId === selectedBusId;
      const icon = createBusIcon(bus, isSelected);
      let marker = busMarkersRef.current.get(bus.busId);

      if (!marker) {
        marker = L.marker([bus.lat, bus.lng], {
          icon,
          zIndexOffset: isSelected ? 1000 : 500,
        }).addTo(map);
        marker.on('click', () => onSelectBus(bus.busId));
        busMarkersRef.current.set(bus.busId, marker);
      } else {
        marker.setLatLng([bus.lat, bus.lng]);
        marker.setIcon(icon);
        marker.setZIndexOffset(isSelected ? 1000 : 500);
      }
    });
  }, [buses, showBuses, selectedRouteNumber, selectedBusId, onSelectBus]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
}
