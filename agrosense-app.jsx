// AgroSense — main app

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "default",
  "density": "comfortable",
  "showInsights": true,
  "showActivity": true,
  "liveTick": true,
  "tickMs": 2200
}/*EDITMODE-END*/;

function Sidebar({ active, onChange, collapsed, onToggleCollapse }) {
  const nav = [
    { id: 'overview',   label: 'Overview',     icon: Icon.dashboard, badge: null },
    { id: 'sensors',    label: 'Sensors',      icon: Icon.sensor,    badge: '10' },
    { id: 'zones',      label: 'Crop Zones',   icon: Icon.leaf,      badge: '12' },
    { id: 'irrigation', label: 'Irrigation',   icon: Icon.drop,      badge: null },
    { id: 'ai',         label: 'AI Insights',  icon: Icon.cpu,       badge: '5' },
    { id: 'devices',    label: 'Devices',      icon: Icon.device,    badge: null },
    { id: 'analytics',  label: 'Analytics',    icon: Icon.chart,     badge: null },
    { id: 'alerts',     label: 'Alerts',       icon: Icon.alert,     badge: '2', alert: true },
    { id: 'settings',   label: 'Settings',     icon: Icon.settings,  badge: null },
  ];
  const W = collapsed ? 60 : 218;
  return (
    <aside style={{
      width: W, flexShrink: 0,
      background: 'var(--bg-2)',
      borderRight: '1px solid var(--line)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.2s ease',
      position: 'sticky', top: 0, height: '100vh', zIndex: 5,
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? '18px 12px' : '18px 18px',
        borderBottom: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 6, flexShrink: 0,
          background: 'var(--lime)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
        }}>
          {/* AgroSense logomark: a stylized geometric leaf-ish shape */}
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <path d="M2 14 Q2 4 14 2 Q12 12 4 14 Z" fill="#0b0a07" />
            <line x1="2.5" y1="13.5" x2="11" y2="5" stroke="#0b0a07" strokeWidth="0.5" />
          </svg>
        </div>
        {!collapsed && (
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.01em' }}>AgroSense</div>
            <div style={{ fontSize: 10, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', letterSpacing: '0.05em' }}>v3.2 · operator</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {nav.map(n => (
          <button
            key={n.id}
            onClick={() => onChange(n.id)}
            title={collapsed ? n.label : ''}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed ? '9px 0' : '8px 10px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: active === n.id ? 'var(--lime-soft)' : 'transparent',
              color: active === n.id ? 'var(--lime)' : 'var(--ink-2)',
              border: 'none', borderRadius: 6,
              fontSize: 13, textAlign: 'left',
              cursor: 'pointer',
              fontFamily: 'IBM Plex Sans',
              transition: 'background 0.12s',
              position: 'relative',
            }}
            onMouseEnter={(e) => { if (active !== n.id) { e.currentTarget.style.background = 'var(--panel)'; e.currentTarget.style.color = 'var(--ink)'; }}}
            onMouseLeave={(e) => { if (active !== n.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--ink-2)'; }}}
          >
            <span style={{ display: 'inline-flex', flexShrink: 0 }}>{n.icon}</span>
            {!collapsed && <span style={{ flex: 1 }}>{n.label}</span>}
            {!collapsed && n.badge && (
              <span style={{
                fontSize: 9, fontFamily: 'IBM Plex Mono',
                padding: '1px 6px',
                background: n.alert ? 'rgba(240,102,80,0.18)' : 'var(--line)',
                color: n.alert ? 'var(--err)' : 'var(--ink-2)',
                borderRadius: 999,
              }}>{n.badge}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Bottom card */}
      {!collapsed && (
        <div style={{ padding: 12, borderTop: '1px solid var(--line)' }}>
          <div style={{
            padding: 10,
            background: 'var(--panel)',
            border: '1px solid var(--line)',
            borderRadius: 8,
          }}>
            <div style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>System</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="dot pulse" style={{ background: 'var(--ok)' }} />
              <span style={{ fontSize: 11, color: 'var(--ink-2)' }}>Edge bridge healthy</span>
            </div>
            <div style={{ fontSize: 10, color: 'var(--ink-4)', fontFamily: 'IBM Plex Mono', marginTop: 4 }}>uplink 142ms · 38/38 nodes</div>
          </div>
        </div>
      )}

      <button
        onClick={onToggleCollapse}
        style={{
          padding: '10px 0', borderTop: '1px solid var(--line)',
          background: 'transparent', border: 'none',
          color: 'var(--ink-3)', fontSize: 11, cursor: 'pointer',
          fontFamily: 'IBM Plex Mono',
        }}
      >{collapsed ? '›' : '‹ collapse'}</button>
    </aside>
  );
}

function Topbar({ farm, onFarmChange, onOpenSearch, liveTick }) {
  const [farmOpen, setFarmOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const fmt = (d) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 22px',
      borderBottom: '1px solid var(--line)',
      background: 'var(--bg)',
      position: 'sticky', top: 0, zIndex: 4,
    }}>
      {/* Farm switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
        <div
          onClick={() => setFarmOpen(o => !o)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '7px 12px',
            background: 'var(--panel)',
            border: '1px solid var(--line)',
            borderRadius: 7,
            cursor: 'pointer',
          }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--lime)' }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--ink)', fontWeight: 500 }}>{farm.name}</div>
            <div style={{ fontSize: 9, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>{farm.location} · {farm.zones} zones</div>
          </div>
          <span style={{ color: 'var(--ink-3)' }}>{Icon.chevron}</span>
        </div>
        {farmOpen && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, marginTop: 4,
            background: 'var(--panel)', border: '1px solid var(--line-2)',
            borderRadius: 8, padding: 4, zIndex: 10, minWidth: 260,
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
          }}>
            {FARMS.map(f => (
              <div
                key={f.id}
                onClick={() => { onFarmChange(f); setFarmOpen(false); }}
                style={{
                  padding: '8px 10px', borderRadius: 5, cursor: 'pointer',
                  background: f.id === farm.id ? 'var(--lime-soft)' : 'transparent',
                }}
                onMouseEnter={(e) => { if (f.id !== farm.id) e.currentTarget.style.background = 'var(--panel-2)'; }}
                onMouseLeave={(e) => { if (f.id !== farm.id) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ fontSize: 12, color: f.id === farm.id ? 'var(--lime)' : 'var(--ink)' }}>{f.name}</div>
                <div style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)', marginTop: 1 }}>{f.location} · {f.zones} zones · {f.devices} devices</div>
              </div>
            ))}
          </div>
        )}

        {/* Search */}
        <div
          onClick={onOpenSearch}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 12px',
            background: 'var(--panel)',
            border: '1px solid var(--line)',
            borderRadius: 7,
            color: 'var(--ink-3)', fontSize: 12, cursor: 'pointer',
            width: 260,
          }}>
          <span>{Icon.search}</span>
          <span>Search zones, devices, sensors…</span>
          <span style={{ marginLeft: 'auto', fontFamily: 'IBM Plex Mono', fontSize: 10, padding: '1px 5px', border: '1px solid var(--line-2)', borderRadius: 3 }}>⌘K</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 7 }}>
          <span className="dot pulse" style={{ background: liveTick ? 'var(--lime)' : 'var(--ink-4)' }} />
          <span style={{ fontSize: 11, fontFamily: 'IBM Plex Mono', color: 'var(--ink-2)' }}>{liveTick ? 'LIVE' : 'PAUSED'}</span>
          <span style={{ fontSize: 11, fontFamily: 'IBM Plex Mono', color: 'var(--ink-3)' }}>· {fmt(time)} PT</span>
        </div>
        <IconBtn title="Notifications">
          <div style={{ position: 'relative' }}>
            {Icon.bell}
            <span style={{ position: 'absolute', top: -3, right: -4, width: 7, height: 7, background: 'var(--err)', borderRadius: '50%', border: '1px solid var(--bg)' }} />
          </div>
        </IconBtn>
        <IconBtn>{Icon.settings}</IconBtn>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--lime), var(--lime-2))',
          color: '#0b0a07',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700,
        }}>MR</div>
      </div>
    </header>
  );
}

function PageHeader({ title, sub, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18 }}>
      <div>
        <div style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'IBM Plex Mono', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{sub}</div>
        <div style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em', marginTop: 4 }}>{title}</div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>{actions}</div>
    </div>
  );
}

// ============= OVERVIEW PAGE =============
function OverviewPage({ readings, devices, insights, activity, selectedSensor, setSelectedSensor, selectedZone, setSelectedZone, timeRange, setTimeRange, onToggleDevice, onModeDevice, onInsightAction, onInsightDismiss, tweaks }) {
  return (
    <>
      <PageHeader
        sub="01 · Live Operations"
        title="Farm Overview"
        actions={
          <>
            <button style={btnGhost}>{Icon.refresh}<span style={{ marginLeft: 6 }}>Sync</span></button>
            <button style={btnPrimary}>{Icon.plus}<span style={{ marginLeft: 6 }}>New Recipe</span></button>
          </>
        }
      />

      <KPIStrip readings={readings} devices={devices} insights={insights} />

      <div style={{ marginTop: 18 }}>
        <SensorGrid readings={readings} selectedId={selectedSensor} onSelect={setSelectedSensor} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
        <FocusedChart reading={readings[selectedSensor]} timeRange={timeRange} onTimeRangeChange={setTimeRange} />
        <RackView selectedZone={selectedZone} onSelectZone={setSelectedZone} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1fr', gap: 14, marginTop: 14 }}>
        <ZoneDetail zone={selectedZone} readings={readings} />
        {tweaks.showInsights ? (
          <InsightsPanel insights={insights} onAction={onInsightAction} onDismiss={onInsightDismiss} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <ResourceCard
              title="Water · 24h"
              sub="vs 7d avg −12%"
              value="247"
              unit="L"
              data={readings.water?.series || []}
              color="var(--info)"
              footer="next cycle 13:24 · 18 L planned"
            />
            <ResourceCard
              title="Energy · 24h"
              sub="LED + actuators"
              value="38.2"
              unit="kWh"
              data={readings.lux?.series || []}
              color="var(--warn)"
              footer="solar offset 41% · grid 22.5 kWh"
            />
          </div>
        )}
        <DeviceControl devices={devices} onToggle={onToggleDevice} onMode={onModeDevice} />
      </div>

      {tweaks.showActivity && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
          <ResourceCard
            title="Water · 24h"
            sub="247 L delivered · −12% vs 7d avg"
            value="247"
            unit="L"
            data={readings.water?.series || []}
            color="var(--info)"
            footer="next cycle 13:24 · 18 L planned · EC drift +0.04/h"
          />
          <ActivityLog entries={activity} />
        </div>
      )}
    </>
  );
}

// ============= PLACEHOLDER PAGES =============
function PlaceholderPage({ title, sub, hint }) {
  return (
    <>
      <PageHeader sub={sub} title={title} />
      <Card padding={48} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, color: 'var(--ink-4)' }}>—</div>
        <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 10 }}>{hint}</div>
        <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 6, fontFamily: 'IBM Plex Mono' }}>Use the Overview page for the live prototype</div>
      </Card>
    </>
  );
}

// ============= BUTTONS =============
const btnPrimary = {
  display: 'inline-flex', alignItems: 'center', padding: '7px 12px',
  background: 'var(--lime)', color: '#0b0a07', border: 'none', borderRadius: 7,
  fontSize: 12, fontWeight: 600, fontFamily: 'IBM Plex Sans',
  cursor: 'pointer',
};
const btnGhost = {
  display: 'inline-flex', alignItems: 'center', padding: '6px 11px',
  background: 'transparent', color: 'var(--ink-2)',
  border: '1px solid var(--line-2)', borderRadius: 7,
  fontSize: 12, fontWeight: 500, fontFamily: 'IBM Plex Sans',
  cursor: 'pointer',
};

// ============= MAIN APP =============
function AgroSenseApp() {
  const [readings, setReadings] = useState(() => buildInitialReadings(60));
  const [devices, setDevices] = useState(INITIAL_DEVICES);
  const [insights, setInsights] = useState(INITIAL_INSIGHTS);
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [selectedSensor, setSelectedSensor] = useState('soil');
  const [selectedZone, setSelectedZone] = useState('R2-T2');
  const [timeRange, setTimeRange] = useState('1h');
  const [nav, setNav] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [farm, setFarm] = useState(FARMS[0]);
  const [tweaks, setTweaks] = window.useTweaks ? window.useTweaks(TWEAK_DEFAULTS) : [TWEAK_DEFAULTS, () => {}];

  // Apply theme to document
  useEffect(() => {
    document.documentElement.dataset.theme = tweaks.theme;
  }, [tweaks.theme]);

  // Live tick
  useLiveTick(readings, setReadings, tweaks.liveTick, tweaks.tickMs);

  const setTweak = (k, v) => {
    if (typeof k === 'object') setTweaks(k); else setTweaks({ [k]: v });
  };

  const handleToggleDevice = useCallback((id) => {
    setDevices(prev => prev.map(d => d.id === id ? { ...d, on: !d.on, power: !d.on ? (d.kind === 'led' ? 86 : 60) : 0 } : d));
    const d = devices.find(x => x.id === id);
    if (d) {
      const now = new Date();
      const ts = now.toTimeString().slice(0, 5);
      setActivity(prev => [{ time: ts, kind: 'device', text: `${d.label} ${d.on ? 'OFF' : 'ON'} — manual operator` }, ...prev.slice(0, 9)]);
    }
  }, [devices]);

  const handleModeDevice = useCallback((id, mode) => {
    setDevices(prev => prev.map(d => d.id === id ? { ...d, mode } : d));
  }, []);

  const handleInsightAction = useCallback((id) => {
    const ins = insights.find(i => i.id === id);
    if (!ins) return;
    const now = new Date();
    const ts = now.toTimeString().slice(0, 5);
    setActivity(prev => [{ time: ts, kind: 'ai', text: `Action taken: ${ins.action} — ${ins.title}` }, ...prev.slice(0, 9)]);
    setInsights(prev => prev.filter(i => i.id !== id));
  }, [insights]);

  const handleInsightDismiss = useCallback((id) => {
    setInsights(prev => prev.filter(i => i.id !== id));
  }, []);

  const padding = tweaks.density === 'compact' ? 16 : 22;

  let page;
  if (nav === 'overview') {
    page = (
      <OverviewPage
        readings={readings} devices={devices} insights={insights} activity={activity}
        selectedSensor={selectedSensor} setSelectedSensor={setSelectedSensor}
        selectedZone={selectedZone} setSelectedZone={setSelectedZone}
        timeRange={timeRange} setTimeRange={setTimeRange}
        onToggleDevice={handleToggleDevice} onModeDevice={handleModeDevice}
        onInsightAction={handleInsightAction} onInsightDismiss={handleInsightDismiss}
        tweaks={tweaks}
      />
    );
  } else if (nav === 'sensors') {
    page = (
      <>
        <PageHeader sub="02 · Telemetry" title="Sensors" />
        <SensorGrid readings={readings} selectedId={selectedSensor} onSelect={setSelectedSensor} />
        <div style={{ marginTop: 14 }}>
          <FocusedChart reading={readings[selectedSensor]} timeRange={timeRange} onTimeRangeChange={setTimeRange} />
        </div>
      </>
    );
  } else if (nav === 'zones') {
    page = (
      <>
        <PageHeader sub="03 · Crop Production" title="Crop Zones" />
        <RackView selectedZone={selectedZone} onSelectZone={setSelectedZone} />
        <div style={{ marginTop: 14 }}>
          <ZoneDetail zone={selectedZone} readings={readings} />
        </div>
      </>
    );
  } else if (nav === 'ai') {
    page = (
      <>
        <PageHeader sub="05 · ML Pipeline" title="AI Insights" />
        <InsightsPanel insights={insights} onAction={handleInsightAction} onDismiss={handleInsightDismiss} />
      </>
    );
  } else if (nav === 'devices') {
    page = (
      <>
        <PageHeader sub="06 · Actuators" title="Devices" />
        <DeviceControl devices={devices} onToggle={handleToggleDevice} onMode={handleModeDevice} />
      </>
    );
  } else {
    page = <PlaceholderPage sub={`${nav.toUpperCase()} VIEW`} title={nav[0].toUpperCase() + nav.slice(1)} hint="This screen is a stub in the prototype." />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 2 }}>
      <Sidebar active={nav} onChange={setNav} collapsed={collapsed} onToggleCollapse={() => setCollapsed(c => !c)} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar farm={farm} onFarmChange={setFarm} onOpenSearch={() => {}} liveTick={tweaks.liveTick} />
        <main style={{ flex: 1, padding, overflowX: 'hidden' }}>
          {page}
        </main>
      </div>

      {window.TweaksPanel && (
        <window.TweaksPanel title="Tweaks">
          <window.TweakSection label="Appearance">
            <window.TweakRadio
              label="Theme"
              value={tweaks.theme}
              onChange={(v) => setTweak('theme', v)}
              options={[
                { value: 'default', label: 'Lime' },
                { value: 'ocean', label: 'Aqua' },
                { value: 'amber', label: 'Amber' },
              ]}
            />
            <window.TweakRadio
              label="Density"
              value={tweaks.density}
              onChange={(v) => setTweak('density', v)}
              options={[
                { value: 'compact', label: 'Compact' },
                { value: 'comfortable', label: 'Comfy' },
              ]}
            />
          </window.TweakSection>
          <window.TweakSection label="Layout">
            <window.TweakToggle label="AI Insights panel" value={tweaks.showInsights} onChange={(v) => setTweak('showInsights', v)} />
            <window.TweakToggle label="Activity log" value={tweaks.showActivity} onChange={(v) => setTweak('showActivity', v)} />
          </window.TweakSection>
          <window.TweakSection label="Data">
            <window.TweakToggle label="Live tick" value={tweaks.liveTick} onChange={(v) => setTweak('liveTick', v)} />
            <window.TweakSlider label="Tick interval" value={tweaks.tickMs} onChange={(v) => setTweak('tickMs', v)} min={500} max={5000} step={100} unit="ms" />
          </window.TweakSection>
        </window.TweaksPanel>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<AgroSenseApp />);
