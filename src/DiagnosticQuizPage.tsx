import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gauge,
  Monitor,
  Play,
  ShieldCheck,
} from './IngIcons';
import './ingresariosTheme.css';
import './quiz.css';
import WhatsAppSupportBubble, { WHATSAPP_OFFICIAL_BASE } from './WhatsAppSupportBubble';
import {
  CHECKOUT_URL,
  COUNTRY_CODES,
  GHL_WEBHOOK_URL,
  PREVIEW_ANSWERS,
  QUIZ_OFFER,
  QUIZ_QUESTIONS,
  QuizAnswersMap,
  evaluateQuiz,
  getAttributionParams,
  pushDataLayerEvent,
  resolveAbVariant,
} from './quizData';

type FlowStep = 'intro' | 'questions' | 'gate' | 'result';
type RevealAct = 0 | 1 | 2 | 3;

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
} {
  if (typeof window === 'undefined') {
    return { initialStep: 'intro', initialRevealStep: 0, initialAnswers: {}, initialName: '' };
  }
  const params = new URLSearchParams(window.location.search.toLowerCase());
  if (params.get('preview') === 'result') {
    const tier = params.get('tier') || '2';
    const rawStep = Number(params.get('step'));
    const validReveal: RevealAct =
      rawStep >= 1 && rawStep <= 4 ? ((rawStep - 1) as RevealAct) : 0;
    return {
      initialStep: 'result',
      initialRevealStep: validReveal,
      initialAnswers: PREVIEW_ANSWERS[tier] || PREVIEW_ANSWERS['2'],
      initialName: 'Carlos',
    };
  }
  return { initialStep: 'intro', initialRevealStep: 0, initialAnswers: {}, initialName: '' };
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
    if (step === 'intro') return 0;
    if (step === 'questions') {
      return Math.round(((questionIdx + 1) / QUIZ_QUESTIONS.length) * 85);
    }
    if (step === 'gate') return 95;
    return 100;
  }, [step, questionIdx]);

  const handleStartQuiz = () => {
    pushDataLayerEvent('quiz_start', {
      ab_variant: abResolution.variant.key,
      ab_headline: abResolution.variant.headline,
    });
    setStep('questions');
    setQuestionIdx(0);
  };

  const handleSelectOption = (optionId: string) => {
    const q = QUIZ_QUESTIONS[questionIdx];
    const nextAnswers = { ...answers, [q.id]: optionId };
    setAnswers(nextAnswers);

    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }

    autoAdvanceTimerRef.current = window.setTimeout(() => {
      if (questionIdx < QUIZ_QUESTIONS.length - 1) {
        setQuestionIdx((prev) => prev + 1);
      } else {
        const evalNow = evaluateQuiz(nextAnswers);
        pushDataLayerEvent('quiz_questions_completed', {
          ab_variant: abResolution.variant.key,
          quiz_score: evalNow.score,
          quiz_level: evalNow.levelKey,
        });
        setStep('gate');
      }
    }, 220);
  };

  const handlePrevQuestion = () => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    if (questionIdx > 0) {
      setQuestionIdx((prev) => prev - 1);
    } else {
      setStep('intro');
    }
  };

  const handleNextQuestion = () => {
    if (!answers[currentQuestion.id]) return;
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
    }
    if (questionIdx < QUIZ_QUESTIONS.length - 1) {
      setQuestionIdx((prev) => prev + 1);
    } else {
      setStep('gate');
    }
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
            {step === 'intro' && 'Diagnóstico · 2 min'}
            {step === 'questions' && `Pregunta ${questionIdx + 1} / ${QUIZ_QUESTIONS.length}`}
            {step === 'gate' && 'Paso final'}
            {step === 'result' && `Resultado · ${revealStep + 1} / 4`}
          </div>
        </div>
      </header>

      <main className="qz-main">
        {/* ── PASO 1: PANTALLA INICIAL CON TEST A/B DE TÍTULO ── */}
        {step === 'intro' && (
          <section className="qz-stage">
            <div className="qz-container qz-narrow">
              <div className="qz-card ing-top-beam qz-intro-card">
                <div className="qz-card-meta-bar">
                  <span className="ing-eyebrow ing-eyebrow--start">
                    Evaluación práctica de opciones
                  </span>
                  <span className="ing-badge-emerald">Test de nivel</span>
                </div>
                <h1>{abResolution.variant.headline}</h1>
                <p className="qz-lead">{abResolution.variant.subhead}</p>

                <ul className="qz-intro-points">
                  <li>
                    <span className="qz-point-icon" aria-hidden="true">
                      <Clock size={18} />
                    </span>
                    <span>7 preguntas rápidas basadas en escenarios reales de mercado (menos de 2 minutos).</span>
                  </li>
                  <li>
                    <span className="qz-point-icon" aria-hidden="true">
                      <Gauge size={18} />
                    </span>
                    <span>Recibes tu puntuación sobre 100 y qué ajustan los traders antes de comprometer capital.</span>
                  </li>
                  <li>
                    <span className="qz-point-icon" aria-hidden="true">
                      <Check size={18} />
                    </span>
                    <span>Ruta recomendada al instante según tu experiencia actual en Call, Put y estrategias.</span>
                  </li>
                </ul>

                <div className="qz-intro-cta">
                  <button
                    type="button"
                    className="ing-btn-primary ing-btn-sheen qz-btn-full"
                    id="qz-btn-start"
                    onClick={handleStartQuiz}
                  >
                    <span>Comenzar diagnóstico</span>
                    <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                  </button>
                  <p className="qz-footnote">Sin costo · Resultado inmediato al finalizar las 7 preguntas</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── PASO 2: PREGUNTAS 1 A 7 ── */}
        {step === 'questions' && (
          <section className="qz-stage">
            <div className="qz-container qz-narrow">
              <div className="qz-progress-wrap">
                <div className="qz-progress-labels">
                  <span>{currentQuestion.category}</span>
                  <span>
                    Pregunta {questionIdx + 1} de {QUIZ_QUESTIONS.length} ({progressPct}%)
                  </span>
                </div>
                <progress
                  className="qz-progress"
                  value={progressPct}
                  max={100}
                  aria-label={`Progreso del diagnóstico: ${progressPct}%`}
                />
              </div>

              <div className="qz-card qz-question-card">
                {currentQuestion.scenario && (
                  <div className="qz-scenario-strip">
                    <span className="qz-scenario-badge">{currentQuestion.scenario.badge}</span>
                    <div className="qz-scenario-metrics">
                      <span>{currentQuestion.scenario.metricLeft}</span>
                      <span className="qz-scenario-right">{currentQuestion.scenario.metricRight}</span>
                    </div>
                  </div>
                )}

                <h2 ref={stepHeadingRef} tabIndex={-1} className="qz-question-title">
                  {currentQuestion.prompt}
                </h2>

                <fieldset className="qz-options-fieldset">
                  <legend className="visually-hidden">{currentQuestion.prompt}</legend>
                  <div className="qz-options-list">
                    {currentQuestion.options.map((opt, idx) => {
                      const isChecked = answers[currentQuestion.id] === opt.id;
                      const letter = String.fromCharCode(65 + idx);
                      return (
                        <label
                          key={opt.id}
                          className={`qz-option-tile${isChecked ? ' is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name={`question-${currentQuestion.id}`}
                            value={opt.id}
                            checked={isChecked}
                            onChange={() => handleSelectOption(opt.id)}
                          />
                          <span className="qz-option-key" aria-hidden="true">
                            {letter}
                          </span>
                          <span className="qz-option-text">{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="qz-question-nav">
                  <button
                    type="button"
                    className="ing-btn-secondary"
                    onClick={handlePrevQuestion}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>{questionIdx === 0 ? 'Volver' : 'Anterior'}</span>
                  </button>

                  {answers[currentQuestion.id] && (
                    <button
                      type="button"
                      className="ing-btn-primary"
                      onClick={handleNextQuestion}
                    >
                      <span>{questionIdx < QUIZ_QUESTIONS.length - 1 ? 'Siguiente' : 'Continuar'}</span>
                      <ArrowRight size={16} className="ing-btn-arrow" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── PASO 3: COMPUERTA DE CAPTURA DE LEAD PARA VER RESULTADO ── */}
        {step === 'gate' && (
          <section className="qz-stage">
            <div className="qz-container qz-narrow">
              <div className="qz-progress-wrap">
                <div className="qz-progress-labels">
                  <span>Evaluación completada</span>
                  <span>95% · Último paso</span>
                </div>
                <progress
                  className="qz-progress"
                  value={95}
                  max={100}
                  aria-label="Progreso del diagnóstico: 95%"
                />
              </div>

              <div className="qz-card ing-top-beam qz-gate-card">
                <div className="qz-card-meta-bar">
                  <span className="ing-eyebrow ing-eyebrow--start">Tu diagnóstico y puntuación están listos</span>
                  <span className="ing-badge-emerald">Paso final</span>
                </div>
                <h2 ref={stepHeadingRef} tabIndex={-1} className="qz-gate-title">
                  ¿A dónde te enviamos tu puntaje y recomendación?
                </h2>
                <p className="qz-gate-sub">
                  Ingresa tus datos para desbloquear ahora mismo tu puntuación sobre 100, el detalle de tus respuestas y el siguiente paso recomendado para tu nivel.
                </p>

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
                    <span id="qz-email-hint" className="qz-hint">
                      Formato: tu@correo.com
                    </span>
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
                      placeholder="andres@correo.com"
                      value={lead.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(touched.email && errors.email)}
                      aria-describedby={
                        touched.email && errors.email ? 'qz-email-hint qz-email-error' : 'qz-email-hint'
                      }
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
                      Número de WhatsApp <span aria-hidden="true">*</span>
                    </label>
                    <span id="qz-phone-hint" className="qz-hint">
                      Selecciona tu país e ingresa tu número sin el código de país.
                    </span>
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
                        aria-describedby={
                          touched.phone && errors.phone ? 'qz-phone-hint qz-phone-error' : 'qz-phone-hint'
                        }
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
                      {isSubmitting ? 'Calculando tu diagnóstico…' : 'Ver mi puntuación y diagnóstico'}
                    </span>
                    {!isSubmitting && (
                      <ArrowRight size={17} className="ing-btn-arrow" aria-hidden="true" />
                    )}
                  </button>

                  <p className="qz-privacy-note">
                    Tus datos están protegidos bajo la política de privacidad de Ingresarios. Cero spam.
                  </p>
                </form>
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

      <WhatsAppSupportBubble message="Hola equipo de Ingresarios, acabo de hacer el diagnóstico de nivel en opciones financieras y tengo una consulta." />
    </div>
  );
};

export default DiagnosticQuizPage;
