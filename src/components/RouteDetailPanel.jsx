import { ArrowLeft, Bus, Clock, MapPin } from 'lucide-react';
import { formatEta } from '../utils/formatters';

export default function RouteDetailPanel({
  route,
  buses,
  stops,
  onBack,
  onSelectBus,
  onSelectStop,
}) {
  if (!route) return null;

  const routeBuses = buses.filter((b) => b.routeNumber === route.routeNumber);
  const stopMap = new Map(stops.map((s) => [s.stopId, s]));
  const routeStops = route.stopIds.map((id) => stopMap.get(id)).filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="detail-back-bar">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Orqaga
        </button>
        <span className="chip green">{routeBuses.length} ta avtobus yo&apos;lda</span>
      </div>

      <div className="sidebar-body">
        <div className="list-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="route-badge lg" style={{ background: route.color }}>
              {route.routeNumber}
            </span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {route.from} ↔ {route.to}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {route.name}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span className="chip">
              <Clock size={11} />
              Interval: {route.intervalMin} daq
            </span>
            <span className="chip">
              Ish vaqti: {route.firstBus} – {route.lastBus}
            </span>
            <span className="chip">
              Narx: {route.fare.toLocaleString()} so&apos;m
            </span>
          </div>
        </div>

        <div className="section-title">Yo&apos;nalishdagi avtobuslar</div>
        {routeBuses.map((bus) => (
          <div
            key={bus.busId}
            className="arrival-row"
            onClick={() => onSelectBus(bus.busId)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Bus size={18} color={route.color} />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                  → {bus.destinationName}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {bus.plateNumber} • Keyingi: {bus.nextStopName || bus.currentStopName}
                </div>
              </div>
            </div>
            <div className="eta-box">
              <div className="eta-main" style={{ fontSize: 13.5 }}>
                {bus.status === 'at_stop' ? 'Bekatda' : formatEta(bus.etaSeconds)}
              </div>
              <div className="eta-clock">{bus.speedKmh} km/s</div>
            </div>
          </div>
        ))}

        <div className="section-title">Bekatlar ketma-ketligi ({routeStops.length} ta)</div>
        {routeStops.map((stop, idx) => (
          <div
            key={stop.stopId}
            className="list-card"
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}
            onClick={() => onSelectStop(stop.stopId)}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                border: `3px solid ${route.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {idx + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{stop.name}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {stop.district} tumani
              </div>
            </div>
            <MapPin size={15} color="var(--text-muted)" />
          </div>
        ))}
      </div>
    </div>
  );
}
