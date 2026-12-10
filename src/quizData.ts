export const GHL_WEBHOOK_URL =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_GHL_WEBHOOK_URL ||
  'https://services.leadconnectorhq.com/hooks/jTugwykceKyJlATOSvkb/webhook-trigger/379d145d-1f44-48aa-9f62-a5af9b70886c';

export const CHECKOUT_URL = 'https://whop.com/checkout/plan_TvXhMrCWobqH9';

export const QUIZ_OFFER = {
  price: 27,
  nextPrice: 47,
  deadlineLabel: '31 de diciembre',
  raiseLabel: '1 de enero',
};

export const AB_STORAGE_KEY = 'geny_diag_ab_v1';

export type AbVariantKey = 'A' | 'B' | 'C';

export interface AbVariantConfig {
  key: AbVariantKey;
  label: string;
  headline: string;
  subhead: string;
}

export const AB_VARIANTS: Record<AbVariantKey, AbVariantConfig> = {
  A: {
    key: 'A',
    label: 'Punto ciego (Call y Put vs riesgo)',
    headline: 'Ya sabes qué es un Call y un Put… pero ¿sabes leer el riesgo antes de operar?',
    subhead:
      'Responde 7 preguntas prácticas en 2 minutos, recibe tu puntuación sobre 100 y descubre el punto ciego que hoy frena tus decisiones en opciones.',
  },
  B: {
    key: 'B',
    label: 'Paradoja de Theta / IV Crush',
    headline: 'Aciertas hacia dónde va la acción y tu opción igual pierde valor. ¿Sabes por qué?',
    subhead:
      'Haz este diagnóstico rápido de 7 preguntas, mide tu nivel real en opciones financieras y descubre qué pieza clave te falta ajustar.',
  },
  C: {
    key: 'C',
    label: 'Primer paso hacia criterio estratégico',
    headline: 'Saber qué es una opción es el primer paso. Mide si ya tienes criterio para operar con estrategia',
    subhead:
      'Diagnóstico de 2 minutos para personas con bases en opciones: obtén tu puntaje sobre 100 y tu ruta recomendada.',
  },
};

export interface AbResolution {
  variant: AbVariantConfig;
  source: 'url_param' | 'stored' | 'auto_split';
}

export function resolveAbVariant(): AbResolution {
  const fallback: AbResolution = { variant: AB_VARIANTS.A, source: 'auto_split' };
  if (typeof window === 'undefined') return fallback;

  const params = new URLSearchParams(window.location.search.toLowerCase());
  const rawParam = params.get('ab') || params.get('titulo') || '';
  const normalized = rawParam.trim().toUpperCase();

  if (normalized === 'A' || normalized === 'B' || normalized === 'C') {
    try {
      window.localStorage.setItem(AB_STORAGE_KEY, normalized);
    } catch {
      // Navegación privada o almacenamiento restringido
    }
    return { variant: AB_VARIANTS[normalized], source: 'url_param' };
  }

  try {
    const saved = window.localStorage.getItem(AB_STORAGE_KEY)?.toUpperCase();
    if (saved === 'A' || saved === 'B') {
      return { variant: AB_VARIANTS[saved], source: 'stored' };
    }
  } catch {
    // Continuar con asignación en memoria
  }

  const assigned: AbVariantKey = Math.random() < 0.5 ? 'A' : 'B';
  try {
    window.localStorage.setItem(AB_STORAGE_KEY, assigned);
  } catch {
    // Continuar con asignación en memoria
  }
  return { variant: AB_VARIANTS[assigned], source: 'auto_split' };
}

export type QuestionId =
  | 'experience'
  | 'obstacle'
  | 'theta_iv'
  | 'defined_risk'
  | 'pop_insurance'
  | 'pmcc_capital'
  | 'priority_goal';

export interface QuizOption {
  id: string;
  label: string;
  points: number;
  isTechnicalCorrect?: boolean;
}

export interface QuizQuestion {
  id: QuestionId;
  category: string;
  prompt: string;
  scenario?: {
    badge: string;
    metricLeft: string;
    metricRight: string;
  };
  technicalTopic?: string;
  humanInsightTitle?: string;
  moduleMatch?: string;
  missedExplanation?: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'experience',
    category: 'Punto de partida',
    prompt: '¿Cuál de estas frases describe mejor tu momento actual con las opciones financieras?',
    options: [
      {
        id: 'desde_cero',
        label: 'Apenas estoy acercándome al tema y quiero entenderlo con orden desde el principio',
        points: 5,
      },
      {
        id: 'bases_sin_sistema',
        label: 'Ya conozco conceptos como Call, Put o prima, pero todavía me cuesta pasar a estrategias reales',
        points: 10,
      },
      {
        id: 'opera_irregular',
        label: 'Ya he abierto operaciones (en demo o real), pero mis resultados son inconsistentes',
        points: 12,
      },
      {
        id: 'busca_sistematizar',
        label: 'Entiendo bien los fundamentos y busco estructurar un método repetible con riesgo controlado',
        points: 15,
      },
    ],
  },
  {
    id: 'obstacle',
    category: 'Freno principal',
    prompt: 'Cuando abres la cadena de opciones o evalúas una entrada, ¿qué es lo que más te frena hoy?',
    options: [
      {
        id: 'Elegir strike y vencimiento',
        label: 'Decidir qué strike y qué fecha de vencimiento elegir sin hacerlo al ojo',
        points: 10,
      },
      {
        id: 'Medir pérdida máxima y equilibrio',
        label: 'Saber con exactitud cuánto puedo perder y desde qué precio gano antes de entrar',
        points: 10,
      },
      {
        id: 'Dominar Griegas y Theta/IV',
        label: 'Entender cómo me afectan el paso del tiempo (Theta) y los cambios de volatilidad',
        points: 10,
      },
      {
        id: 'Capital y estrategias de renta',
        label: 'Aplicar estrategias de generación de flujo sin necesitar decenas de miles de dólares',
        points: 10,
      },
    ],
  },
  {
    id: 'theta_iv',
    category: 'Lectura de contrato',
    prompt:
      'Compras un Call porque esperas que una acción suba. La acción sube un poco, pero días después tu contrato vale menos de lo que pagaste. ¿Cuál es la causa más frecuente?',
    scenario: {
      badge: 'Caso práctico · Call comprado',
      metricLeft: 'Acción: +1.8%',
      metricRight: 'Contrato Call: -14%',
    },
    technicalTopic: 'Lectura de Griegas (Theta e IV Crush)',
    humanInsightTitle: 'Por qué el reloj y la volatilidad pueden comerse tu prima',
    moduleMatch: 'Clase 4 · Griegas en movimiento',
    missedExplanation:
      'Puedes acertar la dirección de la acción y aun así ver tu contrato en rojo si el desgaste diario del tiempo o una caída de volatilidad trabajan en tu contra.',
    options: [
      {
        id: 'theta_iv_correct',
        label:
          'El paso del tiempo (Theta) y/o una caída de volatilidad implícita (IV Crush) erosionaron la prima más rápido de lo que subió la acción',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'broker_ajuste',
        label: 'El bróker ajustó manualmente el precio del strike después de la apertura',
        points: 0,
      },
      {
        id: 'call_ultimo_dia',
        label: 'Los contratos Call solo ganan valor el último día antes del vencimiento',
        points: 0,
      },
      {
        id: 'no_seguro_theta',
        label: 'No estoy seguro, pero me ha pasado o he escuchado que ocurre',
        points: 5,
      },
    ],
  },
  {
    id: 'defined_risk',
    category: 'Control de riesgo',
    prompt: 'Antes de enviar cualquier orden de opciones al mercado, ¿qué tres datos deberías tener completamente claros?',
    technicalTopic: 'Riesgo definido antes del clic',
    humanInsightTitle: 'Falta saber tu pérdida máxima exacta antes de dar clic',
    moduleMatch: 'Simulador Geny + Checklist pre-mercado',
    missedExplanation:
      'Entrar sin conocer tu pérdida máxima en dólares, tu punto de equilibrio y qué hacer si la acción no se mueve convierte cada orden en improvisación.',
    options: [
      {
        id: 'risk_correct',
        label: 'Tu pérdida máxima exacta en dólares, tu punto de equilibrio y qué hacer si el activo se queda lateral',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'noticia_objetivo',
        label: 'La noticia del día, el objetivo máximo de ganancia y cuánto subió la acción ayer',
        points: 3,
      },
      {
        id: 'prima_barata',
        label: 'Solo el precio de la prima para comprar el contrato más económico disponible',
        points: 0,
      },
      {
        id: 'grupo_senales',
        label: 'La recomendación de un grupo de señales para saber cuándo salir',
        points: 0,
      },
    ],
  },
  {
    id: 'pop_insurance',
    category: 'Probabilidad y primas',
    prompt:
      'Si una acción se mantiene lateral (sin grandes movimientos) durante varias semanas, ¿qué enfoque suele tener la matemática y el tiempo a su favor?',
    scenario: {
      badge: 'Escenario · Mercado en rango',
      metricLeft: 'Subyacente: lateral',
      metricRight: 'Tiempo: corre cada día',
    },
    technicalTopic: 'Probabilidad (POP) y cobro de primas',
    humanInsightTitle: 'Solo dependes de movimientos fuertes en lugar de cobrar primas',
    moduleMatch: 'Clase 3 · Flujo de primas y POP',
    missedExplanation:
      'Cuando entiendes cómo cobrar primas con probabilidad a tu favor, no necesitas adivinar explosiones del mercado para que el tiempo juegue contigo.',
    options: [
      {
        id: 'pop_correct',
        label: 'Vender primas dentro de estructuras controladas (actuar como aseguradora, cobrando por el paso del tiempo)',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'otm_lejos',
        label: 'Comprar Calls y Puts baratos muy lejos del precio actual esperando una sorpresa',
        points: 0,
      },
      {
        id: 'solo_explosivo',
        label: 'Ninguno: en opciones solo se puede ganar si la acción tiene un movimiento explosivo',
        points: 0,
      },
      {
        id: 'no_claro_pop',
        label: 'No lo tengo claro aún, justo quiero entender cómo funciona ese enfoque',
        points: 5,
      },
    ],
  },
  {
    id: 'pmcc_capital',
    category: 'Eficiencia de capital',
    prompt:
      'Para generar renta vendiendo Calls cubiertos normalmente necesitas comprar 100 acciones (a veces US$40,000+). ¿Conoces cómo lograr una estructura similar usando menos de la mitad del capital?',
    technicalTopic: 'Estrategias de renta (La Rueda y PMCC con LEAPS)',
    humanInsightTitle: 'Cómo aplicar estrategias de renta sin necesitar 100 acciones',
    moduleMatch: 'Clase 5 · La Rueda y PMCC',
    missedExplanation:
      'Existen estructuras diseñadas para replicar 100 acciones y generar flujo usando menos de la mitad del capital requerido en una cuenta tradicional.',
    options: [
      {
        id: 'pmcc_correct',
        label: 'Sí: mediante un PMCC (Poor Man’s Covered Call) combinando un contrato LEAPS a largo plazo con ventas mensuales',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'pmcc_parcial',
        label: 'He escuchado sobre La Rueda o LEAPS, pero todavía no sé cómo estructurarlo paso a paso',
        points: 7,
      },
      {
        id: 'obligatorio_100',
        label: 'Pensaba que era obligatorio tener el capital completo de las 100 acciones',
        points: 3,
      },
      {
        id: 'pmcc_interes',
        label: 'No lo conozco todavía, pero me interesa aplicarlo en cuentas más pequeñas',
        points: 3,
      },
    ],
  },
  {
    id: 'priority_goal',
    category: 'Siguiente prioridad',
    prompt:
      'Si pudieras resolver una sola cosa en los próximos 7 días con 5 clases prácticas y un simulador interactivo sin dinero real, ¿por dónde empezarías?',
    options: [
      {
        id: 'Dominar Griegas, Theta y selección de contratos',
        label: 'Dominar las Griegas (Theta, Delta, Vega) para elegir strikes y vencimientos con criterio',
        points: 15,
      },
      {
        id: 'Practicar riesgo definido en el simulador con IA',
        label: 'Medir mi pérdida máxima exacta y practicar mis primeras operaciones en el simulador con IA',
        points: 15,
      },
      {
        id: 'Implementar La Rueda y PMCC con menos capital',
        label: 'Aprender cómo aplicar La Rueda y PMCC con menos colateral para generar flujo de caja',
        points: 15,
      },
      {
        id: 'Seguir un checklist y preparar mi bróker paso a paso',
        label: 'Tener un checklist pre-mercado claro y dejar listo mi bróker desde Latinoamérica',
        points: 15,
      },
    ],
  },
];

export type QuizAnswersMap = Partial<Record<QuestionId, string>>;

export type QuizLevelKey =
  | 'bases_en_construccion'
  | 'bases_con_potencial'
  | 'estratega_en_formacion';

export interface MissedTopicItem {
  topic: string;
  humanTitle: string;
  moduleMatch: string;
  explanation: string;
}

export interface QuizEvaluation {
  score: number;
  technicalCorrect: number;
  levelKey: QuizLevelKey;
  levelLabel: string;
  positiveHeadline: string;
  diagnosisParagraph: string;
  nextStepBridge: string;
  act1Headline: string;
  act1Summary: string;
  act2Headline: string;
  act2Reassurance: string;
  act3Headline: string;
  act4Headline: string;
  displayInsights: MissedTopicItem[];
  missedTopics: MissedTopicItem[];
  strengths: string[];
  experienceLabel: string;
  mainObstacle: string;
  priorityGoal: string;
  answersSummary: string;
}

const TECHNICAL_QUESTION_IDS: QuestionId[] = ['theta_iv', 'defined_risk', 'pop_insurance', 'pmcc_capital'];

export function evaluateQuiz(answers: QuizAnswersMap): QuizEvaluation {
  let rawScore = 0;
  let technicalCorrect = 0;
  const missedTopics: MissedTopicItem[] = [];
  const strengths: string[] = [];
  const summaryParts: string[] = [];

  let experienceLabel = 'No especificado';
  let mainObstacle = 'Definir estructura y riesgo';
  let priorityGoal = 'Consolidar un método con riesgo definido';

  for (const question of QUIZ_QUESTIONS) {
    const selectedId = answers[question.id];
    const selectedOpt = question.options.find((opt) => opt.id === selectedId) || question.options[0];
    rawScore += selectedOpt.points;
    summaryParts.push(`${question.id}: ${selectedOpt.label}`);

    if (question.id === 'experience') {
      experienceLabel = selectedOpt.label;
    } else if (question.id === 'obstacle') {
      mainObstacle = selectedOpt.id;
    } else if (question.id === 'priority_goal') {
      priorityGoal = selectedOpt.id;
    }

    if (TECHNICAL_QUESTION_IDS.includes(question.id)) {
      if (selectedOpt.isTechnicalCorrect) {
        technicalCorrect += 1;
        if (question.technicalTopic) {
          strengths.push(question.technicalTopic);
        }
      } else if (
        question.technicalTopic &&
        question.humanInsightTitle &&
        question.moduleMatch &&
        question.missedExplanation
      ) {
        missedTopics.push({
          topic: question.technicalTopic,
          humanTitle: question.humanInsightTitle,
          moduleMatch: question.moduleMatch,
          explanation: question.missedExplanation,
        });
      }
    }
  }

  const score = Math.max(0, Math.min(100, rawScore));

  const fallbackSistematizacion: MissedTopicItem[] = [
    {
      topic: 'Protocolo repetible antes de cada entrada',
      humanTitle: 'Pasar de operaciones sueltas a un protocolo repetible',
      moduleMatch: 'Checklist pre-mercado y Simulador',
      explanation:
        'Contar con un paso a paso escrito para validar pérdida máxima, equilibrio y escenario lateral evita decisiones por impulso en vivo.',
    },
    {
      topic: 'Eficiencia de capital en estrategias de flujo',
      humanTitle: 'Optimizar cuánto capital comprometes por operación',
      moduleMatch: 'Estrategias de renta y LEAPS',
      explanation:
        'Estructurar operaciones de renta y cobertura usando menos de la mitad del colateral tradicional protege tu portafolio mientras practicas.',
    },
  ];

  const displayInsights =
    missedTopics.length > 0 ? missedTopics.slice(0, 2) : fallbackSistematizacion;

  if (score <= 44) {
    return {
      score,
      technicalCorrect,
      levelKey: 'bases_en_construccion',
      levelLabel: 'Bases en construcción',
      positiveHeadline: 'Tienes gran potencial y estás en el momento ideal para aprender en orden',
      diagnosisParagraph:
        'Ya diste el paso más difícil: interesarte en serio por entender cómo funcionan las opciones antes de arriesgar tu dinero a ciegas.',
      nextStepBridge:
        'El siguiente paso exacto para tu nivel es el Seminario de Opciones Financieras: claridad práctica sin vueltas y práctica guiada en simulador.',
      act1Headline: 'tienes gran potencial y estás en el momento ideal para aprender en orden',
      act1Summary:
        'Ya diste el paso más importante: tomarte en serio cómo funcionan las opciones antes de arriesgar dinero real por improvisar.',
      act2Headline: 'Esto es lo que conviene ordenar primero en tu camino',
      act2Reassurance:
        'La buena noticia: no necesitas meses de teoría para dominarlo. Solo necesitas conectar estas piezas en el orden correcto.',
      act3Headline:
        'Imagina abrir tu próxima operación sabiendo exactamente cuánto arriesgas antes de dar clic',
      act4Headline: 'este es tu siguiente paso recomendado',
      displayInsights,
      missedTopics,
      strengths,
      experienceLabel,
      mainObstacle,
      priorityGoal,
      answersSummary: summaryParts.join(' | '),
    };
  }

  if (score <= 77) {
    return {
      score,
      technicalCorrect,
      levelKey: 'bases_con_potencial',
      levelLabel: 'Bases con alto potencial',
      positiveHeadline: 'Vas por muy buen camino, pero te falta conectar una pieza clave',
      diagnosisParagraph:
        'Ya superaste la barrera inicial que detiene a la mayoría: reconoces el lenguaje de las opciones y tienes nociones reales para dar el siguiente salto.',
      nextStepBridge:
        'Necesitas consolidar ese criterio en orden dentro del Seminario de Opciones Financieras para pasar de conceptos sueltos a decisiones claras.',
      act1Headline: 'vas por muy buen camino, pero te falta conectar una pieza clave',
      act1Summary:
        'Ya superaste el paso que detiene a la mayoría: entiendes la base de las opciones y estás a un paso de operar con verdadero criterio.',
      act2Headline: 'Estos son los 2 puntos ciegos que hoy frenan tus resultados',
      act2Reassurance:
        'La buena noticia: no necesitas meses de teoría para corregirlo. Solo necesitas conectar estas piezas en el orden correcto.',
      act3Headline:
        'Imagina abrir tu próxima operación sabiendo exactamente cuánto arriesgas antes de dar clic',
      act4Headline: 'este es tu siguiente paso recomendado',
      displayInsights,
      missedTopics,
      strengths,
      experienceLabel,
      mainObstacle,
      priorityGoal,
      answersSummary: summaryParts.join(' | '),
    };
  }

  return {
    score,
    technicalCorrect,
    levelKey: 'estratega_en_formacion',
    levelLabel: 'Estratega en formación',
    positiveHeadline: 'Tienes muy buen criterio técnico; ahora necesitas convertirlo en sistema',
    diagnosisParagraph:
      'Tu puntuación está por encima del promedio: comprendes cómo influyen el tiempo, la probabilidad y el límite de pérdida en un contrato.',
    nextStepBridge:
      'El Seminario de Opciones Financieras te da el marco completo para sistematizar lo que ya sabes y validarlo en simulador.',
    act1Headline: 'tienes muy buen criterio técnico; ahora necesitas convertirlo en sistema',
    act1Summary:
      'Tu puntaje está por encima del promedio: ya entiendes la lógica detrás del riesgo y el tiempo en las opciones.',
    act2Headline: 'Las 2 oportunidades para llevar tu criterio a un sistema repetible',
    act2Reassurance:
      'La buena noticia: no necesitas empezar desde cero. Solo necesitas afinar la estructura y validarla antes de ir al bróker.',
    act3Headline:
      'Imagina abrir tu próxima operación sabiendo exactamente cuánto arriesgas antes de dar clic',
    act4Headline: 'este es tu siguiente paso recomendado',
    displayInsights,
    missedTopics: missedTopics.length > 0 ? missedTopics : [fallbackSistematizacion[0]],
    strengths,
    experienceLabel,
    mainObstacle,
    priorityGoal,
    answersSummary: summaryParts.join(' | '),
  };
}

export interface CountryDialCode {
  code: string;
  label: string;
}

export const COUNTRY_CODES: CountryDialCode[] = [
  { code: '+57', label: 'Colombia (+57)' },
  { code: '+52', label: 'México (+52)' },
  { code: '+1', label: 'EE. UU. / Canadá (+1)' },
  { code: '+51', label: 'Perú (+51)' },
  { code: '+56', label: 'Chile (+56)' },
  { code: '+54', label: 'Argentina (+54)' },
  { code: '+593', label: 'Ecuador (+593)' },
  { code: '+34', label: 'España (+34)' },
  { code: '+507', label: 'Panamá (+507)' },
  { code: '+506', label: 'Costa Rica (+506)' },
  { code: '+598', label: 'Uruguay (+598)' },
  { code: '+591', label: 'Bolivia (+591)' },
  { code: '+502', label: 'Guatemala (+502)' },
  { code: '+503', label: 'El Salvador (+503)' },
  { code: '+504', label: 'Honduras (+504)' },
  { code: '+595', label: 'Paraguay (+595)' },
  { code: '+58', label: 'Venezuela (+58)' },
];

export interface AttributionParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
  page_url: string;
  referrer: string;
}

export function getAttributionParams(): AttributionParams {
  if (typeof window === 'undefined') {
    return {
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_content: '',
      utm_term: '',
      fbclid: '',
      page_url: '',
      referrer: '',
    };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || '',
    utm_medium: params.get('utm_medium') || '',
    utm_campaign: params.get('utm_campaign') || '',
    utm_content: params.get('utm_content') || '',
    utm_term: params.get('utm_term') || '',
    fbclid: params.get('fbclid') || '',
    page_url: window.location.href,
    referrer: document.referrer || '',
  };
}

export function pushDataLayerEvent(event: string, data: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as Window & { dataLayer?: Array<Record<string, unknown>> };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...data });
}

export const PREVIEW_ANSWERS: Record<string, QuizAnswersMap> = {
  '1': {
    experience: 'desde_cero',
    obstacle: 'Elegir strike y vencimiento',
    theta_iv: 'no_seguro_theta',
    defined_risk: 'noticia_objetivo',
    pop_insurance: 'no_claro_pop',
    pmcc_capital: 'pmcc_interes',
    priority_goal: 'Practicar riesgo definido en el simulador con IA',
  },
  '2': {
    experience: 'bases_sin_sistema',
    obstacle: 'Dominar Griegas y Theta/IV',
    theta_iv: 'no_seguro_theta',
    defined_risk: 'risk_correct',
    pop_insurance: 'no_claro_pop',
    pmcc_capital: 'pmcc_parcial',
    priority_goal: 'Dominar Griegas, Theta y selección de contratos',
  },
  '3': {
    experience: 'busca_sistematizar',
    obstacle: 'Capital y estrategias de renta',
    theta_iv: 'theta_iv_correct',
    defined_risk: 'risk_correct',
    pop_insurance: 'pop_correct',
    pmcc_capital: 'pmcc_correct',
    priority_goal: 'Implementar La Rueda y PMCC con menos capital',
  },
};
