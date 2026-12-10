import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart2,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  ExternalLink,
  Gauge,
  Layers,
  Lock,
  Monitor,
  Play,
  ShieldCheck,
  Sliders,
  TrendingUp,
  Users,
  Zap,
} from './IngIcons';
import './ingresariosTheme.css';
import './quiz.css';
import { WHATSAPP_OFFICIAL_BASE } from './WhatsAppSupportBubble';
import {
  CHECKOUT_URL,
  COUNTRY_CODES,
  GHL_WEBHOOK_URL,
  PREVIEW_ANSWERS,
  QUIZ_OFFER,
  QUIZ_QUESTIONS,
  QuizAnswersMap,
  QuizIconKey,
  VisualScenarioType,
  evaluateQuiz,
  getAttributionParams,
  getInterlude2Copy,
  pushDataLayerEvent,
  resolveAbVariant,
} from './quizData';

type FlowStep = 'intro' | 'questions' | 'interlude' | 'analyzing' | 'gate' | 'result';
type RevealAct = 0 | 1 | 2 | 3;

const ANALYZING_CHECKS = [
  'Evaluando lectura de Griegas, Theta y volatilidad',
  'Validando protocolo de pérdida máxima pre-clic',
  'Calculando puntaje por pilar estratégico (0–100)',
  'Preparando tu hoja de ruta recomendada',
];

function renderOptionIcon(iconKey?: QuizIconKey) {
  switch (iconKey) {
    case 'compass':
      return <Compass size={19} />;
    case 'layers':
      return <Layers size={19} />;
    case 'trending':
      return <TrendingUp size={19} />;
    case 'sliders':
      return <Sliders size={19} />;
    case 'crosshair':
      return <Crosshair size={19} />;
    case 'shield':
      return <ShieldCheck size={19} />;
    case 'clock':
      return <Clock size={19} />;
    case 'chart':
      return <BarChart2 size={19} />;
    case 'play':
      return <Play size={19} />;
    case 'monitor':
      return <Monitor size={19} />;
    case 'zap':
      return <Zap size={19} />;
    case 'check':
    default:
      return <Check size={19} />;
  }
}

const ScenarioVisual: React.FC<{ type: VisualScenarioType }> = ({ type }) => {
  if (type === 'theta_paradox') {
    return (
      <div className="qz-visual-scenario qz-vs-split" aria-hidden="true">
        <div className="qz-vs-box is-emerald">
          <span className="qz-vs-kicker">Subyacente</span>
          <b className="qz-vs-val">+1.8% ↑</b>
          <svg viewBox="0 0 120 32" className="qz-vs-spark">
            <path d="M2,28 L28,22 L54,24 L82,12 L118,4" fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
        <div className="qz-vs-box is-rose">
          <span className="qz-vs-kicker">Contrato Call</span>
          <b className="qz-vs-val">-14.0% ↓</b>
          <svg viewBox="0 0 120 32" className="qz-vs-spark">
            <path d="M2,5 L32,14 L64,20 L92,26 L118,29" fill="none" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    );
  }
  if (type === 'risk_checklist') {
    return (
      <div className="qz-visual-scenario qz-vs-trio" aria-hidden="true">
        <div className="qz-vs-pill">
          <span>Dato 01</span>
          <b>Riesgo máx.</b>
        </div>
        <div className="qz-vs-pill">
          <span>Dato 02</span>
          <b>Equilibrio</b>
        </div>
        <div className="qz-vs-pill">
          <span>Dato 03</span>
          <b>Escenario lateral</b>
        </div>
      </div>
    );
  }
  if (type === 'lateral_theta') {
    return (
      <div className="qz-visual-scenario qz-vs-split" aria-hidden="true">
        <div className="qz-vs-box">
          <span className="qz-vs-kicker">Precio acción</span>
          <b className="qz-vs-val is-muted">Lateral · 3 sem</b>
          <svg viewBox="0 0 120 26" className="qz-vs-spark">
            <line x1="2" y1="6" x2="118" y2="6" stroke="#233246" strokeDasharray="3 3" />
            <path d="M2,13 L26,11 L52,15 L78,12 L118,14" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="2" y1="20" x2="118" y2="20" stroke="#233246" strokeDasharray="3 3" />
          </svg>
        </div>
        <div className="qz-vs-box is-gold">
          <span className="qz-vs-kicker">Reloj (Theta)</span>
          <b className="qz-vs-val">Corre cada día</b>
          <span className="qz-vs-subnote">¿Trabaja a tu favor o en contra?</span>
        </div>
      </div>
    );
  }
  return (
    <div className="qz-visual-scenario qz-vs-bars" aria-hidden="true">
      <div className="qz-vs-bar-row">
        <div className="qz-vs-bar-meta">
          <span>100 acciones directas</span>
          <span>100% capital</span>
        </div>
        <div className="qz-vs-bar-track">
          <div className="qz-vs-bar-fill is-dim" style={{ inlineSize: '100%' }} />
        </div>
      </div>
      <div className="qz-vs-bar-row">
        <div className="qz-vs-bar-meta">
          <span>Estructura con LEAPS</span>
          <span className="is-emerald">&lt; 50% colateral</span>
        </div>
        <div className="qz-vs-bar-track">
          <div className="qz-vs-bar-fill is-emerald" style={{ inlineSize: '46%' }} />
        </div>
      </div>
    </div>
  );
};

const REVEAL_TIMELINE_STEPS: { step: number; label: string }[] = [
  { step: 1, label: 'Tu puntaje' },
  { step: 2, label: 'Tu punto ciego' },
  { step: 3, label: 'Tu ruta' },
  { step: 4, label: 'Tu invitación' },
];

interface LeadFormState {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  companyWebsite: string; // Honeypot
}

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
}

const WHATSAPP_TRIBU_URL =
  `${WHATSAPP_OFFICIAL_BASE}?text=` +
  encodeURIComponent(
    'Hola equipo de Ingresarios, acabo de hacer el diagnóstico de opciones y ya soy miembro activo de la Tribu; quiero consultar antes de inscribirme al seminario.'
  );

function getInitialFlowAndAnswers(): {
  initialStep: FlowStep;
  initialRevealStep: RevealAct;
  initialAnswers: QuizAnswersMap;
  initialName: string;
  isAnalyzingPreview: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      initialStep: 'intro',
      initialRevealStep: 0,
      initialAnswers: {},
      initialName: '',
      isAnalyzingPreview: false,
    };
  }
  const params = new URLSearchParams(window.location.search.toLowerCase());
  const preview = params.get('preview');
  const tier = params.get('tier') || '2';
  const mockAnswers = PREVIEW_ANSWERS[tier] || PREVIEW_ANSWERS['2'];

  if (preview === 'result') {
    const rawStep = Number(params.get('step'));
    const validReveal: RevealAct =
      rawStep >= 1 && rawStep <= 4 ? ((rawStep - 1) as RevealAct) : 0;
    return {
      initialStep: 'result',
      initialRevealStep: validReveal,
      initialAnswers: mockAnswers,
      initialName: 'Carlos',
      isAnalyzingPreview: false,
    };
  }
  if (preview === 'interlude' || preview === 'interlude1' || preview === 'interlude2') {
    return {
      initialStep: 'interlude',
      initialRevealStep: 0,
      initialAnswers: mockAnswers,
      initialName: '',
      isAnalyzingPreview: false,
    };
  }
  if (preview === 'gate' || preview === 'analyzing') {
    return {
      initialStep: preview,
      initialRevealStep: 0,
      initialAnswers: mockAnswers,
      initialName: '',
      isAnalyzingPreview: preview === 'analyzing',
    };
  }
  return {
    initialStep: 'intro',
    initialRevealStep: 0,
    initialAnswers: {},
    initialName: '',
    isAnalyzingPreview: false,
  };
}

function validateField(field: keyof FieldErrors, state: LeadFormState): string | undefined {
  if (field === 'name') {
    const clean = state.name.trim();
    if (!clean) return 'Escribe tu nombre completo para ver tu diagnóstico.';
    if (clean.length < 2) return 'Ingresa al menos 2 caracteres en tu nombre.';
    return undefined;
  }
  if (field === 'email') {
    const clean = state.email.trim();
    if (!clean) return 'Escribe tu correo electrónico para enviarte tu resultado.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      return 'Ingresa un correo válido con el formato nombre@ejemplo.com.';
    }
    return undefined;
  }
  if (field === 'phone') {
    const digits = state.phone.replace(/\D/g, '');
    if (!digits) return 'Escribe tu número de WhatsApp.';
    if (digits.length < 7 || digits.length > 15) {
      return 'Ingresa un número de WhatsApp válido (entre 7 y 15 dígitos).';
    }
    return undefined;
  }
  return undefined;
}

export const DiagnosticQuizPage: React.FC = () => {
  const abResolution = useMemo(() => resolveAbVariant(), []);
  const boot = useMemo(() => getInitialFlowAndAnswers(), []);

  const [step, setStep] = useState<FlowStep>(boot.initialStep);
  const [revealStep, setRevealStep] = useState<RevealAct>(boot.initialRevealStep);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<QuizAnswersMap>(boot.initialAnswers);
  const [lead, setLead] = useState<LeadFormState>({
    name: boot.initialName,
    email: '',
    countryCode: '+57',
    phone: '',
    companyWebsite: '',
  });
  const [touched, setTouched] = useState<Record<keyof FieldErrors, boolean>>({
    name: false,
    email: false,
    phone: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [analyzeStage, setAnalyzeStage] = useState<number>(boot.isAnalyzingPreview ? 4 : 0);

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const evaluation = useMemo(() => evaluateQuiz(answers), [answers]);
  const currentQuestion = QUIZ_QUESTIONS[questionIdx];

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.classList.add('ing-theme-active');
    document.documentElement.classList.add('ing-theme-html');
    document.body.style.backgroundColor = '#06090D';

    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    pushDataLayerEvent('quiz_view', {
      ab_variant: abResolution.variant.key,
      ab_source: abResolution.source,
    });

    return () => {
      document.body.classList.remove('ing-theme-active');
      document.documentElement.classList.remove('ing-theme-html');
      document.body.style.backgroundColor = prevBg;
      window.removeEventListener('scroll', onScroll);
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, [abResolution]);

  // Mueve el foco al encabezado al cambiar de paso o pregunta para mantener accesibilidad en un flujo multipaso
  useEffect(() => {
    if (step === 'intro') return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const frame = window.requestAnimationFrame(() => {
      stepHeadingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [step, questionIdx, revealStep]);

  // Secuencia animada de cálculo antes del gate (con soporte para prefers-reduced-motion y preview estático)
  useEffect(() => {
    if (step !== 'analyzing') return;
    if (boot.isAnalyzingPreview) {
      setAnalyzeStage(4);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setAnalyzeStage(4);
      const t = window.setTimeout(() => setStep('gate'), 600);
      return () => window.clearTimeout(t);
    }
    setAnalyzeStage(0);
    const timers = [
      window.setTimeout(() => setAnalyzeStage(1), 280),
      window.setTimeout(() => setAnalyzeStage(2), 580),
      window.setTimeout(() => setAnalyzeStage(3), 880),
      window.setTimeout(() => setAnalyzeStage(4), 1180),
      window.setTimeout(() => setStep('gate'), 1600),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [step, boot.isAnalyzingPreview]);

  const goToRevealStep = (next: RevealAct) => {
    setRevealStep(next);
    pushDataLayerEvent('quiz_reveal_step', {
      ab_variant: abResolution.variant.key,
      quiz_score: evaluation.score,
      quiz_level: evaluation.levelKey,
      reveal_step: next + 1,
    });
  };

  const progressPct = useMemo(() => {
    if (step === 'intro') return 10;
    if (step === 'questions') {
      return Math.round(((questionIdx + 1) / QUIZ_QUESTIONS.length) * 82);
    }
    if (step === 'interlude') return 56;
    if (step === 'analyzing') return 92;
    if (step === 'gate') return 96;
    return 100;
  }, [step, questionIdx]);

  const handleSelectIntroExperience = (optionId: string) => {
    const nextAnswers = { ...answers, experience: optionId };
    setAnswers(nextAnswers);
    pushDataLayerEvent('quiz_start', {
      ab_variant: abResolution.variant.key,
      ab_headline: abResolution.variant.headline,
      experience_choice: optionId,
    });

    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      setQuestionIdx(1);
      setStep('questions');
    }, 180);
  };

  const advanceFromQuestion = (idx: number, nextAnswers: QuizAnswersMap) => {
    if (idx === 3) {
      setStep('interlude');
      return;
    }
    if (idx < QUIZ_QUESTIONS.length - 1) {
      setQuestionIdx(idx + 1);
      return;
    }
    const evalNow = evaluateQuiz(nextAnswers);
    pushDataLayerEvent('quiz_questions_completed', {
      ab_variant: abResolution.variant.key,
      quiz_score: evalNow.score,
      quiz_level: evalNow.levelKey,
    });
    setStep('analyzing');
  };

  const handleSelectOption = (optionId: string) => {
    const q = QUIZ_QUESTIONS[questionIdx];
    const nextAnswers = { ...answers, [q.id]: optionId };
    setAnswers(nextAnswers);

    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }

    autoAdvanceTimerRef.current = window.setTimeout(() => {
      advanceFromQuestion(questionIdx, nextAnswers);
    }, 220);
  };

  const handlePrevQuestion = () => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    if (questionIdx <= 1) {
      setStep('intro');
    } else {
      setQuestionIdx((prev) => prev - 1);
    }
  };

  const handleNextQuestion = () => {
    if (!answers[currentQuestion.id]) return;
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    advanceFromQuestion(questionIdx, answers);
  };

  const handleFieldChange = (field: keyof LeadFormState, value: string) => {
    const nextState = { ...lead, [field]: value };
    setLead(nextState);

    if (field === 'name' || field === 'email' || field === 'phone') {
      if (errors[field]) {
        const maybeErr = validateField(field, nextState);
        setErrors((prev) => ({ ...prev, [field]: maybeErr }));
      }
    }
  };

  const handleFieldBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, lead);
    setErrors((prev) => ({ ...prev, [field]: err }));
    if (err) {
      setLiveStatus(err);
    } else {
      setLiveStatus('');
    }
  };

  const dispatchGhlWebhook = async (payload: Record<string, unknown>) => {
    if (!GHL_WEBHOOK_URL) return;
    const body = JSON.stringify(payload);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3800);

    try {
      const response = await fetch(GHL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: controller.signal,
        keepalive: true,
      });
      window.clearTimeout(timer);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch {
      window.clearTimeout(timer);
      try {
        await fetch(GHL_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body,
          keepalive: true,
        });
      } catch {
        // Nunca bloquear la entrega del diagnóstico al usuario si hay bloqueo local de red
      }
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Honeypot anti-spam
    if (lead.companyWebsite.trim().length > 0) {
      setStep('result');
      return;
    }

    const nextErrors: FieldErrors = {
      name: validateField('name', lead),
      email: validateField('email', lead),
      phone: validateField('phone', lead),
    };

    setTouched({ name: true, email: true, phone: true });
    setErrors(nextErrors);

    if (nextErrors.name) {
      setLiveStatus(nextErrors.name);
      nameInputRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      setLiveStatus(nextErrors.email);
      emailInputRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      setLiveStatus(nextErrors.phone);
      phoneInputRef.current?.focus();
      return;
    }

    setLiveStatus('');
    setIsSubmitting(true);

    const cleanName = lead.name.trim();
    const firstName = cleanName.split(/\s+/)[0] || cleanName;
    const cleanEmail = lead.email.trim();
    const phoneDigits = lead.phone.replace(/\D/g, '');
    const fullPhone = `${lead.countryCode}${phoneDigits}`;
    const attribution = getAttributionParams();

    const payload = {
      first_name: firstName,
      name: cleanName,
      email: cleanEmail,
      phone: fullPhone,
      country_code: lead.countryCode,
      ab_variant: abResolution.variant.key,
      ab_variant_label: abResolution.variant.label,
      ab_headline: abResolution.variant.headline,
      ab_assignment_source: abResolution.source,
      quiz_score: evaluation.score,
      quiz_technical_correct: evaluation.technicalCorrect,
      quiz_level_key: evaluation.levelKey,
      quiz_level_label: evaluation.levelLabel,
      experience_level: evaluation.experienceLabel,
      main_obstacle: evaluation.mainObstacle,
      priority_goal: evaluation.priorityGoal,
      missed_topics: evaluation.missedTopics.map((m) => m.topic).join(', '),
      missed_topics_count: evaluation.missedTopics.length,
      answers_summary: evaluation.answersSummary,
      ...attribution,
      submitted_at: new Date().toISOString(),
    };

    await dispatchGhlWebhook(payload);

    pushDataLayerEvent('quiz_lead_submit', {
      ab_variant: abResolution.variant.key,
      quiz_score: evaluation.score,
      quiz_level: evaluation.levelKey,
    });
    pushDataLayerEvent('quiz_result_view', {
      ab_variant: abResolution.variant.key,
      quiz_score: evaluation.score,
      quiz_level: evaluation.levelKey,
    });

    setIsSubmitting(false);
    setRevealStep(0);
    setStep('result');
  };

  const firstDisplayName = lead.name.trim().split(/\s+/)[0];

  // Geometría del anillo circular SVG de puntuación
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - evaluation.score / 100);

  const introQuestion = QUIZ_QUESTIONS[0];
  const interlude2 = useMemo(
    () => getInterlude2Copy(answers.theta_iv, answers.defined_risk),
    [answers.theta_iv, answers.defined_risk]
  );

  return (
    <div className="ing-theme bg-tech-grid qz-page">
      <header className={`qz-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="qz-container qz-header-inner">
          <div className="qz-brand">
            <img
              src="https://www.ingresarios.com/logo-ingresarios.webp"
              alt="Ingresarios"
              width={236}
              height={24}
            />
          </div>

          <div className="qz-header-status ing-badge-neutral">
            {step === 'intro' && '1 / 7 · 2 min'}
            {step === 'questions' && `${questionIdx + 1} / ${QUIZ_QUESTIONS.length}`}
            {step === 'interlude' && 'Resumen parcial'}
            {step === 'analyzing' && 'Calculando'}
            {step === 'gate' && 'Paso final'}
            {step === 'result' && `Resultado · ${revealStep + 1} / 4`}
          </div>
        </div>
        <div
          className="qz-header-progress"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progreso del diagnóstico: ${progressPct}%`}
        >
          <div className="qz-header-progress-fill" style={{ inlineSize: `${progressPct}%` }} />
        </div>
      </header>

      <main className="qz-main">
        {/* ── PASO 1: LIENZO ABIERTO CERO-FRICCIÓN CON BOTONES TÁCTILES INMEDIATOS ── */}
        {step === 'intro' && (
          <section className="qz-open-stage">
            <div className="qz-open-head">
              <span className="ing-badge-gold">Test de opciones · 2 min</span>
              <h1>{abResolution.variant.headline}</h1>
              <p className="qz-tap-cue">
                <span>Paso 1 de 7</span> · Toca tu nivel actual para empezar:
              </p>
            </div>

            <div className="qz-choice-stack" role="group" aria-label={introQuestion.prompt}>
              {introQuestion.options.map((opt) => {
                const isChecked = answers.experience === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`qz-choice-btn${isChecked ? ' is-selected' : ''}`}
                    onClick={() => handleSelectIntroExperience(opt.id)}
                  >
                    <span className="qz-choice-icon" aria-hidden="true">
                      {renderOptionIcon(opt.iconKey)}
                    </span>
                    <span className="qz-choice-copy">
                      <strong>{opt.shortTitle || opt.label}</strong>
                      {opt.shortDesc && <small>{opt.shortDesc}</small>}
                    </span>
                    <span className="qz-choice-go" aria-hidden="true">
                      {isChecked ? <Check size={16} strokeWidth={2.6} /> : <ArrowRight size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="qz-open-foot">
              Gratis · 7 preguntas · Puntaje inmediato 0–100 · Ingresarios
            </p>
          </section>
        )}

        {/* ── PASO 2: PREGUNTAS 2 A 7 EN LIENZO ABIERTO CON BOTONES CLICKEABLES INEQUÍVOCOS ── */}
        {step === 'questions' && (
          <section className="qz-open-stage" key={currentQuestion.id}>
            <div className="qz-q-topbar">
              <button
                type="button"
                className="qz-back-pill"
                onClick={handlePrevQuestion}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>{questionIdx <= 1 ? 'Inicio' : 'Anterior'}</span>
              </button>
              <span className="ing-badge-emerald">
                {currentQuestion.category} · {questionIdx + 1}/{QUIZ_QUESTIONS.length}
              </span>
            </div>

            {currentQuestion.visualType && (
              <ScenarioVisual type={currentQuestion.visualType} />
            )}

            <h2 ref={stepHeadingRef} tabIndex={-1} className="qz-open-question">
              {currentQuestion.prompt}
            </h2>

            <p className="qz-tap-cue">Toca una opción para continuar:</p>

            <div className="qz-choice-stack" role="group" aria-label={currentQuestion.prompt}>
              {currentQuestion.options.map((opt, idx) => {
                const isChecked = answers[currentQuestion.id] === opt.id;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`qz-choice-btn${isChecked ? ' is-selected' : ''}`}
                    onClick={() => handleSelectOption(opt.id)}
                  >
                    <span className="qz-choice-key" aria-hidden="true">
                      {opt.iconKey ? renderOptionIcon(opt.iconKey) : letter}
                    </span>
                    <span className="qz-choice-copy">
                      <strong>{opt.shortTitle || opt.label}</strong>
                      {opt.shortDesc && <small>{opt.shortDesc}</small>}
                    </span>
                    <span className="qz-choice-go" aria-hidden="true">
                      {isChecked ? <Check size={16} strokeWidth={2.6} /> : <ArrowRight size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {answers[currentQuestion.id] && (
              <div className="qz-open-next-row">
                <button
                  type="button"
                  className="ing-btn-primary qz-btn-full"
                  onClick={handleNextQuestion}
                >
                  <span>{questionIdx < QUIZ_QUESTIONS.length - 1 ? 'Continuar' : 'Calcular mi puntaje'}</span>
                  <ArrowRight size={16} className="ing-btn-arrow" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* ── INTERLUDIO ÚNICO A MITAD DEL QUIZ (TRAS PREGUNTA 4) ── */}
        {step === 'interlude' && (
          <section className="qz-open-stage">
            <div className="qz-card ing-top-beam qz-interlude-card">
              <div className="qz-card-meta-bar">
                <span className="ing-eyebrow ing-eyebrow--start">{interlude2.badge}</span>
                <span className="ing-badge-emerald">4 / 7 completadas</span>
              </div>

              <div className="qz-interlude-host">
                <img
                  src="/juan-mentor.png"
                  alt="Juan Fernando Villegas, fundador de Ingresarios"
                  className="qz-interlude-avatar"
                  width={56}
                  height={56}
                />
                <h2 ref={stepHeadingRef} tabIndex={-1}>
                  {interlude2.headline}
                </h2>
              </div>

              <p className="qz-interlude-body">{interlude2.body}</p>
              <p className="qz-interlude-note">{interlude2.highlight}</p>

              <div className="qz-question-nav">
                <button
                  type="button"
                  className="ing-btn-secondary"
                  onClick={() => {
                    setQuestionIdx(3);
                    setStep('questions');
                  }}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  className="ing-btn-primary ing-btn-sheen"
                  id="qz-interlude-next"
                  onClick={() => {
                    setQuestionIdx(4);
                    setStep('questions');
                  }}
                >
                  <span>Últimas 3 preguntas</span>
                  <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ── PANTALLA DE ANÁLISIS ANIMADA (HEYFLOW / NOOM / PROSE) ── */}
        {step === 'analyzing' && (
          <section className="qz-stage">
            <div className="qz-container qz-narrow">
              <div className="qz-card ing-top-beam qz-analyzing-card">
                <div className="qz-card-meta-bar">
                  <span className="ing-eyebrow ing-eyebrow--start">Procesando respuestas</span>
                  <span className="ing-badge-emerald">Calculando scorecard</span>
                </div>

                <h2 ref={stepHeadingRef} tabIndex={-1} className="qz-analyzing-title">
                  Calibrando tu perfil y puntuación en opciones…
                </h2>

                <div className="qz-analyzing-progress">
                  <div
                    className="qz-analyzing-fill"
                    style={{ inlineSize: `${Math.min(100, analyzeStage * 25)}%` }}
                  />
                </div>

                <ul className="qz-analyzing-list">
                  {ANALYZING_CHECKS.map((label, idx) => {
                    const done = analyzeStage > idx;
                    return (
                      <li key={label} className={done ? 'is-done' : ''}>
                        <span className="qz-analyzing-icon" aria-hidden="true">
                          {done ? <CheckCircle2 size={17} /> : <Clock size={17} />}
                        </span>
                        <span>{label}</span>
                      </li>
                    );
                  })}
                </ul>

                {boot.isAnalyzingPreview && (
                  <button
                    type="button"
                    className="ing-btn-primary qz-btn-full"
                    onClick={() => setStep('gate')}
                  >
                    <span>Continuar al desbloqueo</span>
                    <ArrowRight size={16} className="ing-btn-arrow" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── PASO 3: GATE VALUE-FIRST (GRÁFICO + RESULTADO BORROSO VISIBLE ARRIBA DEL PLIEGUE) ── */}
        {step === 'gate' && (
          <section className="qz-gate-stage">
            <div className="qz-container qz-gate-container">
              <div className="qz-gate-layout">
                {/* Preview borroso del gráfico y resultado real */}
                <aside className="qz-card qz-preview-locked" aria-label="Vista previa difuminada de tu resultado">
                  <div className="qz-blur-stage">
                    <div className="qz-blurred-card" aria-hidden="true">
                      <div className="qz-blur-top">
                        <div className="qz-blur-ring-wrap">
                          <svg viewBox="0 0 140 140" className="qz-blur-ring-svg">
                            <circle cx="70" cy="70" r={ringRadius} className="qz-ring-bg" />
                            <circle
                              cx="70"
                              cy="70"
                              r={ringRadius}
                              className="qz-ring-fill"
                              strokeDasharray={ringCircumference}
                              strokeDashoffset={ringOffset}
                            />
                          </svg>
                          <div className="qz-blur-ring-val">
                            <b>{evaluation.score}</b>
                            <span>/100</span>
                          </div>
                        </div>

                        <div className="qz-blur-summary">
                          <span className="qz-blur-level-pill">Nivel · {evaluation.levelLabel}</span>
                          <div className="qz-blur-title">{evaluation.positiveHeadline}</div>
                          <svg viewBox="0 0 220 42" className="qz-blur-trend">
                            <defs>
                              <linearGradient id="qzBlurGrad" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#D6A84E" />
                                <stop offset="100%" stopColor="#22C55E" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M4,34 C44,32 76,24 114,20 C148,16 178,10 216,4"
                              fill="none"
                              stroke="url(#qzBlurGrad)"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            <circle cx="136" cy="17" r="5" fill="#4ADE80" />
                          </svg>
                        </div>
                      </div>

                      <div className="qz-blur-pillars">
                        {evaluation.pillars.map((p) => (
                          <div key={p.id} className={`qz-blur-pillar is-${p.status}`}>
                            <div className="qz-blur-pillar-head">
                              <span>{p.label}</span>
                              <b>{p.scorePct}%</b>
                            </div>
                            <div className="qz-blur-track">
                              <div className="qz-blur-fill" style={{ inlineSize: `${p.scorePct}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="qz-lock-pill">
                      <span className="qz-lock-pill-icon" aria-hidden="true">
                        <Lock size={14} />
                      </span>
                      <span>
                        Resultado listo · <b>{Math.max(1, evaluation.displayInsights.length)} puntos ciegos</b>
                      </span>
                    </div>
                  </div>
                </aside>

                <div className="qz-card ing-top-beam qz-gate-card">
                  <div className="qz-gate-head">
                    <span className="ing-badge-emerald">96% · Paso final</span>
                    <h2 ref={stepHeadingRef} tabIndex={-1} className="qz-gate-title">
                      Desbloquea tu puntaje y diagnóstico
                    </h2>
                    <p className="qz-gate-sub">
                      Ingresa tus datos para ver tu gráfico completo al instante:
                    </p>
                  </div>

                  <form noValidate onSubmit={handleLeadSubmit} className="qz-form">
                    {/* Región viva única para lectores de pantalla */}
                    <div className="visually-hidden" aria-live="polite">
                      {liveStatus}
                    </div>

                    {/* Honeypot anti-bots */}
                    <div className="visually-hidden" aria-hidden="true">
                      <label htmlFor="qz-website">Sitio web</label>
                      <input
                        id="qz-website"
                        name="companyWebsite"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={lead.companyWebsite}
                        onChange={(e) => handleFieldChange('companyWebsite', e.target.value)}
                      />
                    </div>

                    <div className="qz-field">
                      <label htmlFor="qz-name">
                        Nombre completo <span aria-hidden="true">*</span>
                      </label>
                      <input
                        ref={nameInputRef}
                        id="qz-name"
                        name="name"
                        type="text"
                        required
                        minLength={2}
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="Ej. Andrés Morales"
                        value={lead.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        onBlur={() => handleFieldBlur('name')}
                        aria-invalid={Boolean(touched.name && errors.name)}
                        aria-describedby={touched.name && errors.name ? 'qz-name-error' : undefined}
                        className={touched.name && errors.name ? 'is-invalid' : undefined}
                      />
                      {touched.name && errors.name && (
                        <div id="qz-name-error" className="qz-error-msg">
                          <span role="img" aria-label="Error">!</span>
                          <span>{errors.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="qz-field">
                      <label htmlFor="qz-email">
                        Correo electrónico <span aria-hidden="true">*</span>
                      </label>
                      <input
                        ref={emailInputRef}
                        id="qz-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="tu@correo.com"
                        value={lead.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        onBlur={() => handleFieldBlur('email')}
                        aria-invalid={Boolean(touched.email && errors.email)}
                        aria-describedby={touched.email && errors.email ? 'qz-email-error' : undefined}
                        className={touched.email && errors.email ? 'is-invalid' : undefined}
                      />
                      {touched.email && errors.email && (
                        <div id="qz-email-error" className="qz-error-msg">
                          <span role="img" aria-label="Error">!</span>
                          <span>{errors.email}</span>
                        </div>
                      )}
                    </div>

                    <div className="qz-field">
                      <label htmlFor="qz-phone">
                        WhatsApp <span aria-hidden="true">*</span>
                      </label>
                      <div className="qz-phone-row">
                        <select
                          id="qz-country"
                          name="countryCode"
                          aria-label="Código de país"
                          value={lead.countryCode}
                          onChange={(e) => handleFieldChange('countryCode', e.target.value)}
                        >
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <input
                          ref={phoneInputRef}
                          id="qz-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          required
                          minLength={7}
                          autoComplete="tel-national"
                          enterKeyHint="done"
                          placeholder="300 123 4567"
                          value={lead.phone}
                          onChange={(e) => handleFieldChange('phone', e.target.value)}
                          onBlur={() => handleFieldBlur('phone')}
                          aria-invalid={Boolean(touched.phone && errors.phone)}
                          aria-describedby={touched.phone && errors.phone ? 'qz-phone-error' : undefined}
                          className={touched.phone && errors.phone ? 'is-invalid' : undefined}
                        />
                      </div>
                      {touched.phone && errors.phone && (
                        <div id="qz-phone-error" className="qz-error-msg">
                          <span role="img" aria-label="Error">!</span>
                          <span>{errors.phone}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="ing-btn-primary ing-btn-sheen qz-btn-full"
                      id="qz-btn-submit-lead"
                      disabled={isSubmitting}
                    >
                      <span>
                        {isSubmitting ? 'Desbloqueando…' : 'Desbloquear mi resultado'}
                      </span>
                      {!isSubmitting && (
                        <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                      )}
                    </button>

                    <p className="qz-privacy-note">
                      Protegido bajo la política de Ingresarios · Cero spam.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── PASO 4: RESULTADO GUIADO EN 4 ACTOS PROGRESIVOS ── */}
        {step === 'result' && (
          <section className="qz-result-stage">
            <div className="qz-container qz-result-shell">
              <nav className="qz-reveal-nav" aria-label="Pasos de tu diagnóstico">
                <div className="qz-timeline-track" aria-hidden="true">
                  <div
                    className="qz-timeline-fill"
                    style={{ inlineSize: `${(revealStep / 3) * 100}%` }}
                  />
                </div>
                {REVEAL_TIMELINE_STEPS.map(({ step: stepNum, label }, idx) => {
                  const actIndex = idx as RevealAct;
                  const isActive = revealStep === actIndex;
                  const isDone = revealStep > actIndex;
                  return (
                    <button
                      key={label}
                      type="button"
                      className={`qz-timeline-node${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => goToRevealStep(actIndex)}
                    >
                      <span className="qz-timeline-dot" aria-hidden="true">
                        {isDone ? <Check size={15} strokeWidth={2.5} aria-hidden="true" /> : stepNum}
                      </span>
                      <span className="qz-timeline-label">{label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* ── ACTO 1: TU PUNTAJE Y POTENCIAL ── */}
              {revealStep === 0 && (
                <article className="qz-card qz-card--highlight ing-top-beam qz-act-card qz-act-score">
                  <div className="qz-card-meta-bar">
                    <span className="ing-eyebrow ing-eyebrow--start">Diagnóstico completado</span>
                    <span className="ing-badge-emerald">Acto 01 · Puntaje</span>
                  </div>

                  <div className="qz-act1-top">
                    <div className="qz-score-ring-wrap">
                      <svg
                        viewBox="0 0 140 140"
                        className="qz-score-svg"
                        role="img"
                        aria-label={`Puntuación: ${evaluation.score} de 100`}
                      >
                        <circle cx="70" cy="70" r={ringRadius} className="qz-ring-bg" />
                        <circle
                          cx="70"
                          cy="70"
                          r={ringRadius}
                          className="qz-ring-fill"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <div className="qz-score-number">
                        <strong>{evaluation.score}</strong>
                        <span>de 100 pts</span>
                      </div>
                    </div>

                    <div className="qz-act1-copy">
                      <span className="ing-badge-emerald" style={{ alignSelf: 'flex-start' }}>
                        Nivel · {evaluation.levelLabel}
                      </span>
                      <h2 ref={stepHeadingRef} tabIndex={-1}>
                        {firstDisplayName ? `${firstDisplayName}, ` : ''}
                        {evaluation.act1Headline}
                      </h2>
                      <p>{evaluation.act1Summary}</p>
                    </div>
                  </div>

                  {/* Barra visual de dónde estás vs el siguiente nivel */}
                  <div className="qz-spectrum" aria-label={`Posición actual: ${evaluation.score} puntos de 100`}>
                    <div className="qz-spectrum-labels">
                      <span>Inicio</span>
                      <span className="qz-spectrum-now">Tú estás aquí ({evaluation.score}/100)</span>
                      <span>Operativa con estrategia</span>
                    </div>
                    <div className="qz-spectrum-track">
                      <div
                        className="qz-spectrum-fill"
                        style={{ inlineSize: `${Math.max(12, evaluation.score)}%` }}
                      />
                      <span
                        className="qz-spectrum-marker"
                        style={{ insetInlineStart: `${Math.min(96, Math.max(8, evaluation.score))}%` }}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Desglose Scorecard por 4 Pilares (Patrón ScoreApp / Heyflow) */}
                  <div className="qz-scorecard-block">
                    <div className="qz-scorecard-head">
                      <span>Desglose por pilar operativo</span>
                      <span>Basado en tus 4 escenarios</span>
                    </div>
                    <div className="qz-pillars-grid">
                      {evaluation.pillars.map((pillar) => (
                        <div key={pillar.id} className={`qz-pillar-item is-${pillar.status}`}>
                          <div className="qz-pillar-top">
                            <strong>{pillar.label}</strong>
                            <span
                              className={
                                pillar.status === 'strong'
                                  ? 'ing-badge-emerald'
                                  : pillar.status === 'partial'
                                  ? 'ing-badge-gold'
                                  : 'ing-badge-rose'
                              }
                            >
                              {pillar.badgeLabel}
                            </span>
                          </div>
                          <div className="qz-pillar-track">
                            <div
                              className="qz-pillar-fill"
                              style={{ inlineSize: `${pillar.scorePct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="qz-act-actions qz-act-actions--single">
                    <button
                      type="button"
                      className="ing-btn-primary ing-btn-sheen qz-btn-full"
                      id="qz-act1-next"
                      onClick={() => goToRevealStep(1)}
                    >
                      <span>Descubrir qué te está frenando hoy</span>
                      <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )}

              {/* ── ACTO 2: TU PUNTO CIEGO EN LENGUAJE HUMANO ── */}
              {revealStep === 1 && (
                <article className="qz-card qz-act-card qz-act-blindspot">
                  <div className="qz-act-head">
                    <div className="qz-card-meta-bar">
                      <span className="ing-eyebrow ing-eyebrow--start">
                        Lo que revelaron tus respuestas · {evaluation.score}/100 pts
                      </span>
                      <span className="ing-badge-rose">Acto 02 · Puntos ciegos</span>
                    </div>
                    <h2 ref={stepHeadingRef} tabIndex={-1}>
                      {evaluation.act2Headline}
                    </h2>
                    <p>
                      Tu meta seleccionada (<strong>{evaluation.priorityGoal}</strong>) encaja directo con estos ajustes concretos:
                    </p>
                  </div>

                  <div className="qz-insight-list">
                    {evaluation.displayInsights.map((item, idx) => (
                      <div key={item.topic} className="qz-insight-item">
                        <span className="qz-insight-num" aria-hidden="true">
                          0{idx + 1}
                        </span>
                        <div className="qz-insight-body">
                          <h3>{item.humanTitle}</h3>
                          <p>{item.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="qz-reassurance-box">{evaluation.act2Reassurance}</p>

                  <div className="qz-act-actions">
                    <button
                      type="button"
                      className="ing-btn-secondary"
                      onClick={() => goToRevealStep(0)}
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span>Volver a mi puntaje</span>
                    </button>
                    <button
                      type="button"
                      className="ing-btn-primary ing-btn-sheen"
                      id="qz-act2-next"
                      onClick={() => goToRevealStep(2)}
                    >
                      <span>Ver cómo resolverlo esta misma semana</span>
                      <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )}

              {/* ── ACTO 3: TU HOJA DE RUTA Y EL SIMULADOR ── */}
              {revealStep === 2 && (
                <article className="qz-card qz-act-card qz-act-roadmap">
                  <div className="qz-act-head">
                    <div className="qz-card-meta-bar">
                      <span className="ing-eyebrow ing-eyebrow--start">El camino práctico para cerrar esa brecha</span>
                      <span className="ing-badge-emerald">Acto 03 · Hoja de ruta</span>
                    </div>
                    <h2 ref={stepHeadingRef} tabIndex={-1}>
                      {evaluation.act3Headline}
                    </h2>
                    <p>
                      Sin tanta carreta. Aquí se aprende haciendo con estas tres piezas conectadas en orden:
                    </p>
                  </div>

                  <div className="qz-roadmap-grid">
                    <ul className="qz-roadmap-list">
                      <li>
                        <span className="qz-point-icon" aria-hidden="true">
                          <Play size={17} />
                        </span>
                        <div>
                          <h3>Claridad sin rodeos</h3>
                          <p>
                            5 clases prácticas al grano + <strong>Manual descargable en PDF</strong> (en la sección Archivos adjuntos) para consultar siempre.
                          </p>
                        </div>
                      </li>

                      <li>
                        <span className="qz-point-icon" aria-hidden="true">
                          <Monitor size={17} />
                        </span>
                        <div>
                          <h3>Entrenamiento sin arriesgar capital</h3>
                          <p>
                            Acceso al <strong>Simulador interactivo Geny Options Academy con Coach IA</strong> para equivocarte gratis y validar estrategias antes del bróker.
                          </p>
                        </div>
                      </li>

                      <li>
                        <span className="qz-point-icon" aria-hidden="true">
                          <Check size={17} />
                        </span>
                        <div>
                          <h3>Protocolo listo para operar</h3>
                          <p>
                            <strong>Checklist pre-mercado</strong> junto a tu pantalla y <strong>guía en video</strong> para abrir y fondear tu bróker desde Latinoamérica.
                          </p>
                        </div>
                      </li>
                    </ul>

                    <div className="qz-shot-frame qz-shot-showcase">
                      <img
                        src="/simulador-real.jpeg"
                        alt="Pantalla real del Simulador de Opciones Ingresarios con cadena de opciones, gráfico de retorno y Coach IA"
                        width={1728}
                        height={876}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </div>

                  <div className="qz-act-actions">
                    <button
                      type="button"
                      className="ing-btn-secondary"
                      onClick={() => goToRevealStep(1)}
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span>Anterior</span>
                    </button>
                    <button
                      type="button"
                      className="ing-btn-primary ing-btn-sheen"
                      id="qz-act3-next"
                      onClick={() => goToRevealStep(3)}
                    >
                      <span>Ver mi invitación con precio de lanzamiento</span>
                      <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )}

              {/* ── ACTO 4: INVITACIÓN ESPECIAL CON PRECIO DE LANZAMIENTO (ACENTO DORADO) ── */}
              {revealStep === 3 && (
                <div className="qz-act4-wrap">
                  <div className="qz-card ing-top-beam ing-top-beam--gold qz-act-card qz-invite-card" id="qz-oferta">
                    <div className="qz-offer-left">
                      <div className="qz-card-meta-bar">
                        <span className="ing-eyebrow ing-eyebrow--start ing-eyebrow--gold">
                          Tu siguiente paso · Tarifa especial
                        </span>
                        <span className="ing-badge-gold">
                          <Award size={12} aria-hidden="true" />
                          <span>Lanzamiento · US${QUIZ_OFFER.price}</span>
                        </span>
                      </div>
                      <h2 ref={stepHeadingRef} tabIndex={-1}>
                        {firstDisplayName ? `${firstDisplayName}, ` : ''}
                        {evaluation.act4Headline}: Seminario de Opciones Financieras
                      </h2>
                      <p className="qz-invite-sub">
                        De los fundamentos a las estrategias · Todo el ecosistema incluido para estudiar y practicar a tu ritmo:
                      </p>
                      <ul className="qz-offer-bullets">
                        <li>
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>5 clases en video (4 horas · Acceso por 1 año)</span>
                        </li>
                        <li>
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>Manual descargable en PDF (sección Archivos adjuntos)</span>
                        </li>
                        <li>
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>Simulador Geny Options Academy + Coach Geny IA</span>
                        </li>
                        <li>
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>Bono 1: Checklist pre-mercado + Bono 2: Guía de bróker</span>
                        </li>
                      </ul>
                    </div>

                    <div className="qz-offer-right">
                      <div className="qz-price-row">
                        <span className="qz-price-old">
                          Desde el {QUIZ_OFFER.raiseLabel}: <s>US${QUIZ_OFFER.nextPrice}</s>
                        </span>
                        <div className="qz-price-now">
                          <small>US$</small>
                          <b className="ing-gold-grad">{QUIZ_OFFER.price}</b>
                        </div>
                        <p className="qz-price-sub">
                          Pago único · Sin mensualidades · Vigente hasta el {QUIZ_OFFER.deadlineLabel}
                        </p>
                      </div>

                      <a
                        href={CHECKOUT_URL}
                        className="ing-btn-primary ing-btn-sheen qz-btn-full"
                        id="qz-cta-checkout"
                        onClick={() =>
                          pushDataLayerEvent('quiz_checkout_click', {
                            ab_variant: abResolution.variant.key,
                            quiz_score: evaluation.score,
                            quiz_level: evaluation.levelKey,
                          })
                        }
                      >
                        <span>Inscribirme hoy · US${QUIZ_OFFER.price}</span>
                        <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                      </a>

                      <div className="qz-guarantee-strip">
                        <ShieldCheck size={16} aria-hidden="true" />
                        <span>
                          <strong>Garantía directa de 7 días:</strong> mira las clases, descarga el manual y prueba el simulador. Si sientes que no era lo que esperabas, te devolvemos tus US${QUIZ_OFFER.price}.
                        </span>
                      </div>

                      <p className="qz-tribu-note">
                        ¿Ya eres miembro activo de la Tribu Ingresarios?{' '}
                        <a href={WHATSAPP_TRIBU_URL} target="_blank" rel="noopener noreferrer">
                          Escríbenos antes de hacer la compra
                        </a>
                        .
                      </p>
                    </div>
                  </div>

                  {/* Respaldo compacto del mentor con texto aterrizado */}
                  <div className="qz-card qz-mentor-compact">
                    <div className="qz-mentor-photo">
                      <img
                        src="/juan-mentor.png"
                        alt="Juan Fernando Villegas, fundador de Ingresarios"
                        width={1254}
                        height={1254}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="qz-mentor-info">
                      <span className="ing-badge-emerald" style={{ alignSelf: 'flex-start' }}>
                        Mentor · Juan Fernando Villegas
                      </span>
                      <h3>Aprendizajes reales sin promesas exageradas</h3>
                      <p>
                        Este seminario reúne algunos aprendizajes de 20 años de experiencia en los mercados, en 5 clases al grano. Sin tantas vueltas, para que entiendas mejor las opciones financieras, conozcas cómo se aplican algunas estrategias y sepas qué analizar antes de tomar una decisión.
                      </p>
                    </div>
                  </div>

                  <div className="qz-act-back-row">
                    <button
                      type="button"
                      className="ing-btn-secondary"
                      onClick={() => goToRevealStep(2)}
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span>Revisar mi ruta recomendada</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="qz-footer">
        <div className="qz-container qz-footer-inner">
          <div className="qz-footer-links">
            <a href="https://www.ingresarios.com/descargo-testimonial" target="_blank" rel="noopener noreferrer">
              <span>Descargo testimonial</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a href="https://www.ingresarios.com/descargo-criptomonedas" target="_blank" rel="noopener noreferrer">
              <span>Divulgación de riesgos</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a href="https://site.ingresarios.net/politicas-privacidad" target="_blank" rel="noopener noreferrer">
              Políticas de Privacidad
            </a>
            <a href="https://site.ingresarios.net/terminos-de-uso-de-informacion" target="_blank" rel="noopener noreferrer">
              Términos y Condiciones
            </a>
          </div>
          <span>Ingresarios © {new Date().getFullYear()} · Todos los derechos reservados.</span>
        </div>
      </footer>
    </div>
  );
};

export default DiagnosticQuizPage;
