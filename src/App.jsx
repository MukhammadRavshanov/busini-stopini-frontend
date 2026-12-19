import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bus,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  MapPin,
  Moon,
  Route as RouteIcon,
  Search,
  Star,
  Sun,
  X,
} from 'lucide-react';
import TransitMap from './components/TransitMap';
import StopDetailPanel from './components/StopDetailPanel';
import BusDetailPanel from './components/BusDetailPanel';
import RouteDetailPanel from './components/RouteDetailPanel';
import { formatClockWithSec, formatRelativeTime } from './utils/formatters';

const API_BASE = '/api';

export default function App() {
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  const [dbMode, setDbMode] = useState('...');
  const [clock, setClock] = useState(() => new Date().toISOString());

  const [theme, setTheme] = useState(() => localStorage.getItem('tashbus_theme') || 'light');
  const [activeTab, setActiveTab] = useState('stops'); // 'stops' | 'routes' | 'events'
  const [searchQuery, setSearchQuery] = useState('');
  const [showStops, setShowStops] = useState(true);
  const [showBuses, setShowBuses] = useState(true);
  const [mobileCollapsed, setMobileCollapsed] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tashbus_favorites') || '[]');
    } catch {
      return [];
    }
  });

  // Selection state
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(null);
  const [selectedRouteNumber, setSelectedRouteNumber] = useState(null);

  const [stopData, setStopData] = useState(null);
  const [busSchedule, setBusSchedule] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [focusTarget, setFocusTarget] = useState(null);

  const mapInstanceRef = useRef(null);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tashbus_theme', theme);
  }, [theme]);

  // Initial static load (stops, routes, health)
  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/stops`).then((r) => r.json()),
      fetch(`${API_BASE}/routes`).then((r) => r.json()),
      fetch(`${API_BASE}/health`).then((r) => r.json()),
    ])
      .then(([stopsRes, routesRes, healthRes]) => {
        setStops(stopsRes);
        setRoutes(routesRes);
        setDbMode(healthRes.dbMode || 'in-memory');
      })
      .catch((err) => console.error('Initial fetch error:', err));
  }, []);

  // Live SSE stream for 1-second bus coordinates & keldi/ketdi events
  useEffect(() => {
    const es = new EventSource(`${API_BASE}/stream`);

    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);

    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        setConnected(true);
        if (data.serverTime) setClock(data.serverTime);
        if (data.buses) setBuses(data.buses);

        if (data.type === 'init' && data.events) {
          setEvents(data.events);
        } else if (data.newEvents && data.newEvents.length > 0) {
          setEvents((prev) => [...data.newEvents, ...prev].slice(0, 80));
        }
      } catch {
        // Ignore parse errors
      }
    };

    return () => es.close();
  }, []);

  // Refresh selected stop arrivals every time buses update
  useEffect(() => {
    if (!selectedStopId) {
      setStopData(null);
      return;
    }
    let cancelled = false;
    fetch(`${API_BASE}/stops/${selectedStopId}/arrivals`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setStopData(data);
          setDetailLoading(false);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedStopId, buses]);

  // Refresh selected bus schedule every time buses update
  useEffect(() => {
    if (!selectedBusId) {
      setBusSchedule(null);
      return;
    }
    let cancelled = false;
    fetch(`${API_BASE}/buses/${selectedBusId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setBusSchedule(data);
          setDetailLoading(false);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedBusId, buses]);

  const handleSelectStop = useCallback(
    (stopId) => {
      setSelectedBusId(null);
      setSelectedRouteNumber(null);
      setSelectedStopId(stopId);
      setDetailLoading(true);
      setMobileCollapsed(false);
      const stop = stops.find((s) => s.stopId === stopId);
      if (stop) {
        setFocusTarget({ lat: stop.lat, lng: stop.lng, zoom: 15, ts: Date.now() });
      }
    },
    [stops]
  );

  const handleSelectBus = useCallback(
    (busId) => {
      setSelectedStopId(null);
      setSelectedRouteNumber(null);
      setSelectedBusId(busId);
      setDetailLoading(true);
      setMobileCollapsed(false);
      const bus = buses.find((b) => b.busId === busId);
      if (bus) {
        setFocusTarget({ lat: bus.lat, lng: bus.lng, zoom: 15, ts: Date.now() });
      }
    },
    [buses]
  );

  const handleSelectRoute = useCallback(
    (routeNumber) => {
      setSelectedStopId(null);
      setSelectedBusId(null);
      setSelectedRouteNumber(routeNumber);
      setMobileCollapsed(false);
      const route = routes.find((r) => r.routeNumber === routeNumber);
      if (route?.path?.length) {
        const mid = route.path[Math.floor(route.path.length / 2)];
        setFocusTarget({ lat: mid.lat, lng: mid.lng, zoom: 13, ts: Date.now() });
      }
    },
    [routes]
  );

  const clearSelection = useCallback(() => {
    setSelectedStopId(null);
    setSelectedBusId(null);
    setSelectedRouteNumber(null);
  }, []);

  const toggleFavorite = useCallback((stopId) => {
    setFavorites((prev) => {
      const next = prev.includes(stopId)
        ? prev.filter((id) => id !== stopId)
        : [stopId, ...prev];
      localStorage.setItem('tashbus_favorites', JSON.stringify(next));
      return next;
    });
  }, []);

  const filteredStops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stops.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.routes.some((r) => r.toLowerCase().includes(q))
    );
    return list.sort((a, b) => {
      const af = favorites.includes(a.stopId) ? 0 : 1;
      const bf = favorites.includes(b.stopId) ? 0 : 1;
      return af - bf;
    });
  }, [stops, searchQuery, favorites]);

  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return routes.filter(
      (r) =>
        !q ||
        r.routeNumber.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.from.toLowerCase().includes(q) ||
        r.to.toLowerCase().includes(q)
    );
  }, [routes, searchQuery]);

  const selectedRouteObj = useMemo(
    () => routes.find((r) => r.routeNumber === selectedRouteNumber) || null,
    [routes, selectedRouteNumber]
  );

  const hasDetail = Boolean(selectedStopId || selectedBusId || selectedRouteNumber);

  return (
    <div className="app-shell">
      {/* Fullscreen Interactive Map */}
      <TransitMap
        stops={stops}
        routes={routes}
        buses={buses}
        theme={theme}
        showStops={showStops}
        showBuses={showBuses}
        selectedStopId={selectedStopId}
        selectedBusId={selectedBusId}
        selectedRouteNumber={selectedRouteNumber}
        focusTarget={focusTarget}
        onSelectStop={handleSelectStop}
        onSelectBus={handleSelectBus}
        onMapReady={(m) => {
          mapInstanceRef.current = m;
        }}
      />

      {/* Top Status Bar */}
      <div className="top-bar">
        <div className="top-pill">
          <span
            className="live-dot"
            style={{ background: connected ? 'var(--green)' : 'var(--red)' }}
          />
          <span>
            {connected ? 'Jonli efir' : 'Ulanmoqda...'} • {buses.length} ta avtobus
          </span>
          <span
            className="chip"
            style={{ fontSize: 10.5, padding: '2px 7px' }}
            title="Ma'lumotlar bazasi rejimi"
          >
            {dbMode}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'auto' }}>
          <div className="top-pill" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatClockWithSec(clock)}
          </div>
          <button
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title="Tungi / Kunduzgi rejim"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </div>

      {/* Right Map Controls */}
      <div className="map-controls">
        <button
          className={`icon-btn ${showBuses ? 'active' : ''}`}
          onClick={() => setShowBuses((v) => !v)}
          title="Avtobuslarni ko'rsatish / yashirish"
        >
          <Bus size={18} />
        </button>
        <button
          className={`icon-btn ${showStops ? 'active' : ''}`}
          onClick={() => setShowStops((v) => !v)}
          title="Bekatlarni ko'rsatish / yashirish"
        >
          <MapPin size={18} />
        </button>
        <button
          className="icon-btn"
          onClick={() => setFocusTarget({ lat: 41.3111, lng: 69.2797, zoom: 13, ts: Date.now() })}
          title="Toshkent markaziga qaytish"
        >
          <Compass size={18} />
        </button>
        <button
          className="icon-btn"
          onClick={() => mapInstanceRef.current?.zoomIn()}
          title="Yaqinlashtirish"
        >
          <span style={{ fontSize: 18, fontWeight: 700 }}>+</span>
        </button>
        <button
          className="icon-btn"
          onClick={() => mapInstanceRef.current?.zoomOut()}
          title="Uzoqlashtirish"
        >
          <span style={{ fontSize: 18, fontWeight: 700 }}>−</span>
        </button>
      </div>

      {/* Left Floating Sidebar */}
      <aside className={`sidebar ${mobileCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-row">
            <div className="brand-logo" onClick={clearSelection} style={{ cursor: 'pointer' }}>
              <div className="brand-badge">
                <Bus size={19} />
              </div>
              <div>
                <div className="brand-title">TashBus Live</div>
                <div className="brand-sub">Toshkent shahar jamoat transporti</div>
              </div>
            </div>

            <button
              className="icon-btn mobile-toggle"
              onClick={() => setMobileCollapsed((c) => !c)}
            >
              {mobileCollapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          {!hasDetail && (
            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Bekat yoki avtobus raqami (masalan: Chorsu, 51)..."
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')}>
                  <X size={15} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Contextual Detail Views */}
        {selectedStopId ? (
          <StopDetailPanel
            stopData={stopData}
            loading={detailLoading}
            isFavorite={favorites.includes(selectedStopId)}
            onToggleFavorite={toggleFavorite}
            onBack={clearSelection}
            onSelectBus={handleSelectBus}
            onSelectRoute={handleSelectRoute}
          />
        ) : selectedBusId ? (
          <BusDetailPanel
            busSchedule={busSchedule}
            loading={detailLoading}
            onBack={clearSelection}
            onSelectStop={handleSelectStop}
            onSelectRoute={handleSelectRoute}
          />
        ) : selectedRouteNumber ? (
          <RouteDetailPanel
            route={selectedRouteObj}
            buses={buses}
            stops={stops}
            onBack={clearSelection}
            onSelectBus={handleSelectBus}
            onSelectStop={handleSelectStop}
          />
        ) : (
          <>
            <div className="tabs-bar">
              <button
                className={`tab-btn ${activeTab === 'stops' ? 'active' : ''}`}
                onClick={() => setActiveTab('stops')}
              >
                <MapPin size={14} />
                Bekatlar
              </button>
              <button
                className={`tab-btn ${activeTab === 'routes' ? 'active' : ''}`}
                onClick={() => setActiveTab('routes')}
              >
                <RouteIcon size={14} />
                Yo&apos;nalishlar
              </button>
              <button
                className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
                onClick={() => setActiveTab('events')}
              >
                <Activity size={14} />
                Keldi / Ketti
              </button>
            </div>

            <div className="sidebar-body">
              {activeTab === 'stops' &&
                (filteredStops.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Bekat topilmadi
                  </div>
                ) : (
                  filteredStops.map((stop) => {
                    const isFav = favorites.includes(stop.stopId);
                    return (
                      <div
                        key={stop.stopId}
                        className="list-card"
                        onClick={() => handleSelectStop(stop.stopId)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                              {isFav && <Star size={13} fill="#ffcc00" color="#eab308" />}
                              {stop.name}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                              {stop.district} tumani
                            </div>
                          </div>
                          <span className="chip" style={{ fontSize: 10.5 }}>
                            {stop.routes.length} ta yo&apos;nalish
                          </span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                          {stop.routes.map((rNum) => {
                            const rObj = routes.find((r) => r.routeNumber === rNum);
                            return (
                              <span
                                key={rNum}
                                className="route-badge"
                                style={{ background: rObj?.color || '#2563eb' }}
                              >
                                {rNum}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                ))}

              {activeTab === 'routes' &&
                (filteredRoutes.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Yo&apos;nalish topilmadi
                  </div>
                ) : (
                  filteredRoutes.map((route) => {
                    const count = buses.filter((b) => b.routeNumber === route.routeNumber).length;
                    return (
                      <div
                        key={route.routeNumber}
                        className="list-card"
                        onClick={() => handleSelectRoute(route.routeNumber)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                          <span className="route-badge lg" style={{ background: route.color }}>
                            {route.routeNumber}
                          </span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                              {route.from} ↔ {route.to}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                              Interval: {route.intervalMin} daq • {route.stopIds.length} bekat
                            </div>
                          </div>
                          <span className="chip green">{count} ta</span>
                        </div>
                      </div>
                    );
                  })
                ))}

              {activeTab === 'events' &&
                (events.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Jonli hodisalar kutilmoqda...
                  </div>
                ) : (
                  events.map((evt) => {
                    const rObj = routes.find((r) => r.routeNumber === evt.routeNumber);
                    const isArrived = evt.eventType === 'arrived';
                    return (
                      <div
                        key={evt.eventId}
                        className="event-item"
                        onClick={() => handleSelectStop(evt.stopId)}
                      >
                        <span
                          className="route-badge"
                          style={{ background: rObj?.color || '#2563eb' }}
                        >
                          {evt.routeNumber}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {evt.stopName}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                            <span className={`chip ${isArrived ? 'green' : 'amber'}`} style={{ marginRight: 6 }}>
                              {isArrived ? 'Keldi' : 'Ketti'}
                            </span>
                            {evt.plateNumber}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 700 }}>
                            {formatClockWithSec(evt.timestamp)}
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                            {formatRelativeTime(evt.timestamp)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
