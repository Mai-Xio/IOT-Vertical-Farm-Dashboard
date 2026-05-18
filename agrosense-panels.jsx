// AgroSense — content panels

// ============== TOP KPI STRIP ==============
function KPIStrip({ readings, devices, insights }) {
  const onlineDevices = devices.filter(d => d.on).length;
  const totalPower = devices.reduce((s, d) => s + (d.on ? d.power : 0), 0);
  const activeAlerts = insights.filter(i => i.severity === 'warn' || i.severity === 'err').length;
  const waterToday = 247;
  const healthScore = 91;
  const yieldForecast = 38.4;

  const kpis = [
    { label: 'Farm Health', value: healthScore, unit: '/100', tone: 'accent', delta: '+2.4', deltaPos: true, spark: readings.soil?.series },
    { label: 'Water · Today', value: waterToday, unit: 'L', tone: 'info', delta: '-12%', deltaPos: true, sub: 'vs 7d avg', spark: readings.water?.series },
    { label: 'Energy · 24h', value: (totalPower / 1).toFixed(0), unit: 'kWh', tone: 'default', delta: '+3.1%', deltaPos: false, spark: readings.lux?.series },
    { label: 'Active Alerts', value: activeAlerts, unit: '', tone: activeAlerts > 0 ? 'warn' : 'ok', sub: `${insights.length} insights total` },
    { label: 'Devices Online', value: onlineDevices, unit: `/${devices.length}`, tone: 'default' },
    { label: 'Yield · 7d Fcst', value: yieldForecast, unit: 'kg', tone: 'default', delta: '+8%', deltaPos: true, spark: readings.temp?.series },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
      {kpis.map((k, i) => <KPI key={i} {...k} />)}
    </div>
  );
}

function KPI({ label, value, unit, tone, delta, deltaPos, sub, spark }) {
  return (
    <div style={{ background: 'var(--panel)', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 90 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 10, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono' }}>{label}</span>
        {delta && (
          <span style={{ fontSize: 10, color: deltaPos ? 'var(--ok)' : 'var(--warn)', fontFamily: 'IBM Plex Mono' }}>
            {deltaPos ? '▲' : '▼'} {delta}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span className="num" style={{ fontSize: 26, fontWeight: 400, color: statusColor(tone), letterSpacing: '-0.02em' }}>{value}</span>
        <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>{unit}</span>
      </div>
      {sub ? (
        <div style={{ fontSize: 10, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono' }}>{sub}</div>
      ) : spark ? (
        <Sparkline data={spark.slice(-30)} width={120} height={18} color={statusColor(tone)} />
      ) : null}
    </div>
  );
}

// ============== SENSOR GRID ==============
function SensorGrid({ readings, selectedId, onSelect }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
      {SENSOR_DEFS.map(def => {
        const r = readings[def.id];
        if (!r) return null;
        const inBand = r.latest >= def.target[0] && r.latest <= def.target[1];
        const isSelected = selectedId === def.id;
        const tone = inBand ? 'ok' : 'warn';
        const color = statusColor(tone);
        return (
          <div
            key={def.id}
            onClick={() => onSelect(def.id)}
            style={{
              background: isSelected ? 'var(--panel-2)' : 'var(--panel)',
              border: `1px solid ${isSelected ? 'var(--lime)' : 'var(--line)'}`,
              borderRadius: 8,
              padding: '10px 12px',
              cursor: 'pointer',
              transition: 'all 0.15s',
              boxShadow: isSelected ? '0 0 0 3px var(--lime-soft)' : 'none',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--ink-2)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {def.label}
              </span>
              <span className="dot pulse" style={{ background: color }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
              <span className="num" style={{ fontSize: 20, color: 'var(--ink)', fontWeight: 400 }}>
                {r.latest.toFixed(r.latest < 10 ? 2 : r.latest < 100 ? 1 : 0)}
              </span>
              <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{def.unit}</span>
            </div>
            <div style={{ marginTop: 4 }}>
              <Sparkline data={r.series.slice(-30)} width={160} height={20} color={color} />
            </div>
            <div style={{ fontSize: 9, fontFamily: 'IBM Plex Mono', color: 'var(--ink-4)', marginTop: 2 }}>
              target {def.target[0]}–{def.target[1]}{def.unit}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============== FOCUSED CHART ==============
function FocusedChart({ reading, timeRange, onTimeRangeChange }) {
  if (!reading) return null;
  const def = reading.def;
  const ranges = ['15m', '1h', '6h', '24h', '7d'];
  const showCount = { '15m': 15, '1h': 60, '6h': 60, '24h': 60, '7d': 60 }[timeRange] || 60;
  const inBand = reading.latest >= def.target[0] && reading.latest <= def.target[1];

  return (
    <Card padding={18}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Live Telemetry</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
            <span style={{ fontSize: 18, fontWeight: 500 }}>{def.label}</span>
            <Pill tone={inBand ? 'ok' : 'warn'} size="sm">
              <span className="dot" style={{ background: 'currentColor' }} /> {inBand ? 'in band' : 'out of band'}
            </Pill>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span className="num" style={{ fontSize: 32, color: 'var(--lime)', fontWeight: 400, letterSpacing: '-0.02em' }}>
            {reading.latest.toFixed(reading.latest < 10 ? 2 : reading.latest < 100 ? 1 : 0)}
          </span>
          <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>{def.unit}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
        {ranges.map(r => (
          <button
            key={r}
            onClick={() => onTimeRangeChange(r)}
            style={{
              padding: '4px 10px', fontSize: 11, fontFamily: 'IBM Plex Mono',
              background: timeRange === r ? 'var(--lime-soft)' : 'transparent',
              color: timeRange === r ? 'var(--lime)' : 'var(--ink-3)',
              border: `1px solid ${timeRange === r ? 'rgba(212,242,74,0.3)' : 'var(--line)'}`,
              borderRadius: 6, cursor: 'pointer',
            }}
          >{r}</button>
        ))}
      </div>

      <LineChart
        data={reading.series.slice(-showCount)}
        width={600} height={180}
        color={inBand ? 'var(--lime)' : 'var(--warn)'}
        target={def.target}
      />
      <div style={{ display: 'flex', gap: 18, marginTop: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <StatPair label="Min" value={Math.min(...reading.series).toFixed(2)} unit={def.unit} />
        <StatPair label="Max" value={Math.max(...reading.series).toFixed(2)} unit={def.unit} />
        <StatPair label="Avg" value={(reading.series.reduce((a,b)=>a+b,0)/reading.series.length).toFixed(2)} unit={def.unit} />
        <StatPair label="Target" value={`${def.target[0]}–${def.target[1]}`} unit={def.unit} />
        <StatPair label="Sensors" value="4 / 4" unit="online" />
      </div>
    </Card>
  );
}

function StatPair({ label, value, unit }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 9, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
        <span className="num" style={{ fontSize: 13, color: 'var(--ink)' }}>{value}</span>
        <span className="mono" style={{ fontSize: 9, color: 'var(--ink-3)' }}>{unit}</span>
      </div>
    </div>
  );
}

// ============== RACK VISUALIZATION ==============
function RackView({ selectedZone, onSelectZone }) {
  const racks = [1, 2, 3, 4];
  const tiers = [3, 2, 1]; // top to bottom

  return (
    <Card padding={18}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Farm Map</div>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 2 }}>Vertical Rack Layout · 12 zones</div>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="dot" style={{ background: 'var(--ok)' }} /> healthy
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="dot" style={{ background: 'var(--warn)' }} /> attention
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="dot" style={{ background: 'var(--err)' }} /> alert
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {racks.map(rack => (
          <div key={rack} style={{ position: 'relative' }}>
            <div style={{
              fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)',
              textAlign: 'center', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.1em',
            }}>Rack 0{rack}</div>
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 4,
              background: 'var(--bg-2)', padding: 4, borderRadius: 6,
              border: '1px solid var(--line)',
            }}>
              {tiers.map(tier => {
                const z = ZONES.find(z => z.rack === rack && z.tier === tier);
                if (!z) return null;
                const isSelected = selectedZone === z.id;
                const tone = z.alert === 'pest' ? 'err' : z.alert === 'stress' ? 'warn' : z.health > 90 ? 'ok' : z.health > 80 ? 'ok' : 'warn';
                return (
                  <ZoneCell key={tier} zone={z} tone={tone} selected={isSelected} onClick={() => onSelectZone(z.id)} />
                );
              })}
            </div>
            {/* Rack base */}
            <div style={{
              height: 4, background: 'var(--line-2)', marginTop: 2, borderRadius: '0 0 6px 6px',
              boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.3)',
            }} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function ZoneCell({ zone, tone, selected, onClick }) {
  const color = statusColor(tone);
  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        background: selected ? 'var(--panel-2)' : 'var(--panel)',
        border: `1px solid ${selected ? 'var(--lime)' : 'var(--line)'}`,
        borderRadius: 4,
        padding: '8px 10px',
        cursor: 'pointer',
        transition: 'all 0.15s',
        overflow: 'hidden',
      }}
    >
      {/* LED bar at top */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(to right, ${color}, ${color}aa, ${color})`,
        opacity: zone.stage === 'Germination' ? 0.3 : 0.7,
      }} />
      {/* Grow indicator — tiny stripe pattern representing canopy density */}
      <div style={{
        position: 'absolute', right: 8, top: 8, bottom: 8, width: 24,
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, opacity: 0.5,
      }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{
            background: i / 12 < zone.health / 100 ? color : 'var(--line-2)',
            borderRadius: 1,
          }} />
        ))}
      </div>
      <div style={{ paddingRight: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>{zone.id}</span>
          {zone.alert && <span className="dot pulse" style={{ background: color, width: 5, height: 5 }} />}
        </div>
        <div style={{ fontSize: 11, color: 'var(--ink)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {zone.crop}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 3 }}>
          <span className="num" style={{ fontSize: 11, color: color, fontWeight: 500 }}>{zone.health}</span>
          <span className="mono" style={{ fontSize: 9, color: 'var(--ink-4)' }}>· d{zone.age}</span>
        </div>
      </div>
    </div>
  );
}

// ============== ZONE DETAIL ==============
function ZoneDetail({ zone, readings }) {
  if (!zone) return null;
  const z = ZONES.find(z => z.id === zone) || ZONES[0];
  return (
    <Card padding={18}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Zone Inspector</div>
          <div style={{ fontSize: 17, fontWeight: 500, marginTop: 3 }}>{z.crop}</div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', marginTop: 2 }}>
            {z.id} · Rack {z.rack} Tier {z.tier} · Day {z.age}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <Pill tone={z.health > 90 ? 'ok' : z.health > 80 ? 'warn' : 'err'}>
            <span style={{ fontFamily: 'IBM Plex Mono' }}>{z.health}/100</span>
          </Pill>
          <Pill tone="default" size="sm">{z.stage}</Pill>
        </div>
      </div>

      {/* CV preview placeholder */}
      <div style={{
        height: 130,
        background: 'var(--bg-2)',
        border: '1px solid var(--line)',
        borderRadius: 6,
        position: 'relative',
        overflow: 'hidden',
        marginBottom: 14,
      }}>
        {/* Diagonal stripes placeholder */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'repeating-linear-gradient(45deg, transparent 0 8px, rgba(212,242,74,0.04) 8px 9px)',
        }} />
        {/* Bounding boxes simulating CV */}
        <svg width="100%" height="100%" viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
          {[[40,28,52,40],[110,18,46,38],[182,30,50,44],[60,76,46,38],[140,72,50,42],[218,68,46,40]].map((b,i) => (
            <g key={i}>
              <rect x={b[0]} y={b[1]} width={b[2]} height={b[3]} fill="none" stroke="var(--lime)" strokeWidth="1" strokeDasharray="3,2" opacity="0.7" />
              <text x={b[0] + 2} y={b[1] + 9} fontSize="7" fill="var(--lime)" fontFamily="IBM Plex Mono">P{i+1} 0.{90 + i}</text>
            </g>
          ))}
        </svg>
        <div style={{ position: 'absolute', top: 8, left: 10, fontSize: 9, fontFamily: 'IBM Plex Mono', color: 'var(--lime)', letterSpacing: '0.05em' }}>
          CV · LIVE · 6 PLANTS DETECTED
        </div>
        <div style={{ position: 'absolute', bottom: 8, right: 10, fontSize: 9, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>
          cam-{z.id.toLowerCase()} · 720p
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <MetaRow label="Plants" value={`${z.plants}`} />
        <MetaRow label="Stage" value={z.stage} />
        <MetaRow label="Days in" value={`${z.age}`} />
        <MetaRow label="Harvest est." value={`d${z.age + (z.stage === 'Harvest-ready' ? 2 : z.stage === 'Mature' ? 5 : 14)}`} />
        <MetaRow label="Soil M." value={`${readings.soil?.latest.toFixed(0)}%`} />
        <MetaRow label="Leaf T" value={`${readings.ir?.latest.toFixed(1)}°C`} />
      </div>

      {z.alert && (
        <div style={{
          marginTop: 12, padding: 10,
          background: 'rgba(242,181,74,0.08)',
          border: '1px solid rgba(242,181,74,0.25)',
          borderRadius: 6,
          fontSize: 11, color: 'var(--warn)',
          fontFamily: 'IBM Plex Mono', lineHeight: 1.5,
        }}>
          ⚠ {z.alert === 'pest' ? 'Pest signature flagged by CV — see Insights panel for action.' : 'Plant stress indicators elevated — auto-mitigation pending.'}
        </div>
      )}
    </Card>
  );
}

function MetaRow({ label, value }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      padding: '6px 10px', background: 'var(--bg-2)', borderRadius: 4,
      border: '1px solid var(--line)',
    }}>
      <span style={{ fontSize: 10, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase' }}>{label}</span>
      <span className="num" style={{ fontSize: 11, color: 'var(--ink)' }}>{value}</span>
    </div>
  );
}

// ============== AI INSIGHTS ==============
function InsightsPanel({ insights, onAction, onDismiss }) {
  return (
    <Card padding={0}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 18px', borderBottom: '1px solid var(--line)',
      }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI Insights</div>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 2 }}>Predictions & Recommendations</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>model v2.4 · last run 12s ago</span>
          <span className="dot pulse" style={{ background: 'var(--lime)' }} />
        </div>
      </div>
      <div style={{ maxHeight: 460, overflowY: 'auto' }}>
        {insights.map(ins => <InsightItem key={ins.id} ins={ins} onAction={onAction} onDismiss={onDismiss} />)}
      </div>
    </Card>
  );
}

function InsightItem({ ins, onAction, onDismiss }) {
  const [hover, setHover] = useState(false);
  const color = statusColor(ins.severity);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: '14px 18px',
        borderBottom: '1px solid var(--line)',
        background: hover ? 'var(--panel-2)' : 'transparent',
        transition: 'background 0.12s',
        position: 'relative',
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 14, bottom: 14, width: 2, background: color }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <Pill tone={ins.severity} size="sm">{ins.kind}</Pill>
            <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>{ins.zone}</span>
            <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-4)' }}>· {ins.time}</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500, marginBottom: 4 }}>{ins.title}</div>
          <div style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.5 }}>{ins.detail}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <span style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>
              confidence
            </span>
            <ConfidenceBar value={ins.confidence} color={color} />
            <span className="num" style={{ fontSize: 10, color: 'var(--ink-2)' }}>{Math.round(ins.confidence * 100)}%</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button
            onClick={() => onAction && onAction(ins.id)}
            style={{
              padding: '5px 11px',
              fontSize: 11,
              fontWeight: 500,
              fontFamily: 'IBM Plex Sans',
              background: ins.severity === 'err' ? 'var(--err)' : 'var(--lime)',
              color: '#0b0a07',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >{ins.action}</button>
          <button
            onClick={() => onDismiss && onDismiss(ins.id)}
            style={{
              padding: '5px 11px',
              fontSize: 11,
              fontFamily: 'IBM Plex Sans',
              color: 'var(--ink-3)',
              background: 'transparent',
              border: '1px solid var(--line)',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >Dismiss</button>
        </div>
      </div>
    </div>
  );
}

function ConfidenceBar({ value, color }) {
  return (
    <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2, overflow: 'hidden', minWidth: 60, maxWidth: 100 }}>
      <div style={{ width: `${value * 100}%`, height: '100%', background: color, borderRadius: 2 }} />
    </div>
  );
}

// ============== DEVICE CONTROL ==============
function DeviceControl({ devices, onToggle, onMode }) {
  const grouped = {
    'Irrigation': devices.filter(d => d.kind === 'pump' || d.kind === 'doser' || d.kind === 'valve'),
    'Lighting':   devices.filter(d => d.kind === 'led'),
    'Climate':    devices.filter(d => d.kind === 'fan'),
  };
  return (
    <Card padding={18}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Actuators</div>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 2 }}>Device Control · {devices.length} units</div>
        </div>
        <Pill tone="ok" size="sm">
          <span className="dot" style={{ background: 'var(--ok)' }} /> {devices.filter(d => d.on).length} online
        </Pill>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Object.entries(grouped).map(([group, ds]) => (
          <div key={group}>
            <div style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{group}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {ds.map(d => <DeviceRow key={d.id} d={d} onToggle={onToggle} onMode={onMode} />)}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DeviceRow({ d, onToggle, onMode }) {
  const modes = ['auto', 'manual', 'schedule'];
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto auto auto',
      alignItems: 'center',
      gap: 12,
      padding: '9px 12px',
      background: 'var(--bg-2)',
      border: '1px solid var(--line)',
      borderRadius: 6,
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 7 }}>
          <span className="dot" style={{ background: d.on ? 'var(--lime)' : 'var(--ink-4)' }} />
          {d.label}
        </div>
        <div style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)', marginTop: 1 }}>
          {d.zone} · {d.id}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 0 }}>
        {modes.map(m => (
          <button
            key={m}
            onClick={() => onMode && onMode(d.id, m)}
            style={{
              padding: '3px 8px',
              fontSize: 10,
              fontFamily: 'IBM Plex Mono',
              background: d.mode === m ? 'var(--panel-2)' : 'transparent',
              color: d.mode === m ? 'var(--lime)' : 'var(--ink-3)',
              border: '1px solid var(--line)',
              borderRight: 'none',
              cursor: 'pointer',
              textTransform: 'uppercase',
            }}
          >{m}</button>
        ))}
        <div style={{ width: 0, borderRight: '1px solid var(--line)' }} />
      </div>
      <div style={{ width: 60, textAlign: 'right' }}>
        <span className="num" style={{ fontSize: 11, color: d.on ? 'var(--ink)' : 'var(--ink-4)' }}>{d.power}</span>
        <span className="mono" style={{ fontSize: 9, color: 'var(--ink-4)' }}>%</span>
      </div>
      <Toggle on={d.on} onChange={() => onToggle && onToggle(d.id)} />
    </div>
  );
}

// ============== ACTIVITY LOG ==============
function ActivityLog({ entries }) {
  const iconFor = (k) => ({
    control: '◉', ai: '✦', sensor: '◇', device: '◈',
  }[k] || '·');
  const colorFor = (k) => ({
    control: 'var(--lime)', ai: 'var(--info)', sensor: 'var(--ink-2)', device: 'var(--ink-3)',
  }[k] || 'var(--ink-3)');
  return (
    <Card padding={0}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 18px', borderBottom: '1px solid var(--line)',
      }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Activity</div>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 2 }}>Live Event Stream</div>
        </div>
        <Pill tone="accent" size="sm"><span className="dot pulse" style={{ background: 'currentColor' }} /> streaming</Pill>
      </div>
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {entries.map((e, i) => (
          <div key={i} style={{
            display: 'grid',
            gridTemplateColumns: 'auto auto 1fr',
            gap: 10,
            alignItems: 'baseline',
            padding: '9px 18px',
            borderBottom: i === entries.length - 1 ? 'none' : '1px solid var(--line)',
            fontSize: 12,
          }}>
            <span className="mono" style={{ color: 'var(--ink-4)', fontSize: 11 }}>{e.time}</span>
            <span style={{ color: colorFor(e.kind), fontSize: 11 }}>{iconFor(e.kind)}</span>
            <span style={{ color: 'var(--ink-2)' }}>{e.text}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ============== WATER / ENERGY MINI CHART ==============
function ResourceCard({ title, sub, value, unit, data, color, footer }) {
  return (
    <Card padding={16}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 10, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
          <span className="num" style={{ fontSize: 22, color: color, fontWeight: 400 }}>{value}</span>
          <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{unit}</span>
        </div>
      </div>
      <Sparkline data={data} width={260} height={36} color={color} />
      {footer && <div style={{ marginTop: 8, fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono' }}>{footer}</div>}
    </Card>
  );
}

Object.assign(window, {
  KPIStrip, SensorGrid, FocusedChart, RackView, ZoneDetail, InsightsPanel, DeviceControl, ActivityLog, ResourceCard,
});
