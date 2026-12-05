import React, { useEffect, useMemo, useRef, useState } from 'react';
import './salesV2.css';
import WhatsAppSupportBubble, { WHATSAPP_OFFICIAL_BASE } from './WhatsAppSupportBubble';

const WHATSAPP_ZERO_URL =
  `${WHATSAPP_OFFICIAL_BASE}?text=` +
  encodeURIComponent(
    'Hola equipo de Ingresarios, estoy comenzando desde cero en opciones financieras y me gustaría orientación sobre la ruta de aprendizaje más adecuada para mi nivel.'
  );

const WHATSAPP_TRIBU_URL =
  `${WHATSAPP_OFFICIAL_BASE}?text=` +
  encodeURIComponent(
    'Hola equipo de Ingresarios, ya soy miembro de la Tribu y quiero consultar antes de inscribirme al Seminario de Opciones Financieras.'
  );

const OFFER_V2 = {
  price: 27,
  nextPrice: 47,
  deadlineLabel: '31 de diciembre',
  raiseLabel: '1 de enero',
  checkoutUrl: 'https://whop.com/checkout/plan_TvXhMrCWobqH9',
};

/* Motor matemático Black-Scholes real para el laboratorio interactivo */
function ncdf(x: number): number {
  const a = [0.254829592, -0.284496736, 1.421413741, -1.453152027, 1.061405429];
  const p = 0.3275911;
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + p * absX);
  const poly = ((((a[4] * t + a[3]) * t + a[2]) * t + a[1]) * t + a[0]) * t * Math.exp(-absX * absX);
  return 0.5 * (1 + sign * (1 - poly));
}

function bsPrice(S: number, K: number, T: number, type: 'call' | 'put', iv = 0.16, r = 0.045): number {
  if (T <= 0.0005) {
    return type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
  }
  const sq = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + (iv * iv) / 2) * T) / (iv * sq);
  const d2 = d1 - iv * sq;
  if (type === 'call') {
    return Math.max(0, S * ncdf(d1) - K * Math.exp(-r * T) * ncdf(d2));
  }
  return Math.max(0, K * Math.exp(-r * T) * ncdf(-d2) - S * ncdf(-d1));
}

function bsGreeks(S: number, K: number, T: number, type: 'call' | 'put', iv = 0.16, r = 0.045) {
  const safeT = Math.max(T, 1 / 365);
  const sq = Math.sqrt(safeT);
  const d1 = (Math.log(S / K) + (r + (iv * iv) / 2) * safeT) / (iv * sq);
  const d2 = d1 - iv * sq;
  const pdf = Math.exp((-d1 * d1) / 2) / Math.sqrt(2 * Math.PI);
  const delta = type === 'call' ? ncdf(d1) : ncdf(d1) - 1;
  const thetaPerShare =
    type === 'call'
      ? (-S * pdf * iv) / (2 * sq) - r * K * Math.exp(-r * safeT) * ncdf(d2)
      : (-S * pdf * iv) / (2 * sq) + r * K * Math.exp(-r * safeT) * ncdf(-d2);
  return {
    delta,
    thetaDailyUsd: (thetaPerShare / 365) * 100,
  };
}

type StrategyKey = 'spread' | 'wheel' | 'pmcc';

interface StrategyPreset {
  key: StrategyKey;
  shortLabel: string;
  ticker: string;
  spotInit: number;
  minSpot: number;
  maxSpot: number;
  defaultTargetSpot: number;
  maxDays: number;
  defaultDaysLeft: number;
  iv: number;
  structureLine: string;
  maxLossLabel: string;
  breakevenLabel: string;
  popLabel: string;
  evalPnl: (spot: number, daysLeft: number) => { expUsd: number; nowUsd: number; delta: number; thetaUsd: number };
}

const STRATEGIES: Record<StrategyKey, StrategyPreset> = {
  spread: {
    key: 'spread',
    shortLabel: 'Bull Call Spread · SPY',
    ticker: 'SPY',
    spotInit: 551,
    minSpot: 536,
    maxSpot: 572,
    defaultTargetSpot: 558,
    maxDays: 30,
    defaultDaysLeft: 12,
    iv: 0.16,
    structureLine: 'Compra Call 550 + vende Call 560 · Débito neto US$2.50',
    maxLossLabel: '-US$250 fijos',
    breakevenLabel: 'US$552.50',
    popLabel: '56% medido',
    evalPnl: (spot: number, daysLeft: number) => {
      const entryDebit = bsPrice(551, 550, 30 / 365, 'call', 0.16) - bsPrice(551, 560, 30 / 365, 'call', 0.16);
      const tNow = daysLeft / 365;
      const valNow = bsPrice(spot, 550, tNow, 'call', 0.16) - bsPrice(spot, 560, tNow, 'call', 0.16);
      const valExp = Math.max(0, spot - 550) - Math.max(0, spot - 560);
      const scale = 2.5 / Math.max(0.01, entryDebit);
      const nowScaled = (valNow * scale - 2.5) * 100;
      const expUsd = (valExp - 2.5) * 100;
      const gLong = bsGreeks(spot, 550, tNow, 'call', 0.16);
      const gShort = bsGreeks(spot, 560, tNow, 'call', 0.16);
      return {
        expUsd: Math.round(Math.max(-250, Math.min(750, expUsd))),
        nowUsd: Math.round(Math.max(-250, Math.min(750, daysLeft === 0 ? expUsd : nowScaled))),
        delta: +((gLong.delta - gShort.delta) * 100).toFixed(0),
        thetaUsd: +(gLong.thetaDailyUsd - gShort.thetaDailyUsd).toFixed(1),
      };
    },
  },
  wheel: {
    key: 'wheel',
    shortLabel: 'La Rueda (CSP) · SPY',
    ticker: 'SPY',
    spotInit: 551,
    minSpot: 526,
    maxSpot: 566,
    defaultTargetSpot: 548,
    maxDays: 30,
    defaultDaysLeft: 10,
    iv: 0.16,
    structureLine: 'Vende Put 540 respaldado y cobra +US$280 desde el día 1',
    maxLossLabel: 'Compra con descuento',
    breakevenLabel: 'US$537.20',
    popLabel: '74% a favor',
    evalPnl: (spot: number, daysLeft: number) => {
      const credit = 2.8;
      const entryModel = bsPrice(551, 540, 30 / 365, 'put', 0.16);
      const scale = credit / Math.max(0.01, entryModel);
      const tNow = daysLeft / 365;
      const putNow = bsPrice(spot, 540, tNow, 'put', 0.16) * scale;
      const putExp = Math.max(0, 540 - spot);
      const expUsd = Math.round((credit - putExp) * 100);
      const nowUsd = Math.round(daysLeft === 0 ? expUsd : Math.min(280, (credit - putNow) * 100));
      const gShortPut = bsGreeks(spot, 540, tNow, 'put', 0.16);
      return {
        expUsd,
        nowUsd,
        delta: +(-gShortPut.delta * 100).toFixed(0),
        thetaUsd: +(-gShortPut.thetaDailyUsd).toFixed(1),
      };
    },
  },
  pmcc: {
    key: 'pmcc',
    shortLabel: 'PMCC con LEAPS · QQQ',
    ticker: 'QQQ',
    spotInit: 478,
    minSpot: 454,
    maxSpot: 506,
    defaultTargetSpot: 486,
    maxDays: 30,
    defaultDaysLeft: 14,
    iv: 0.22,
    structureLine: 'Call LEAPS 430 + venta Call mensual 490 (-87% de capital vs 100 acciones)',
    maxLossLabel: 'Acotada al débito',
    breakevenLabel: 'US$473.80 ciclo',
    popLabel: '68% en rango',
    evalPnl: (spot: number, daysLeft: number) => {
      const leapInit = bsPrice(478, 430, 300 / 365, 'call', 0.22);
      const shortInit = bsPrice(478, 490, 30 / 365, 'call', 0.22);
      const elapsed = (30 - daysLeft) / 365;
      const leapAtCycleEnd = bsPrice(spot, 430, (300 - 30) / 365, 'call', 0.22);
      const shortAtExp = Math.max(0, spot - 490);
      const leapNow = bsPrice(spot, 430, 300 / 365 - elapsed, 'call', 0.22);
      const shortNow = bsPrice(spot, 490, daysLeft / 365, 'call', 0.22);

      const expUsd = Math.round((leapAtCycleEnd - leapInit + (shortInit - shortAtExp)) * 100);
      const nowUsd = Math.round(daysLeft === 0 ? expUsd : (leapNow - leapInit + (shortInit - shortNow)) * 100);
      const gLeap = bsGreeks(spot, 430, 300 / 365 - elapsed, 'call', 0.22);
      const gShort = bsGreeks(spot, 490, daysLeft / 365, 'call', 0.22);
      return {
        expUsd,
        nowUsd,
        delta: +((gLeap.delta - gShort.delta) * 100).toFixed(0),
        thetaUsd: +(gLeap.thetaDailyUsd - gShort.thetaDailyUsd).toFixed(1),
      };
    },
  },
};

/* Diagrama vectorial ligero a medida para cada una de las 5 clases */
function ModuleStageVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 360 190" className="v2-mod-svg" role="img" aria-label="Asignación patrimonial de riesgo">
        <rect x="14" y="14" width="332" height="162" rx="12" fill="#060b14" stroke="rgba(130,175,235,0.2)" />
        <circle cx="96" cy="95" r="52" fill="none" stroke="#1e2d47" strokeWidth="14" />
        <circle
          cx="96"
          cy="95"
          r="52"
          fill="none"
          stroke="#14e0a3"
          strokeWidth="14"
          strokeDasharray="82 250"
          strokeLinecap="round"
          transform="rotate(-90 96 95)"
        />
        <text x="96" y="92" textAnchor="middle" fill="#f1f6fc" fontSize="16" fontWeight="700">10-30%</text>
        <text x="96" y="110" textAnchor="middle" fill="#98abc7" fontSize="12">Opciones</text>
        <rect x="176" y="46" width="146" height="40" rx="8" fill="#0d1729" stroke="rgba(20,224,163,0.35)" />
        <text x="190" y="64" fill="#14e0a3" fontSize="12" fontWeight="600">Capital operativo</text>
        <text x="190" y="79" fill="#f1f6fc" fontSize="13" fontWeight="700">Riesgo máximo por orden</text>
        <rect x="176" y="100" width="146" height="40" rx="8" fill="#0d1729" stroke="rgba(130,175,235,0.2)" />
        <text x="190" y="118" fill="#98abc7" fontSize="12">70-90% Patrimonio</text>
        <text x="190" y="133" fill="#f1f6fc" fontSize="13" fontWeight="600">Reserva protegida</text>
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 360 190" className="v2-mod-svg" role="img" aria-label="Lectura de brechas en apertura de Nueva York">
        <rect x="14" y="14" width="332" height="162" rx="12" fill="#060b14" stroke="rgba(130,175,235,0.2)" />
        <rect x="34" y="34" width="96" height="122" rx="6" fill="rgba(255,112,112,0.08)" stroke="rgba(255,112,112,0.3)" strokeDasharray="4 4" />
        <text x="82" y="52" textAnchor="middle" fill="#ff7070" fontSize="12" fontWeight="600">09:30 NY Gap</text>
        <line x1="34" y1="118" x2="326" y2="118" stroke="rgba(20,224,163,0.5)" strokeDasharray="5 4" />
        <text x="320" y="111" textAnchor="end" fill="#14e0a3" fontSize="12" fontWeight="600">Nivel clave validado</text>
        <path d="M46,136 L74,72 L102,98 L138,118 L178,86 L224,92 L276,58 L316,64" fill="none" stroke="#56b4ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="138" cy="118" r="5.5" fill="#14e0a3" stroke="#060b14" strokeWidth="2" />
        <text x="148" y="138" fill="#f1f6fc" fontSize="12" fontWeight="600">Entrada con estructura</text>
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 360 190" className="v2-mod-svg" role="img" aria-label="Probabilidad a favor como aseguradora">
        <rect x="14" y="14" width="332" height="162" rx="12" fill="#060b14" stroke="rgba(130,175,235,0.2)" />
        <text x="36" y="48" fill="#98abc7" fontSize="12">Comprador direccional</text>
        <rect x="36" y="56" width="288" height="22" rx="6" fill="#121d33" />
        <rect x="36" y="56" width="92" height="22" rx="6" fill="#ff7070" />
        <text x="138" y="71" fill="#f1f6fc" fontSize="12" fontWeight="600">32% probabilidad</text>

        <text x="36" y="108" fill="#14e0a3" fontSize="12" fontWeight="600">Vendedor de prima (aseguradora)</text>
        <rect x="36" y="116" width="288" height="26" rx="6" fill="#121d33" />
        <rect x="36" y="116" width="214" height="26" rx="6" fill="#14e0a3" />
        <text x="48" y="133" fill="#031911" fontSize="13" fontWeight="700">74% POP a tu favor + cobro inicial</text>
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg viewBox="0 0 360 190" className="v2-mod-svg" role="img" aria-label="Tablero de navegación de las cuatro Griegas">
        <rect x="14" y="14" width="332" height="162" rx="12" fill="#060b14" stroke="rgba(130,175,235,0.2)" />
        {[
          { x: 30, y: 30, g: 'Delta', v: '+0.32', desc: 'Dirección', col: '#56b4ff' },
          { x: 186, y: 30, g: 'Theta', v: '+US$8.4/d', desc: 'Tiempo', col: '#14e0a3' },
          { x: 30, y: 102, g: 'Gamma', v: '0.018', desc: 'Aceleración', col: '#98abc7' },
          { x: 186, y: 102, g: 'Vega', v: '-US$11', desc: 'IV Crush', col: '#14e0a3' },
        ].map((item) => (
          <g key={item.g}>
            <rect x={item.x} y={item.y} width="144" height="58" rx="9" fill="#0d1729" stroke="rgba(130,175,235,0.22)" />
            <text x={item.x + 14} y={item.y + 23} fill="#98abc7" fontSize="12">{item.g} · {item.desc}</text>
            <text x={item.x + 14} y={item.y + 44} fill={item.col} fontSize="15" fontWeight="700">{item.v}</text>
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 190" className="v2-mod-svg" role="img" aria-label="Ciclo sistemático de La Rueda y PMCC">
      <rect x="14" y="14" width="332" height="162" rx="12" fill="#060b14" stroke="rgba(130,175,235,0.2)" />
      <rect x="30" y="44" width="92" height="52" rx="9" fill="#0d1729" stroke="rgba(20,224,163,0.45)" />
      <text x="76" y="67" textAnchor="middle" fill="#14e0a3" fontSize="12" fontWeight="700">1. Vendes CSP</text>
      <text x="76" y="83" textAnchor="middle" fill="#f1f6fc" fontSize="12">Cobras prima</text>

      <path d="M126,70 L144,70" stroke="#56b4ff" strokeWidth="2" />
      <rect x="148" y="44" width="92" height="52" rx="9" fill="#0d1729" stroke="rgba(86,180,255,0.45)" />
      <text x="194" y="67" textAnchor="middle" fill="#56b4ff" fontSize="12" fontWeight="700">2. Asignación</text>
      <text x="194" y="83" textAnchor="middle" fill="#f1f6fc" fontSize="12">O LEAPS -50%</text>

      <path d="M244,70 L262,70" stroke="#14e0a3" strokeWidth="2" />
      <rect x="266" y="44" width="66" height="52" rx="9" fill="#0d1729" stroke="rgba(20,224,163,0.45)" />
      <text x="299" y="67" textAnchor="middle" fill="#14e0a3" fontSize="12" fontWeight="700">3. Call</text>
      <text x="299" y="83" textAnchor="middle" fill="#f1f6fc" fontSize="12">+Renta</text>

      <rect x="30" y="114" width="302" height="42" rx="8" fill="rgba(20,224,163,0.08)" stroke="rgba(20,224,163,0.3)" />
      <text x="181" y="140" textAnchor="middle" fill="#f1f6fc" fontSize="13" fontWeight="600">
        Pérdida máxima y equilibrio conocidos antes del clic
      </text>
    </svg>
  );
}

const MODULES_V2 = [
  {
    tab: 'Clase 1 · Capital',
    title: 'Asigna tu capital sin comprometer tu tranquilidad',
    summary:
      'Defines la regla del 10% al 30% para opciones, eliges ETFs líquidos (SPY, QQQ) y fijas tu riesgo máximo en dólares por operación.',
    practice: 'Configuras tu cuenta base y límites de riesgo en el simulador.',
    rule: 'Cero dinero prestado ni posiciones sin pérdida máxima definida.',
  },
  {
    tab: 'Clase 2 · Apertura',
    title: 'Lee brechas de apertura sin perseguir velas',
    summary:
      'Identificas horarios trampa de Wall Street y trazas zonas de soporte y equilibrio antes de abrir la cadena de contratos.',
    practice: 'Ubicas niveles clave en SPY y QQQ antes de seleccionar strikes.',
    rule: 'El gráfico da el contexto; la estructura de opciones acota el riesgo.',
  },
  {
    tab: 'Clase 3 · Primas',
    title: 'Pasa de comprar lotería a cobrar primas con POP',
    summary:
      'Operas con lógica de aseguradora: entiendes cuándo comprar, cuándo vender para generar flujo y cómo leer la probabilidad matemática (POP).',
    practice: 'Comparas compras simples frente a ventas cubiertas en vivo.',
    rule: 'Revisa siempre tu probabilidad matemática antes de elegir el strike.',
  },
  {
    tab: 'Clase 4 · Griegas',
    title: 'Domina Delta, Gamma, Theta y Vega en movimiento',
    summary:
      'Mides cuánto ganas por cada dólar de avance (Delta), cuánto suma o resta cada día (Theta) y cómo evitar el desplome por IV Crush.',
    practice: 'Avanzas días en el simulador con retroalimentación del Coach Geny IA.',
    rule: 'Si no sabes si Theta hoy trabaja a tu favor o en contra, no entras.',
  },
  {
    tab: 'Clase 5 · Estrategias',
    title: 'Ejecuta La Rueda y PMCC con la mitad del capital',
    summary:
      'Aplicas Cash-Secured Put + Covered Call y simulas 100 acciones con contratos LEAPS reduciendo más del 50% del colateral requerido.',
    practice: 'Armas tu estructura completa guiado por el checklist pre-mercado.',
    rule: 'Respondes tres datos antes de entrar: pérdida máxima, equilibrio y plan lateral.',
  },
];

function TabIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-2a2 2 0 0 1-1.8-1" />
        <path d="M12 6v2m0 8v2" />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 14 16 10" />
        <path d="M3.34 19a10 10 0 1 1 17.32 0" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function formatSignedUsd(n: number): string {
  if (n > 0) return `+US$${n.toLocaleString('en-US')}`;
  if (n < 0) return `-US$${Math.abs(n).toLocaleString('en-US')}`;
  return 'US$0';
}

function InteractivePayoffWorkbench() {
  const [strategyKey, setStrategyKey] = useState<StrategyKey>('spread');
  const preset = STRATEGIES[strategyKey];
  const [targetSpot, setTargetSpot] = useState<number>(preset.defaultTargetSpot);
  const [daysLeft, setDaysLeft] = useState<number>(preset.defaultDaysLeft);
  const svgRef = useRef<SVGSVGElement>(null);

  const selectStrategy = (nextKey: StrategyKey) => {
    const next = STRATEGIES[nextKey];
    setStrategyKey(nextKey);
    setTargetSpot(next.defaultTargetSpot);
    setDaysLeft(next.defaultDaysLeft);
  };

  const liveMetrics = useMemo(
    () => preset.evalPnl(targetSpot, daysLeft),
    [preset, targetSpot, daysLeft]
  );

  const chartGeometry = useMemo(() => {
    const W = 760;
    const H = 205;
    const padX = 28;
    const padY = 22;
    const innerW = W - padX * 2;
    const innerH = H - padY * 2;

    const samples = 72;
    const pts: { spot: number; exp: number; now: number }[] = [];
    let minY = -300;
    let maxY = 400;

    for (let i = 0; i <= samples; i++) {
      const s = preset.minSpot + ((preset.maxSpot - preset.minSpot) * i) / samples;
      const res = preset.evalPnl(s, daysLeft);
      pts.push({ spot: s, exp: res.expUsd, now: res.nowUsd });
      if (res.expUsd < minY) minY = res.expUsd;
      if (res.nowUsd < minY) minY = res.nowUsd;
      if (res.expUsd > maxY) maxY = res.expUsd;
      if (res.nowUsd > maxY) maxY = res.nowUsd;
    }

    const spanY = Math.max(200, maxY - minY);
    const floorY = minY - spanY * 0.12;
    const ceilY = maxY + spanY * 0.14;

    const toX = (s: number) =>
      padX + ((s - preset.minSpot) / (preset.maxSpot - preset.minSpot)) * innerW;
    const toY = (usd: number) =>
      padY + (1 - (usd - floorY) / (ceilY - floorY)) * innerH;

    const zeroY = toY(0);
    const expPath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${toX(p.spot).toFixed(1)},${toY(p.exp).toFixed(1)}`)
      .join(' ');
    const nowPath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${toX(p.spot).toFixed(1)},${toY(p.now).toFixed(1)}`)
      .join(' ');

    const areaAbovePath =
      pts
        .map((p, idx) => {
          const clamped = Math.max(0, p.exp);
          return `${idx === 0 ? 'M' : 'L'}${toX(p.spot).toFixed(1)},${toY(clamped).toFixed(1)}`;
        })
        .join(' ') +
      ` L${toX(preset.maxSpot).toFixed(1)},${zeroY.toFixed(1)} L${toX(preset.minSpot).toFixed(1)},${zeroY.toFixed(1)} Z`;

    const areaBelowPath =
      pts
        .map((p, idx) => {
          const clamped = Math.min(0, p.exp);
          return `${idx === 0 ? 'M' : 'L'}${toX(p.spot).toFixed(1)},${toY(clamped).toFixed(1)}`;
        })
        .join(' ') +
      ` L${toX(preset.maxSpot).toFixed(1)},${zeroY.toFixed(1)} L${toX(preset.minSpot).toFixed(1)},${zeroY.toFixed(1)} Z`;

    const cursorX = toX(targetSpot);
    const cursorExpY = toY(liveMetrics.expUsd);
    const cursorNowY = toY(liveMetrics.nowUsd);
    const entryX = toX(preset.spotInit);

    const ticks: number[] = [];
    for (let i = 0; i <= 5; i++) {
      ticks.push(Math.round(preset.minSpot + ((preset.maxSpot - preset.minSpot) * i) / 5));
    }

    return {
      W,
      H,
      padX,
      zeroY,
      expPath,
      nowPath,
      areaAbovePath,
      areaBelowPath,
      cursorX,
      cursorExpY,
      cursorNowY,
      entryX,
      ticks,
      toX,
    };
  }, [preset, daysLeft, targetSpot, liveMetrics]);

  const updateSpotFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawSpot = preset.minSpot + ratio * (preset.maxSpot - preset.minSpot);
    setTargetSpot(Math.round(rawSpot * 2) / 2);
  };

  return (
    <div className="v2-workbench" id="simulador-interactivo">
      <div className="v2-wb-toolbar">
        <fieldset className="v2-seg" aria-label="Selecciona una estrategia del seminario">
          {(Object.keys(STRATEGIES) as StrategyKey[]).map((key) => {
            const item = STRATEGIES[key];
            return (
              <label key={key} className="v2-seg-item">
                <input
                  type="radio"
                  name="v2-strategy"
                  value={key}
                  checked={strategyKey === key}
                  onChange={() => selectStrategy(key)}
                />
                <span>{item.shortLabel}</span>
              </label>
            );
          })}
        </fieldset>
        <p className="v2-wb-structure">{preset.structureLine}</p>
      </div>

      <div className="v2-wb-grid">
        <div className="v2-wb-stage">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${chartGeometry.W} ${chartGeometry.H}`}
            className="v2-wb-svg"
            role="img"
            aria-label={`Curva interactiva de ganancias y riesgo para ${preset.shortLabel}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSpotFromPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateSpotFromPointer(e.clientX);
            }}
          >
            <defs>
              <linearGradient id="v2ProfitFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14e0a3" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#14e0a3" stopOpacity="0.03" />
              </linearGradient>
              <linearGradient id="v2LossFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff7070" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#ff7070" stopOpacity="0.28" />
              </linearGradient>
            </defs>

            <line
              x1={chartGeometry.padX}
              y1={chartGeometry.zeroY}
              x2={chartGeometry.W - chartGeometry.padX}
              y2={chartGeometry.zeroY}
              stroke="rgba(148, 174, 211, 0.32)"
              strokeDasharray="4 4"
            />
            <text
              x={chartGeometry.W - chartGeometry.padX}
              y={chartGeometry.zeroY - 7}
              textAnchor="end"
              className="v2-svg-axis-label"
            >
              Equilibrio US$0
            </text>

            <line
              x1={chartGeometry.entryX}
              y1={18}
              x2={chartGeometry.entryX}
              y2={chartGeometry.H - 24}
              stroke="rgba(148, 174, 211, 0.18)"
            />

            <path d={chartGeometry.areaAbovePath} fill="url(#v2ProfitFill)" />
            <path d={chartGeometry.areaBelowPath} fill="url(#v2LossFill)" />

            <path
              d={chartGeometry.nowPath}
              fill="none"
              stroke="#56b4ff"
              strokeWidth="2.2"
              strokeDasharray="6 5"
            />

            <path
              d={chartGeometry.expPath}
              fill="none"
              stroke="#f1f6fc"
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            <line
              x1={chartGeometry.cursorX}
              y1={16}
              x2={chartGeometry.cursorX}
              y2={chartGeometry.H - 24}
              stroke="rgba(20, 224, 163, 0.65)"
              strokeWidth="1.5"
            />
            <circle
              cx={chartGeometry.cursorX}
              cy={chartGeometry.cursorExpY}
              r="12"
              fill={liveMetrics.expUsd >= 0 ? 'rgba(20, 224, 163, 0.2)' : 'rgba(255, 112, 112, 0.2)'}
              className="v2-probe-halo"
            />
            <circle
              cx={chartGeometry.cursorX}
              cy={chartGeometry.cursorNowY}
              r="4.5"
              fill="#56b4ff"
              stroke="#050911"
              strokeWidth="2"
            />
            <circle
              cx={chartGeometry.cursorX}
              cy={chartGeometry.cursorExpY}
              r="6.5"
              fill={liveMetrics.expUsd >= 0 ? '#14e0a3' : '#ff7070'}
              stroke="#050911"
              strokeWidth="2"
            />

            {chartGeometry.ticks.map((tick) => (
              <text
                key={tick}
                x={chartGeometry.toX(tick)}
                y={chartGeometry.H - 5}
                textAnchor="middle"
                className="v2-svg-axis-label"
              >
                ${tick}
              </text>
            ))}
          </svg>

          <div className="v2-wb-legend">
            <span className="v2-legend-exp">Resultado al vencimiento</span>
            <span className="v2-legend-now">Curva hoy a {daysLeft} días (Black-Scholes)</span>
            <span className="v2-legend-hint">Arrastra la curva o los controles</span>
          </div>

          <div className="v2-wb-sliders">
            <div className="v2-slider-field">
              <label htmlFor="v2-spot-slider">
                <span>Precio simulado de {preset.ticker}</span>
                <strong>US${targetSpot.toFixed(1)}</strong>
              </label>
              <input
                id="v2-spot-slider"
                className="v2-range"
                type="range"
                min={preset.minSpot}
                max={preset.maxSpot}
                step={0.5}
                value={targetSpot}
                aria-valuetext={`US$${targetSpot.toFixed(1)}`}
                onChange={(e) => setTargetSpot(Number(e.target.value))}
                style={
                  {
                    '--attr-min': preset.minSpot,
                    '--attr-max': preset.maxSpot,
                    '--control-value': targetSpot,
                  } as React.CSSProperties
                }
              />
            </div>

            <div className="v2-slider-field">
              <label htmlFor="v2-days-slider">
                <span>Días al vencimiento (Theta)</span>
                <strong>{daysLeft} {daysLeft === 1 ? 'día' : 'días'}</strong>
              </label>
              <input
                id="v2-days-slider"
                className="v2-range"
                type="range"
                min={0}
                max={preset.maxDays}
                step={1}
                value={daysLeft}
                aria-valuetext={`${daysLeft} días restantes`}
                onChange={(e) => setDaysLeft(Number(e.target.value))}
                style={
                  {
                    '--attr-min': 0,
                    '--attr-max': preset.maxDays,
                    '--control-value': daysLeft,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
        </div>

        <dl className="v2-wb-readout" aria-live="polite">
          <div className="v2-metric-primary">
            <dt>Resultado al vencimiento ({preset.ticker} en US${targetSpot.toFixed(1)})</dt>
            <dd className={liveMetrics.expUsd >= 0 ? 'is-pos' : 'is-neg'}>
              {formatSignedUsd(liveMetrics.expUsd)}
            </dd>
          </div>
          <div>
            <dt>Valor hoy ({daysLeft}d antes)</dt>
            <dd className={liveMetrics.nowUsd >= 0 ? 'is-pos' : 'is-neg'}>
              {formatSignedUsd(liveMetrics.nowUsd)}
            </dd>
          </div>
          <div>
            <dt>Riesgo antes de entrar</dt>
            <dd>{preset.maxLossLabel}</dd>
          </div>
          <div>
            <dt>Punto de equilibrio</dt>
            <dd>{preset.breakevenLabel}</dd>
          </div>
          <div>
            <dt>Griegas en vivo</dt>
            <dd>
              Δ {liveMetrics.delta > 0 ? `+${liveMetrics.delta}` : liveMetrics.delta} · Θ{' '}
              {liveMetrics.thetaUsd >= 0 ? `+US$${liveMetrics.thetaUsd}` : `-US$${Math.abs(liveMetrics.thetaUsd)}`}/d
            </dd>
          </div>
          <div>
            <dt>Probabilidad (POP)</dt>
            <dd>{preset.popLabel}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/* Manejador ligero en GPU para efecto spotlight al mover el puntero sobre tarjetas */
function handleCardSpotlight(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--spot-x', `${Math.round(e.clientX - rect.left)}px`);
  e.currentTarget.style.setProperty('--spot-y', `${Math.round(e.clientY - rect.top)}px`);
}

export const SalesPageV2: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeModule, setActiveModule] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#04070e';
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.body.style.backgroundColor = prevBg;
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const switchTab = (nextIdx: number) => {
    const docAny = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (docAny.startViewTransition && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      docAny.startViewTransition(() => setActiveModule(nextIdx));
    } else {
      setActiveModule(nextIdx);
    }
    tabRefs.current[nextIdx]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % MODULES_V2.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + MODULES_V2.length) % MODULES_V2.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = MODULES_V2.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    switchTab(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="v2-page">
      <header className={`v2-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="v2-container v2-header-inner">
          <a href="#inicio" className="v2-brand" aria-label="Ingresarios inicio">
            <img
              src="https://assets.cdn.filesafe.space/jTugwykceKyJlATOSvkb/media/6878eca14216d02dcb7e8fc7.png"
              alt="Ingresarios"
              width={168}
              height={38}
            />
          </a>

          <nav className="v2-nav" aria-label="Secciones del seminario">
            <a href="#simulador-interactivo">Laboratorio</a>
            <a href="#diagnostico">Diferencia</a>
            <a href="#temario">5 Clases</a>
            <a href="#nivel">Nivel</a>
            <a href="#inscripcion">Inscripción</a>
          </nav>

          <a href={OFFER_V2.checkoutUrl} className="v2-nav-cta">
            Inscribirme · US${OFFER_V2.price}
          </a>
        </div>
        <div className="v2-scroll-beam" aria-hidden="true" />
      </header>

      <main id="inicio">
        {/* ── 1. HERO + LABORATORIO BLACK-SCHOLES EN VIVO ── */}
        <section className="v2-hero">
          <div className="v2-hero-grid-bg" aria-hidden="true" />
          <div className="v2-hero-orb" aria-hidden="true" />
          <div className="v2-container">
            <div className="v2-hero-head">
              <h1>Pasa de conocer Call y Put a estructurar opciones con riesgo definido</h1>
              <p className="v2-hero-sub">
                Domina las Griegas, calcula tu pérdida máxima antes del clic y entrena estrategias reales en nuestro simulador con IA.
              </p>
              <div className="v2-hero-actions">
                <a href={OFFER_V2.checkoutUrl} className="v2-btn-primary" id="v2-cta-hero">
                  <span>Inscribirme al seminario · US${OFFER_V2.price}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
                <p className="v2-hero-meta">
                  Lanzamiento hasta el {OFFER_V2.deadlineLabel} (desde el {OFFER_V2.raiseLabel}: US${OFFER_V2.nextPrice}) · 1 año de acceso · Garantía de 7 días
                </p>
              </div>
            </div>

            <InteractivePayoffWorkbench />
          </div>
        </section>

        {/* ── 2. DIAGNÓSTICO VISUAL: 3 TARJETAS CON MINI-GRÁFICOS (CERO LADRILLOS DE TEXTO) ── */}
        <section className="v2-section v2-section-alt" id="diagnostico">
          <div className="v2-container">
            <div className="v2-section-head v2-scroll-reveal">
              <h2>Por qué saber qué es un contrato no basta frente al bróker</h2>
              <p>
                Conocer las definiciones es el punto de partida; estos son los tres ajustes técnicos que separan la intuición de un sistema medible.
              </p>
            </div>

            <div className="v2-diag-grid">
              <article className="v2-card v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <svg viewBox="0 0 320 120" className="v2-diag-art" aria-hidden="true">
                  <rect x="8" y="8" width="304" height="104" rx="10" fill="#060b14" stroke="rgba(130,175,235,0.16)" />
                  <path d="M26,90 Q110,84 164,54 T292,34" fill="none" stroke="#14e0a3" strokeWidth="2.4" />
                  <path d="M26,44 Q120,50 188,76 T292,96" fill="none" stroke="#ff7070" strokeWidth="2" strokeDasharray="5 4" />
                  <text x="24" y="29" fill="#ff7070" fontSize="11.5" fontWeight="600">Call simple (-Theta)</text>
                  <text x="296" y="29" textAnchor="end" fill="#14e0a3" fontSize="11.5" fontWeight="700">Theta a tu favor</text>
                </svg>
                <h3>El tiempo deja de jugar en tu contra</h3>
                <ul className="v2-compare-mini">
                  <li className="is-old">
                    <span aria-hidden="true">×</span>
                    <span>Aciertas la subida, pero Theta e IV Crush desgastan tu prima.</span>
                  </li>
                  <li className="is-new">
                    <span aria-hidden="true">✓</span>
                    <span>Mides Delta, Theta y Vega para que cada día sume a tu posición.</span>
                  </li>
                </ul>
              </article>

              <article className="v2-card v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <svg viewBox="0 0 320 120" className="v2-diag-art" aria-hidden="true">
                  <rect x="8" y="8" width="304" height="104" rx="10" fill="#060b14" stroke="rgba(130,175,235,0.16)" />
                  <rect x="22" y="24" width="276" height="24" rx="5" fill="#0d1627" />
                  <text x="34" y="40" fill="#98abc7" fontSize="12">Strike 565 · Δ 0.14 · Al ojo</text>
                  <rect x="22" y="56" width="276" height="38" rx="7" fill="rgba(20,224,163,0.12)" stroke="#14e0a3" strokeWidth="1.3" />
                  <text x="34" y="79" fill="#f1f6fc" fontSize="13" fontWeight="700">Strike 540 · Δ 0.26 · POP 74%</text>
                </svg>
                <h3>Eliges strikes con probabilidad matemática</h3>
                <ul className="v2-compare-mini">
                  <li className="is-old">
                    <span aria-hidden="true">×</span>
                    <span>Te paralizas ante decenas de strikes y eliges el contrato más barato.</span>
                  </li>
                  <li className="is-new">
                    <span aria-hidden="true">✓</span>
                    <span>Filtras vencimientos y strikes usando probabilidad de éxito (POP) y equilibrio.</span>
                  </li>
                </ul>
              </article>

              <article className="v2-card v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <svg viewBox="0 0 320 120" className="v2-diag-art" aria-hidden="true">
                  <rect x="8" y="8" width="304" height="104" rx="10" fill="#060b14" stroke="rgba(130,175,235,0.16)" />
                  <text x="26" y="36" fill="#98abc7" fontSize="12">100 acciones QQQ: US$47,800</text>
                  <rect x="26" y="43" width="268" height="14" rx="4" fill="#263854" />
                  <text x="26" y="78" fill="#14e0a3" fontSize="12" fontWeight="700">PMCC con LEAPS: US$6,200 (-87%)</text>
                  <rect x="26" y="85" width="64" height="14" rx="4" fill="#14e0a3" />
                </svg>
                <h3>Cobras primas con capital eficiente</h3>
                <ul className="v2-compare-mini">
                  <li className="is-old">
                    <span aria-hidden="true">×</span>
                    <span>Compras contratos sueltos esperando un movimiento explosivo.</span>
                  </li>
                  <li className="is-new">
                    <span aria-hidden="true">✓</span>
                    <span>Estructuras La Rueda y PMCC con LEAPS requiriendo menos de la mitad del capital.</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* ── 3. CONSOLA DE PESTAÑAS TÁCTILES (5 CLASES) + BENTO DEL ECOSISTEMA ── */}
        <section className="v2-section" id="temario">
          <div className="v2-container">
            <div className="v2-section-head v2-scroll-reveal">
              <h2>Cinco clases al grano conectadas con práctica en simulador</h2>
              <p>
                Sin tanta carreta. Aquí se aprende haciendo: selecciona cada clase para explorar qué analizas y cómo lo entrenas.
              </p>
            </div>

            <div className="v2-curriculum v2-scroll-reveal">
              <div className="v2-tablist" role="tablist" aria-label="Clases del seminario">
                {MODULES_V2.map((mod, idx) => (
                  <button
                    key={mod.tab}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`v2-tab-${idx}`}
                    aria-selected={activeModule === idx}
                    tabIndex={activeModule === idx ? 0 : -1}
                    onClick={() => switchTab(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <TabIcon index={idx} />
                    <span>{mod.tab}</span>
                  </button>
                ))}
              </div>

              <div className="v2-tabpanels">
                {MODULES_V2.map((mod, idx) => (
                  <div
                    key={mod.tab}
                    role="tabpanel"
                    aria-labelledby={`v2-tab-${idx}`}
                    hidden={activeModule !== idx}
                    tabIndex={activeModule === idx ? 0 : undefined}
                  >
                    <div className="v2-tabpanel-inner">
                      <div className="v2-mod-copy">
                        <h3>{mod.title}</h3>
                        <p>{mod.summary}</p>
                        <div className="v2-mod-highlights">
                          <div className="v2-mod-point">
                            <span className="v2-icon-box" aria-hidden="true">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="3" width="20" height="14" rx="2" />
                                <line x1="8" y1="21" x2="16" y2="21" />
                                <line x1="12" y1="17" x2="12" y2="21" />
                              </svg>
                            </span>
                            <div>
                              <strong>En el simulador</strong>
                              <p>{mod.practice}</p>
                            </div>
                          </div>

                          <div className="v2-mod-point">
                            <span className="v2-icon-box" aria-hidden="true">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                            <div>
                              <strong>Regla de oro</strong>
                              <p>{mod.rule}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="v2-mod-visual-wrap">
                        <ModuleStageVisual index={idx} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento visual de entregables */}
            <div className="v2-ecosystem-bento">
              <article className="v2-card v2-eco-SimCard v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <div className="v2-eco-sim-head">
                  <div>
                    <h3>Simulador Geny Options Academy + Coach IA</h3>
                    <p>
                      Cadena de opciones en tiempo real para SPY, SPX, QQQ, XSP y GLD con lectura de Griegas y retroalimentación instantánea antes de arriesgar capital real.
                    </p>
                  </div>
                </div>
                <div className="v2-shot-frame">
                  <img
                    src="/simulador-real.jpeg"
                    alt="Pantalla real del simulador Geny Options Academy con cadena de opciones, gráfico de retorno y Coach IA"
                    width={1728}
                    height={876}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </article>

              <div className="v2-eco-stack">
                <article className="v2-card v2-eco-tile v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                  <span className="v2-icon-box" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </span>
                  <div>
                    <h3>5 clases al grano · Acceso por 1 año</h3>
                    <p>4 horas prácticas grabadas para estudiar y repasar a tu ritmo durante 12 meses.</p>
                  </div>
                </article>

                <article className="v2-card v2-eco-tile v2-eco-tile-accent v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                  <span className="v2-icon-box" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <path d="M12 18v-6" />
                      <path d="m9 15 3 3 3-3" />
                    </svg>
                  </span>
                  <div>
                    <h3>Manual descargable en PDF</h3>
                    <p>
                      Disponible como <strong>Manual</strong> en la sección <strong>Archivos adjuntos</strong> de la lección dentro de la plataforma.
                    </p>
                  </div>
                </article>

                <article className="v2-card v2-eco-tile v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                  <span className="v2-icon-box" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                  </span>
                  <div>
                    <h3>Checklist pre-mercado + Guía de bróker</h3>
                    <p>Protocolo PDF junto al gráfico y videos para abrir y fondear tu cuenta desde Latinoamérica.</p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. FILTRO VISUAL DE NIVEL + RUTA DESDE CERO ── */}
        <section className="v2-section v2-section-alt" id="nivel">
          <div className="v2-container">
            <div className="v2-section-head v2-scroll-reveal">
              <h2>Ubica tu nivel antes de inscribirte</h2>
              <p>Queremos que comiences exactamente desde la etapa adecuada para tu experiencia actual.</p>
            </div>

            <div className="v2-qual-cards">
              <article className="v2-card v2-qual-card v2-qual-yes v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <div className="v2-qual-top">
                  <span className="v2-icon-box" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </span>
                  <h3>¿Este seminario es para ti?</h3>
                </div>
                <p>
                  Está dirigido a quienes ya reconocen conceptos base y buscan pasar a estrategias estructuradas con lectura de Griegas y riesgo definido:
                </p>
                <ul className="v2-prereq-grid" aria-label="Conceptos previos requeridos">
                  <li>Call y Put</li>
                  <li>Primas</li>
                  <li>Contratos</li>
                  <li>Fechas de vencimiento</li>
                </ul>
                <p className="v2-tribu-inline">
                  ¿Ya eres miembro activo de la Tribu Ingresarios?{' '}
                  <a href={WHATSAPP_TRIBU_URL} target="_blank" rel="noopener noreferrer">
                    Contáctanos antes de hacer la compra
                  </a>
                  .
                </p>
              </article>

              <article className="v2-card v2-qual-card v2-qual-zero v2-scroll-reveal" onPointerMove={handleCardSpotlight}>
                <div className="v2-qual-top">
                  <span className="v2-icon-box v2-icon-box-blue" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                    </svg>
                  </span>
                  <h3>¿Estás comenzando desde cero?</h3>
                </div>
                <p>
                  ¡No te preocupes! En Ingresarios contamos con rutas formativas diseñadas para quienes están dando sus primeros pasos.
                </p>
                <p>
                  Escríbenos antes de inscribirte a nuestra línea oficial de soporte para orientarte hacia el programa ideal para tu nivel.
                </p>
                <a
                  href={WHATSAPP_ZERO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v2-support-link"
                  id="v2-cta-soporte-cero"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.84 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.18.12-3.41-.81-2.85-1.18-4.69-4.08-4.83-4.27-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.42-.07.65.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.17-.3.37-.43.5-.14.14-.29.3-.12.59.16.28.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.45.12.62-.07.17-.19.73-.85.92-1.14.19-.28.38-.24.64-.14.26.09 1.66.78 1.94.92.28.14.47.21.54.33.07.12.07.7-.17 1.38z" />
                  </svg>
                  <span>Hablar con soporte oficial en WhatsApp</span>
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* ── 5. MENTOR: JUAN FERNANDO VILLEGAS ── */}
        <section className="v2-section" id="mentor">
          <div className="v2-container">
            <div className="v2-mentor-layout v2-scroll-reveal">
              <div className="v2-mentor-portrait">
                <div className="v2-portrait-frame">
                  <img
                    src="/juan-mentor.png"
                    alt="Juan Fernando Villegas, fundador de Ingresarios"
                    width={1254}
                    height={1254}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="v2-mentor-caption">
                  <strong>Juan Fernando Villegas</strong>
                  <span>Fundador de Ingresarios · Trader y creador del método</span>
                </div>
              </div>

              <div className="v2-mentor-copy">
                <h2>Aprende con criterio real acumulado en dos décadas de mercado</h2>
                <p>
                  <strong>Juan Fernando Villegas</strong> lidera Ingresarios con un enfoque transparente y técnico: entender la subasta bursátil, proteger primero el patrimonio y medir siempre el riesgo antes de ejecutar.
                </p>
                <p className="v2-mentor-grounded">
                  Este seminario reúne algunos aprendizajes de 20 años de experiencia en los mercados, en 5 clases al grano. Sin tantas vueltas, para que entiendas mejor las opciones financieras, conozcas cómo se aplican algunas estrategias y sepas qué analizar antes de tomar una decisión.
                </p>

                <dl className="v2-mentor-stats">
                  <div className="v2-stat-tile">
                    <dt>Trayectoria</dt>
                    <dd>+20 años</dd>
                  </div>
                  <div className="v2-stat-tile">
                    <dt>Comunidad</dt>
                    <dd>+12,000</dd>
                  </div>
                  <div className="v2-stat-tile">
                    <dt>Graduados</dt>
                    <dd>+1,500</dd>
                  </div>
                  <div className="v2-stat-tile">
                    <dt>Enfoque</dt>
                    <dd>Riesgo definido</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. INSCRIPCIÓN Y GARANTÍA ── */}
        <section className="v2-section v2-section-alt" id="inscripcion">
          <div className="v2-container">
            <div className="v2-offer-sheet v2-scroll-reveal">
              <div className="v2-offer-details">
                <h2>Acceso completo al seminario y laboratorio interactivo</h2>
                <p>
                  Un solo pago desbloquea durante 1 año todas las herramientas para estructurar y practicar tus operaciones.
                </p>

                <ul className="v2-offer-list">
                  <li>
                    <span className="v2-offer-check" aria-hidden="true">✓</span>
                    <span>Seminario de Opciones Financieras (5 clases · 4 horas · 1 año de acceso)</span>
                    <em>US$297</em>
                  </li>
                  <li>
                    <span className="v2-offer-check" aria-hidden="true">✓</span>
                    <span>Manual descargable en PDF (en Archivos adjuntos de la lección)</span>
                    <em>Incluido</em>
                  </li>
                  <li>
                    <span className="v2-offer-check" aria-hidden="true">✓</span>
                    <span>Simulador interactivo Geny Options Academy + Coach Geny IA</span>
                    <em>US$197</em>
                  </li>
                  <li>
                    <span className="v2-offer-check" aria-hidden="true">✓</span>
                    <span>Bono 1: Checklist pre-mercado en PDF</span>
                    <em>US$47</em>
                  </li>
                  <li>
                    <span className="v2-offer-check" aria-hidden="true">✓</span>
                    <span>Bono 2: Guía en video para validar, abrir y fondear tu bróker</span>
                    <em>US$97</em>
                  </li>
                </ul>
              </div>

              <div className="v2-offer-checkout">
                <div className="v2-price-header">
                  <span className="v2-price-strike">Desde el {OFFER_V2.raiseLabel}: US${OFFER_V2.nextPrice}</span>
                  <div className="v2-price-figure">US${OFFER_V2.price}</div>
                  <p className="v2-price-note">
                    Pago único · Sin mensualidades · Vigente hasta el {OFFER_V2.deadlineLabel}
                  </p>
                </div>

                <a href={OFFER_V2.checkoutUrl} className="v2-btn-primary v2-btn-full" id="v2-cta-precio">
                  <span>Completar inscripción · US${OFFER_V2.price}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>

                <div className="v2-guarantee-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  <div>
                    <strong>Garantía directa de 7 días</strong>
                    <p>
                      Mira las clases, descarga el manual y entrena en el simulador. Si en 7 días no es lo que esperabas, te reembolsamos el 100% de tus US${OFFER_V2.price}.
                    </p>
                  </div>
                </div>

                <p className="v2-tribu-checkout">
                  ¿Ya eres miembro de la Tribu?{' '}
                  <a href={WHATSAPP_TRIBU_URL} target="_blank" rel="noopener noreferrer">
                    Escríbenos antes de inscribirte
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 7. PREGUNTAS FRECUENTES EN TARJETAS ELEVADAS ── */}
        <section className="v2-section" aria-labelledby="v2-faq-heading">
          <div className="v2-container v2-narrow">
            <h2 id="v2-faq-heading" className="v2-faq-title">Preguntas frecuentes</h2>

            <div className="v2-accordion">
              <details open>
                <summary>¿Qué conocimientos previos necesito para aprovechar el seminario?</summary>
                <p>
                  Está orientado a personas que ya identifican Call, Put, primas, contratos y fechas de vencimiento. Si comienzas desde cero absoluto,{' '}
                  <a href={WHATSAPP_ZERO_URL} target="_blank" rel="noopener noreferrer">
                    escríbenos a soporte oficial
                  </a>{' '}
                  para recomendarte la ruta inicial ideal en Ingresarios.
                </p>
              </details>

              <details>
                <summary>¿Cuánto dura mi acceso y dónde descargo el manual?</summary>
                <p>
                  Tienes 1 año completo de acceso a las 5 clases, al simulador Geny Options Academy y a los bonos. El Manual descargable en PDF está en la sección Archivos adjuntos de la lección dentro de la plataforma.
                </p>
              </details>

              <details>
                <summary>¿Cuánto capital necesito para empezar a practicar y operar?</summary>
                <p>
                  En el simulador practicas con cero dólares reales. Para pasar al mercado real, en la Clase 5 aprenderás la estrategia PMCC con contratos LEAPS, que reduce más del 50% el capital frente a comprar 100 acciones.
                </p>
              </details>

              <details>
                <summary>¿Funciona desde Colombia o cualquier país de Latinoamérica?</summary>
                <p>
                  Sí. El Bono 2 te guía en video paso a paso para validar la regulación de un bróker internacional, abrir tu cuenta y fondearla desde la región.
                </p>
              </details>

              <details>
                <summary>¿Qué hago si ya soy miembro activo de la Tribu Ingresarios?</summary>
                <p>
                  Si ya formas parte activa de la Tribu,{' '}
                  <a href={WHATSAPP_TRIBU_URL} target="_blank" rel="noopener noreferrer">
                    contáctanos por WhatsApp antes de comprar
                  </a>{' '}
                  para orientarte internamente.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="v2-footer">
        <div className="v2-container v2-footer-inner">
          <div className="v2-footer-top">
            <div>
              <strong className="v2-footer-brand">Ingresarios</strong>
              <p className="v2-footer-desc">
                Seminario de Opciones Financieras y simulador interactivo Geny Options Academy. Operar derivados conlleva riesgo; ningún ejemplo constituye recomendación financiera.
              </p>
            </div>
            <div className="v2-footer-disclosures">
              <a href="https://www.ingresarios.com/descargo-testimonial" target="_blank" rel="noopener noreferrer">
                Descargo de responsabilidad testimonial
              </a>
              <a href="https://www.ingresarios.com/descargo-criptomonedas" target="_blank" rel="noopener noreferrer">
                Divulgación de riesgos para monedas digitales
              </a>
            </div>
          </div>

          <div className="v2-footer-bottom">
            <div className="v2-footer-legal">
              <a href="https://site.ingresarios.net/politicas-privacidad" target="_blank" rel="noopener noreferrer">
                Políticas de Privacidad
              </a>
              <a href="https://site.ingresarios.net/terminos-de-uso-de-informacion" target="_blank" rel="noopener noreferrer">
                Términos y Condiciones
              </a>
              <a href="https://site.ingresarios.net/politicas-tratamiento-de-datos-personales" target="_blank" rel="noopener noreferrer">
                Tratamiento de Datos Personales
              </a>
            </div>
            <span>Ingresarios © {new Date().getFullYear()} · Todos los derechos reservados.</span>
          </div>
        </div>
      </footer>

      <WhatsAppSupportBubble />
    </div>
  );
};

export default SalesPageV2;
