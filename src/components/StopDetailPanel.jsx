import { ArrowLeft, Bus, Clock, MapPin, Navigation, Star, Users } from 'lucide-react';
import { formatClock, formatClockWithSec, formatEta, getLoadMeta } from '../utils/formatters';

export default function StopDetailPanel({
  stopData,
  loading,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSelectBus,
  onSelectRoute,
}) {
  if (loading && !stopData) {
    return (
      <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>
        Bekat ma&apos;lumotlari yuklanmoqda...
      </div>
    );
  }

  if (!stopData) return null;

  const { stop, arrivals, recentEvents } = stopData;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="detail-back-bar">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Orqaga
        </button>
        <button
          className="icon-btn"
          style={{ width: 32, height: 32 }}
          onClick={() => onToggleFavorite(stop.stopId)}
          title={isFavorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
        >
          <Star
            size={16}
            fill={isFavorite ? '#ffcc00' : 'none'}
            color={isFavorite ? '#eab308' : 'currentColor'}
          />
        </button>
      </div>

      <div className="sidebar-body">
        <div className="list-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'rgba(37, 99, 235, 0.12)',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MapPin size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 3 }}>{stop.name}</h2>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                {stop.district} tumani • Bekat
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {stop.routes.map((r) => (
                  <button
                    key={r}
                    onClick={() => onSelectRoute(r)}
                    className="chip blue"
                    style={{ border: 'none', cursor: 'pointer' }}
                  >
                    {r}-avtobus
                  </button>
                ))}
                {stop.amenities?.map((a) => (
                  <span key={a} className="chip">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="section-title">Kelayotgan avtobuslar (Jonli tablo)</div>

        {arrivals.length === 0 ? (
          <div className="list-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            Hozircha bu bekatga yaqinlashayotgan avtobus yo&apos;q.
          </div>
        ) : (
          arrivals.map((arr) => {
            const load = getLoadMeta(arr.passengersLoad);
            const isSoon = arr.isAtStop || arr.etaSeconds <= 60;
            return (
              <div
                key={arr.busId}
                className="arrival-row"
                onClick={() => onSelectBus(arr.busId)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    className="route-badge lg"
                    style={{ background: arr.routeColor }}
                  >
                    {arr.routeNumber}
                  </span>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                      → {arr.destinationName}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 2,
                      }}
                    >
                      <span>{arr.plateNumber}</span>
                      <span>•</span>
                      <span>{arr.isAtStop ? 'Bekatda turibdi' : `${arr.distanceKm} km (${arr.stopsAway} bekat)`}</span>
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        color: load.color,
                        fontWeight: 600,
                        marginTop: 3,
                      }}
                    >
                      <Users size={11} />
                      {load.label}
                    </div>
                  </div>
                </div>

                <div className="eta-box">
                  <div className={`eta-main ${isSoon ? 'soon' : ''}`}>
                    {formatEta(arr.etaSeconds, arr.isAtStop)}
                  </div>
                  <div className="eta-clock">
                    {arr.isAtStop ? 'Hozir keldi' : `Soat ${formatClock(arr.arrivalTimeIso)}`}
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div className="section-title">Oxirgi keldi / ketdi tarixi</div>
        {recentEvents.length === 0 ? (
          <div className="list-card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12.5 }}>
            Hali bu bekatda qayd etilgan harakatlar yo&apos;q (tez orada paydo bo&apos;ladi).
          </div>
        ) : (
          recentEvents.map((evt) => (
            <div
              key={evt.eventId}
              className="event-item"
              onClick={() => onSelectBus(evt.busId)}
            >
              <Bus size={16} color={evt.eventType === 'arrived' ? '#10b981' : '#f59e0b'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {evt.routeNumber}-avtobus{' '}
                  <span
                    className={`chip ${evt.eventType === 'arrived' ? 'green' : 'amber'}`}
                    style={{ marginLeft: 4 }}
                  >
                    {evt.eventType === 'arrived' ? 'Keldi' : 'Ketti'}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {evt.plateNumber} • {evt.direction === 'forward' ? "To'g'ri yo'nalish" : "Qaytish yo'nalishi"}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                <Clock size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                {formatClockWithSec(evt.timestamp)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
