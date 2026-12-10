import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  ExternalLink,
  Info,
  Maximize2,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from './IngIcons';
import './ingresariosTheme.css';
import './salesV3.css';
import WhatsAppSupportBubble, { WHATSAPP_OFFICIAL_BASE } from './WhatsAppSupportBubble';

const INGRESARIOS_LOGO_URL = 'https://www.ingresarios.com/logo-ingresarios.webp';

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

const OFFER_V3 = {
  price: 27,
  nextPrice: 47,
  deadlineLabel: '31 de diciembre',
  raiseLabel: '1 de enero',
  deadlineISO: null as string | null,
  checkoutUrl: 'https://whop.com/checkout/plan_TvXhMrCWobqH9',
};

const CTA_HREF = OFFER_V3.checkoutUrl || '#precio';

function useCountdown(iso: string | null) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!iso) return;
    const end = new Date(iso).getTime();
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  if (left === null || left <= 0) return null;
  const d = Math.floor(left / 86400000);
  const h = Math.floor((left % 86400000) / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d > 0 ? `${d}d ` : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
}

/* Payoff Terminal Institucional: Bull Call Spread en SPY */
function InstitutionalPayoffFigure() {
  const mono = "'JetBrains Mono', ui-monospace, monospace";
  return (
    <figure
      className="v3-payoff-figure"
      aria-label="Diagrama de una operación con riesgo definido: Bull Call Spread en SPY"
    >
      <div className="v3-terminal-head">
        <div className="v3-terminal-title-group">
          <Terminal className="w-4 h-4" size={16} aria-hidden="true" />
          <span>Antes de entrar ves esto</span>
        </div>
        <span className="ing-badge-emerald">Bull Call Spread · SPY</span>
      </div>

      <div className="v3-payoff-body">
        <svg viewBox="0 0 520 300" role="img" aria-labelledby="v3-payoff-title" className="v3-payoff-svg">
          <title id="v3-payoff-title">
            Bull Call Spread en SPY: pérdida máxima de 250 dólares, punto de equilibrio en 552,50 y ganancia máxima de 750 dólares.
          </title>
          {/* Rejilla técnica sutil */}
          <line x1="40" y1="60" x2="500" y2="60" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          <line x1="40" y1="120" x2="500" y2="120" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          <line x1="40" y1="240" x2="500" y2="240" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

          {/* Zonas semánticas Rose (riesgo acotado) y Emerald (beneficio acotado) */}
          <polygon points="40,185 40,238 224,238 247,185" fill="rgba(244, 63, 94, 0.16)" />
          <polygon points="247,185 316,38 500,38 500,185" fill="rgba(34, 197, 94, 0.15)" />

          {/* Línea de equilibrio US$0 */}
          <line x1="40" y1="185" x2="500" y2="185" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
          <text x="500" y="177" textAnchor="end" fontFamily={mono} fontSize="11" fill="#94A3B8">
            US$0
          </text>

          {/* Curva de payoff */}
          <path
            d="M40,238 L224,238 L316,38 L500,38"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Etiquetas técnicas */}
          <text x="52" y="224" fontFamily={mono} fontSize="12" fontWeight="600" fill="#FB7185">
            Pérdida máx. -US$250
          </text>
          <text x="330" y="64" fontFamily={mono} fontSize="12" fontWeight="600" fill="#4ADE80">
            Ganancia máx. +US$750
          </text>

          {/* Punto de equilibrio en Dorado */}
          <circle cx="247" cy="185" r="5.5" fill="#D6A84E" stroke="#06090D" strokeWidth="2" />
          <text x="260" y="206" fontFamily={mono} fontSize="11.5" fontWeight="600" fill="#F1D08A">
            Equilibrio 552,50
          </text>

          {/* Anotación técnica limpia */}
          <rect x="46" y="42" width="196" height="38" rx="8" fill="#0D141E" stroke="#233246" />
          <text x="58" y="65" fontFamily={mono} fontSize="11" fontWeight="600" fill="#E2E8F0">
            RIESGO DEFINIDO PRE-CLIC
          </text>

          {/* Eje horizontal */}
          <line x1="40" y1="262" x2="500" y2="262" stroke="#1E2B3B" />
          {[530, 540, 550, 560, 570, 580].map((v, i) => (
            <g key={v}>
              <line x1={40 + i * 92} y1="258" x2={40 + i * 92} y2="266" stroke="#334155" />
              <text x={40 + i * 92} y="282" textAnchor="middle" fontFamily={mono} fontSize="11" fill="#94A3B8">
                {v}
              </text>
            </g>
          ))}
          <text x="270" y="296" textAnchor="middle" fontFamily={mono} fontSize="10.5" fill="#64748B">
            PRECIO DE SPY AL VENCIMIENTO
          </text>
        </svg>

        <div className="v3-payoff-metrics">
          <div className="v3-payoff-chip is-rose">
            <span>Pérdida máx.</span>
            <b>-US$250</b>
          </div>
          <div className="v3-payoff-chip is-gold">
            <span>Equilibrio</span>
            <b>US$552.50</b>
          </div>
          <div className="v3-payoff-chip is-emerald">
            <span>Ganancia máx.</span>
            <b>+US$750</b>
          </div>
        </div>
      </div>

      <figcaption className="v3-payoff-caption">
        Compras el call 550 y vendes el 560. Uno de los ejemplos que practicas en el simulador. Ilustrativo, no es una recomendación.
      </figcaption>
    </figure>
  );
}

export const SalesPageV3: React.FC = () => {
  const countdown = useCountdown(OFFER_V3.deadlineISO);
  const [isScrolled, setIsScrolled] = useState(false);
  const [stickyOn, setStickyOn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simModalOpen, setSimModalOpen] = useState(false);

  // Scoped theme classes on html & body without affecting legacy routes
  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.classList.add('ing-theme-active');
    document.documentElement.classList.add('ing-theme-html');
    document.body.style.backgroundColor = '#06090D';
    return () => {
      document.body.classList.remove('ing-theme-active');
      document.documentElement.classList.remove('ing-theme-html');
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  // Scroll header elevation & floating dock visibility
  useEffect(() => {
    const priceEl = document.getElementById('precio');
    let priceVisible = false;

    const update = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);
      setStickyOn(y > 820 && !priceVisible);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        priceVisible = entry.isIntersecting;
        update();
      },
      { threshold: 0.14 }
    );

    if (priceEl) io.observe(priceEl);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  // Close modal with Escape
  useEffect(() => {
    if (!simModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSimModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [simModalOpen]);

  return (
    <div className="ing-theme v3-page">
      {/* ── HEADER FIJO INSTITUCIONAL ── */}
      <header className={`v3-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="v3-header-container v3-header-inner">
          <a href="#top" className="v3-logo-link" aria-label="Ingresarios · Inicio">
            <img
              src={INGRESARIOS_LOGO_URL}
              alt="Ingresarios"
              className="v3-logo-img"
              width={256}
              height={26}
              loading="eager"
            />
          </a>

          <nav className="v3-nav" aria-label="Navegación del seminario">
            <a href="#perfil-ingreso" className="v3-nav-link">Perfil</a>
            <a href="#metodo" className="v3-nav-link">Método</a>
            <a href="#que-incluye" className="v3-nav-link">Programa</a>
            <a href="#mentor" className="v3-nav-link">Mentor</a>
            <a href="#precio" className="v3-nav-link">Inversión</a>
            <a href="#faq" className="v3-nav-link">FAQ</a>
          </nav>

          <div className="v3-header-actions">
            <a
              href={WHATSAPP_ZERO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ing-btn-secondary"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>Soporte</span>
            </a>
            <a href={CTA_HREF} className="ing-btn-primary v3-header-cta">
              <span>Inscribirme · US${OFFER_V3.price}</span>
              <ArrowRight size={15} className="ing-btn-arrow" aria-hidden="true" />
            </a>
          </div>

          <div className="v3-mobile-controls">
            <a href={CTA_HREF} className="ing-btn-primary v3-mobile-cta-mini">
              <span>US${OFFER_V3.price}</span>
              <ArrowRight size={14} className="ing-btn-arrow" aria-hidden="true" />
            </a>
            <button
              type="button"
              className="v3-menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="v3-mobile-drawer">
            <div className="v3-header-container">
              <div className="v3-mobile-nav-list">
                <a href="#perfil-ingreso" onClick={() => setMobileMenuOpen(false)}>Perfil de ingreso</a>
                <a href="#metodo" onClick={() => setMobileMenuOpen(false)}>Enfoque metodológico</a>
                <a href="#que-incluye" onClick={() => setMobileMenuOpen(false)}>Contenido del programa</a>
                <a href="#mentor" onClick={() => setMobileMenuOpen(false)}>Mentor</a>
                <a href="#precio" onClick={() => setMobileMenuOpen(false)}>Inversión · US${OFFER_V3.price}</a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)}>Preguntas frecuentes</a>
              </div>
              <div className="v3-mobile-drawer-actions">
                <a
                  href={WHATSAPP_ZERO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ing-btn-secondary"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Contactar a soporte</span>
                </a>
                <a href={CTA_HREF} className="ing-btn-primary">
                  <span>Inscribirme · US${OFFER_V3.price}</span>
                  <ArrowRight size={16} className="ing-btn-arrow" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── FRANJA DORADA DE LANZAMIENTO ── */}
      <div className="v3-launch-strip">
        <div className="v3-header-container v3-launch-strip-inner">
          <span className="ing-badge-gold">
            <Sparkles size={12} aria-hidden="true" />
            <span>Tarifa de lanzamiento</span>
          </span>
          <span>
            <strong>Seminario de Opciones Financieras · Ingresarios</strong> · Tarifa preferencial de lanzamiento:{' '}
            <strong>US${OFFER_V3.price}</strong> hasta el {OFFER_V3.deadlineLabel} (a partir del {OFFER_V3.raiseLabel}: US${OFFER_V3.nextPrice}).
          </span>
          {countdown && <span className="v3-countdown-pill">{countdown}</span>}
        </div>
      </div>

      <main id="top">
        {/* ── HERO (DEEP + TECH GRID) ── */}
        <section className="v3-hero bg-tech-grid">
          <div className="v3-container v3-hero-grid">
            <div className="v3-hero-copy">
              <div className="ing-badge-gold v3-anim v3-anim-1">
                <span>Formación Especializada · Más Allá de lo Básico</span>
              </div>

              <h1 className="v3-hero-h1 v3-anim v3-anim-2">
                Seminario de <span className="ing-emerald-grad">Opciones Financieras</span>
                <span className="v3-hero-h1-sub">De los fundamentos a las estrategias</span>
              </h1>

              <p className="v3-hero-sub v3-anim v3-anim-3">
                Dirigido a personas con conocimientos previos de opciones que desean fortalecer su formación.
              </p>

              <p className="v3-hero-lead v3-anim v3-anim-4">
                5 módulos estructurados para pasar del dominio de los conceptos fundamentales a ejecutar{' '}
                <strong>estrategias profesionales con riesgo definido</strong>, lectura de griegas y validación previa en simulador.
              </p>

              <div className="v3-hero-actions v3-anim v3-anim-5">
                <a href={CTA_HREF} id="cta-hero" className="ing-btn-primary ing-btn-sheen">
                  <span>Inscribirme al Seminario · US${OFFER_V3.price}</span>
                  <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                </a>
                <a href="#perfil-ingreso" className="ing-btn-secondary">
                  <span>Revisar perfil de ingreso</span>
                </a>
              </div>

              <div className="v3-hero-price-row v3-anim v3-anim-6">
                <s>US${OFFER_V3.nextPrice}</s>
                <span className="v3-hero-price-pill">US${OFFER_V3.price}</span>
                <span>tarifa institucional de lanzamiento hasta el {OFFER_V3.deadlineLabel}</span>
              </div>

              <div className="v3-hero-trust v3-anim v3-anim-6">
                <span className="v3-trust-item">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>Acceso por 1 año</span>
                </span>
                <span className="v3-trust-item">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Garantía de 7 días</span>
                </span>
                <span className="v3-trust-item">
                  <Check size={16} aria-hidden="true" />
                  <span>Nivel: Fundamentos previos</span>
                </span>
              </div>
            </div>

            {/* Columna derecha: Terminal Simulador */}
            <div className="v3-terminal-card ing-top-beam v3-anim v3-anim-3">
              <div className="v3-terminal-head">
                <div className="v3-terminal-title-group">
                  <span className="v3-status-dot" aria-hidden="true" />
                  <span>Entorno de simulación incluido</span>
                </div>
                <span className="ing-badge-emerald">Coach IA 24/7</span>
              </div>

              <div className="v3-terminal-body">
                <button
                  type="button"
                  className="v3-shot-trigger"
                  onClick={() => setSimModalOpen(true)}
                  aria-label="Ampliar vista del Simulador de Opciones Ingresarios"
                >
                  <img
                    src="/simulador-real.jpeg"
                    alt="Pantalla real del Simulador de Opciones Ingresarios con lecciones, cadena de opciones y panel de payoff"
                    width={1728}
                    height={876}
                    loading="eager"
                  />
                  <div className="v3-shot-scrim">
                    <span className="v3-shot-caption">Simulador Geny Options Academy</span>
                    <span className="v3-shot-expand">
                      <Maximize2 size={12} aria-hidden="true" />
                      <span>Ampliar</span>
                    </span>
                  </div>
                </button>

                <div className="v3-coach-callout">
                  <strong>Incluye simulador interactivo con tutor IA</strong>
                  <p>
                    Estructura posiciones, evalúa escenarios y resuelve dudas técnicas con el Coach Geny antes de comprometer capital real.
                  </p>
                </div>

                <div className="v3-telemetry-mini">
                  <div className="v3-telemetry-cell">
                    <span>01 · Control</span>
                    <b>Riesgo definido</b>
                  </div>
                  <div className="v3-telemetry-cell">
                    <span>02 · Estrategias</span>
                    <b>La Rueda + PMCC</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── BANNER DE HECHOS EN NÚMEROS ── */}
        <div className="v3-facts-bar" aria-label="Qué incluye en números">
          <div className="v3-container v3-facts-grid">
            <div className="v3-fact-cell">
              <b>5</b>
              <span>módulos en video</span>
            </div>
            <div className="v3-fact-cell">
              <b>4 horas</b>
              <span>de formación aplicada</span>
            </div>
            <div className="v3-fact-cell">
              <b>1</b>
              <span>simulador de opciones</span>
            </div>
            <div className="v3-fact-cell">
              <b>2</b>
              <span>recursos operativos</span>
            </div>
            <div className="v3-fact-cell">
              <b>7 días</b>
              <span>de garantía</span>
            </div>
          </div>
        </div>

        {/* ── SECCIÓN 2: PERFIL DE INGRESO (#0B1018) ── */}
        <section className="v3-section v3-section--alt" id="perfil-ingreso">
          <div className="v3-container">
            <div className="v3-section-head">
              <span className="ing-eyebrow ing-eyebrow--start">Perfil de ingreso y orientación académica</span>
              <h2>
                Ubica tu nivel <span className="ing-emerald-grad">antes de inscribirte.</span>
              </h2>
            </div>

            <div className="v3-qual-grid">
              {/* Tarjeta 1: Perfil recomendado (Highlight Verde Esmeralda) */}
              <article className="v3-card v3-card--highlight">
                <header className="v3-card-head">
                  <h3 className="v3-card-title">¿Este seminario es para ti?</h3>
                  <span className="ing-badge-emerald">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>Conocimientos previos</span>
                  </span>
                </header>

                <div className="v3-qual-body">
                  <p>
                    El <strong>Seminario de Opciones Financieras: Más Allá de lo Básico</strong> está dirigido a personas que ya cuentan con conocimientos fundamentales sobre opciones financieras, como <strong>Call, Put, primas, contratos y fechas de vencimiento</strong>, y desean profundizar en su aprendizaje.
                  </p>

                  <div className="v3-prereq-box">
                    <span className="v3-prereq-label">Conceptos base que ya debes reconocer:</span>
                    <ul className="v3-pill-list" role="list">
                      <li>Call</li>
                      <li>Put</li>
                      <li>Primas</li>
                      <li>Contratos</li>
                      <li>Fechas de vencimiento</li>
                    </ul>
                  </div>

                  <p>
                    Si ya identificas estos elementos y buscas estructurar estrategias reales con lectura de griegas y riesgo definido, estás en el lugar correcto.
                  </p>
                </div>

                <footer className="v3-card-foot v3-tribu-foot">
                  <Info size={16} aria-hidden="true" />
                  <span>
                    ¿Ya eres miembro de la Tribu?{' '}
                    <a
                      href={WHATSAPP_TRIBU_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v3-inline-link"
                    >
                      Contáctanos antes de hacer la compra
                    </a>
                  </span>
                </footer>
              </article>

              {/* Tarjeta 2: Ruta desde cero */}
              <article className="v3-card">
                <header className="v3-card-head">
                  <h3 className="v3-card-title">¿Estás comenzando desde cero?</h3>
                  <span className="ing-badge-neutral">
                    <Compass size={13} aria-hidden="true" />
                    <span>Nivel inicial</span>
                  </span>
                </header>

                <div className="v3-qual-body">
                  <p>
                    ¡No te preocupes! En <strong>Ingresarios</strong> también contamos con alternativas de formación para quienes están dando sus primeros pasos.
                  </p>
                  <p>
                    Antes de inscribirte, te invitamos a contactar a nuestro equipo a través de la <strong>línea oficial de soporte</strong>, donde podremos orientarte sobre la ruta de aprendizaje más adecuada para tu nivel de experiencia.
                  </p>
                  <div className="v3-commitment-box">
                    Queremos que aproveches al máximo tu formación, comenzando desde el nivel adecuado para ti.
                  </div>
                </div>

                <footer className="v3-card-foot">
                  <a
                    href={WHATSAPP_ZERO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ing-btn-secondary"
                    id="cta-soporte-orientacion"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>Contactar a la línea oficial de soporte</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </footer>
              </article>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 3: ENFOQUE METODOLÓGICO & PAYOFF (#06090D) ── */}
        <section className="v3-section v3-section--deep" id="metodo">
          <div className="v3-container v3-method-grid">
            <div>
              <div className="v3-section-head" style={{ marginBottom: 0 }}>
                <span className="ing-eyebrow ing-eyebrow--start">Enfoque metodológico</span>
                <h2>
                  De conocer los contratos a operar <span className="ing-emerald-grad">con estructura profesional.</span>
                </h2>
                <p>
                  Cuando ya comprendes qué es un Call y un Put, el verdadero avance consiste en estructurar posiciones con riesgo acotado y criterios cuantificables antes de ejecutar:
                </p>
              </div>

              <div className="v3-pillars">
                <div className="v3-pillar">
                  <span className="v3-pillar-num" aria-hidden="true">01</span>
                  <div>
                    <h3>Riesgo definido</h3>
                    <p>
                      Estableces la pérdida máxima en dólares y el punto de equilibrio exacto antes de enviar la orden al mercado.
                    </p>
                  </div>
                </div>
                <div className="v3-pillar">
                  <span className="v3-pillar-num" aria-hidden="true">02</span>
                  <div>
                    <h3>Gestión disciplinada de capital</h3>
                    <p>
                      Asignas una fracción controlada de tu portafolio bajo reglas claras de preservación patrimonial.
                    </p>
                  </div>
                </div>
                <div className="v3-pillar">
                  <span className="v3-pillar-num" aria-hidden="true">03</span>
                  <div>
                    <h3>Validación previa en simulador</h3>
                    <p>
                      Pones a prueba cada estrategia y el impacto del paso del tiempo en el simulador antes de operar en real.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <InstitutionalPayoffFigure />
          </div>
        </section>

        {/* ── SECCIÓN 4: RUTA DE PROFUNDIZACIÓN (#0B1018) ── */}
        <section className="v3-section v3-section--alt">
          <div className="v3-container">
            <div className="v3-section-head v3-section-head--center">
              <span className="ing-eyebrow">Ruta de profundización</span>
              <h2>
                De los fundamentos <span className="ing-emerald-grad">a las estrategias.</span>
              </h2>
              <p>
                Un recorrido progresivo donde cada módulo conecta tus bases actuales con la ejecución estratégica.
              </p>
            </div>

            <div className="v3-stages-grid">
              <article className="v3-stage-card">
                <header className="v3-stage-head">
                  <span className="v3-stage-num">01</span>
                  <span className="ing-badge-neutral">Etapa 1 · Módulos 1 y 2</span>
                </header>
                <h3>Contexto y gestión</h3>
                <p>
                  Asignación responsable de capital, arquitectura bursátil, lectura de gaps y niveles clave para contextualizar cada entrada.
                </p>
              </article>

              <article className="v3-stage-card">
                <header className="v3-stage-head">
                  <span className="v3-stage-num">02</span>
                  <span className="ing-badge-neutral">Etapa 2 · Módulos 3 y 4</span>
                </header>
                <h3>Flujo de caja y Griegas</h3>
                <p>
                  Transición de comprador direccional a cobro de primas, probabilidad de éxito (POP) y dominio práctico de Delta, Gamma, Theta y Vega en el simulador.
                </p>
              </article>

              <article className="v3-stage-card">
                <header className="v3-stage-head">
                  <span className="v3-stage-num">03</span>
                  <span className="ing-badge-emerald">Etapa 3 · Módulo 5 y Práctica</span>
                </header>
                <h3>Estrategias de renta</h3>
                <p>
                  Implementación de La Rueda (Cash Secured Put + Covered Call) y PMCC con LEAPS para reducir más del 50% el colateral requerido.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 5: CONTENIDO ACADÉMICO BENTO (#06090D) ── */}
        <section className="v3-section v3-section--deep" id="que-incluye">
          <div className="v3-container">
            <div className="v3-section-head">
              <span className="ing-eyebrow ing-eyebrow--start">Contenido académico del programa</span>
              <h2>
                Todo el ecosistema para <span className="ing-emerald-grad">estructurar tus operaciones.</span>
              </h2>
            </div>

            <div className="v3-bento-grid">
              {/* Curso 5 módulos */}
              <article className="v3-card v3-bento-course">
                <header className="v3-card-head">
                  <span className="ing-badge-emerald">El seminario · 5 videos · 4 horas</span>
                  <div className="v3-val-tag">
                    <s>US$297</s>
                    <span className="ing-badge-emerald">Incluido</span>
                  </div>
                </header>
                <h3 className="v3-card-title" style={{ marginBottom: '0.65rem' }}>
                  Seminario de Opciones Financieras: Más Allá de lo Básico
                </h3>
                <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.65 }}>
                  De los fundamentos a las estrategias en español. Formación estructurada de Ingresarios enfocada en riesgo definido, lectura de griegas y generación de flujo.
                </p>

                <ol className="v3-modules-list">
                  <li>
                    <span className="v3-mod-idx" aria-hidden="true">01</span>
                    <span>
                      <b>Finanzas y base bursátil.</b> Deudas, presupuesto, fondos de emergencia y la regla de destinar máximo 10%–30% a trading con mentalidad de largo plazo.
                    </span>
                  </li>
                  <li>
                    <span className="v3-mod-idx" aria-hidden="true">02</span>
                    <span>
                      <b>Mecánica de gaps y niveles clave.</b> Horarios del mercado americano, lectura de brechas y niveles técnicos para nunca perseguir precios en la apertura.
                    </span>
                  </li>
                  <li>
                    <span className="v3-mod-idx" aria-hidden="true">03</span>
                    <span>
                      <b>Fundamentos de opciones y flujo de caja.</b> Calls, Puts, compra de contratos vs. cobro de primas como las aseguradoras y probabilidad de éxito (POP).
                    </span>
                  </li>
                  <li>
                    <span className="v3-mod-idx" aria-hidden="true">04</span>
                    <span>
                      <b>Griegas como instrumentos de vuelo.</b> Delta, Gamma, Theta (el paso del tiempo a tu favor), Vega e IV Crush para dejar de operar a ciegas.
                    </span>
                  </li>
                  <li>
                    <span className="v3-mod-idx" aria-hidden="true">05</span>
                    <span>
                      <b>Estrategias de Renta: La Rueda y PMCC.</b> Cash Secured Put, Covered Call y cómo simular 100 acciones con LEAPS reduciendo más del 50% de capital.
                    </span>
                  </li>
                </ol>

                <div className="v3-outcome-box">
                  <div className="v3-outcome-title">Al terminar, antes de cada operación respondes</div>
                  <ol>
                    <li>¿Cuánto es lo máximo que puedo perder?</li>
                    <li>¿Desde qué precio empiezo a ganar?</li>
                    <li>¿Qué hago si el mercado no se mueve?</li>
                  </ol>
                  <p>Si no tienes las tres respuestas, no entras. Así de simple.</p>
                </div>
              </article>

              {/* Simulador */}
              <article className="v3-card v3-card--highlight v3-bento-sim ing-top-beam">
                <header className="v3-card-head">
                  <span className="ing-badge-emerald">Complemento · Geny Options Academy</span>
                  <div className="v3-val-tag">
                    <s>US$197</s>
                    <span className="ing-badge-emerald">Incluido</span>
                  </div>
                </header>
                <h3 className="v3-card-title" style={{ marginBottom: '0.5rem' }}>
                  Simulador de Opciones Ingresarios
                </h3>
                <p style={{ margin: '0 0 1rem', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Practicas sin arriesgar dinero real y ves cada número antes de decidir.
                </p>

                <button
                  type="button"
                  className="v3-shot-trigger"
                  onClick={() => setSimModalOpen(true)}
                  aria-label="Ver captura ampliada del Simulador de Opciones"
                >
                  <img
                    src="/simulador-real.jpeg"
                    alt="Pantalla real del Simulador de Opciones Ingresarios con lecciones, cadena de opciones y panel de payoff"
                    loading="lazy"
                    width={1728}
                    height={876}
                  />
                  <div className="v3-shot-scrim">
                    <span className="v3-shot-caption">Cadena + Payoff + Coach IA</span>
                    <span className="v3-shot-expand">
                      <Maximize2 size={12} aria-hidden="true" />
                      <span>Ver grande</span>
                    </span>
                  </div>
                </button>

                <ul className="v3-check-ul">
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Pérdida máxima y punto de equilibrio antes de entrar.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Qué pasa si la acción sube, baja o se queda quieta.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Cómo cambia el valor de la opción con los días.</span>
                  </li>
                </ul>
              </article>

              {/* Manual PDF */}
              <article className="v3-card v3-bento-manual">
                <header className="v3-card-head">
                  <span className="ing-badge-neutral">
                    <BookOpen size={12} aria-hidden="true" />
                    <span>Material · PDF descargable</span>
                  </span>
                  <span className="ing-badge-emerald">Incluido</span>
                </header>
                <h3 className="v3-card-title" style={{ marginBottom: '0.6rem' }}>
                  Manual descargable del seminario
                </h3>
                <p style={{ margin: 0, fontSize: '0.9375rem', lineHeight: 1.6 }}>
                  Material escrito de consulta para acompañar cada clase, repasar los conceptos esenciales y revisar cómo se aplican las estrategias paso a paso.
                </p>
                <div className="v3-manual-note">
                  <Download size={18} aria-hidden="true" />
                  <span>
                    Encuéntralo listo para descargar como <strong>Manual</strong> en la sección <strong>Archivos adjuntos</strong> de la lección dentro de la plataforma.
                  </span>
                </div>
              </article>

              {/* Bono 1 */}
              <article className="v3-card v3-bento-b1">
                <header className="v3-card-head">
                  <span className="ing-badge-gold">Bono 1 · PDF</span>
                  <div className="v3-val-tag">
                    <s>US$47</s>
                    <span className="ing-badge-gold">Gratis</span>
                  </div>
                </header>
                <h3 className="v3-card-title" style={{ marginBottom: '0.5rem' }}>
                  Checklist pre-mercado
                </h3>
                <p style={{ margin: 0, fontSize: '0.9375rem', lineHeight: 1.6 }}>
                  Para tenerlo abierto junto al bróker. Que tus decisiones no dependan de la memoria ni de la emoción.
                </p>
                <div className="v3-checklist-box" aria-label="Contenido del checklist">
                  <div className="v3-checklist-label">Antes de entrar, revisa</div>
                  <ul>
                    <li><Check size={14} aria-hidden="true" /><span>Pérdida máxima en dinero</span></li>
                    <li><Check size={14} aria-hidden="true" /><span>Punto de equilibrio</span></li>
                    <li><Check size={14} aria-hidden="true" /><span>Fecha de vencimiento</span></li>
                    <li><Check size={14} aria-hidden="true" /><span>Tamaño de la posición</span></li>
                    <li><Check size={14} aria-hidden="true" /><span>Qué pasa si el activo no se mueve</span></li>
                    <li><Check size={14} aria-hidden="true" /><span>Condiciones para entrar</span></li>
                  </ul>
                </div>
              </article>

              {/* Bono 2 */}
              <article className="v3-card v3-bento-b2">
                <header className="v3-card-head">
                  <span className="ing-badge-gold">Bono 2 · Videos</span>
                  <div className="v3-val-tag">
                    <s>US$97</s>
                    <span className="ing-badge-gold">Gratis</span>
                  </div>
                </header>
                <h3 className="v3-card-title" style={{ marginBottom: '0.5rem' }}>
                  Guía para abrir y fondear tu bróker
                </h3>
                <p style={{ margin: 0, fontSize: '0.9375rem', lineHeight: 1.6 }}>
                  Paso a paso desde Colombia o Latinoamérica, para que la parte técnica no sea la excusa.
                </p>
                <ul className="v3-check-ul">
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Qué revisar en un bróker y cómo validar su regulación.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Abrir la cuenta y completar el registro.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Fondearla desde tu país: cómo enviar el dinero.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Cuándo dar el paso: después de practicar en el simulador.</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 6: AUTORIDAD Y MENTOR (#0B1018) ── */}
        <section className="v3-section v3-section--alt" id="mentor">
          <div className="v3-container v3-mentor-grid">
            <div className="v3-mentor-media-card">
              <div className="v3-mentor-photo-wrap">
                <img
                  src="/juan-mentor.png"
                  alt="Juan Fernando Villegas - Fundador de Ingresarios"
                  loading="lazy"
                  width={1254}
                  height={1254}
                />
              </div>
              <div className="v3-mentor-overlay-foot">
                <span className="ing-badge-emerald" style={{ alignSelf: 'flex-start' }}>
                  Mentor Principal
                </span>
                <b>Juan Fernando Villegas</b>
                <p>Fundador de Ingresarios · Trader &amp; Creador del Método</p>
              </div>
            </div>

            <div>
              <div className="v3-section-head" style={{ marginBottom: 0 }}>
                <span className="ing-eyebrow ing-eyebrow--start">Quién enseña el seminario</span>
                <h2>
                  Aprende un método creado por traders reales, <span className="ing-emerald-grad">no de influencers de redes.</span>
                </h2>
              </div>

              <div className="v3-mentor-quote">
                <p>
                  «No operamos por suerte ni por corazonadas; operamos con un sistema, tecnología y, sobre todo, criterio profesional.»
                </p>
                <span>— Juan Fernando Villegas</span>
              </div>

              <div className="v3-mentor-bio">
                <p>
                  <strong>Juan Fernando Villegas</strong> es la mente detrás del Método Ingresarios y uno de los referentes más respetados en la profesionalización del trading y las inversiones en Latinoamérica. Con más de 20 años de experiencia enfrentando la volatilidad de los mercados globales, ha consolidado una carrera basada en la transparencia y la disciplina matemática.
                </p>
                <p>
                  Reconocido en la industria como un <strong>&quot;anti-gurú&quot;</strong>, su enfoque no persigue promesas de dinero fácil ni pantallas de ganancias mágicas, sino la maestría técnica: cómo funciona realmente la subasta de Wall Street, cómo proteger el capital antes de buscar rentabilidad y cómo utilizar las opciones financieras como herramientas quirúrgicas de generación de renta con riesgo 100% definido antes de hacer clic.
                </p>
                <p>
                  Este seminario reúne algunos aprendizajes de 20 años de experiencia en los mercados, en 5 clases al grano. Sin tantas vueltas, para que entiendas mejor las opciones financieras, conozcas cómo se aplican algunas estrategias y sepas qué analizar antes de tomar una decisión.
                </p>
              </div>

              <div className="v3-mentor-stats">
                <div className="v3-stat-box">
                  <b>+20</b>
                  <span>Años de trayectoria en mercados globales</span>
                </div>
                <div className="v3-stat-box">
                  <b>+12,000</b>
                  <span>Traders e inversionistas en la comunidad</span>
                </div>
                <div className="v3-stat-box">
                  <b>+1,500</b>
                  <span>Graduados de programas certificados</span>
                </div>
                <div className="v3-stat-box">
                  <b>100%</b>
                  <span>Enfoque en riesgo definido y datos reales</span>
                </div>
              </div>

              <div className="v3-mentor-tags">
                <span className="ing-badge-neutral">
                  <Check size={13} aria-hidden="true" />
                  <span>Operativa real y transparente</span>
                </span>
                <span className="ing-badge-neutral">
                  <Check size={13} aria-hidden="true" />
                  <span>Tecnología bursátil algorítmica</span>
                </span>
                <span className="ing-badge-neutral">
                  <Check size={13} aria-hidden="true" />
                  <span>Autor y conferencista internacional</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 7: PRECIO / OFERTA DE LANZAMIENTO CON ACENTO DORADO (#06090D + TECH GRID) ── */}
        <section className="v3-section v3-price-section bg-tech-grid" id="precio">
          <div className="v3-container">
            <div className="v3-section-head v3-section-head--center">
              <span className="ing-eyebrow ing-eyebrow--gold">Inscripción al programa · Lanzamiento</span>
              <h2>
                Acceso integral al seminario <span className="ing-gold-grad">y entorno de simulación.</span>
              </h2>
            </div>

            <div className="v3-offer-shell ing-top-beam ing-top-beam--gold">
              <div>
                <div className="v3-card-head">
                  <h3 className="v3-card-title">Resumen del programa incluido</h3>
                  <span className="ing-badge-gold">Valor US$638</span>
                </div>

                <div className="v3-stack-list">
                  <div className="v3-stack-row">
                    <span>
                      Seminario de Opciones Financieras · Más Allá de lo Básico
                      <small>5 módulos · 4 horas de formación estratégica · 1 año de acceso</small>
                    </span>
                    <s>US$297</s>
                  </div>
                  <div className="v3-stack-row">
                    <span>
                      Manual descargable del seminario
                      <small>PDF en la sección «Archivos adjuntos» de la lección</small>
                    </span>
                    <em className="v3-stack-inc">Incluido</em>
                  </div>
                  <div className="v3-stack-row">
                    <span>
                      Simulador de Opciones Ingresarios
                      <small>Complemento · Geny Options Academy</small>
                    </span>
                    <s>US$197</s>
                  </div>
                  <div className="v3-stack-row">
                    <span>
                      Bono 1 · Checklist pre-mercado
                      <small>PDF</small>
                    </span>
                    <s>US$47</s>
                  </div>
                  <div className="v3-stack-row">
                    <span>
                      Bono 2 · Guía de bróker
                      <small>Videos</small>
                    </span>
                    <s>US$97</s>
                  </div>
                  <div className="v3-stack-total">
                    <span>Valor total del ecosistema</span>
                    <s>US$638</s>
                  </div>
                </div>
              </div>

              <div className="v3-buy-box">
                <span className="ing-badge-gold">
                  <Award size={13} aria-hidden="true" />
                  <span>Tarifa de lanzamiento · Inversión única</span>
                </span>

                <div className="v3-big-price">
                  <small>US$</small>
                  <b className="ing-gold-grad">{OFFER_V3.price}</b>
                </div>

                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ing-text-sub)' }}>
                  Pago único · 1 año de acceso.
                </p>

                <div className="v3-price-ladder">
                  <div className="v3-ladder-cell is-now">
                    <b>US${OFFER_V3.price}</b>
                    <span>Lanzamiento · hoy</span>
                  </div>
                  <div className="v3-ladder-cell">
                    <b>US${OFFER_V3.nextPrice}</b>
                    <span>Desde el {OFFER_V3.raiseLabel}</span>
                  </div>
                </div>

                <a
                  href={CTA_HREF}
                  id="cta-precio"
                  className="ing-btn-primary ing-btn-sheen"
                  style={{ inlineSize: '100%' }}
                >
                  <span>Completar inscripción · US${OFFER_V3.price}</span>
                  <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                </a>

                <div className="v3-hero-trust" style={{ justifyContent: 'center', paddingTop: 0 }}>
                  <span className="v3-trust-item">
                    <Check size={14} aria-hidden="true" />
                    <span>Acceso por 1 año</span>
                  </span>
                  <span className="v3-trust-item">
                    <Check size={14} aria-hidden="true" />
                    <span>Garantía de 7 días</span>
                  </span>
                  <span className="v3-trust-item">
                    <Check size={14} aria-hidden="true" />
                    <span>Acceso inmediato</span>
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--ing-text-muted)' }}>
                  ¿Ya eres miembro de la Tribu?{' '}
                  <a
                    href={WHATSAPP_TRIBU_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v3-inline-link"
                  >
                    Contáctanos antes de inscribirte
                  </a>
                </p>
              </div>
            </div>

            <div className="v3-urgency-note">
              <p style={{ margin: 0 }}>
                Tarifa institucional de lanzamiento de US${OFFER_V3.price} vigente hasta el {OFFER_V3.deadlineLabel}. A partir del {OFFER_V3.raiseLabel} el valor regular será de US${OFFER_V3.nextPrice}.
              </p>
              <p style={{ margin: 0 }}>
                Programa en modalidad grabada con acceso inmediato al campus y al simulador tras confirmar tu inscripción.
              </p>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 8: GARANTÍA DE 7 DÍAS (#0B1018) ── */}
        <section className="v3-section v3-section--alt" id="garantia">
          <div className="v3-container">
            <div className="v3-guarantee-card">
              <div className="v3-seal-badge" aria-label="Sello de garantía de 7 días">
                <ShieldCheck size={28} aria-hidden="true" />
                <b>7</b>
                <span>Días · Garantía</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span className="ing-eyebrow ing-eyebrow--start ing-eyebrow--gold">Respaldo institucional</span>
                <h2 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)', margin: 0 }}>
                  Siete días para evaluar el programa con respaldo total.
                </h2>
                <p style={{ margin: 0, fontSize: '0.975rem', lineHeight: 1.65 }}>
                  Accede a los módulos, pon a prueba el simulador y revisa los recursos complementarios. Si durante los primeros 7 días consideras que el contenido no corresponde a tus expectativas formativas, solicitas el reembolso íntegro de tus US${OFFER_V3.price}.
                </p>
                <div style={{ fontFamily: 'var(--ing-font-mono)', fontSize: '0.8rem', color: 'var(--ing-gold-light)' }}>
                  INGRESARIOS · SEMINARIO DE OPCIONES FINANCIERAS
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 9: FAQ (#06090D) ── */}
        <section className="v3-section v3-section--deep" id="faq">
          <div className="v3-container">
            <div className="v3-section-head v3-section-head--center">
              <span className="ing-eyebrow">Preguntas frecuentes</span>
              <h2>
                Consultas habituales <span className="ing-emerald-grad">antes de inscribirse.</span>
              </h2>
            </div>

            <div className="v3-faq-list">
              <details className="v3-faq-item">
                <summary>
                  <span>¿Qué conocimientos previos debo tener para inscribirme?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Este programa va más allá de lo básico. Está orientado a quienes ya identifican conceptos esenciales como{' '}
                  <strong>Call, Put, primas, contratos y fechas de vencimiento</strong>. Si estás comenzando completamente desde cero,{' '}
                  <a href={WHATSAPP_ZERO_URL} target="_blank" rel="noopener noreferrer" className="v3-inline-link">
                    escríbenos a la línea oficial de soporte
                  </a>{' '}
                  para orientarte hacia la ruta inicial adecuada.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Qué hago si ya soy miembro de la Tribu Ingresarios?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Este enlace de inscripción está pensado para público externo que hoy no forma parte activa de nuestros programas. Si ya eres miembro de la Tribu,{' '}
                  <a href={WHATSAPP_TRIBU_URL} target="_blank" rel="noopener noreferrer" className="v3-inline-link">
                    contáctanos antes de realizar la compra
                  </a>{' '}
                  para orientarte internamente.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Cuánto dinero necesito para empezar?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Para el seminario y el simulador, cero dólares: practicas en un entorno simulado guiado por tutor IA. Para operar en real, no necesitas miles de dólares comprando 100 acciones: en el Video 5 aprenderás la estrategia <strong>PMCC (Poor Man&apos;s Covered Call)</strong> con contratos LEAPS, diseñada específicamente para carteras pequeñas con más del 50% de reducción en capital requerido.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Las opciones no son demasiado riesgosas?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Pueden serlo si se usan mal. Por eso el seminario se enfoca en estrategias de riesgo definido y en revisar la pérdida máxima antes de entrar. El riesgo no desaparece; la idea es que lo conozcas y lo controles.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Funciona desde Colombia u otro país de Latinoamérica?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Sí. El Bono 2 está hecho justamente para eso: cómo elegir, validar, abrir y fondear un bróker desde la región.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Qué significa “en 7 días”?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Que el contenido está pensado para verlo y practicarlo en una semana: los 5 videos, el manual de apoyo, las operaciones en el simulador y el checklist. Si necesitas ir más despacio, vas a tu ritmo durante todo tu año de acceso.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Cómo recibo el acceso?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Al completar el pago te llega un correo con tu acceso por 1 año al seminario, al simulador y a los bonos. Dentro de la plataforma también encontrarás el Manual descargable en la sección «Archivos adjuntos» de la lección.
                </div>
              </details>

              <details className="v3-faq-item">
                <summary>
                  <span>¿Y si no me gusta?</span>
                  <ChevronDown size={18} className="v3-faq-chevron" aria-hidden="true" />
                </summary>
                <div className="v3-faq-answer">
                  Tienes 7 días de garantía. Nos escribes y te devolvemos el dinero.
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* ── SECCIÓN 10: CIERRE COMPARATIVO (#0B1018) ── */}
        <section className="v3-section v3-section--alt">
          <div className="v3-container">
            <div className="v3-section-head v3-section-head--center">
              <span className="ing-eyebrow">Tu siguiente paso formativo</span>
              <h2>
                Consolidar tus bases marca la diferencia <span className="ing-emerald-grad">al momento de operar.</span>
              </h2>
            </div>

            <div className="v3-roads-grid">
              <div className="v3-road-card">
                <span className="ing-badge-rose" style={{ alignSelf: 'flex-start' }}>Escenario 01 · Improvisación</span>
                <h3>Quedarte en conceptos aislados</h3>
                <p>
                  Saber qué es un Call o un Put sin integrar lectura de griegas, probabilidad ni reglas de riesgo definido suele traducirse en ejecuciones intuitivas y resultados inconsistentes.
                </p>
              </div>

              <div className="v3-road-card v3-road-card--pro">
                <span className="ing-badge-emerald" style={{ alignSelf: 'flex-start' }}>Escenario 02 · Método Ingresarios</span>
                <h3>Estructurar un método profesional por US${OFFER_V3.price}</h3>
                <p>
                  Profundizas en estrategias de flujo de caja como La Rueda y PMCC, validas tus posiciones en el simulador con IA y operas bajo un protocolo claro de gestión de capital.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
              <a href={CTA_HREF} id="cta-cierre" className="ing-btn-primary ing-btn-sheen">
                <span>Inscribirme al Seminario · US${OFFER_V3.price}</span>
                <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
              </a>
              <div className="v3-hero-trust" style={{ paddingTop: 0 }}>
                <span className="v3-trust-item">
                  <Check size={14} aria-hidden="true" />
                  <span>Acceso por 1 año</span>
                </span>
                <span className="v3-trust-item">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Garantía de 7 días</span>
                </span>
              </div>
            </div>

            <div className="v3-ps-box">
              <p style={{ margin: 0 }}>
                <b>P.D.</b>El precio de US${OFFER_V3.price} es solo durante el lanzamiento. El {OFFER_V3.raiseLabel} sube a US${OFFER_V3.nextPrice}.
              </p>
              <p style={{ margin: 0 }}>
                <b>P.P.D.</b>Si todavía no estás seguro, recuerda que tienes 7 días para pedir tu dinero de vuelta. El riesgo de probar es nuestro.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER INSTITUCIONAL (#06090D) ── */}
      <footer className="v3-footer">
        <div className="v3-container">
          <div className="v3-footer-top">
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
              <img
                src={INGRESARIOS_LOGO_URL}
                alt="Ingresarios"
                className="v3-logo-img"
                width={216}
                height={22}
                loading="lazy"
              />
              <span className="ing-badge-emerald">Seminario de Opciones Financieras · Más Allá de lo Básico</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ing-text-muted)', maxWidth: 480 }}>
              Programa de formación integral en opciones financieras con el simulador interactivo complementario Geny Options Academy.
            </p>
          </div>

          <div className="v3-footer-disc">
            <span style={{ fontFamily: 'var(--ing-font-mono)', fontSize: '0.75rem', color: 'var(--ing-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Páginas de descargo oficial:
            </span>
            <div className="v3-footer-disc-links">
              <a
                href="https://www.ingresarios.com/descargo-testimonial"
                target="_blank"
                rel="noopener noreferrer"
                className="v3-footer-disc-link"
              >
                <Info size={14} aria-hidden="true" />
                <span>Descargo de responsabilidad testimonial</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href="https://www.ingresarios.com/descargo-criptomonedas"
                target="_blank"
                rel="noopener noreferrer"
                className="v3-footer-disc-link"
              >
                <Info size={14} aria-hidden="true" />
                <span>Divulgación de riesgos para monedas digitales</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="v3-footer-bottom">
            <div className="v3-footer-legal">
              <a href="https://site.ingresarios.net/politicas-privacidad" target="_blank" rel="noopener noreferrer">
                Políticas de Privacidad
              </a>
              <span>·</span>
              <a href="https://site.ingresarios.net/terminos-de-uso-de-informacion" target="_blank" rel="noopener noreferrer">
                Términos y Condiciones
              </a>
              <span>·</span>
              <a href="https://site.ingresarios.net/politicas-tratamiento-de-datos-personales" target="_blank" rel="noopener noreferrer">
                Política y Tratamiento de Datos Personales
              </a>
            </div>
            <div>Ingresarios © {new Date().getFullYear()} · Todos los derechos reservados.</div>
          </div>
        </div>
      </footer>

      {/* ── DOCK FLOTANTE GLASS (#080F18 85% + BLUR) ── */}
      <div className={`v3-dock ing-top-beam ing-top-beam--gold${stickyOn ? ' is-on' : ''}`} aria-hidden={!stickyOn}>
        <div className="v3-dock-inner">
          <div className="v3-dock-price">
            <s>US${OFFER_V3.nextPrice}</s>
            <b>US${OFFER_V3.price}</b>
            <span className="v3-dock-caption">
              Seminario de Opciones Financieras · tarifa de lanzamiento hasta el {OFFER_V3.deadlineLabel}
            </span>
          </div>
          <a href={CTA_HREF} className="ing-btn-primary" tabIndex={stickyOn ? 0 : -1} style={{ minBlockSize: 44, paddingBlock: '0.6rem' }}>
            <span>Inscribirme</span>
            <ArrowRight size={15} className="ing-btn-arrow" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* ── MODAL INSTITUCIONAL PARA AMPLIAR EL SIMULADOR ── */}
      {simModalOpen && (
        <div
          className="v3-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="v3-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSimModalOpen(false);
          }}
        >
          <div className="v3-modal-card">
            <div className="v3-modal-head">
              <div>
                <span className="ing-badge-emerald" style={{ marginBottom: '0.35rem' }}>Vista ampliada · Simulador</span>
                <h3 id="v3-modal-title" style={{ margin: 0, fontSize: '1.125rem' }}>
                  Simulador de Opciones Ingresarios · Cadena, Payoff y Coach IA
                </h3>
              </div>
              <button
                type="button"
                className="v3-modal-close"
                aria-label="Cerrar vista ampliada"
                onClick={() => setSimModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="v3-modal-body">
              <img
                src="/simulador-real.jpeg"
                alt="Pantalla real ampliada del Simulador de Opciones Ingresarios"
                width={1728}
                height={876}
              />
            </div>
          </div>
        </div>
      )}

      <WhatsAppSupportBubble liftForSticky={stickyOn} />
    </div>
  );
};

export default SalesPageV3;
