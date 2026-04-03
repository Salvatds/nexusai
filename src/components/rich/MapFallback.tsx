import { MapPin, ExternalLink } from 'lucide-react';
import { useTranslation } from '@/config/i18n';

interface MapData {
  center?: { lat?: number; lng?: number };
  markers?: Array<{ lat?: number; lng?: number; label?: string }>;
  zoom?: number;
}

interface MapFallbackProps {
  data: MapData;
}

export default function MapFallback({ data }: MapFallbackProps) {
  const t = useTranslation();

  if (!data || typeof data !== 'object') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/60 p-4 flex items-center gap-2">
        <MapPin size={16} className="text-[var(--text-muted)]" />
        <span className="text-sm text-[var(--text-muted)]">{t('rich.mapUnavailable')}</span>
      </div>
    );
  }

  const lat = data.center?.lat;
  const lng = data.center?.lng;
  const zoom = typeof data.zoom === 'number' && data.zoom > 0 ? data.zoom : 14;
  const markers = Array.isArray(data.markers) ? data.markers.filter(
    (m) => m && typeof m.lat === 'number' && typeof m.lng === 'number'
  ) : [];
  const hasCoords = typeof lat === 'number' && !isNaN(lat) && typeof lng === 'number' && !isNaN(lng);

  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps/@${lat},${lng},${zoom}z`
    : null;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/60 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-[var(--accent-info)]/15 flex items-center justify-center">
          <MapPin size={16} className="text-[var(--accent-info)]" />
        </div>
        <span className="text-sm font-medium text-[var(--text-primary)]">{t('rich.mapUnavailable')}</span>
      </div>

      {hasCoords && (
        <p className="text-xs text-[var(--text-secondary)] font-mono">
          {t('rich.mapLocation')}: {lat!.toFixed(4)}, {lng!.toFixed(4)}
        </p>
      )}

      {markers.length > 0 && (
        <div className="space-y-1">
          {markers.map((marker, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <MapPin size={12} className="text-[var(--accent-primary)] shrink-0" />
              <span>{marker.label || `${marker.lat?.toFixed(4)}, ${marker.lng?.toFixed(4)}`}</span>
            </div>
          ))}
        </div>
      )}

      {googleMapsUrl && (
        <button
          onClick={() => window.open(googleMapsUrl, '_blank')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-xs font-medium hover:bg-[var(--accent-primary)]/20 transition-colors cursor-pointer"
        >
          <ExternalLink size={12} />
          {t('rich.mapOpenGoogle')}
        </button>
      )}
    </div>
  );
}
