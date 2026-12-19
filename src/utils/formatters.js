export function formatEta(etaSeconds, isAtStop = false) {
  if (isAtStop || etaSeconds <= 0) {
    return 'Bekatda';
  }
  if (etaSeconds < 60) {
    return `${etaSeconds} son`;
  }
  const mins = Math.round(etaSeconds / 60);
  if (mins < 60) {
    return `${mins} daq`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours} soat ${remMins} daq`;
}

export function formatClock(isoString) {
  if (!isoString) return '--:--';
  const d = new Date(isoString);
  return d.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatClockWithSec(isoString) {
  if (!isoString) return '--:--:--';
  const d = new Date(isoString);
  return d.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 10) return 'hozirgina';
  if (diffSec < 60) return `${diffSec} son oldin`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} daq oldin`;
  return formatClock(isoString);
}

export function getLoadMeta(load) {
  switch (load) {
    case 'low':
      return { label: "Bo'sh", color: '#10b981', bars: 1 };
    case 'high':
      return { label: 'Tirband', color: '#ef4444', bars: 3 };
    default:
      return { label: "O'rtacha", color: '#f59e0b', bars: 2 };
  }
}
