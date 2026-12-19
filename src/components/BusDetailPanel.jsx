import { ArrowLeft, Gauge, MapPin, Navigation, Users } from 'lucide-react';
import { formatClock, formatEta, getLoadMeta } from '../utils/formatters';

export default function BusDetailPanel({
  busSchedule,
  loading,
  onBack,
  onSelectStop,
  onSelectRoute,
}) {
  if (loading && !busSchedule) {
    return (
      <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>
        Avtobus ma&apos;lumotlari yuklanmoqda...
      </div>
    );
  }

  if (!busSchedule) return null;

  const { bus, route, upcomingStops } = busSchedule;
  const load = getLoadMeta(bus.passengersLoad);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="detail-back-bar">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Orqaga
        </button>
        <button
          className="chip blue"
          style={{ border: 'none', cursor: 'pointer', padding: '5px 10px' }}
          onClick={() => onSelectRoute(route.routeNumber)}
        >
          {route.routeNumber}-yo&apos;nalish
        </button>
      </div>

      <div className="sidebar-body">
        <div className="list-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <span className="route-badge lg" style={{ background: route.color }}>
              {route.routeNumber}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                → {bus.destinationName}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Davlat raqami: <strong>{bus.plateNumber}</strong>
              </div>
            </div>
            <span className={`chip ${bus.status === 'at_stop' ? 'green' : 'blue'}`}>
              {bus.status === 'at_stop' ? 'Bekatda' : 'Harakatda'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <div style={{ background: 'var(--bg-muted)', padding: '8px 10px', borderRadius: 10 }}>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Tezlik</div>
              <div style={{ fontSize: 13.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Gauge size={13} />
                {bus.speedKmh} km/s
              </div>
            </div>
            <div style={{ background: 'var(--bg-muted)', padding: '8px 10px', borderRadius: 10 }}>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Yo&apos;l haqi</div>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                {route.fare.toLocaleString()} so&apos;m
              </div>
            </div>
            <div style={{ background: 'var(--bg-muted)', padding: '8px 10px', borderRadius: 10 }}>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Bandlik</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: load.color, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Users size={13} />
                {load.label}
              </div>
            </div>
          </div>
        </div>

        <div className="section-title">Keyingi bekatlar jadvali</div>

        {upcomingStops.length === 0 ? (
          <div className="list-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            Avtobus oxirgi bekatga yetib keldi.
          </div>
        ) : (
          upcomingStops.map((st, idx) => (
            <div
              key={st.stopId}
              className="arrival-row"
              onClick={() => onSelectStop(st.stopId)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: idx === 0 ? route.color : 'var(--bg-muted)',
                    color: idx === 0 ? '#fff' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {idx + 1}
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={13} color={route.color} />
                    {st.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {st.district} • {st.isAtStop ? 'Hozir shu bekatda' : `${st.distanceKm} km`}
                  </div>
                </div>
              </div>

              <div className="eta-box">
                <div className={`eta-main ${st.isAtStop || st.etaSeconds <= 60 ? 'soon' : ''}`}>
                  {formatEta(st.etaSeconds, st.isAtStop)}
                </div>
                <div className="eta-clock">
                  {st.isAtStop ? 'Keldi' : formatClock(st.arrivalTimeIso)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
