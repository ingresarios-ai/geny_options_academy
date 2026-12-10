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

export type QuizIconKey =
  | 'compass'
  | 'layers'
  | 'trending'
  | 'sliders'
  | 'crosshair'
  | 'shield'
  | 'clock'
  | 'chart'
  | 'play'
  | 'monitor'
  | 'check'
  | 'zap';

export type VisualScenarioType =
  | 'theta_paradox'
  | 'risk_checklist'
  | 'lateral_theta'
  | 'capital_compare';

export interface QuizOption {
  id: string;
  label: string;
  shortTitle?: string;
  shortDesc?: string;
  iconKey?: QuizIconKey;
  points: number;
  isTechnicalCorrect?: boolean;
}

export interface QuizQuestion {
  id: QuestionId;
  category: string;
  prompt: string;
  layout?: 'grid' | 'list';
  whyMatters?: string;
  visualType?: VisualScenarioType;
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
    prompt: '¿Cuál es tu nivel actual en opciones?',
    layout: 'grid',
    options: [
      {
        id: 'desde_cero',
        shortTitle: 'Estoy empezando',
        shortDesc: 'Quiero entender las bases en orden',
        iconKey: 'compass',
        label: 'Apenas estoy acercándome al tema y quiero entenderlo con orden desde el principio',
        points: 5,
      },
      {
        id: 'bases_sin_sistema',
        shortTitle: 'Sé qué es Call y Put',
        shortDesc: 'Me cuesta pasar a estrategias reales',
        iconKey: 'layers',
        label: 'Ya conozco conceptos como Call, Put o prima, pero me cuesta pasar a estrategias reales',
        points: 10,
      },
      {
        id: 'opera_irregular',
        shortTitle: 'Ya he abierto operaciones',
        shortDesc: 'Opero en demo o real sin consistencia',
        iconKey: 'trending',
        label: 'Ya he operado en demo o real, pero mis resultados siguen siendo inconsistentes',
        points: 12,
      },
      {
        id: 'busca_sistematizar',
        shortTitle: 'Busco un método repetible',
        shortDesc: 'Quiero operar con riesgo definido',
        iconKey: 'sliders',
        label: 'Entiendo los fundamentos y busco estructurar un método con riesgo controlado',
        points: 15,
      },
    ],
  },
  {
    id: 'obstacle',
    category: 'Freno principal',
    prompt: 'Cuando abres la cadena de opciones, ¿qué te frena más?',
    layout: 'grid',
    options: [
      {
        id: 'Elegir strike y vencimiento',
        shortTitle: 'Elegir strike y fecha',
        shortDesc: 'No depender del ojo ni de corazonadas',
        iconKey: 'crosshair',
        label: 'Decidir qué strike y qué fecha de vencimiento elegir sin hacerlo al ojo',
        points: 10,
      },
      {
        id: 'Medir pérdida máxima y equilibrio',
        shortTitle: 'Medir mi riesgo exacto',
        shortDesc: 'Saber cuánto arriesgo antes de entrar',
        iconKey: 'shield',
        label: 'Saber con exactitud cuánto puedo perder y desde qué precio gano antes de entrar',
        points: 10,
      },
      {
        id: 'Dominar Griegas y Theta/IV',
        shortTitle: 'Entender Griegas y Theta',
        shortDesc: 'Evitar que el reloj erosione mi prima',
        iconKey: 'clock',
        label: 'Entender cómo me afectan el paso del tiempo (Theta) y los cambios de volatilidad',
        points: 10,
      },
      {
        id: 'Capital y estrategias de renta',
        shortTitle: 'Generar renta con menos capital',
        shortDesc: 'Cobrar primas sin comprar 100 acciones',
        iconKey: 'chart',
        label: 'Aplicar estrategias de flujo sin necesitar decenas de miles de dólares',
        points: 10,
      },
    ],
  },
  {
    id: 'theta_iv',
    category: 'Lectura de contrato',
    prompt: 'Compras un Call, la acción sube un poco… pero tu contrato pierde valor. ¿Por qué ocurre?',
    layout: 'list',
    visualType: 'theta_paradox',
    technicalTopic: 'Lectura de Griegas (Theta e IV Crush)',
    humanInsightTitle: 'Por qué el reloj y la volatilidad pueden comerse tu prima',
    moduleMatch: 'Clase 4 · Griegas en movimiento',
    missedExplanation:
      'Puedes acertar la dirección de la acción y aun así ver tu contrato en rojo si el desgaste diario del tiempo o una caída de volatilidad trabajan en tu contra.',
    options: [
      {
        id: 'theta_iv_correct',
        shortTitle: 'Theta y caída de volatilidad',
        shortDesc: 'Erosionaron tu prima más rápido que la subida',
        label:
          'El paso del tiempo (Theta) y/o una caída de volatilidad implícita (IV Crush) erosionaron la prima más rápido de lo que subió la acción',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'broker_ajuste',
        shortTitle: 'El bróker ajustó el strike',
        shortDesc: 'Cambió el precio del contrato manualmente',
        label: 'El bróker ajustó manualmente el precio del strike después de la apertura',
        points: 0,
      },
      {
        id: 'call_ultimo_dia',
        shortTitle: 'Solo ganan el último día',
        shortDesc: 'Antes del vencimiento no reflejan ganancia',
        label: 'Los contratos Call solo ganan valor el último día antes del vencimiento',
        points: 0,
      },
      {
        id: 'no_seguro_theta',
        shortTitle: 'No estoy seguro',
        shortDesc: 'Me ha pasado o lo he visto antes',
        label: 'No estoy seguro, pero me ha pasado o he escuchado que ocurre',
        points: 5,
      },
    ],
  },
  {
    id: 'defined_risk',
    category: 'Control de riesgo',
    prompt: 'Antes de hacer clic en una operación, ¿qué 3 datos debes tener claros?',
    layout: 'list',
    technicalTopic: 'Riesgo definido antes del clic',
    humanInsightTitle: 'Falta saber tu pérdida máxima exacta antes de dar clic',
    moduleMatch: 'Simulador Geny + Checklist pre-mercado',
    missedExplanation:
      'Entrar sin conocer tu pérdida máxima en dólares, tu punto de equilibrio y qué hacer si la acción no se mueve convierte cada orden en improvisación.',
    options: [
      {
        id: 'risk_correct',
        shortTitle: 'Pérdida máx., equilibrio y plan lateral',
        shortDesc: 'Tus límites matemáticos antes de entrar',
        label: 'Tu pérdida máxima exacta en dólares, tu punto de equilibrio y qué hacer si el activo se queda lateral',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'noticia_objetivo',
        shortTitle: 'Noticia del día y meta de ganancia',
        shortDesc: 'Cuánto subió ayer y cuánto quiero ganar',
        label: 'La noticia del día, el objetivo máximo de ganancia y cuánto subió la acción ayer',
        points: 3,
      },
      {
        id: 'prima_barata',
        shortTitle: 'Solo elegir la prima más barata',
        shortDesc: 'Buscar el contrato económico del día',
        label: 'Solo el precio de la prima para comprar el contrato más económico disponible',
        points: 0,
      },
      {
        id: 'grupo_senales',
        shortTitle: 'Lo que diga un grupo de señales',
        shortDesc: 'Seguir una alerta externa de entrada y salida',
        label: 'La recomendación de un grupo de señales para saber cuándo salir',
        points: 0,
      },
    ],
  },
  {
    id: 'pop_insurance',
    category: 'Probabilidad y primas',
    prompt: 'Si la acción se queda lateral varias semanas, ¿qué enfoque tiene la matemática a su favor?',
    layout: 'list',
    visualType: 'lateral_theta',
    technicalTopic: 'Probabilidad (POP) y cobro de primas',
    humanInsightTitle: 'Solo dependes de movimientos fuertes en lugar de cobrar primas',
    moduleMatch: 'Clase 3 · Flujo de primas y POP',
    missedExplanation:
      'Cuando entiendes cómo cobrar primas con probabilidad a tu favor, no necesitas adivinar explosiones del mercado para que el tiempo juegue contigo.',
    options: [
      {
        id: 'pop_correct',
        shortTitle: 'Vender primas con riesgo definido',
        shortDesc: 'Cobrar por el paso del tiempo como aseguradora',
        label: 'Vender primas dentro de estructuras controladas (actuar como aseguradora, cobrando por el paso del tiempo)',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'otm_lejos',
        shortTitle: 'Comprar contratos muy baratos lejos',
        shortDesc: 'Esperar un movimiento sorpresa fuerte',
        label: 'Comprar Calls y Puts baratos muy lejos del precio actual esperando una sorpresa',
        points: 0,
      },
      {
        id: 'solo_explosivo',
        shortTitle: 'Ninguno si no hay movimiento',
        shortDesc: 'Solo se gana con explosiones del precio',
        label: 'Ninguno: en opciones solo se puede ganar si la acción tiene un movimiento explosivo',
        points: 0,
      },
      {
        id: 'no_claro_pop',
        shortTitle: 'Aún no lo tengo claro',
        shortDesc: 'Quiero aprender cómo se cobra prima',
        label: 'No lo tengo claro aún, justo quiero entender cómo funciona ese enfoque',
        points: 5,
      },
    ],
  },
  {
    id: 'pmcc_capital',
    category: 'Eficiencia de capital',
    prompt: '¿Sabes cómo replicar estrategias de renta de 100 acciones usando menos de la mitad del capital?',
    layout: 'list',
    visualType: 'capital_compare',
    technicalTopic: 'Estrategias de renta (La Rueda y PMCC con LEAPS)',
    humanInsightTitle: 'Cómo aplicar estrategias de renta sin necesitar 100 acciones',
    moduleMatch: 'Clase 5 · La Rueda y PMCC',
    missedExplanation:
      'Existen estructuras diseñadas para replicar 100 acciones y generar flujo usando menos de la mitad del capital requerido en una cuenta tradicional.',
    options: [
      {
        id: 'pmcc_correct',
        shortTitle: 'Sí, usando PMCC con LEAPS',
        shortDesc: 'Contrato a largo plazo + ventas periódicas',
        label: 'Sí: mediante un PMCC (Poor Man’s Covered Call) combinando un contrato LEAPS a largo plazo con ventas mensuales',
        points: 15,
        isTechnicalCorrect: true,
      },
      {
        id: 'pmcc_parcial',
        shortTitle: 'Me suena, pero no sé armarlo',
        shortDesc: 'He oído de La Rueda o LEAPS sin orden',
        label: 'He escuchado sobre La Rueda o LEAPS, pero todavía no sé cómo estructurarlo paso a paso',
        points: 7,
      },
      {
        id: 'obligatorio_100',
        shortTitle: 'Pensé que exigía las 100 acciones',
        shortDesc: 'Creía necesario todo el capital completo',
        label: 'Pensaba que era obligatorio tener el capital completo de las 100 acciones',
        points: 3,
      },
      {
        id: 'pmcc_interes',
        shortTitle: 'No lo conozco todavía',
        shortDesc: 'Me interesa aplicarlo en cuentas pequeñas',
        label: 'No lo conozco todavía, pero me interesa aplicarlo en cuentas más pequeñas',
        points: 3,
      },
    ],
  },
  {
    id: 'priority_goal',
    category: 'Tu siguiente paso',
    prompt: 'Si pudieras dominar una sola cosa esta semana en simulador, ¿qué elegirías?',
    layout: 'grid',
    options: [
      {
        id: 'Dominar Griegas, Theta y selección de contratos',
        shortTitle: 'Griegas y selección de strike',
        shortDesc: 'Elegir vencimientos y strikes con criterio',
        iconKey: 'sliders',
        label: 'Dominar Theta, Delta y Vega para elegir strikes y vencimientos con criterio',
        points: 15,
      },
      {
        id: 'Practicar riesgo definido en el simulador con IA',
        shortTitle: 'Entrenar en simulador con IA',
        shortDesc: 'Medir mi pérdida máxima sin dinero real',
        iconKey: 'monitor',
        label: 'Medir pérdida máxima exacta y entrenar operaciones sin riesgo real',
        points: 15,
      },
      {
        id: 'Implementar La Rueda y PMCC con menos capital',
        shortTitle: 'Aplicar La Rueda y PMCC',
        shortDesc: 'Estructuras de renta con menos colateral',
        iconKey: 'zap',
        label: 'Estructurar cobro de renta con menos colateral en el portafolio',
        points: 15,
      },
      {
        id: 'Seguir un checklist y preparar mi bróker paso a paso',
        shortTitle: 'Checklist y guía de bróker',
        shortDesc: 'Protocolo listo para operar en Latinoamérica',
        iconKey: 'check',
        label: 'Operar con protocolo pre-mercado y bróker listo desde Latinoamérica',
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

export type PillarStatus = 'strong' | 'partial' | 'gap';

export interface PillarScoreItem {
  id: QuestionId;
  label: string;
  scorePct: number;
  status: PillarStatus;
  badgeLabel: string;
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
  pillars: PillarScoreItem[];
  displayInsights: MissedTopicItem[];
  missedTopics: MissedTopicItem[];
  strengths: string[];
  experienceLabel: string;
  mainObstacle: string;
  priorityGoal: string;
  answersSummary: string;
}

const TECHNICAL_PILLAR_LABELS: Record<QuestionId, string> = {
  experience: 'Base operativa',
  obstacle: 'Foco de mejora',
  theta_iv: 'Griegas y Theta',
  defined_risk: 'Riesgo definido',
  pop_insurance: 'Flujo de primas y POP',
  pmcc_capital: 'Eficiencia de capital',
  priority_goal: 'Hoja de ruta',
};

const TECHNICAL_QUESTION_IDS: QuestionId[] = ['theta_iv', 'defined_risk', 'pop_insurance', 'pmcc_capital'];

export interface InterludeCopy {
  badge: string;
  headline: string;
  body: string;
  highlight: string;
}

export function getInterlude1Copy(experienceId?: string, obstacleId?: string): InterludeCopy {
  if (experienceId === 'desde_cero') {
    return {
      badge: 'Calibrando tu punto de partida',
      headline: 'Empezar con criterio matemático desde el día uno te ahorra años de ensayo y error.',
      body: `Marcaste "${obstacleId || 'ordenar tus bases'}". La mayoría aprende conceptos sueltos en YouTube y termina improvisando frente al bróker; en las próximas preguntas mediremos cómo piensas el riesgo y el tiempo en opciones reales.`,
      highlight: 'Ahora vamos con 4 casos reales de mercado (sin fórmulas pesadas).',
    };
  }
  return {
    badge: 'Perfil calibrado · Paso 2 de 4',
    headline: 'Tener nociones de Call y Put te pone adelante, pero el bróker cobra caro lo que no mides.',
    body: `El freno que elegiste ("${obstacleId || 'conectar la teoría'}") es exactamente donde se estanca el 80% de quienes ya saben la teoría básica. Los siguientes 4 escenarios cortos detectan dónde está tu mayor oportunidad de mejora.`,
    highlight: 'Te toma 60 segundos responder los 4 casos prácticos.',
  };
}

export function getInterlude2Copy(thetaId?: string, riskId?: string): InterludeCopy {
  const gotTheta = thetaId === 'theta_iv_correct';
  const gotRisk = riskId === 'risk_correct';

  if (gotTheta && gotRisk) {
    return {
      badge: 'Lectura sólida confirmada',
      headline: 'Buen criterio en griegas y control de pérdida: ya ves lo que el promedio ignora.',
      body: 'Entender por qué Theta y la volatilidad erosionan una prima —y definir tu pérdida máxima antes del clic— te separa del comprador direccional común. Veamos qué tanto aprovechas la probabilidad y la eficiencia de capital.',
      highlight: 'Solo faltan 3 preguntas (45 segundos) para calcular tu puntaje 0–100.',
    };
  }

  return {
    badge: 'Primer hallazgo detectado',
    headline: 'Aquí está exactamente el detalle que frena a la mayoría frente a la pantalla.',
    body: 'En los casos que acabas de responder es donde más dinero se deja sobre la mesa al operar sin un protocolo: el paso del tiempo, los cambios de volatilidad implícita o entrar sin número máximo de pérdida.',
    highlight: 'Responde las últimas 3 preguntas para ver tu scorecard completo por pilar.',
  };
}

export function evaluateQuiz(answers: QuizAnswersMap): QuizEvaluation {
  let rawScore = 0;
  let technicalCorrect = 0;
  const missedTopics: MissedTopicItem[] = [];
  const strengths: string[] = [];
  const pillars: PillarScoreItem[] = [];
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
      const scorePct = Math.round((selectedOpt.points / 15) * 100);
      const status: PillarStatus = selectedOpt.isTechnicalCorrect
        ? 'strong'
        : selectedOpt.points >= 5
        ? 'partial'
        : 'gap';
      const badgeLabel =
        status === 'strong' ? 'Dominado' : status === 'partial' ? 'En progreso' : 'Punto ciego';

      pillars.push({
        id: question.id,
        label: TECHNICAL_PILLAR_LABELS[question.id],
        scorePct: Math.max(18, scorePct),
        status,
        badgeLabel,
      });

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
      pillars,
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
      pillars,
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
    pillars,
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
