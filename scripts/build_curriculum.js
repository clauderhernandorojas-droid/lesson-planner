const fs = require('fs');
const path = require('path');

const curriculumDir = path.join(__dirname, '..', 'curriculum');
if (!fs.existsSync(curriculumDir)) {
  fs.mkdirSync(curriculumDir, { recursive: true });
}

const rawA2B1 = [
  {
    milestone_id: "B1-01",
    cefr_level: "B1",
    functional_cluster: "life_experiences",
    communicative_function: "Hablar de experiencias de vida y logros sin fijar fecha exacta",
    target_grammar: "Present Perfect Simple (ever, never, already, yet, just) vs. Past Simple",
    spiral_recycling: "Past Simple (eventos fechados) -> contraste experiencia vs. momento específico",
    core_vocabulary_tier: "Verbos de logro y trayectoria (achieve, apply for, take part in, gain)",
    thematic_domain: "Trayectoria profesional, proyectos personales o aprendizajes"
  },
  {
    milestone_id: "B1-02",
    cefr_level: "B1",
    functional_cluster: "time_continuity",
    communicative_function: "Explicar cuánto tiempo lleva ocurriendo una situación actual",
    target_grammar: "Present Perfect con for y since + How long...?",
    spiral_recycling: "Present Simple (I work / I live) -> duración desde el pasado hasta hoy",
    core_vocabulary_tier: "Expresiones de tiempo y permanencia (so far, for ages, since then, lately)",
    thematic_domain: "Antigüedad en el trabajo, hábitos actuales o ciudad de residencia"
  },
  {
    milestone_id: "B1-03",
    cefr_level: "B1",
    functional_cluster: "narrating_events",
    communicative_function: "Narrar una anécdota o incidente diferenciando acción en curso e interrupción",
    target_grammar: "Past Continuous + Past Simple (when / while / as)",
    spiral_recycling: "Past Simple secuencial (first, then) -> escenas simultáneas e interrupciones",
    core_vocabulary_tier: "Conectores narrativos y verbos de acción (suddenly, fortunately, realize, notice)",
    thematic_domain: "Imprevistos de viaje, fallos técnicos o anécdotas cotidianas"
  },
  {
    milestone_id: "B1-04",
    cefr_level: "B1",
    functional_cluster: "plans_predictions",
    communicative_function: "Diferenciar planes confirmados, intenciones y decisiones espontáneas",
    target_grammar: "Present Continuous (arreglos) vs. Going to vs. Will",
    spiral_recycling: "Going to básico -> precisión en certeza y espontaneidad futura",
    core_vocabulary_tier: "Vocabulario de agenda y organización (schedule, arrange, postpone, sort out)",
    thematic_domain: "Planificación de la semana, reuniones o proyectos próximos"
  },
  {
    milestone_id: "B1-05",
    cefr_level: "B1",
    functional_cluster: "advice_rules",
    communicative_function: "Dar consejos, expresar obligación interna/externa y falta de necesidad",
    target_grammar: "Should / Ought to, Must / Have to vs. Don't have to / Mustn't",
    spiral_recycling: "Can / Can't (permiso básico) -> matices de deber, recomendación y prohibición",
    core_vocabulary_tier: "Collocations de normas y recomendaciones (meet a deadline, avoid, mandatory, optional)",
    thematic_domain: "Políticas de trabajo, salud, bienestar o adaptación a un lugar"
  },
  {
    milestone_id: "B1-06",
    cefr_level: "B1",
    functional_cluster: "comparing_evaluating",
    communicative_function: "Comparar opciones detalladamente y expresar igualdad o progresión",
    target_grammar: "Comparatives & Superlatives + (not) as... as, much / a bit + comparative",
    spiral_recycling: "Adjetivos comparativos cortos (bigger, better) -> comparación matizada",
    core_vocabulary_tier: "Adjetivos descriptivos y de evaluación (reliable, efficient, worth it, affordable)",
    thematic_domain: "Comparación de herramientas, servicios, ciudades o métodos"
  },
  {
    milestone_id: "B1-07",
    cefr_level: "B1",
    functional_cluster: "defining_describing",
    communicative_function: "Definir personas, objetos y lugares sin cortar la frase",
    target_grammar: "Defining Relative Clauses (who, which, that, where)",
    spiral_recycling: "Adjetivos simples -> descripción funcional mediante cláusulas",
    core_vocabulary_tier: "Verbos de función y utilidad (allow, provide, deal with, specialize in)",
    thematic_domain: "Descripción de roles laborales, aplicaciones, lugares o herramientas"
  },
  {
    milestone_id: "B1-08",
    cefr_level: "B1",
    functional_cluster: "conditions_consequences",
    communicative_function: "Plantear condiciones reales, advertencias y consecuencias probables",
    target_grammar: "First Conditional (If / Unless / When + Present Simple, will / can / might)",
    spiral_recycling: "Present Simple + Will separados -> relación causa-efecto condicional",
    core_vocabulary_tier: "Verbos de resultado y prevención (prevent, run out of, depend on, guarantee)",
    thematic_domain: "Negociación básica, toma de decisiones cotidianas o prevención de problemas"
  },
  {
    milestone_id: "B1-09",
    cefr_level: "B1",
    functional_cluster: "habits_past",
    communicative_function: "Contrastar rutinas del pasado con la situación actual",
    target_grammar: "Used to + infinitivo (afirmativo, negativo y pregunta)",
    spiral_recycling: "Past Simple + always/usually -> hábitos o estados que ya no existen",
    core_vocabulary_tier: "Léxico de evolución y cambio (nowadays, no longer, switch to, get rid of)",
    thematic_domain: "Evolución de la tecnología, estilo de vida o formas de trabajar"
  },
  {
    milestone_id: "B1-10",
    cefr_level: "B1",
    functional_cluster: "describing_processes",
    communicative_function: "Explicar cómo se hace algo o qué ocurrió cuando el foco es el objeto/resultado",
    target_grammar: "Passive Voice en presente y pasado simple (is made, was built, were sent)",
    spiral_recycling: "Orden activo básico (SVO) -> cambio de enfoque hacia el proceso o producto",
    core_vocabulary_tier: "Verbos de producción y gestión (manufacture, deliver, design, update)",
    thematic_domain: "Procesos de trabajo, fabricación de productos o noticias generales"
  },
  {
    milestone_id: "B1-11",
    cefr_level: "B1",
    functional_cluster: "hypothetical_thinking",
    communicative_function: "Imaginar situaciones irreales o poco probables y dar consejos hipotéticos",
    target_grammar: "Second Conditional (If + Past Simple, would / could + infinitive)",
    spiral_recycling: "Past Simple + Would like -> pensamiento hipotético en el presente",
    core_vocabulary_tier: "Expresiones de preferencia y escenario (if I were you, ideally, budget, priority)",
    thematic_domain: "Dilemas laborales, cambios de carrera o mejoras ideales"
  },
  {
    milestone_id: "B1-12",
    cefr_level: "B1",
    functional_cluster: "quantities_lifestyle",
    communicative_function: "Evaluar cantidades, excesos y suficiencia en recursos o tiempo",
    target_grammar: "Quantifiers (too much/many, enough, a few, a little, plenty of)",
    spiral_recycling: "Some / Any / Much / Many -> valoración crítica de recursos",
    core_vocabulary_tier: "Sustantivos contables/incontables clave (workload, time off, resources, feedback)",
    thematic_domain: "Gestión del tiempo, carga laboral, finanzas personales o hábitos"
  },
  {
    milestone_id: "B1-13",
    cefr_level: "B1",
    functional_cluster: "narrating_events",
    communicative_function: "Ordenar eventos en el pasado mostrando qué ocurrió antes de otro momento",
    target_grammar: "Past Perfect Simple básico (had + pp) con by the time, before, after",
    spiral_recycling: "Past Simple (B1-03) -> salto atrás en la línea temporal",
    core_vocabulary_tier: "Verbos de preparación y cierre (prepare, miss, realize, already)",
    thematic_domain: "Historias de viajes, entregas de proyectos o malentendidos"
  },
  {
    milestone_id: "B1-14",
    cefr_level: "B1",
    functional_cluster: "advice_rules",
    communicative_function: "Hacer solicitudes corteses, pedir favores y ofrecer ayuda con tacto",
    target_grammar: "Modal Requests & Offers (Could you...?, Would you mind + -ing?, Shall I...?, I'd appreciate...)",
    spiral_recycling: "Can you...? / Please -> registro educado profesional y social",
    core_vocabulary_tier: "Fórmulas de interacción y servicio (assist, confirm, look into, get back to)",
    thematic_domain: "Atención al cliente, correos o llamadas laborales y favores"
  },
  {
    milestone_id: "B1-15",
    cefr_level: "B1",
    functional_cluster: "life_experiences",
    communicative_function: "Describir resultados visibles actuales de acciones recientes",
    target_grammar: "Present Perfect para resultados presentes + been vs. gone",
    spiral_recycling: "Present Perfect (B1-01) -> conexión directa entre acción reciente y estado actual",
    core_vocabulary_tier: "Verbos de cambio de estado (improve, increase, fix, run out, break down)",
    thematic_domain: "Reporte de avances, estado de tareas o novedades recientes"
  },
  {
    milestone_id: "B1-16",
    cefr_level: "B1",
    functional_cluster: "expressing_opinion",
    communicative_function: "Dar razones, expresar propósito y conectar ideas de causa y contraste",
    target_grammar: "Connectors of Purpose, Reason & Contrast (so that, in order to, because of, although, however)",
    spiral_recycling: "Because / But / So -> frases compuestas con cohesión B1",
    core_vocabulary_tier: "Conectores y verbos de argumentación (therefore, on the other hand, support, suggest)",
    thematic_domain: "Opiniones sobre trabajo remoto, aprendizaje, ciudad o tendencias"
  },
  {
    milestone_id: "B1-17",
    cefr_level: "B1",
    functional_cluster: "reporting_info",
    communicative_function: "Transmitir lo que alguien dijo o pidió en conversaciones cotidianas",
    target_grammar: "Reported Speech básico (say / tell + cambio de tiempo verbal y pronombres)",
    spiral_recycling: "Present / Past Simple directo -> reporte indirecto básico",
    core_vocabulary_tier: "Verbos de comunicación (mention, explain, remind, promise)",
    thematic_domain: "Resumen de llamadas, mensajes de compañeros o instrucciones"
  },
  {
    milestone_id: "B1-18",
    cefr_level: "B1",
    functional_cluster: "verb_patterns",
    communicative_function: "Expresar gustos, intenciones, planes y reacciones combinando dos verbos",
    target_grammar: "Verb Patterns (Verb + -ing vs. Verb + to-infinitive: enjoy, avoid, decide, manage, afford)",
    spiral_recycling: "Like / Want + verb -> dominio de patrones verbales frecuentes en B1",
    core_vocabulary_tier: "Verbos de actitud y decisión (consider, suggest, refuse, fail to, keep + -ing)",
    thematic_domain: "Metas personales, pasatiempos, hábitos de estudio o decisiones"
  },
  {
    milestone_id: "B1-19",
    cefr_level: "B1",
    functional_cluster: "comparing_evaluating",
    communicative_function: "Describir personas, situaciones y emociones diferenciando causa y efecto",
    target_grammar: "-ed vs. -ing Adjectives + intensificadores (quite, rather, extremely, totally)",
    spiral_recycling: "Adjetivos básicos (happy, tired, good) -> precisión emocional y descriptiva",
    core_vocabulary_tier: "Pares de adjetivos clave (frustrating/frustrated, overwhelming/overwhelmed, exhausting/exhausted)",
    thematic_domain: "Experiencias laborales, películas, libros o retos personales"
  },
  {
    milestone_id: "B1-20",
    cefr_level: "B1",
    functional_cluster: "plans_predictions",
    communicative_function: "Hacer predicciones con distintos grados de certeza y resumir conclusiones",
    target_grammar: "Modals of Probability (will definitely, might, may, probably won't) + marcadores de cierre",
    spiral_recycling: "Will / Going to (B1-04) -> expresión de probabilidad y cierre discursivo",
    core_vocabulary_tier: "Léxico de proyección y síntesis (likely, unlikely, overall, to sum up, in the long run)",
    thematic_domain: "Proyecciones personales, metas del próximo año o evaluación final"
  }
];

const rawB1B2 = [
  {
    milestone_id: "B2-01",
    cefr_level: "B2",
    functional_cluster: "change_adaptation",
    communicative_function: "Contrastar hábitos pasados frente a adaptación actual",
    target_grammar: "Used to vs. Be/Get used to + -ing",
    spiral_recycling: "Past Simple (estados pasados) -> contraste con adaptación presente",
    core_vocabulary_tier: "Verbos de transición y ajuste (adapt to, phase out, cope with)",
    thematic_domain: "Cambios de rol, herramientas o dinámicas laborales"
  },
  {
    milestone_id: "B2-02",
    cefr_level: "B2",
    functional_cluster: "analysis_deduction",
    communicative_function: "Especular sobre causas y deducir hechos pasados",
    target_grammar: "Modals of deduction in the past (must have, might have, can't have + pp)",
    spiral_recycling: "Modals of probability en presente (might be, must be) -> retrospectiva",
    core_vocabulary_tier: "Collocations de evidencia y análisis (root cause, overlook, rule out)",
    thematic_domain: "Diagnóstico de incidentes, fallos o resultados inesperados"
  },
  {
    milestone_id: "B2-03",
    cefr_level: "B2",
    functional_cluster: "decision_hindsight",
    communicative_function: "Expresar arrepentimiento y analizar escenarios alternativos",
    target_grammar: "Third Conditional (If + past perfect, would have + pp)",
    spiral_recycling: "Second Conditional (hipótesis presente) -> hipótesis irreversible en pasado",
    core_vocabulary_tier: "Expresiones de toma de decisiones (in hindsight, weigh up, trade-off)",
    thematic_domain: "Decisiones estratégicas, proyectos o negociaciones pasadas"
  },
  {
    milestone_id: "B2-04",
    cefr_level: "B2",
    functional_cluster: "negotiation_mediation",
    communicative_function: "Reportar acuerdos, objeciones y compromisos sin repetir literalmente",
    target_grammar: "Reporting verbs + patrones (insist on -ing, urge sb to, deny -ing, propose that)",
    spiral_recycling: "Reported Speech básico (said/told) -> intención comunicativa precisa",
    core_vocabulary_tier: "Verbos de postura y negociación (acknowledge, push back, commit to)",
    thematic_domain: "Reuniones con clientes, stakeholders o resolución de conflictos"
  },
  {
    milestone_id: "B2-05",
    cefr_level: "B2",
    functional_cluster: "process_systems",
    communicative_function: "Describir procesos y resultados priorizando la acción sobre el agente",
    target_grammar: "Passive Voice con modales y tiempos perfectos (has been delayed, needs to be reviewed)",
    spiral_recycling: "Passive Voice simple (is done / was made) -> tono ejecutivo e impersonal",
    core_vocabulary_tier: "Verbos de flujo operativo y control (streamline, implement, audit, roll out)",
    thematic_domain: "Procesos operativos, entregas, auditorías o protocolos"
  },
  {
    milestone_id: "B2-06",
    cefr_level: "B2",
    functional_cluster: "diplomacy_stance",
    communicative_function: "Matizar opiniones, suavizar desacuerdos y sonar diplomático",
    target_grammar: "Hedging & Softening (tend to, somewhat, I'm inclined to think, not necessarily)",
    spiral_recycling: "Opiniones directas (I think / I agree) -> persuasión profesional y tacto",
    core_vocabulary_tier: "Adverbios de grado y conectores de concesión (albeit, nonetheless, to some extent)",
    thematic_domain: "Evaluación de propuestas, feedback crítico o debates"
  },
  {
    milestone_id: "B2-07",
    cefr_level: "B2",
    functional_cluster: "decision_hindsight",
    communicative_function: "Conectar decisiones pasadas con consecuencias actuales (o viceversa)",
    target_grammar: "Mixed Conditionals (If + past perfect, would + inf. / If + past simple, would have + pp)",
    spiral_recycling: "Third Conditional (B2-03) -> cruce temporal causa pasada / efecto presente",
    core_vocabulary_tier: "Léxico de impacto y proyección (long-term repercussions, stem from, pay off)",
    thematic_domain: "Consecuencias de decisiones personales, financieras o corporativas"
  },
  {
    milestone_id: "B2-08",
    cefr_level: "B2",
    functional_cluster: "change_adaptation",
    communicative_function: "Expresar deseos, frustraciones y cambios urgentes",
    target_grammar: "Wish / If only + Past Simple / Past Perfect / Would + It's high time",
    spiral_recycling: "Want / Hope + infinitivo -> deseo irreal o queja diplomática",
    core_vocabulary_tier: "Verbos y adjetivos de fricción y mejora (overhaul, outdated, bottleneck, urge)",
    thematic_domain: "Hábitos improductivos, políticas internas o mejoras de entorno"
  },
  {
    milestone_id: "B2-09",
    cefr_level: "B2",
    functional_cluster: "process_systems",
    communicative_function: "Explicar acciones delegadas, servicios contratados y problemas técnicos",
    target_grammar: "Causative Have / Get (have something done / get someone to do) + need + -ing",
    spiral_recycling: "Make / Let + objeto -> gestión y delegación profesional",
    core_vocabulary_tier: "Vocabulario de soporte, delegación y mantenimiento (outsource, troubleshoot, delegate)",
    thematic_domain: "Logística, tercerización de tareas o resolución de fallos"
  },
  {
    milestone_id: "B2-10",
    cefr_level: "B2",
    functional_cluster: "analysis_deduction",
    communicative_function: "Añadir información contextual precisa sin fragmentar las frases",
    target_grammar: "Non-defining Relative Clauses & Preposition + which/whom",
    spiral_recycling: "Defining Relative Clauses (who, which, that) -> incisos explicativos formales",
    core_vocabulary_tier: "Conectores explicativos y precisión (whereby, in which case, the extent to which)",
    thematic_domain: "Presentación de perfiles, proyectos, normativas o casos de estudio"
  },
  {
    milestone_id: "B2-11",
    cefr_level: "B2",
    functional_cluster: "negotiation_mediation",
    communicative_function: "Contrastar argumentos opuestos y conceder puntos sin perder postura",
    target_grammar: "Concession & Contrast Clauses (Despite + -ing, Whereas, While, Even though)",
    spiral_recycling: "But / Although -> estructuración retórica de doble cara",
    core_vocabulary_tier: "Léxico de balance y argumentación (on the flip side, outweigh, drawback, viable)",
    thematic_domain: "Comparación de alternativas, proveedores o posturas en debate"
  },
  {
    milestone_id: "B2-12",
    cefr_level: "B2",
    functional_cluster: "diplomacy_stance",
    communicative_function: "Dar énfasis persuasivo a una idea o corregir una suposición",
    target_grammar: "Cleft Sentences (What I mean is..., It was X that..., The reason why...)",
    spiral_recycling: "Orden básico SVO -> focalización de información clave en discurso",
    core_vocabulary_tier: "Marcadores discursivos de enfoque (precisely, fundamentally, above all)",
    thematic_domain: "Defensa de una propuesta, aclaración de malentendidos o pitch"
  },
  {
    milestone_id: "B2-13",
    cefr_level: "B2",
    functional_cluster: "analysis_deduction",
    communicative_function: "Describir tendencias, cambios graduales y proyecciones futuras",
    target_grammar: "Future Continuous & Future Perfect (will be doing / will have completed)",
    spiral_recycling: "Will / Going to -> proyección en un punto exacto del tiempo",
    core_vocabulary_tier: "Verbos y adverbios de tendencia (surge, plateau, steadily, anticipate)",
    thematic_domain: "Metas a mediano plazo, evolución de industrias o planificación"
  },
  {
    milestone_id: "B2-14",
    cefr_level: "B2",
    functional_cluster: "process_systems",
    communicative_function: "Hacer el discurso más ágil y denso reduciendo cláusulas largas",
    target_grammar: "Participle Clauses (Having reviewed the data..., Facing tight deadlines...)",
    spiral_recycling: "Conectores de tiempo/causa (After we reviewed / Because we faced) -> economía verbal",
    core_vocabulary_tier: "Verbos de acción ejecutiva y síntesis (assess, trigger, prompt, compile)",
    thematic_domain: "Resumen de informes, narración de eventos o cronologías"
  },
  {
    milestone_id: "B2-15",
    cefr_level: "B2",
    functional_cluster: "negotiation_mediation",
    communicative_function: "Plantear condiciones estrictas y planes de contingencia",
    target_grammar: "Advanced Conditionals (Provided that, As long as, Unless, In case, Should you need...)",
    spiral_recycling: "First Conditional (If + present) -> negociación condicional precisa",
    core_vocabulary_tier: "Léxico de acuerdos y riesgos (contingency, fallback, bottleneck, stipulate)",
    thematic_domain: "Acuerdos de servicio, negociación de plazos o gestión de riesgos"
  },
  {
    milestone_id: "B2-16",
    cefr_level: "B2",
    functional_cluster: "diplomacy_stance",
    communicative_function: "Reportar creencias generales, rumores o consensos con distancia objetiva",
    target_grammar: "Impersonal Passive (It is widely believed that... / X is expected to...)",
    spiral_recycling: "Passive Voice (B2-05) + People say -> objetividad periodística y académica",
    core_vocabulary_tier: "Verbos de percepción y consenso (allege, estimate, acknowledge, perceive)",
    thematic_domain: "Tendencias sociales, reputación de marca o análisis de mercado"
  },
  {
    milestone_id: "B2-17",
    cefr_level: "B2",
    functional_cluster: "change_adaptation",
    communicative_function: "Narrar experiencias complejas ordenando múltiples planos temporales",
    target_grammar: "Narrative Tenses integrados (Past Perfect Continuous + Past Continuous + Past Simple)",
    spiral_recycling: "Past Simple vs. Continuous -> profundidad cronológica y contexto",
    core_vocabulary_tier: "Verbos descriptivos y expresiones temporales (meanwhile, prior to, eventually)",
    thematic_domain: "Anécdotas profesionales, crisis superadas o hitos de carrera"
  },
  {
    milestone_id: "B2-18",
    cefr_level: "B2",
    functional_cluster: "decision_hindsight",
    communicative_function: "Evaluar probabilidades, riesgos y certezas en decisiones futuras",
    target_grammar: "Modal Expressions of Probability & Obligation (bound to, likely to, supposed to, due to)",
    spiral_recycling: "Will probably / Have to -> matices de certeza y expectativa",
    core_vocabulary_tier: "Collocations de riesgo y expectativa (inevitable, feasible, foreseeable, liability)",
    thematic_domain: "Evaluación de escenarios futuros, lanzamientos o cambios legales"
  },
  {
    milestone_id: "B2-19",
    cefr_level: "B2",
    functional_cluster: "diplomacy_stance",
    communicative_function: "Hacer preguntas indirectas, solicitudes delicadas y sugerencias con tacto",
    target_grammar: "Embedded / Indirect Questions & Tentative Past (I was wondering if..., Could you clarify whether...)",
    spiral_recycling: "Preguntas directas (Wh- / Yes-No) -> registro cortés de alta jerarquía",
    core_vocabulary_tier: "Fórmulas de cortesía ejecutiva (inquire, clarify, accommodate, touch base)",
    thematic_domain: "Comunicación con directivos, clientes internacionales o entrevistas"
  },
  {
    milestone_id: "B2-20",
    cefr_level: "B2",
    functional_cluster: "analysis_deduction",
    communicative_function: "Sintetizar, concluir y estructurar un argumento completo con cohesión",
    target_grammar: "Cohesive Devices & Discourse Markers (Consequently, Taking everything into account, That being said)",
    spiral_recycling: "Conectores básicos (So, Because, Finally) -> cierre estructurado tipo B2/IELTS",
    core_vocabulary_tier: "Verbos y frases de síntesis (summarize, pinpoint, boil down to, wrap up)",
    thematic_domain: "Cierre de presentaciones, entrevistas ejecutivas o debates finales"
  }
];

const rawB2C1 = [
  {
    milestone_id: "C1-01",
    cefr_level: "C1",
    functional_cluster: "emphasis_rhetoric",
    communicative_function: "Dar énfasis dramático o formal invirtiendo el orden habitual de la frase",
    target_grammar: "Negative & Limiting Inversion (Never have I seen..., Not only did..., Seldom do...)",
    spiral_recycling: "Cleft sentences (B2-12) -> inversión auxiliar de alto impacto retórico",
    core_vocabulary_tier: "Adverbios restrictivos y verbos de impacto (hardly, scarcely, under no circumstances, trigger)",
    thematic_domain: "Presentaciones ejecutivas, análisis de crisis o hitos históricos"
  },
  {
    milestone_id: "C1-02",
    cefr_level: "C1",
    functional_cluster: "nuance_epistemic",
    communicative_function: "Expresar grados sutiles de certeza, duda o especulación sobre eventos pasados y futuros",
    target_grammar: "Advanced Modal Nuance & Epistemic Adverbs (might well have, could conceivably, bound to have, purportedly)",
    spiral_recycling: "Modals of deduction (B2-02) -> precisión probabilística y distanciamiento",
    core_vocabulary_tier: "Marcadores epistémicos (ostensibly, plausibly, arguably, indisputable)",
    thematic_domain: "Evaluación de informes, pronósticos económicos o noticias complejas"
  },
  {
    milestone_id: "C1-03",
    cefr_level: "C1",
    functional_cluster: "complex_conditions",
    communicative_function: "Plantear escenarios hipotéticos formales y condiciones invertidas sin if",
    target_grammar: "Inverted Conditionals (Had we known..., Were they to accept..., Should you require...)",
    spiral_recycling: "Mixed & Third Conditionals (B2-03, B2-07) -> registro ejecutivo y contractual",
    core_vocabulary_tier: "Léxico de contingencia y estrategia (foresee, mitigate, stipulate, jeopardize)",
    thematic_domain: "Negociaciones de alto nivel, gestión de riesgos o estrategia"
  },
  {
    milestone_id: "C1-04",
    cefr_level: "C1",
    functional_cluster: "syntactic_economy",
    communicative_function: "Condensar información compleja eliminando repeticiones innecesarias",
    target_grammar: "Ellipsis & Substitution (so, neither/nor, do so, one/ones, omisión tras auxiliares y to)",
    spiral_recycling: "Participle clauses (B2-14) -> fluidez nativa y economía verbal",
    core_vocabulary_tier: "Verbos de referencia y síntesis (entail, replicate, refrain from, opt to)",
    thematic_domain: "Debates ágiles, redacción ejecutiva o síntesis de reuniones"
  },
  {
    milestone_id: "C1-05",
    cefr_level: "C1",
    functional_cluster: "diplomacy_persuasion",
    communicative_function: "Formular críticas constructivas, exigencias o recomendaciones con máxima diplomacia",
    target_grammar: "The Subjunctive & Mandative Structures (insist that he be..., It is imperative that..., Lest...)",
    spiral_recycling: "Reporting verbs (B2-04) -> registro formal institucional y persuasivo",
    core_vocabulary_tier: "Verbos y adjetivos de mandato (paramount, imperative, advocate, mandate)",
    thematic_domain: "Gobernanza, políticas corporativas, ética o resolución de conflictos"
  },
  {
    milestone_id: "C1-06",
    cefr_level: "C1",
    functional_cluster: "concession_argument",
    communicative_function: "Reconocer contraargumentos complejos antes de refutarlos con solidez",
    target_grammar: "Advanced Concession Clauses (Much as I admire..., Albeit + adj/clause, However + adj + S + V)",
    spiral_recycling: "Despite / Whereas (B2-11) -> estructura dialéctica sofisticada",
    core_vocabulary_tier: "Conectores concesivos y de contraste (notwithstanding, conversely, by the same token)",
    thematic_domain: "Ensayos argumentativos, debates éticos o defensa de postura"
  },
  {
    milestone_id: "C1-07",
    cefr_level: "C1",
    functional_cluster: "precision_reference",
    communicative_function: "Especificar alcances, proporciones y relaciones dentro de cláusulas complejas",
    target_grammar: "Complex Relative Clauses with Quantifiers & Prepositions (many of whom, at which point, the extent to which)",
    spiral_recycling: "Non-defining relatives (B2-10) -> precisión analítica y académica",
    core_vocabulary_tier: "Sustantivos abstractos de alcance (scope, threshold, benchmark, correlation)",
    thematic_domain: "Análisis de datos, estudios de caso o descripción de sistemas"
  },
  {
    milestone_id: "C1-08",
    cefr_level: "C1",
    functional_cluster: "stance_distancing",
    communicative_function: "Atribuir afirmaciones a fuentes externas manteniendo neutralidad crítica",
    target_grammar: "Advanced Impersonal Passive & Reporting (is alleged to have been, is widely perceived as having...)",
    spiral_recycling: "Impersonal Passive (B2-16) -> infinitivos perfectos y pasivos en reporte",
    core_vocabulary_tier: "Verbos de atribución crítica (attribute to, contend, corroborate, refute)",
    thematic_domain: "Periodismo de investigación, análisis de mercado o debates públicos"
  },
  {
    milestone_id: "C1-09",
    cefr_level: "C1",
    functional_cluster: "emphasis_rhetoric",
    communicative_function: "Focalizar acciones, causas o resultados mediante estructuras hendidas avanzadas",
    target_grammar: "Advanced Cleft & Pseudo-cleft Sentences (All I'm saying is..., What happened was that..., It wasn't until... that...)",
    spiral_recycling: "Cleft sentences básicas (B2-12) -> control del foco informativo en el discurso",
    core_vocabulary_tier: "Marcadores de aclaración y énfasis (fundamentally, precisely, in essence, boil down to)",
    thematic_domain: "Aclaración de malentendidos complejos, pitches o entrevistas"
  },
  {
    milestone_id: "C1-10",
    cefr_level: "C1",
    functional_cluster: "nuance_epistemic",
    communicative_function: "Evaluar tendencias, cambios graduales y comparaciones proporcionales",
    target_grammar: "Double Comparatives & Gradual Change (The more..., the less...; increasingly; by far the most...)",
    spiral_recycling: "Future Continuous/Perfect (B2-13) -> relación causal dinámica",
    core_vocabulary_tier: "Adjetivos y adverbios de escala (exponentially, marginally, disproportionately, negligible)",
    thematic_domain: "Transformación tecnológica, economía o comportamiento social"
  },
  {
    milestone_id: "C1-11",
    cefr_level: "C1",
    functional_cluster: "diplomacy_persuasion",
    communicative_function: "Suavizar afirmaciones categóricas y proyectar humildad intelectual",
    target_grammar: "Strategic Hedging & Distancing Language (It would appear that..., I'm inclined to believe, To put it mildly)",
    spiral_recycling: "Hedging básico (B2-06) -> matización de nivel C1/IELTS Band 8",
    core_vocabulary_tier: "Collocations de matiz (a nuanced view, a double-edged sword, open to interpretation)",
    thematic_domain: "Evaluación de desempeño, consultoría o discusiones sensibles"
  },
  {
    milestone_id: "C1-12",
    cefr_level: "C1",
    functional_cluster: "syntactic_economy",
    communicative_function: "Integrar circunstancias paralelas, causas y resultados en una sola unidad fluida",
    target_grammar: "Perfect & Passive Participle Clauses (Having been warned..., Left unchecked, the issue...)",
    spiral_recycling: "Participle clauses activas (B2-14) -> voz pasiva y anterioridad en participio",
    core_vocabulary_tier: "Verbos de impacto sistémico (exacerbate, alleviate, stem from, culminate in)",
    thematic_domain: "Análisis de causa-raíz, informes ejecutivos o narración histórica"
  },
  {
    milestone_id: "C1-13",
    cefr_level: "C1",
    functional_cluster: "complex_conditions",
    communicative_function: "Expresar hipótesis irreales con matiz de intención, rechazo o improbabilidad",
    target_grammar: "Modal Variations in Conditionals (If it weren't for..., But for..., Even if they were to...)",
    spiral_recycling: "Mixed Conditionals (B2-07) -> condiciones de excepción y dependencia crítica",
    core_vocabulary_tier: "Expresiones de dependencia (hinge on, pivotal, indispensable, detrimental)",
    thematic_domain: "Planificación estratégica, dependencias de proyectos o crisis"
  },
  {
    milestone_id: "C1-14",
    cefr_level: "C1",
    functional_cluster: "concession_argument",
    communicative_function: "Estructurar un argumento multifacético equilibrando ventajas, riesgos y condiciones",
    target_grammar: "Discourse Markers for Structuring & Shifting (That having been said, On balance, In light of, Granted)",
    spiral_recycling: "Cohesive devices (B2-20) -> arquitectura retórica de discurso extenso",
    core_vocabulary_tier: "Léxico de ponderación (outweigh, trade-off, caveat, prerequisite)",
    thematic_domain: "Toma de decisiones complejas, paneles o presentaciones largas"
  },
  {
    milestone_id: "C1-15",
    cefr_level: "C1",
    functional_cluster: "precision_reference",
    communicative_function: "Describir procesos de transformación y causalidad con verbos de cambio de estado",
    target_grammar: "Ergative Verbs & Complex Causatives (have someone do, get something done, trigger/prompt X to Y)",
    spiral_recycling: "Causative Have/Get (B2-09) -> agencia indirecta y dinámica de sistemas",
    core_vocabulary_tier: "Verbos causativos formales (facilitate, impede, foster, undermine)",
    thematic_domain: "Gestión del cambio organizacional, liderazgo o innovación"
  },
  {
    milestone_id: "C1-16",
    cefr_level: "C1",
    functional_cluster: "stance_distancing",
    communicative_function: "Expresar arrepentimiento, crítica retrospectiva o expectativas incumplidas con precisión",
    target_grammar: "Past Modals with Continuous/Passive (should have been doing, needn't have worried, was to have been)",
    spiral_recycling: "Wish / If only (B2-08) -> matiz entre acción innecesaria y obligación incumplida",
    core_vocabulary_tier: "Léxico de retrospectiva y responsabilidad (oversight, accountability, hindsight, negligent)",
    thematic_domain: "Auditorías post-mortem, lecciones aprendidas o ética profesional"
  },
  {
    milestone_id: "C1-17",
    cefr_level: "C1",
    functional_cluster: "idiomatic_register",
    communicative_function: "Incorporar phrasal verbs de tres palabras y collocations formales según el registro",
    target_grammar: "Multi-word Verbs & Register Shifting (equivalencias entre phrasal verbs C1 y verbos latinos)",
    spiral_recycling: "Phrasal verbs B2 -> dominio de registro formal vs. semiformal",
    core_vocabulary_tier: "Pares de registro (put up with / tolerate, do away with / abolish, come down to / stem from)",
    thematic_domain: "Adaptación de discurso entre equipo interno, clientes y junta directiva"
  },
  {
    milestone_id: "C1-18",
    cefr_level: "C1",
    functional_cluster: "emphasis_rhetoric",
    communicative_function: "Hacer preguntas retóricas, comentarios evaluativos y fronting para captar atención",
    target_grammar: "Fronting & Comment Clauses (Crucial though this is..., Strange as it may seem..., Needless to say)",
    spiral_recycling: "Orden SVO estándar -> flexibilidad sintáctica expresiva",
    core_vocabulary_tier: "Adverbios de actitud (paradoxically, ironically, tellingly, ostensibly)",
    thematic_domain: "Storytelling profesional, discursos persuasivos o columnas de opinión"
  },
  {
    milestone_id: "C1-19",
    cefr_level: "C1",
    functional_cluster: "nuance_epistemic",
    communicative_function: "Negociar acuerdos complejos y establecer límites con cortesía firme",
    target_grammar: "Tentative Language & Polite Refusal (I'm afraid that wouldn't be feasible, Were we to compromise on...)",
    spiral_recycling: "Indirect questions (B2-19) -> negociación diplomática de alto nivel",
    core_vocabulary_tier: "Léxico de negociación (concession, deadlock, common ground, non-negotiable)",
    thematic_domain: "Negociaciones contractuales, resolución de disputas o alianzas"
  },
  {
    milestone_id: "C1-20",
    cefr_level: "C1",
    functional_cluster: "concession_argument",
    communicative_function: "Sintetizar posturas divergentes y cerrar una intervención con autoridad y cohesión",
    target_grammar: "Nominalization & Academic/Executive Cohesion (transformar verbos/adjetivos en sustantivos abstractos)",
    spiral_recycling: "Discourse markers (B2-20) -> densidad léxica característica del C1",
    core_vocabulary_tier: "Sustantivos abstractos clave (implementation, feasibility, proliferation, resilience)",
    thematic_domain: "Síntesis ejecutiva, defensa de tesis o cierre de debate complejo"
  }
];

const rawC1C2 = [
  {
    milestone_id: "C2-01",
    cefr_level: "C2",
    functional_cluster: "stylistic_syntax",
    communicative_function: "Manipular el foco informativo y el ritmo discursivo mediante inversión y fronting literario/retórico",
    target_grammar: "Complex Inversion & Fronting (So compelling was the evidence that..., Little did they realize...)",
    spiral_recycling: "Negative inversion (C1-01) -> inversión con so/such y expresiones de lugar/modo",
    core_vocabulary_tier: "Adverbios enfáticos y verbos de impacto (utterly, overwhelmingly, underscore, herald)",
    thematic_domain: "Análisis cultural, discursos de apertura o crítica social"
  },
  {
    milestone_id: "C2-02",
    cefr_level: "C2",
    functional_cluster: "pragmatics_subtext",
    communicative_function: "Transmitir ironía sutil, escepticismo o desacuerdo implícito sin confrontación abierta",
    target_grammar: "Understatement, Litotes & Pragmatic Distancing (not altogether convincing, hardly a coincidence, I daresay)",
    spiral_recycling: "Strategic hedging (C1-11) -> subtexto británico/internacional de alta cortesía",
    core_vocabulary_tier: "Expresiones pragmáticas (beg to differ, with all due respect, a far cry from, take with a pinch of salt)",
    thematic_domain: "Crítica de políticas, reseñas intelectuales o diplomacia"
  },
  {
    milestone_id: "C2-03",
    cefr_level: "C2",
    functional_cluster: "lexical_precision",
    communicative_function: "Reemplazar vocabulario genérico por colocaciones exactas y verbos de matiz fino",
    target_grammar: "Fine-grained Lexical Collocations & Semantic Prosody (diferencias sutiles entre cuasi-sinónimos)",
    spiral_recycling: "Register shifting (C1-17) -> precisión semántica y connotación",
    core_vocabulary_tier: "Verbos de matiz (alleviate vs. mitigate, exacerbate vs. aggravate, scrutinize vs. peruse)",
    thematic_domain: "Redacción y edición de alto nivel, análisis legal o técnico"
  },
  {
    milestone_id: "C2-04",
    cefr_level: "C2",
    functional_cluster: "syntactic_compression",
    communicative_function: "Construir párrafos orales y escritos densos mediante nominalización y cláusulas absolutas",
    target_grammar: "Absolute Clauses & Heavy Nominalization (The negotiations having stalled..., All things considered...)",
    spiral_recycling: "Nominalization (C1-20) + Participle clauses (C1-12) -> arquitectura sintáctica compleja",
    core_vocabulary_tier: "Sustantivos abstractos y preposiciones complejas (in the wake of, by virtue of, irrespective of)",
    thematic_domain: "Informes de políticas públicas, filosofía o estrategia global"
  },
  {
    milestone_id: "C2-05",
    cefr_level: "C2",
    functional_cluster: "hypothetical_nuance",
    communicative_function: "Explorar escenarios contrafácticos complejos y condiciones arcaicas/formales",
    target_grammar: "Archaic/Literary Conditionals & Subjunctive Nuance (Be that as it may, Suffice it to say, Were it not for...)",
    spiral_recycling: "Inverted conditionals (C1-03) + Subjunctive (C1-05) -> fórmulas fijas de alta retórica",
    core_vocabulary_tier: "Fórmulas retóricas (by the same token, in the same vein, mutatis mutandis, a moot point)",
    thematic_domain: "Debates filosóficos, ética de la IA o dilemas regulatorios"
  },
  {
    milestone_id: "C2-06",
    cefr_level: "C2",
    functional_cluster: "figurative_idiomatic",
    communicative_function: "Usar metáforas conceptuales y lenguaje idiomático sin sonar forzado ni cliché",
    target_grammar: "Conceptual Metaphors & Extended Idiomaticity (metáforas de arquitectura, navegación, medicina, guerra)",
    spiral_recycling: "Multi-word verbs (C1-17) -> coherencia metafórica en el discurso",
    core_vocabulary_tier: "Collocations metafóricas (weather the storm, tip the scales, uncharted territory, double-edged)",
    thematic_domain: "Liderazgo en crisis, transformación industrial o ensayos"
  },
  {
    milestone_id: "C2-07",
    cefr_level: "C2",
    functional_cluster: "argument_architecture",
    communicative_function: "Desmontar falacias, conceder puntos secundarios y reconstruir un argumento con autoridad",
    target_grammar: "Dialectic Structuring & Counter-argumentation (While one might concede that..., That is not to say that...)",
    spiral_recycling: "Advanced concession (C1-06) -> refutación elegante y precisión lógica",
    core_vocabulary_tier: "Léxico de lógica y argumentación (fallacy, premise, substantiate, extrapolate, untenable)",
    thematic_domain: "Debates académicos, paneles de expertos o defensa de postura"
  },
  {
    milestone_id: "C2-08",
    cefr_level: "C2",
    functional_cluster: "register_versatility",
    communicative_function: "Alternar fluidamente entre registro académico/ejecutivo y lenguaje coloquial culto (code-switching)",
    target_grammar: "Register Elasticity & Colloquial Cultured Idioms (ajustar sintaxis y léxico al interlocutor en tiempo real)",
    spiral_recycling: "Ellipsis & Substitution (C1-04) -> naturalidad conversacional nativa",
    core_vocabulary_tier: "Expresiones coloquiales cultas (cut to the chase, play devil's advocate, read between the lines)",
    thematic_domain: "Networking internacional, entrevistas espontáneas o podcasts"
  },
  {
    milestone_id: "C2-09",
    cefr_level: "C2",
    functional_cluster: "epistemic_precision",
    communicative_function: "Calibrar la fuerza de una afirmación con matices epistémicos y evidenciales exactos",
    target_grammar: "Evidentiality & Epistemic Modality (would seem to suggest, cannot help but notice, is symptomatic of)",
    spiral_recycling: "Epistemic adverbs (C1-02) -> distanciamiento crítico sofisticado",
    core_vocabulary_tier: "Verbos y adverbios evidenciales (purport, ostensibly, unequivocally, tenuous)",
    thematic_domain: "Evaluación científica, periodismo analítico o auditoría"
  },
  {
    milestone_id: "C2-10",
    cefr_level: "C2",
    functional_cluster: "cohesion_rhythm",
    communicative_function: "Controlar el ritmo, la anáfora y la cohesión léxica en intervenciones extensas sin muletillas",
    target_grammar: "Anaphoric Reference, Parallelism & Rhetorical Rhythm (repetición estructural intencional y triads)",
    spiral_recycling: "Cleft sentences (C1-09) -> estilo oratorio y persuasión",
    core_vocabulary_tier: "Marcadores de transición sutil (in tandem with, concomitantly, by extension, as a corollary)",
    thematic_domain: "Conferencias, keynotes o presentaciones de alto impacto"
  },
  {
    milestone_id: "C2-11",
    cefr_level: "C2",
    functional_cluster: "pragmatics_subtext",
    communicative_function: "Gestionar desacuerdos de alto riesgo, objeciones emocionales y negociación de poder",
    target_grammar: "Face-saving Strategies & Diplomatic Pushback (I appreciate where you're coming from, however...)",
    spiral_recycling: "Polite refusal (C1-19) -> inteligencia emocional lingüística",
    core_vocabulary_tier: "Fórmulas de desescalada (de-escalate, bridge the gap, meet halfway, non-starter)",
    thematic_domain: "Mediación de conflictos, fusiones o negociaciones sensibles"
  },
  {
    milestone_id: "C2-12",
    cefr_level: "C2",
    functional_cluster: "lexical_precision",
    communicative_function: "Dominar adverbios de grado extremos, intensificadores no graduables y precisión descriptiva",
    target_grammar: "Non-gradable Adjectives & Collocational Intensifiers (bitterly disappointed, diametrically opposed, patently obvious)",
    spiral_recycling: "Double comparatives (C1-10) -> parejas intensificador-adjetivo exactas",
    core_vocabulary_tier: "Collocations intensificadoras (blatantly, inherently, inextricably, diametrically)",
    thematic_domain: "Crítica de arte, literatura, cine o análisis sociopolítico"
  },
  {
    milestone_id: "C2-13",
    cefr_level: "C2",
    functional_cluster: "syntactic_compression",
    communicative_function: "Sintetizar múltiples fuentes de información o posturas contradictorias en una sola intervención",
    target_grammar: "Complex Clause Embedding & Multi-source Synthesis (subordinación múltiple clara sin ambigüedad)",
    spiral_recycling: "Complex relative clauses (C1-07) -> claridad dentro de la complejidad",
    core_vocabulary_tier: "Verbos de síntesis (juxtapose, reconcile, synthesize, extrapolate, distill)",
    thematic_domain: "Resúmenes ejecutivos, comités o análisis comparativos"
  },
  {
    milestone_id: "C2-14",
    cefr_level: "C2",
    functional_cluster: "figurative_idiomatic",
    communicative_function: "Interpretar y producir humor sutil, juegos de palabras y referencias culturales implícitas",
    target_grammar: "Wordplay, Double Entendre & Cultural Allusion (ambigüedad controlada y matiz tonal)",
    spiral_recycling: "Comment clauses (C1-18) -> agilidad mental y naturalidad pragmática",
    core_vocabulary_tier: "Expresiones idiomáticas avanzadas (tongue-in-cheek, a blessing in disguise, split hairs)",
    thematic_domain: "Conversación social avanzada, medios de comunicación o storytelling"
  },
  {
    milestone_id: "C2-15",
    cefr_level: "C2",
    functional_cluster: "argument_architecture",
    communicative_function: "Evaluar implicaciones éticas, filosóficas y de largo plazo con rigor conceptual",
    target_grammar: "Abstract Conceptualization & Philosophical Framing (uso preciso de artículos y sustantivos incontables abstractos)",
    spiral_recycling: "Nominalization (C1-20) -> precisión conceptual en temas abstractos",
    core_vocabulary_tier: "Léxico conceptual (paradigm, autonomy, determinism, accountability, ethos)",
    thematic_domain: "Bioética, futuro del trabajo, sociedad y tecnología"
  },
  {
    milestone_id: "C2-16",
    cefr_level: "C2",
    functional_cluster: "cohesion_rhythm",
    communicative_function: "Improvisar respuestas estructuradas bajo presión sobre temas desconocidos o controvertidos",
    target_grammar: "Spontaneous Rhetorical Framing (apertura, desarrollo dialéctico, concesión y cierre contundente)",
    spiral_recycling: "Integración total C1–C2 -> fluidez sin esfuerzo consciente",
    core_vocabulary_tier: "Marcadores de agilidad mental (off the top of my head, to put it into perspective, ultimately)",
    thematic_domain: "Entrevistas ejecutivas, paneles en vivo o debates improvisados"
  }
];

const datasets = [
  { filename: 'curriculum_a2_b1.json', data: rawA2B1, expected: 20 },
  { filename: 'curriculum_b1_b2.json', data: rawB1B2, expected: 20 },
  { filename: 'curriculum_b2_c1.json', data: rawB2C1, expected: 20 },
  { filename: 'curriculum_c1_c2.json', data: rawC1C2, expected: 16 }
];

let totalMilestones = 0;
for (const set of datasets) {
  if (set.data.length !== set.expected) {
    throw new Error(`Mismatch in ${set.filename}: expected ${set.expected}, got ${set.data.length}`);
  }
  const filePath = path.join(curriculumDir, set.filename);
  fs.writeFileSync(filePath, JSON.stringify(set.data, null, 2), 'utf-8');
  console.log(`Saved ${set.filename} with ${set.data.length} milestones.`);
  totalMilestones += set.data.length;
}

console.log(`Total milestones generated: ${totalMilestones}/76`);
