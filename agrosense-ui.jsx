// AgroSense — UI primitives (sparkline, gauge, toggle, etc)

function Sparkline({ data, width = 100, height = 28, color = 'var(--lime)', fill = true, strokeWidth = 1.5 }) {
  if (!data || !data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return [x, y];
  });
  const pathD = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const fillD = pathD + ` L${width},${height} L0,${height} Z`;
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      {fill && <path d={fillD} fill={color} opacity="0.12" />}
      <path d={pathD} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r={2.5} fill={color} />
    </svg>
  );
}

function LineChart({ data, width = 600, height = 180, color = 'var(--lime)', label, unit, target }) {
  if (!data || !data.length) return null;
  const padding = { top: 16, right: 16, bottom: 28, left: 44 };
  const w = width - padding.left - padding.right;
  const h = height - padding.top - padding.bottom;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = range * 0.15;
  const yMin = min - pad;
  const yMax = max + pad;
  const yRange = yMax - yMin;
  const stepX = w / (data.length - 1);
  const pts = data.map((v, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + h - ((v - yMin) / yRange) * h;
    return [x, y];
  });
  const pathD = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const fillD = pathD + ` L${pts[pts.length-1][0]},${padding.top + h} L${padding.left},${padding.top + h} Z`;
  const ticks = 4;
  const tickVals = Array.from({ length: ticks + 1 }, (_, i) => yMin + (yRange * i) / ticks);
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {/* gridlines */}
      {tickVals.map((tv, i) => {
        const y = padding.top + h - ((tv - yMin) / yRange) * h;
        return (
          <g key={i}>
            <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="var(--line)" strokeWidth="1" />
            <text x={padding.left - 6} y={y + 3} textAnchor="end" fontSize="10" fill="var(--ink-3)" fontFamily="IBM Plex Mono">
              {tv.toFixed(tv < 10 ? 2 : tv < 100 ? 1 : 0)}
            </text>
          </g>
        );
      })}
      {/* target band */}
      {target && (() => {
        const y1 = padding.top + h - ((target[1] - yMin) / yRange) * h;
        const y2 = padding.top + h - ((target[0] - yMin) / yRange) * h;
        return (
          <rect x={padding.left} y={y1} width={w} height={Math.max(0, y2 - y1)} fill={color} opacity="0.05" />
        );
      })()}
      {/* area + line */}
      <path d={fillD} fill={color} opacity="0.15" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r={3.5} fill={color} />
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r={6} fill={color} opacity="0.25" />
      {/* x-axis labels */}
      <text x={padding.left} y={height - 8} fontSize="10" fill="var(--ink-3)" fontFamily="IBM Plex Mono">-60m</text>
      <text x={padding.left + w/2} y={height - 8} fontSize="10" fill="var(--ink-3)" fontFamily="IBM Plex Mono" textAnchor="middle">-30m</text>
      <text x={width - padding.right} y={height - 8} fontSize="10" fill="var(--ink-3)" fontFamily="IBM Plex Mono" textAnchor="end">now</text>
    </svg>
  );
}

function RadialGauge({ value, min = 0, max = 100, size = 120, label, unit, color = 'var(--lime)' }) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = size / 2 - 10;
  const cx = size / 2, cy = size / 2;
  const startAngle = 135;
  const endAngle = 405;
  const arcLen = endAngle - startAngle;
  const pctAngle = startAngle + arcLen * pct;
  const polar = (a) => {
    const rad = (a - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const [sx, sy] = polar(startAngle);
  const [ex, ey] = polar(endAngle);
  const [px, py] = polar(pctAngle);
  const largeBg = (endAngle - startAngle) > 180 ? 1 : 0;
  const largeFg = (pctAngle - startAngle) > 180 ? 1 : 0;
  return (
    <svg width={size} height={size}>
      <path d={`M${sx},${sy} A${r},${r} 0 ${largeBg},1 ${ex},${ey}`} fill="none" stroke="var(--line-2)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${sx},${sy} A${r},${r} 0 ${largeFg},1 ${px},${py}`} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize={size * 0.22} fill="var(--ink)" fontFamily="IBM Plex Mono" fontWeight="500">
        {typeof value === 'number' ? value.toFixed(value < 10 ? 1 : 0) : value}
      </text>
      {unit && <text x={cx} y={cy + size * 0.18} textAnchor="middle" fontSize="10" fill="var(--ink-3)" fontFamily="IBM Plex Mono">{unit}</text>}
    </svg>
  );
}

function Toggle({ on, onChange, size = 'md' }) {
  const w = size === 'sm' ? 32 : 40;
  const h = size === 'sm' ? 18 : 22;
  const knob = h - 4;
  return (
    <button
      onClick={() => onChange && onChange(!on)}
      style={{
        width: w, height: h,
        borderRadius: 999,
        background: on ? 'var(--lime)' : 'var(--line-2)',
        border: 'none',
        padding: 0,
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.15s',
        flexShrink: 0,
      }}>
      <span style={{
        position: 'absolute',
        top: 2, left: on ? w - knob - 2 : 2,
        width: knob, height: knob,
        borderRadius: '50%',
        background: on ? '#0b0a07' : '#5a5446',
        transition: 'left 0.18s cubic-bezier(.5,1.5,.5,1)',
      }} />
    </button>
  );
}

function Pill({ children, tone = 'default', size = 'md' }) {
  const tones = {
    default: { bg: 'var(--line)', fg: 'var(--ink-2)', border: 'var(--line-2)' },
    accent:  { bg: 'var(--lime-soft)', fg: 'var(--lime)', border: 'rgba(212,242,74,0.3)' },
    ok:      { bg: 'rgba(127,201,127,0.12)', fg: 'var(--ok)', border: 'rgba(127,201,127,0.3)' },
    warn:    { bg: 'rgba(242,181,74,0.12)', fg: 'var(--warn)', border: 'rgba(242,181,74,0.3)' },
    err:     { bg: 'rgba(240,102,80,0.14)', fg: 'var(--err)', border: 'rgba(240,102,80,0.35)' },
    info:    { bg: 'rgba(106,183,212,0.12)', fg: 'var(--info)', border: 'rgba(106,183,212,0.3)' },
  };
  const t = tones[tone] || tones.default;
  const pad = size === 'sm' ? '2px 7px' : '3px 9px';
  const fs = size === 'sm' ? 10 : 11;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: t.bg, color: t.fg,
      padding: pad, borderRadius: 999,
      fontSize: fs, fontWeight: 500,
      fontFamily: 'IBM Plex Mono',
      letterSpacing: '0.02em',
      border: `1px solid ${t.border}`,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

function Card({ children, style = {}, padding = 16, hoverable = false, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: 'var(--panel)',
        border: '1px solid var(--line)',
        borderRadius: 10,
        padding,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.15s, background 0.15s',
        ...(hoverable && hover ? { borderColor: 'var(--line-2)', background: 'var(--panel-2)' } : {}),
        ...style,
      }}>
      {children}
    </div>
  );
}

function IconBtn({ children, onClick, active = false, title, size = 32 }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: size, height: size,
        background: active ? 'var(--lime-soft)' : 'transparent',
        border: `1px solid ${active ? 'rgba(212,242,74,0.3)' : 'var(--line)'}`,
        borderRadius: 8,
        color: active ? 'var(--lime)' : 'var(--ink-2)',
        cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.12s',
      }}
      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = 'var(--panel-2)'; e.currentTarget.style.color = 'var(--ink)'; }}}
      onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--ink-2)'; }}}
    >
      {children}
    </button>
  );
}

// Simple inline icon set — clean strokes only, no AI-slop shapes
const Icon = {
  dashboard: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/></svg>,
  sensor: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2.5"/><line x1="8" y1="1" x2="8" y2="3"/><line x1="8" y1="13" x2="8" y2="15"/><line x1="1" y1="8" x2="3" y2="8"/><line x1="13" y1="8" x2="15" y2="8"/></svg>,
  drop: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 2 L3 9 Q3 13 8 13 Q13 13 13 9 Z"/></svg>,
  cpu: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="4" width="8" height="8"/><rect x="6" y="6" width="4" height="4" fill="currentColor"/><line x1="2" y1="6" x2="4" y2="6"/><line x1="2" y1="10" x2="4" y2="10"/><line x1="12" y1="6" x2="14" y2="6"/><line x1="12" y1="10" x2="14" y2="10"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="6" y1="12" x2="6" y2="14"/><line x1="10" y1="12" x2="10" y2="14"/></svg>,
  device: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="6"/><path d="M5 8 L7 10 L11 6"/></svg>,
  chart: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="2,12 5,8 8,10 11,4 14,7"/></svg>,
  alert: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 2 L14 13 L2 13 Z"/><line x1="8" y1="7" x2="8" y2="10"/><circle cx="8" cy="11.5" r="0.5" fill="currentColor"/></svg>,
  settings: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2.5"/><path d="M8 1 L9 3.5 L11.5 3 L11 5.5 L14 6.5 L12 8 L14 9.5 L11 10.5 L11.5 13 L9 12.5 L8 15 L7 12.5 L4.5 13 L5 10.5 L2 9.5 L4 8 L2 6.5 L5 5.5 L4.5 3 L7 3.5 Z"/></svg>,
  search: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="4"/><line x1="10" y1="10" x2="14" y2="14"/></svg>,
  bell: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12 L13 12 L12 10 V7 Q12 4 8 4 Q4 4 4 7 V10 Z"/><path d="M6 12 Q6 14 8 14 Q10 14 10 12"/></svg>,
  chevron: <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75"><polyline points="4,6 8,10 12,6"/></svg>,
  refresh: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 8 A6 6 0 1 1 12 4"/><polyline points="14,2 14,5 11,5"/></svg>,
  play: <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><polygon points="4,3 13,8 4,13"/></svg>,
  pause: <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="3" height="10"/><rect x="9" y="3" width="3" height="10"/></svg>,
  more: <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="13" cy="8" r="1.2"/></svg>,
  plus: <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75"><line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/></svg>,
  close: <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></svg>,
  leaf: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 13 Q3 4 13 3 Q12 11 4 13"/><path d="M3 13 Q7 9 12 5"/></svg>,
  bolt: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="9,1 3,9 7,9 7,15 13,7 9,7"/></svg>,
};

// Status color resolver
function statusColor(tone) {
  const map = {
    ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)', info: 'var(--info)',
    accent: 'var(--lime)', default: 'var(--ink-3)',
  };
  return map[tone] || map.default;
}

// Section header
function SectionHeader({ title, sub, right }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
      <div>
        <div style={{ fontSize: 11, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{sub}</div>
        <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink)', marginTop: 2 }}>{title}</div>
      </div>
      {right}
    </div>
  );
}

Object.assign(window, {
  Sparkline, LineChart, RadialGauge, Toggle, Pill, Card, IconBtn, Icon, statusColor, SectionHeader,
});
