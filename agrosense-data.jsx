// AgroSense — data layer (mock telemetry + state)
const { useState, useEffect, useRef, useMemo, useCallback } = React;

// Seeded random for deterministic series
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Generate a smooth-ish sensor series of length n, around base with given noise + drift
function makeSeries(seed, n, base, noise, driftAmp = 0, period = 60) {
  const r = mulberry32(seed);
  const arr = [];
  let v = base + (r() - 0.5) * noise;
  for (let i = 0; i < n; i++) {
    const drift = Math.sin((i / period) * Math.PI * 2) * driftAmp;
    v = v * 0.8 + (base + drift) * 0.2 + (r() - 0.5) * noise * 0.5;
    arr.push(v);
  }
  return arr;
}

// Sensor definitions — covers full AgroSense spec
const SENSOR_DEFS = [
  { id: 'temp',    label: 'Air Temp',        unit: '°C',  base: 22.4,  noise: 0.6,  drift: 1.2, target: [20, 26], seed: 11 },
  { id: 'humid',   label: 'Humidity',        unit: '%',   base: 64,    noise: 1.8,  drift: 3,   target: [55, 75], seed: 22 },
  { id: 'soil',    label: 'Soil Moisture',   unit: '%',   base: 58,    noise: 2.4,  drift: 4,   target: [50, 70], seed: 33 },
  { id: 'ph',      label: 'pH',              unit: '',    base: 6.2,   noise: 0.05, drift: 0.1, target: [5.8, 6.5], seed: 44 },
  { id: 'ec',      label: 'EC',              unit: 'mS/cm', base: 1.84, noise: 0.04, drift: 0.08, target: [1.6, 2.2], seed: 55 },
  { id: 'do',      label: 'Dissolved O₂',    unit: 'mg/L',base: 7.6,   noise: 0.15, drift: 0.3, target: [6, 9],   seed: 66 },
  { id: 'water',   label: 'Reservoir Level', unit: '%',   base: 78,    noise: 0.4,  drift: 6,   target: [40, 100], seed: 77 },
  { id: 'ir',      label: 'Leaf Temp (IR)',  unit: '°C',  base: 21.1,  noise: 0.5,  drift: 1,   target: [19, 24], seed: 88 },
  { id: 'lux',     label: 'PAR / Lux',       unit: 'μmol',base: 412,   noise: 18,   drift: 80,  target: [300, 500], seed: 99 },
  { id: 'co2',     label: 'CO₂',             unit: 'ppm', base: 880,   noise: 22,   drift: 60,  target: [700, 1200], seed: 110 },
];

function buildInitialReadings(history = 60) {
  const map = {};
  SENSOR_DEFS.forEach(d => {
    const series = makeSeries(d.seed, history, d.base, d.noise, d.drift);
    map[d.id] = { def: d, series, latest: series[series.length - 1] };
  });
  return map;
}

// Zones: vertical farm — 4 racks × 3 tiers
const ZONES = [
  { id: 'R1-T1', rack: 1, tier: 1, crop: 'Butterhead Lettuce', age: 18, plants: 32, health: 96, stage: 'Vegetative' },
  { id: 'R1-T2', rack: 1, tier: 2, crop: 'Butterhead Lettuce', age: 11, plants: 32, health: 92, stage: 'Vegetative' },
  { id: 'R1-T3', rack: 1, tier: 3, crop: 'Butterhead Lettuce', age: 4,  plants: 32, health: 99, stage: 'Germination' },
  { id: 'R2-T1', rack: 2, tier: 1, crop: 'Genovese Basil',     age: 22, plants: 28, health: 88, stage: 'Harvest-ready' },
  { id: 'R2-T2', rack: 2, tier: 2, crop: 'Genovese Basil',     age: 14, plants: 28, health: 74, stage: 'Vegetative', alert: 'stress' },
  { id: 'R2-T3', rack: 2, tier: 3, crop: 'Thai Basil',         age: 6,  plants: 28, health: 95, stage: 'Vegetative' },
  { id: 'R3-T1', rack: 3, tier: 1, crop: 'Curly Kale',         age: 28, plants: 20, health: 91, stage: 'Mature' },
  { id: 'R3-T2', rack: 3, tier: 2, crop: 'Rainbow Chard',      age: 19, plants: 20, health: 86, stage: 'Vegetative' },
  { id: 'R3-T3', rack: 3, tier: 3, crop: 'Arugula',            age: 9,  plants: 36, health: 93, stage: 'Vegetative' },
  { id: 'R4-T1', rack: 4, tier: 1, crop: 'Strawberry',         age: 41, plants: 16, health: 82, stage: 'Fruiting', alert: 'pest' },
  { id: 'R4-T2', rack: 4, tier: 2, crop: 'Strawberry',         age: 35, plants: 16, health: 89, stage: 'Flowering' },
  { id: 'R4-T3', rack: 4, tier: 3, crop: 'Mint',               age: 12, plants: 24, health: 97, stage: 'Vegetative' },
];

// Devices
const INITIAL_DEVICES = [
  { id: 'pump-main',  label: 'Main Irrigation Pump', kind: 'pump',  zone: 'All',   on: true,  mode: 'auto',  power: 78 },
  { id: 'pump-nut',   label: 'Nutrient Doser A',     kind: 'doser', zone: 'R1-R2', on: false, mode: 'auto',  power: 0 },
  { id: 'pump-nut-b', label: 'Nutrient Doser B',     kind: 'doser', zone: 'R3-R4', on: true,  mode: 'manual',power: 42 },
  { id: 'led-r1',     label: 'LED Array — Rack 1',   kind: 'led',   zone: 'R1',    on: true,  mode: 'schedule', power: 86 },
  { id: 'led-r2',     label: 'LED Array — Rack 2',   kind: 'led',   zone: 'R2',    on: true,  mode: 'schedule', power: 86 },
  { id: 'led-r3',     label: 'LED Array — Rack 3',   kind: 'led',   zone: 'R3',    on: true,  mode: 'schedule', power: 64 },
  { id: 'led-r4',     label: 'LED Array — Rack 4',   kind: 'led',   zone: 'R4',    on: false, mode: 'schedule', power: 0 },
  { id: 'fan-1',      label: 'Circulation Fan A',    kind: 'fan',   zone: 'All',   on: true,  mode: 'auto',  power: 55 },
  { id: 'fan-2',      label: 'Exhaust Fan',          kind: 'fan',   zone: 'All',   on: true,  mode: 'auto',  power: 40 },
  { id: 'valve-1',    label: 'Drain Valve',          kind: 'valve', zone: 'R2',    on: false, mode: 'manual',power: 0 },
];

// AI Insights
const INITIAL_INSIGHTS = [
  {
    id: 'ai-1',
    severity: 'warn',
    kind: 'Plant Stress',
    title: 'Heat stress detected — Rack 2 Tier 2',
    detail: 'IR canopy temp 1.8°C above setpoint for 23 min. Stomatal closure likely. Increase fan A to 75%, irrigate +12%.',
    confidence: 0.92,
    zone: 'R2-T2',
    action: 'Auto-mitigate',
    time: '2 min ago',
  },
  {
    id: 'ai-2',
    severity: 'err',
    kind: 'Pest Detection',
    title: 'Spider mite signature — Rack 4 Tier 1',
    detail: 'CV module flagged 4 leaves with stippling pattern (97% match). Recommend isolation + neem spray within 24h.',
    confidence: 0.87,
    zone: 'R4-T1',
    action: 'Open ticket',
    time: '14 min ago',
  },
  {
    id: 'ai-3',
    severity: 'info',
    kind: 'Yield Forecast',
    title: 'Basil R2-T1 ready in 36–48h',
    detail: 'Predicted yield 4.2 kg (+8% vs target). Schedule harvest window Thu 14:00.',
    confidence: 0.81,
    zone: 'R2-T1',
    action: 'Schedule',
    time: '1 hr ago',
  },
  {
    id: 'ai-4',
    severity: 'ok',
    kind: 'Irrigation',
    title: 'Next cycle in 42 min — 18 L planned',
    detail: 'EC drift trending +0.04/h. Nutrient pre-mix scheduled at 13:24 for 8 min duration.',
    confidence: 0.98,
    zone: 'All',
    action: 'Acknowledge',
    time: 'live',
  },
  {
    id: 'ai-5',
    severity: 'warn',
    kind: 'Predictive Maint.',
    title: 'Pump A — bearing wear at 78%',
    detail: 'Vibration spectral analysis suggests service in ~210 hours. Order part TG-44B.',
    confidence: 0.74,
    zone: 'Pump A',
    action: 'Order part',
    time: '3 hr ago',
  },
];

// Activity log
const INITIAL_ACTIVITY = [
  { time: '13:12', kind: 'control',  text: 'Pump A engaged — zone R1·R3 — 6.4 L delivered' },
  { time: '13:08', kind: 'ai',       text: 'AI escalated R2-T2 heat advisory to operator' },
  { time: '12:54', kind: 'sensor',   text: 'EC sensor B recalibrated automatically (+0.02 offset)' },
  { time: '12:41', kind: 'device',   text: 'LED Rack 4 scheduled off — dark cycle' },
  { time: '12:30', kind: 'control',  text: 'Nutrient Doser B — 14 mL Cal/Mag dispensed' },
  { time: '12:14', kind: 'ai',       text: 'Yield prediction refreshed for 12 zones' },
  { time: '11:58', kind: 'sensor',   text: 'Reservoir refill complete — 320 L → 340 L' },
  { time: '11:42', kind: 'device',   text: 'Fan A speed → 55% (auto: VPD trending high)' },
];

// Farms (multi-farm dropdown)
const FARMS = [
  { id: 'pdx-1', name: 'Portland — Pilot Bay', zones: 12, online: 38, devices: 42, location: 'OR, USA' },
  { id: 'sea-2', name: 'Seattle — Greenhouse 2', zones: 24, online: 71, devices: 88, location: 'WA, USA' },
  { id: 'sf-3',  name: 'Bay Area — Vertical 3', zones: 36, online: 102, devices: 124, location: 'CA, USA' },
];

// Hook: live tick — every N seconds bump series with new sample
function useLiveTick(readings, setReadings, enabled = true, intervalMs = 2000) {
  const rngRef = useRef(mulberry32(Date.now() & 0xffff));
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => {
      setReadings(prev => {
        const next = { ...prev };
        Object.entries(prev).forEach(([k, v]) => {
          const r = rngRef.current();
          const drift = Math.sin(Date.now() / 60000) * v.def.drift * 0.5;
          const last = v.series[v.series.length - 1];
          const target = v.def.base + drift;
          const nv = last * 0.85 + target * 0.15 + (r - 0.5) * v.def.noise;
          const series = [...v.series.slice(1), nv];
          next[k] = { ...v, series, latest: nv };
        });
        return next;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [enabled, intervalMs, setReadings]);
}

Object.assign(window, {
  SENSOR_DEFS, ZONES, INITIAL_DEVICES, INITIAL_INSIGHTS, INITIAL_ACTIVITY, FARMS,
  buildInitialReadings, makeSeries, mulberry32, useLiveTick,
});
