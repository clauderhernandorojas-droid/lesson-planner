/**
 * ELT Curriculum & Lesson Engine — Frontend Controller
 * Etapa 1 / MVP (Paso 4: Speaking Bank & Propuesta de Evaluación Oral)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Estado Global de la Aplicación
  const state = {
    students: [],
    activeStudent: null,
    curriculumProgress: null,
    activeMilestone: null,
    isOnDemand: false,
    onDemandData: null,
    activeFilter: 'all',
    modalErrorsList: [],
    currentDraft: null,
    existingLessons: [],
    existingByMilestone: {},
    currentExistingMatch: null,
    completedAccordionOpen: false,

    // Estado Paso 4: Speaking Bank & Evaluación Oral
    activeCenterTab: 'view-curriculum', // 'view-curriculum' o 'view-speaking'
    speakingPrompts: [],
    speakingStats: { total: 0, pending: 0, mastered: 0, clusters: [] },
    speakingFilterCluster: 'all',
    speakingFilterStatus: 'all',
    speakingSearchQuery: '',
    assessmentProposal: [],
    projectorIndex: 0
  };

  // Elementos DOM Principales
  const studentsListEl = document.getElementById('students-list');
  const emptyStudentStateEl = document.getElementById('empty-student-state');
  const studentBannerEl = document.getElementById('student-banner');
  const curriculumContentAreaEl = document.getElementById('curriculum-content-area');
  const speakingContentAreaEl = document.getElementById('speaking-content-area');
  const milestonesListEl = document.getElementById('milestones-list');
  const milestonesCountLabelEl = document.getElementById('milestones-count-label');
  const speakingBankCountPillEl = document.getElementById('speaking-bank-count-pill');

  // Elementos Banner Estudiante
  const studentAvatarIconEl = document.getElementById('student-avatar-icon');
  const activeStudentNameEl = document.getElementById('active-student-name');
  const activeStudentTypeBadgeEl = document.getElementById('active-student-type-badge');
  const activeStudentLevelBadgeEl = document.getElementById('active-student-level-badge');
  const activeStudentMetaEl = document.getElementById('active-student-meta');
  const activeStudentErrorsTagsEl = document.getElementById('active-student-errors-tags');
  const progressLevelLabelEl = document.getElementById('progress-level-label');
  const progressPercentageLabelEl = document.getElementById('progress-percentage-label');
  const progressBarFillEl = document.getElementById('progress-bar-fill');
  const progressCountersEl = document.getElementById('progress-counters');

  // Tabs Centrales
  const tabBtnCurriculumEl = document.getElementById('tab-btn-curriculum');
  const tabBtnSpeakingEl = document.getElementById('tab-btn-speaking');

  // Elementos Siguiente Hito Recomendado
  const nextMilestoneCardEl = document.getElementById('next-milestone-card');
  const nextMilestoneIdEl = document.getElementById('next-milestone-id');
  const nextMilestoneClusterEl = document.getElementById('next-milestone-cluster');
  const nextMilestoneReasonEl = document.getElementById('next-milestone-reason');
  const nextMilestoneFunctionEl = document.getElementById('next-milestone-function');
  const nextMilestoneGrammarEl = document.getElementById('next-milestone-grammar');
  const btnSelectNextMilestone = document.getElementById('btn-select-next-milestone');

  // Elementos Preparador de Lección
  const selectionEmptyHintEl = document.getElementById('selection-empty-hint');
  const selectionActiveInfoEl = document.getElementById('selection-active-info');
  const prepTypeBadgeEl = document.getElementById('prep-type-badge');
  const prepTitleEl = document.getElementById('prep-title');
  const prepDescEl = document.getElementById('prep-desc');
  const prepGrammarEl = document.getElementById('prep-grammar');
  const chkReadingEl = document.getElementById('chk-reading');
  const chkListeningEl = document.getElementById('chk-listening');
  const selContextFormatEl = document.getElementById('sel-context-format');
  const selVocabGamesEl = document.getElementById('sel-vocab-games');
  const btnGenerateLesson = document.getElementById('btn-generate-lesson');
  const prepBtnHintEl = document.getElementById('prep-btn-hint');

  // Elementos Speaking Bank (Paso 4)
  const speakingPromptsListEl = document.getElementById('speaking-prompts-list');
  const inputSearchPromptsEl = document.getElementById('input-search-prompts');
  const selectFilterClusterEl = document.getElementById('select-filter-cluster');
  const selectFilterMasteryEl = document.getElementById('select-filter-mastery');
  const btnOpenAddManualPromptEl = document.getElementById('btn-open-add-manual-prompt');
  const btnProposeOralAssessmentEl = document.getElementById('btn-propose-oral-assessment');

  // Modales
  const studentModalEl = document.getElementById('student-modal');
  const studentFormEl = document.getElementById('student-form');
  const studentModalTitleEl = document.getElementById('student-modal-title');
  const studentIdFieldEl = document.getElementById('student-id-field');
  const formStudentNameEl = document.getElementById('form-student-name');
  const formStudentTypeEl = document.getElementById('form-student-type');
  const formStudentFocusEl = document.getElementById('form-student-focus');
  const formStudentProfessionEl = document.getElementById('form-student-profession');
  const formStudentLevelEl = document.getElementById('form-student-level');
  const formStudentInterestsEl = document.getElementById('form-student-interests');
  const inputNewErrorEl = document.getElementById('input-new-error');
  const btnAddErrorEl = document.getElementById('btn-add-error');
  const fossilizedBuilderListEl = document.getElementById('fossilized-builder-list');

  const onDemandModalEl = document.getElementById('on-demand-modal');
  const odTopicEl = document.getElementById('od-topic');
  const odFunctionEl = document.getElementById('od-function');
  const odLevelSelectEl = document.getElementById('od-level-select');
  const odDurationSelectEl = document.getElementById('od-duration-select');
  const odMilestoneSelectEl = document.getElementById('od-milestone-select');
  const odCustomGrammarWrapEl = document.getElementById('od-custom-grammar-wrap');
  const odMilestoneVocabWrapEl = document.getElementById('od-milestone-vocab-wrap');
  const odIncludeMilestoneVocabEl = document.getElementById('od-include-milestone-vocab');
  const odGrammarEl = document.getElementById('od-grammar');
  const odLiveSummaryEl = document.getElementById('od-live-summary');
  const btnApplyOnDemandEl = document.getElementById('btn-apply-on-demand');
  const btnGenerateOnDemandNowEl = document.getElementById('btn-generate-on-demand-now');

  // Modal Buscador Global de Hitos
  const globalSearchModalEl = document.getElementById('global-milestone-search-modal');
  const gsSearchInputEl = document.getElementById('gs-search-input');
  const gsBookFilterEl = document.getElementById('gs-book-filter');
  const gsResultsCountEl = document.getElementById('gs-results-count');
  const gsResultsListEl = document.getElementById('gs-results-list');
  const btnOpenGlobalSearchEl = document.getElementById('btn-open-global-search-modal');
  const btnOdOpenGlobalSearchEl = document.getElementById('btn-od-open-global-search');
  const btnCloseGlobalSearchEl = document.getElementById('btn-close-global-search-modal');
  const btnCancelGlobalSearchEl = document.getElementById('btn-cancel-global-search-modal');

  // Modal Review
  const lessonReviewModalEl = document.getElementById('lesson-review-modal');
  const revBadgeMilestoneEl = document.getElementById('rev-badge-milestone');
  const revModalTitleEl = document.getElementById('rev-modal-title');
  const btnCloseReviewModalEl = document.getElementById('btn-close-review-modal');
  const btnCancelReviewEl = document.getElementById('btn-cancel-review');
  const btnApproveLessonEl = document.getElementById('btn-approve-lesson');

  // Modal Éxito
  const lessonSuccessModalEl = document.getElementById('lesson-success-modal');
  const btnCloseSuccessModalEl = document.getElementById('btn-close-success-modal');
  const btnContinueEditingEl = document.getElementById('btn-continue-editing');
  const btnFinishSuccessEl = document.getElementById('btn-finish-success');
  const btnExistingEditEl = document.getElementById('btn-existing-edit');
  const linkViewPresentationEl = document.getElementById('link-view-presentation');
  const linkViewHomeworkEl = document.getElementById('link-view-homework');
  const linkViewMetadataEl = document.getElementById('link-view-metadata');
  const linkDownloadPresentationEl = document.getElementById('link-download-presentation');
  const linkDownloadHomeworkEl = document.getElementById('link-download-homework');
  const speakingSaveNoticeEl = document.getElementById('speaking-save-notice');

  // Modal Evaluación Oral (Paso 4)
  const oralAssessmentModalEl = document.getElementById('oral-assessment-modal');
  const btnCloseAssessmentModalEl = document.getElementById('btn-close-assessment-modal');
  const btnCloseAssessmentFooterEl = document.getElementById('btn-close-assessment-footer');
  const assessmentModalTitleEl = document.getElementById('assessment-modal-title');
  const assessmentModalSubtitleEl = document.getElementById('assessment-modal-subtitle');
  const btnModeListEl = document.getElementById('btn-mode-list');
  const btnModeProjectorEl = document.getElementById('btn-mode-projector');
  const btnCopyAssessmentEl = document.getElementById('btn-copy-assessment');
  const btnRegenAssessmentEl = document.getElementById('btn-regen-assessment');
  const assessmentListViewEl = document.getElementById('assessment-list-view');
  const assessmentProjectorViewEl = document.getElementById('assessment-projector-view');
  const projQNumberEl = document.getElementById('proj-q-number');
  const projQClusterEl = document.getElementById('proj-q-cluster');
  const projQMilestoneEl = document.getElementById('proj-q-milestone');
  const projQPromptEl = document.getElementById('proj-q-prompt');
  const btnProjPrevEl = document.getElementById('btn-proj-prev');
  const btnProjNextEl = document.getElementById('btn-proj-next');

  // Modal Pregunta Manual (Paso 4)
  const manualPromptModalEl = document.getElementById('manual-prompt-modal');
  const manualPromptFormEl = document.getElementById('manual-prompt-form');
  const manualPromptIdEl = document.getElementById('manual-prompt-id');
  const inputManualPromptTextEl = document.getElementById('input-manual-prompt-text');
  const inputManualPromptClusterEl = document.getElementById('input-manual-prompt-cluster');
  const inputManualPromptMilestoneEl = document.getElementById('input-manual-prompt-milestone');
  const selectManualPromptMasteryEl = document.getElementById('select-manual-prompt-mastery');
  const btnCloseManualPromptModalEl = document.getElementById('btn-close-manual-prompt-modal');
  const btnCancelManualPromptEl = document.getElementById('btn-cancel-manual-prompt');

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================
  init();

  async function init() {
    setupEventListeners();
    await loadCurriculumMeta();
    await loadExistingLessons();
    await loadStudents();
  }

  async function loadCurriculumMeta() {
    try {
      const res = await fetch('/api/curriculum');
      if (!res.ok) return;
      const data = await res.json();
      const counts = data.counts || {};
      state.curriculumCounts = counts;
      if (formStudentLevelEl) {
        Array.from(formStudentLevelEl.options).forEach(opt => {
          const book = opt.dataset.book;
          const baseLabel = opt.dataset.baseLabel || opt.textContent;
          if (book && typeof counts[book] === 'number' && counts[book] > 0) {
            opt.textContent = baseLabel.replace(/\)$/, ` • ${counts[book]} hitos)`);
          } else {
            opt.textContent = baseLabel;
          }
        });
      }
    } catch (err) {
      console.warn('No se pudo cargar conteo dinámico del currículo:', err);
    }
  }

  async function loadExistingLessons() {
    try {
      const res = await fetch('/api/lessons/existing');
      if (!res.ok) return;
      const data = await res.json();
      state.existingLessons = Array.isArray(data.lessons) ? data.lessons : [];
      state.existingByMilestone = data.by_milestone || {};
    } catch (err) {
      console.warn('No se pudo cargar catálogo de lecciones existentes:', err);
    }
  }

  // ==========================================
  // CARGA DE DATOS API
  // ==========================================
  async function loadStudents(selectIdAfter = null) {
    try {
      const res = await fetch('/api/students');
      if (!res.ok) throw new Error('Error al cargar estudiantes');
      state.students = await res.json();
      renderStudentsList();

      if (state.students.length > 0) {
        const toSelect = selectIdAfter
          ? state.students.find(s => s.id === selectIdAfter) || state.students[0]
          : (state.activeStudent ? state.students.find(s => s.id === state.activeStudent.id) || state.students[0] : state.students[0]);
        selectStudent(toSelect.id);
      } else {
        showEmptyState();
      }
    } catch (err) {
      console.error(err);
      studentsListEl.innerHTML = `<div class="loading-placeholder">Error al conectar con la base de datos local.</div>`;
    }
  }

  async function selectStudent(studentId) {
    try {
      const student = state.students.find(s => s.id === studentId);
      if (!student) return;

      state.activeStudent = student;
      renderStudentsList();

      // Cargar progreso y ruta curricular
      const res = await fetch(`/api/students/${studentId}/curriculum-progress`);
      if (!res.ok) throw new Error('Error al cargar progreso curricular');
      state.curriculumProgress = await res.json();

      // Activar automáticamente la píldora del libro correspondiente al nivel del estudiante
      const rawAutoBook = state.curriculumProgress.recommended_book || 'all';
      const hasMatchingPill = Boolean(document.querySelector(`.filter-pill[data-filter="${rawAutoBook}"]`));
      const autoBookFilter = hasMatchingPill ? rawAutoBook : 'all';
      state.activeFilter = autoBookFilter;
      document.querySelectorAll('.filter-pill').forEach(pill => {
        pill.classList.toggle('active', pill.dataset.filter === autoBookFilter);
      });

      // Cargar Speaking Bank del alumno
      await loadSpeakingBank(studentId);

      // Mostrar vistas
      emptyStudentStateEl.style.display = 'none';
      studentBannerEl.style.display = 'flex';

      switchCenterTab(state.activeCenterTab);

      renderStudentBanner();
      renderCurriculumView();

      if (state.curriculumProgress.next_recommended) {
        setMilestoneForPrep(state.curriculumProgress.next_recommended);
      }
    } catch (err) {
      console.error('Error al seleccionar estudiante:', err);
    }
  }

  // ==========================================
  // GESTIÓN DE PESTAÑAS CENTRALES (PASO 4)
  // ==========================================
  function switchCenterTab(viewName) {
    state.activeCenterTab = viewName;
    if (viewName === 'view-curriculum') {
      tabBtnCurriculumEl.classList.add('active');
      tabBtnSpeakingEl.classList.remove('active');
      curriculumContentAreaEl.style.display = 'block';
      speakingContentAreaEl.style.display = 'none';
    } else {
      tabBtnCurriculumEl.classList.remove('active');
      tabBtnSpeakingEl.classList.add('active');
      curriculumContentAreaEl.style.display = 'none';
      speakingContentAreaEl.style.display = 'flex';
      renderSpeakingBankView();
    }
  }

  // ==========================================
  // SPEAKING BANK: CARGA Y ACCIONES (PASO 4)
  // ==========================================
  async function loadSpeakingBank(studentId) {
    try {
      const params = new URLSearchParams();
      if (state.speakingFilterCluster !== 'all') params.set('cluster', state.speakingFilterCluster);
      if (state.speakingFilterStatus !== 'all') params.set('status', state.speakingFilterStatus);
      if (state.speakingSearchQuery.trim()) params.set('search', state.speakingSearchQuery.trim());

      const res = await fetch(`/api/students/${studentId}/speaking-bank?${params.toString()}`);
      if (!res.ok) throw new Error('Error al cargar preguntas orales');

      const data = await res.json();
      state.speakingPrompts = data.prompts || [];
      state.speakingStats = data.stats || { total: 0, pending: 0, mastered: 0, clusters: [] };

      speakingBankCountPillEl.textContent = state.speakingStats.total;
      renderSpeakingFilterOptions(state.speakingStats.clusters || []);
      renderSpeakingBankView();
    } catch (err) {
      console.error('Error al cargar Speaking Bank:', err);
    }
  }

  function renderSpeakingFilterOptions(clusters) {
    const currentVal = selectFilterClusterEl.value;
    selectFilterClusterEl.innerHTML = `<option value="all">Todos los Clusters (${clusters.length})</option>` +
      clusters.map(c => `<option value="${escapeHtml(c)}" ${currentVal === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
  }

  function renderSpeakingBankView() {
    if (!state.activeStudent) return;

    if (state.speakingPrompts.length === 0) {
      speakingPromptsListEl.innerHTML = `
        <div class="empty-state" style="margin: 1.5rem auto;">
          <div class="empty-icon">🎙️</div>
          <h3>Sin preguntas orales acumuladas aún</h3>
          <p>Las preguntas se recolectan automáticamente cada vez que apruebas una lección de clase, o puedes añadir una manualmente con el botón "+ Agregar Pregunta Manual".</p>
        </div>`;
      return;
    }

    speakingPromptsListEl.innerHTML = state.speakingPrompts.map(p => {
      const isMastered = p.mastery_status === 'mastered';
      return `
        <div class="speaking-prompt-card ${isMastered ? 'mastered' : 'pending'}" data-prompt-id="${p.id}">
          <div class="speaking-card-content">
            <div class="speaking-prompt-text">"${escapeHtml(p.prompt)}"</div>
            <div class="speaking-meta-row">
              <span class="m-id-badge">${escapeHtml(p.milestone_id || 'GENERAL')}</span>
              <span class="cluster-tag">${escapeHtml(p.functional_cluster || 'general_speaking')}</span>
              <span style="font-size: 0.72rem; color: var(--text-dim);">${new Date(p.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div class="speaking-card-actions">
            <button class="btn-mastery-toggle ${isMastered ? 'btn-mastery-mastered' : 'btn-mastery-pending'} btn-toggle-mastery" data-prompt-id="${p.id}" data-current="${p.mastery_status}">
              ${isMastered ? '✅ Dominada' : '⏳ Por reforzar'}
            </button>
            <button class="btn btn-outline btn-sm btn-edit-prompt" data-prompt-id="${p.id}" title="Editar">✏️</button>
            <button class="btn btn-outline-danger btn-sm btn-delete-prompt" data-prompt-id="${p.id}" title="Eliminar">🗑️</button>
          </div>
        </div>
      `;
    }).join('');

    // Listeners de alternar dominio
    speakingPromptsListEl.querySelectorAll('.btn-toggle-mastery').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const pid = btn.dataset.promptId;
        const current = btn.dataset.current;
        const newStatus = current === 'mastered' ? 'pending' : 'mastered';
        await updatePromptMastery(pid, newStatus);
      });
    });

    // Listeners de editar
    speakingPromptsListEl.querySelectorAll('.btn-edit-prompt').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = parseInt(btn.dataset.promptId, 10);
        const obj = state.speakingPrompts.find(p => p.id === pid);
        if (obj) openManualPromptModal(obj);
      });
    });

    // Listeners de eliminar
    speakingPromptsListEl.querySelectorAll('.btn-delete-prompt').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const pid = btn.dataset.promptId;
        if (confirm('¿Eliminar esta pregunta del banco acumulativo?')) {
          await deletePrompt(pid);
        }
      });
    });
  }

  async function updatePromptMastery(promptId, newStatus) {
    try {
      const res = await fetch(`/api/speaking-bank/${promptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mastery_status: newStatus })
      });
      if (!res.ok) throw new Error('Error al actualizar');
      await loadSpeakingBank(state.activeStudent.id);
    } catch (err) {
      console.error(err);
      alert('Error al actualizar estado de la pregunta');
    }
  }

  async function deletePrompt(promptId) {
    try {
      const res = await fetch(`/api/speaking-bank/${promptId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      await loadSpeakingBank(state.activeStudent.id);
    } catch (err) {
      console.error(err);
      alert('Error al eliminar pregunta');
    }
  }

  // ==========================================
  // EVALUACIÓN ORAL: PROPUESTA Y PROYECCIÓN (PASO 4)
  // ==========================================
  async function handleProposeAssessment() {
    if (!state.activeStudent) return;
    try {
      const res = await fetch(`/api/students/${state.activeStudent.id}/speaking-assessment-proposal`);
      if (!res.ok) throw new Error('Error al generar propuesta');
      const data = await res.json();

      if (!data.proposal || data.proposal.length === 0) {
        alert(data.message || 'El banco no cuenta con preguntas suficientes para proponer una evaluación.');
        return;
      }

      state.assessmentProposal = data.proposal;
      state.projectorIndex = 0;

      assessmentModalTitleEl.textContent = `Propuesta de Evaluación Oral — ${data.student_name} (${data.target_cefr_level})`;
      assessmentModalSubtitleEl.textContent = `Batería balanceada de ${data.proposal.length} preguntas rotando entre distintos clusters temáticos.`;

      renderAssessmentListView();
      renderAssessmentProjectorSlide();

      // Iniciar en modo lista
      btnModeListEl.classList.add('active');
      btnModeProjectorEl.classList.remove('active');
      assessmentListViewEl.style.display = 'flex';
      assessmentProjectorViewEl.style.display = 'none';

      oralAssessmentModalEl.style.display = 'flex';
    } catch (err) {
      console.error(err);
      alert('Error al generar evaluación oral: ' + err.message);
    }
  }

  function renderAssessmentListView() {
    assessmentListViewEl.innerHTML = state.assessmentProposal.map((item, idx) => `
      <div class="assessment-item-card" data-idx="${idx}">
        <div class="assessment-item-left">
          <span class="q-number-pill">#${idx + 1}</span>
          <div>
            <div class="assessment-prompt-text">"${escapeHtml(item.prompt)}"</div>
            <div class="speaking-meta-row">
              <span class="m-id-badge">${escapeHtml(item.milestone_id || 'GENERAL')}</span>
              <span class="cluster-tag">${escapeHtml(item.functional_cluster)}</span>
              <span class="badge ${item.mastery_status === 'mastered' ? 'stat-completed' : 'stat-consolidation'}" style="font-size: 0.7rem;">
                ${item.mastery_status === 'mastered' ? 'Repaso' : 'Por Consolidar'}
              </span>
            </div>
          </div>
        </div>
        <div>
          <button class="btn btn-outline btn-sm btn-replace-assessment-q" data-idx="${idx}" title="Reemplazar por otra pregunta de este cluster">
            🔄 Cambiar
          </button>
        </div>
      </div>
    `).join('');

    // Reemplazo individual de pregunta
    assessmentListViewEl.querySelectorAll('.btn-replace-assessment-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        replaceAssessmentQuestion(idx);
      });
    });
  }

  function replaceAssessmentQuestion(idx) {
    const current = state.assessmentProposal[idx];
    const currentIds = new Set(state.assessmentProposal.map(p => p.id));

    // Buscar otra pregunta del mismo cluster o del banco que no esté en la selección
    const sameClusterCandidate = state.speakingPrompts.find(p => p.functional_cluster === current.functional_cluster && !currentIds.has(p.id));
    const anyCandidate = sameClusterCandidate || state.speakingPrompts.find(p => !currentIds.has(p.id));

    if (anyCandidate) {
      state.assessmentProposal[idx] = anyCandidate;
      renderAssessmentListView();
      renderAssessmentProjectorSlide();
    } else {
      alert('No hay más preguntas disponibles en el banco para reemplazar esta.');
    }
  }

  function renderAssessmentProjectorSlide() {
    if (state.assessmentProposal.length === 0) return;
    const item = state.assessmentProposal[state.projectorIndex];
    projQNumberEl.textContent = `Question ${state.projectorIndex + 1} of ${state.assessmentProposal.length}`;
    projQClusterEl.textContent = item.functional_cluster;
    projQMilestoneEl.textContent = item.milestone_id || 'GENERAL';
    projQPromptEl.textContent = `"${item.prompt}"`;

    btnProjPrevEl.disabled = state.projectorIndex === 0;
    btnProjNextEl.disabled = state.projectorIndex === state.assessmentProposal.length - 1;
  }

  function copyAssessmentToClipboard() {
    if (state.assessmentProposal.length === 0) return;
    const sName = state.activeStudent ? state.activeStudent.name : 'Student';
    const lines = [
      `=== EVALUACIÓN ORAL: ${sName} ===`,
      `Fecha: ${new Date().toLocaleDateString()}`,
      `Total de preguntas: ${state.assessmentProposal.length}\n`
    ];

    state.assessmentProposal.forEach((p, i) => {
      lines.push(`${i + 1}. [${p.functional_cluster}] "${p.prompt}"`);
    });

    const text = lines.join('\n');
    navigator.clipboard.writeText(text).then(() => {
      alert('¡Batería de preguntas copiada al portapapeles!');
    }).catch(err => {
      console.error(err);
      alert('No se pudo copiar automáticamente: ' + err.message);
    });
  }

  // Modal Pregunta Manual
  function openManualPromptModal(promptObj = null) {
    manualPromptFormEl.reset();
    if (promptObj) {
      document.getElementById('manual-prompt-modal-title').textContent = 'Editar Pregunta Oral';
      manualPromptIdEl.value = promptObj.id;
      inputManualPromptTextEl.value = promptObj.prompt;
      inputManualPromptClusterEl.value = promptObj.functional_cluster || '';
      inputManualPromptMilestoneEl.value = promptObj.milestone_id || '';
      selectManualPromptMasteryEl.value = promptObj.mastery_status || 'pending';
    } else {
      document.getElementById('manual-prompt-modal-title').textContent = 'Agregar Pregunta Oral al Banco';
      manualPromptIdEl.value = '';
      selectManualPromptMasteryEl.value = 'pending';
    }
    manualPromptModalEl.style.display = 'flex';
    inputManualPromptTextEl.focus();
  }

  // ==========================================
  // RENDERIZADO GENERAL Y VISTAS EXISTENTES
  // ==========================================
  function showEmptyState() {
    state.activeStudent = null;
    state.curriculumProgress = null;
    state.activeMilestone = null;
    state.speakingPrompts = [];
    emptyStudentStateEl.style.display = 'flex';
    studentBannerEl.style.display = 'none';
    curriculumContentAreaEl.style.display = 'none';
    speakingContentAreaEl.style.display = 'none';
    clearLessonPrepPanel();
  }

  function formatLevelBadge(level) {
    const norm = String(level || '').trim().toUpperCase();
    if (norm === 'A0' || norm === 'A0-A1' || norm === 'STARTER' || norm === 'F2F_STR') return 'A0–A1 · F2F_STR';
    if (norm === 'A1' || norm === 'F2F_ELEM') return 'A1 · F2F_ELEM';
    if (norm === 'A2' || norm === 'A1-A2' || norm === 'A2+' || norm === 'F2F_PRE') return 'A2 · F2F_PRE';
    if (norm === 'B1' || norm === 'A2-B1' || norm === 'B1+' || norm === 'F2F_INT') return 'B1 · F2F_INT';
    if (norm === 'B2' || norm === 'B1-B2' || norm === 'F2F_UPP') return 'B2 · F2F_UPP';
    if (norm === 'C1' || norm === 'B2-C1' || norm === 'C1-C2' || norm === 'F2F_ADV') return 'C1 · F2F_ADV';
    return 'B1 · F2F_INT';
  }

  function renderStudentsList() {
    if (state.students.length === 0) {
      studentsListEl.innerHTML = `
        <div class="loading-placeholder">
          No hay estudiantes registrados.<br>Crea el primero con "+ Nuevo".
        </div>`;
      return;
    }

    studentsListEl.innerHTML = state.students.map(s => {
      const isActive = state.activeStudent && state.activeStudent.id === s.id;
      const isPair = s.student_type === 'pair';
      const icon = isPair ? '👥' : '👤';
      const completedCount = (s.completed_milestones || []).length;
      const focusLabel = s.lesson_focus === 'profession' ? 'According to Profession' : 'General English';
      const levelBadgeText = formatLevelBadge(s.target_cefr_level);

      return `
        <div class="student-item-card ${isActive ? 'active' : ''}" data-student-id="${s.id}">
          <div class="student-item-header">
            <span class="student-item-name">
              <span class="student-item-type">${icon}</span>
              ${escapeHtml(s.name)}
            </span>
          </div>
          <div class="student-item-profession">
            ${escapeHtml(s.profession || 'Sin profesión especificada')} • <span style="opacity:0.8;">${focusLabel}</span>
          </div>
          <div class="student-item-footer">
            <span class="badge-level">${escapeHtml(levelBadgeText)}</span>
            <span class="student-progress-mini">${completedCount} completados</span>
          </div>
        </div>
      `;
    }).join('');

    studentsListEl.querySelectorAll('.student-item-card').forEach(card => {
      card.addEventListener('click', () => {
        const sid = parseInt(card.dataset.studentId, 10);
        selectStudent(sid);
      });
    });
  }

  function renderStudentBanner() {
    if (!state.activeStudent || !state.curriculumProgress) return;
    const s = state.activeStudent;
    const stats = state.curriculumProgress.stats || {};
    const levelBadgeText = formatLevelBadge(s.target_cefr_level);

    const isPair = s.student_type === 'pair';
    studentAvatarIconEl.textContent = isPair ? '👥' : '👤';
    activeStudentNameEl.textContent = s.name;
    activeStudentTypeBadgeEl.textContent = isPair ? 'Pareja' : 'Individual';
    activeStudentLevelBadgeEl.textContent = levelBadgeText;

    const focusBadgeEl = document.getElementById('active-student-focus-badge');
    if (focusBadgeEl) {
      const isProf = s.lesson_focus === 'profession';
      focusBadgeEl.textContent = isProf ? 'According to Profession' : 'General English';
      focusBadgeEl.style.background = isProf ? 'rgba(139,92,246,0.14)' : 'rgba(14,165,233,0.14)';
      focusBadgeEl.style.color = isProf ? '#6d28d9' : '#0369a1';
      focusBadgeEl.style.borderColor = isProf ? 'rgba(139,92,246,0.32)' : 'rgba(14,165,233,0.3)';
    }

    activeStudentMetaEl.textContent = `${s.profession || 'Profesión no indicada'} • ${s.interests || 'Intereses transversales'}`;

    if (s.fossilized_errors && s.fossilized_errors.length > 0) {
      activeStudentErrorsTagsEl.innerHTML = s.fossilized_errors.map(err => `
        <span class="fossilized-tag">${escapeHtml(err)}</span>
      `).join('');
    } else {
      activeStudentErrorsTagsEl.innerHTML = `<span class="tag-empty">Ningún error recurrente registrado aún (pulsa Editar Perfil)</span>`;
    }

    const completedVal = Number.isFinite(stats.completed) ? stats.completed : 0;
    const consolidationVal = Number.isFinite(stats.in_consolidation)
      ? stats.in_consolidation
      : (Array.isArray(s.in_consolidation_milestones) ? s.in_consolidation_milestones.length : 0);
    const pendingVal = Number.isFinite(stats.pending) ? stats.pending : 0;
    const skippedVal = Number.isFinite(stats.skipped)
      ? stats.skipped
      : (Array.isArray(s.skipped_milestones) ? s.skipped_milestones.length : 0);
    const totalVal = Number.isFinite(stats.total) ? stats.total : (completedVal + pendingVal);
    const pctVal = Number.isFinite(stats.percentage) ? stats.percentage : 0;

    progressLevelLabelEl.textContent = levelBadgeText;
    progressPercentageLabelEl.textContent = `${pctVal}% completado (${completedVal}/${totalVal})`;
    progressBarFillEl.style.width = `${pctVal}%`;

    progressCountersEl.innerHTML = `
      <span class="stat-pill stat-completed">✅ ${completedVal} Completados</span>
      <span class="stat-pill stat-consolidation">🔄 ${consolidationVal} En consolidación</span>
      <span class="stat-pill stat-pending">⏳ ${pendingVal} Pendientes</span>
      <span class="stat-pill stat-skipped">🚫 ${skippedVal} Omitidos</span>
    `;
  }

  function renderCurriculumView() {
    if (!state.curriculumProgress) return;
    const prog = state.curriculumProgress;
    const bookTotals = prog.book_totals || {};

    // Ocultar dinámicamente cualquier píldora de libro sin hitos reales en la BD
    document.querySelectorAll('.filter-pill').forEach(pill => {
      const f = pill.dataset.filter;
      if (f === 'all') {
        pill.style.display = '';
      } else {
        pill.style.display = (bookTotals[f] || 0) > 0 ? '' : 'none';
      }
    });
    if (state.activeFilter !== 'all' && !(bookTotals[state.activeFilter] > 0)) {
      state.activeFilter = 'all';
      document.querySelectorAll('.filter-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.filter === 'all');
      });
    }

    if (prog.next_recommended) {
      nextMilestoneCardEl.style.display = 'block';
      nextMilestoneIdEl.textContent = prog.next_recommended.milestone_id;
      nextMilestoneClusterEl.textContent = prog.next_recommended.functional_cluster;
      nextMilestoneReasonEl.textContent = `• ${prog.next_recommended.reason}`;
      nextMilestoneFunctionEl.textContent = prog.next_recommended.communicative_function;
      nextMilestoneGrammarEl.textContent = prog.next_recommended.target_grammar;
    } else {
      nextMilestoneCardEl.style.display = 'none';
    }

    renderMilestonesTable();
  }

  let toastTimer = null;
  function showToast(message, isError = false) {
    let el = document.getElementById('elt-toast-el');
    if (!el) {
      el = document.createElement('div');
      el.id = 'elt-toast-el';
      el.className = 'elt-toast';
      document.body.appendChild(el);
    }
    el.className = `elt-toast${isError ? ' error' : ''}`;
    el.textContent = message;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  async function revealSavedLessonInExplorer({ milestoneId, duration, localPath, lessonId }) {
    try {
      const res = await fetch('/api/library/reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          library_local_path: localPath || undefined,
          lesson_id: lessonId || undefined,
          milestone_id: milestoneId || undefined,
          duration: duration ? Number(duration) : undefined
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        showToast(data.error || 'No se pudo abrir la carpeta local.', true);
        return;
      }
      showToast(`📁 Abierto en Explorador: ${data.path}`);
    } catch (err) {
      console.error('Error al revelar archivo:', err);
      showToast('Error de conexión al intentar abrir la carpeta.', true);
    }
  }

  function renderMilestoneCardHtml(m) {
    const isSelected = state.activeMilestone && !state.isOnDemand && state.activeMilestone.milestone_id === m.milestone_id;
    const metaLine = m.source_ref ? `📘 ${m.source_ref} • Nivel ${m.cefr_level}` : (m.spiral_recycling || '');
    const savedBucket = state.existingByMilestone[String(m.milestone_id || '').toUpperCase()] || {};
    const rec60 = savedBucket['60'] || null;
    const rec90 = savedBucket['90'] || null;
    const has60 = !!rec60;
    const has90 = !!rec90;
    const isSavedInDb = has60 || has90;

    let dbTagHtml = '';
    if (has60 && has90) {
      dbTagHtml = `
        <span class="db-saved-group">
          <span class="db-saved-prefix">✓ En BD:</span>
          <button type="button" class="db-saved-tag btn-reveal-db" data-milestone-id="${escapeHtml(m.milestone_id)}" data-duration="60" data-local-path="${escapeHtml(rec60.library_local_path || '')}" data-lesson-id="${escapeHtml(rec60.id || '')}" title="Abrir ubicación del archivo de 60 min en el Explorador">📁 60m</button>
          ${rec60.id && rec60.can_edit !== false ? `<button type="button" class="db-saved-tag btn-edit-db" data-lesson-id="${escapeHtml(rec60.id)}" title="Reabrir lección de 60 min en el editor por etapas">✏️</button>` : ''}
          <button type="button" class="db-saved-tag btn-reveal-db" data-milestone-id="${escapeHtml(m.milestone_id)}" data-duration="90" data-local-path="${escapeHtml(rec90.library_local_path || '')}" data-lesson-id="${escapeHtml(rec90.id || '')}" title="Abrir ubicación del archivo de 90 min en el Explorador">📁 90m</button>
          ${rec90.id && rec90.can_edit !== false ? `<button type="button" class="db-saved-tag btn-edit-db" data-lesson-id="${escapeHtml(rec90.id)}" title="Reabrir lección de 90 min en el editor por etapas">✏️</button>` : ''}
        </span>
      `;
    } else if (has60) {
      dbTagHtml = `
        <span class="db-saved-group">
          <button type="button" class="db-saved-tag btn-reveal-db" data-milestone-id="${escapeHtml(m.milestone_id)}" data-duration="60" data-local-path="${escapeHtml(rec60.library_local_path || '')}" data-lesson-id="${escapeHtml(rec60.id || '')}" title="Abrir ubicación del archivo en el Explorador">✓ En BD · 60m 📁</button>
          ${rec60.id && rec60.can_edit !== false ? `<button type="button" class="db-saved-tag btn-edit-db" data-lesson-id="${escapeHtml(rec60.id)}" title="Reabrir lección de 60 min en el editor por etapas">✏️</button>` : ''}
        </span>
      `;
    } else if (has90) {
      dbTagHtml = `
        <span class="db-saved-group">
          <button type="button" class="db-saved-tag btn-reveal-db" data-milestone-id="${escapeHtml(m.milestone_id)}" data-duration="90" data-local-path="${escapeHtml(rec90.library_local_path || '')}" data-lesson-id="${escapeHtml(rec90.id || '')}" title="Abrir ubicación del archivo en el Explorador">✓ En BD · 90m 📁</button>
          ${rec90.id && rec90.can_edit !== false ? `<button type="button" class="db-saved-tag btn-edit-db" data-lesson-id="${escapeHtml(rec90.id)}" title="Reabrir lección de 90 min en el editor por etapas">✏️</button>` : ''}
        </span>
      `;
    }

    return `
      <div class="milestone-item-card status-${m.status} ${isSavedInDb ? 'is-saved-in-db' : ''} ${isSelected ? 'is-selected-for-prep' : ''}" data-milestone-id="${m.milestone_id}">
        <div class="milestone-card-col-id">
          <span class="m-id-badge">${m.milestone_id}</span>
          <span class="m-cluster-badge" title="${m.book_code || m.functional_cluster}">${m.book_code || m.functional_cluster}</span>
        </div>

        <div class="milestone-card-col-details">
          <div class="m-can-do-row">
            <span class="m-can-do">${escapeHtml(m.communicative_goal || m.communicative_function)}</span>
            ${dbTagHtml}
          </div>
          <div class="m-grammar-line"><strong>Foco:</strong> ${escapeHtml(m.core_focus || m.target_grammar)}</div>
          <div class="m-spiral-line">${escapeHtml(metaLine)}</div>
        </div>

        <div class="milestone-card-col-status">
          <select class="status-select" data-milestone-id="${m.milestone_id}">
            <option value="pending" ${m.status === 'pending' ? 'selected' : ''}>⏳ Pendiente</option>
            <option value="in_consolidation" ${m.status === 'in_consolidation' ? 'selected' : ''}>🔄 En consolidación</option>
            <option value="completed" ${m.status === 'completed' ? 'selected' : ''}>✅ Completado</option>
            <option value="skipped" ${m.status === 'skipped' ? 'selected' : ''}>🚫 Omitido</option>
          </select>
        </div>

        <div class="milestone-card-col-action">
          <button class="btn ${isSelected ? 'btn-accent' : 'btn-outline-primary'} btn-sm btn-select-milestone" data-milestone-id="${m.milestone_id}">
            ${isSelected ? '✓ En Preparación' : 'Seleccionar'}
          </button>
        </div>
      </div>
    `;
  }

  function bindMilestoneCardEvents(containerEl, sourceList) {
    if (!containerEl) return;
    containerEl.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', async (e) => {
        e.stopPropagation();
        const mid = sel.dataset.milestoneId;
        const newStatus = sel.value;
        await changeMilestoneStatus(mid, newStatus);
      });
    });

    containerEl.querySelectorAll('.btn-select-milestone').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mid = btn.dataset.milestoneId;
        const milestoneObj = sourceList.find(m => m.milestone_id === mid);
        if (milestoneObj) {
          setMilestoneForPrep(milestoneObj);
        }
      });
    });

    containerEl.querySelectorAll('.btn-reveal-db').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        revealSavedLessonInExplorer({
          milestoneId: btn.dataset.milestoneId,
          duration: btn.dataset.duration,
          localPath: btn.dataset.localPath,
          lessonId: btn.dataset.lessonId
        });
      });
    });

    containerEl.querySelectorAll('.btn-edit-db').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openExistingLessonInEditor(btn.dataset.lessonId);
      });
    });
  }

  const btnToggleCompletedAccordionEl = document.getElementById('btn-toggle-completed-accordion');
  const completedAccordionLabelEl = document.getElementById('completed-accordion-label');
  const completedMilestonesListEl = document.getElementById('completed-milestones-list');

  if (btnToggleCompletedAccordionEl) {
    btnToggleCompletedAccordionEl.addEventListener('click', () => {
      state.completedAccordionOpen = !state.completedAccordionOpen;
      renderCompletedAccordion();
    });
  }

  function renderCompletedAccordion() {
    if (!state.curriculumProgress || !completedAccordionLabelEl || !completedMilestonesListEl) return;
    const allCompleted = Array.isArray(state.curriculumProgress.completed_milestones)
      ? state.curriculumProgress.completed_milestones
      : [];

    const filteredCompleted = allCompleted.filter(m => {
      if (state.activeFilter === 'all') return true;
      return m.book_code === state.activeFilter;
    });

    const arrow = state.completedAccordionOpen ? '▾' : '▸';
    const filterTag = state.activeFilter === 'all' ? '' : ` · ${state.activeFilter}`;
    completedAccordionLabelEl.textContent = `${arrow} Hitos Completados (${filteredCompleted.length})${filterTag}`;
    if (btnToggleCompletedAccordionEl) {
      btnToggleCompletedAccordionEl.setAttribute('aria-expanded', state.completedAccordionOpen ? 'true' : 'false');
    }

    if (!state.completedAccordionOpen) {
      completedMilestonesListEl.style.display = 'none';
      return;
    }

    completedMilestonesListEl.style.display = 'flex';
    if (filteredCompleted.length === 0) {
      completedMilestonesListEl.innerHTML = `<div class="loading-placeholder" style="padding: 0.75rem;">Aún no hay hitos completados en esta vista.</div>`;
      return;
    }

    completedMilestonesListEl.innerHTML = filteredCompleted.map(renderMilestoneCardHtml).join('');
    bindMilestoneCardEvents(completedMilestonesListEl, filteredCompleted);
  }

  function renderMilestonesTable() {
    if (!state.curriculumProgress) return;
    const milestones = Array.isArray(state.curriculumProgress.milestones)
      ? state.curriculumProgress.milestones
      : [];
    const allMilestones = Array.isArray(state.curriculumProgress.all_milestones)
      ? state.curriculumProgress.all_milestones
      : [];

    const anchor = state.curriculumProgress.last_generated_milestone || state.curriculumProgress.next_recommended || null;
    const isStatusFilter = ['pending', 'in_consolidation', 'skipped'].includes(state.activeFilter);

    const filtered = milestones.filter(m => {
      if (state.activeFilter !== 'all') {
        if (isStatusFilter) {
          if (m.status !== state.activeFilter) return false;
        } else if (m.book_code !== state.activeFilter) {
          return false;
        }
      }
      // Iniciar el listado visible del nivel desde el hito activo o siguiente recomendado
      if (
        anchor &&
        Number.isFinite(anchor.sequence_order) &&
        m.book_code === anchor.book_code &&
        Number.isFinite(m.sequence_order) &&
        m.sequence_order < anchor.sequence_order
      ) {
        return false;
      }
      return true;
    });

    const bookTotals = state.curriculumProgress.book_totals || {};
    let viewTotal;
    if (state.activeFilter === 'all' || isStatusFilter) {
      viewTotal = allMilestones.length || state.curriculumProgress.stats?.total || filtered.length;
    } else {
      const exactBookCount = allMilestones.length
        ? allMilestones.filter(m => m.book_code === state.activeFilter).length
        : 0;
      viewTotal = exactBookCount || bookTotals[state.activeFilter] || filtered.length;
    }

    const displayPending = Math.min(filtered.length, viewTotal);
    milestonesCountLabelEl.textContent = `${displayPending} pendientes de ${viewTotal} hitos`;

    milestonesListEl.innerHTML = filtered.map(renderMilestoneCardHtml).join('');
    bindMilestoneCardEvents(milestonesListEl, filtered);

    // Sincronizar acordeón de Hitos Completados con el mismo filtro activo
    renderCompletedAccordion();
  }

  function setMilestoneForPrep(milestone) {
    state.isOnDemand = false;
    state.onDemandData = null;
    state.activeMilestone = milestone;

    selectionEmptyHintEl.style.display = 'none';
    selectionActiveInfoEl.style.display = 'block';

    prepTypeBadgeEl.textContent = 'Hito Curricular Fijo';
    prepTypeBadgeEl.style.background = 'var(--accent-light)';
    prepTypeBadgeEl.style.color = 'var(--accent)';

    prepTitleEl.textContent = `${milestone.milestone_id} — ${milestone.functional_cluster}`;
    prepDescEl.textContent = milestone.communicative_function;
    prepGrammarEl.textContent = milestone.target_grammar;

    btnGenerateLesson.disabled = false;
    prepBtnHintEl.textContent = `Listo para generar lección de 5 etapas para ${state.activeStudent ? state.activeStudent.name : 'alumno'}.`;

    renderMilestonesTable();
    checkExistingLessonForPrep();
  }

  function setOnDemandForPrep(data) {
    state.isOnDemand = true;
    state.onDemandData = data;
    state.activeMilestone = null;

    selectionEmptyHintEl.style.display = 'none';
    selectionActiveInfoEl.style.display = 'block';

    const levelSuffix = data.level_code && data.level_code !== 'all' ? ` · ${data.level_code}` : '';
    const durVal = Number(data.duration_override || data.duration_min) === 90 ? 90 : (Number(data.duration_override || data.duration_min) === 60 ? 60 : null);
    const durSuffix = durVal ? ` · ${durVal} min` : '';
    prepTypeBadgeEl.textContent = data.milestone_id
      ? `Sesión Temática / Por Demanda · ${data.milestone_id}${durSuffix}`
      : `Sesión Temática / Por Demanda${levelSuffix}${durSuffix}`;
    prepTypeBadgeEl.style.background = 'rgba(245, 158, 11, 0.15)';
    prepTypeBadgeEl.style.color = '#fbbf24';

    prepTitleEl.textContent = `💡 ${data.topic}`;
    prepDescEl.textContent = data.functionDesc || 'Objetivo comunicativo derivado automáticamente del tema y enfoque seleccionado';
    prepGrammarEl.textContent = data.grammar || 'Gramática y vocabulario contextual';

    btnGenerateLesson.disabled = false;
    btnGenerateLesson.innerHTML = data.milestone_id
      ? `✨ Generar Sesión Temática (${escapeHtml(data.milestone_id)})`
      : `✨ Generar Sesión Temática con IA`;
    prepBtnHintEl.textContent = data.milestone_id
      ? `Listo para generar "${data.topic}" usando la ficha completa de ${data.milestone_id}${data.override_level ? ` (${data.override_level})` : ''}${durSuffix}.`
      : `Listo para generar "${data.topic}" como sesión personalizada${data.override_level ? ` (${data.override_level})` : ''}${durSuffix}.`;

    renderMilestonesTable();
    checkExistingLessonForPrep();
  }

  function clearLessonPrepPanel() {
    state.activeMilestone = null;
    state.isOnDemand = false;
    state.onDemandData = null;
    state.currentExistingMatch = null;
    selectionEmptyHintEl.style.display = 'block';
    selectionActiveInfoEl.style.display = 'none';
    btnGenerateLesson.disabled = true;
    prepBtnHintEl.textContent = 'Selecciona un hito para activar la generación.';
    renderExistingLessonBanner(null);
  }

  // ==========================================
  // AVISO PREVENTIVO DE LECCIÓN EXISTENTE
  // ==========================================
  const existingLessonBannerEl = document.getElementById('existing-lesson-banner');
  const existingLessonMetaEl = document.getElementById('existing-lesson-meta');
  const btnExistingOpenEl = document.getElementById('btn-existing-open');
  const btnExistingCopyPathEl = document.getElementById('btn-existing-copy-path');
  const btnExistingOpenDriveEl = document.getElementById('btn-existing-open-drive');
  const btnExistingRegenerateEl = document.getElementById('btn-existing-regenerate');

  function getSelectedDuration() {
    const selectedDurationEl = document.querySelector('input[name="lesson-duration"]:checked');
    return selectedDurationEl ? parseInt(selectedDurationEl.value, 10) : 60;
  }

  function getActiveOnDemandDuration() {
    if (!state.isOnDemand || !state.onDemandData) return null;
    const raw = Number(state.onDemandData.duration_override ?? state.onDemandData.duration_min);
    return (raw === 90 || raw === 60) ? raw : null;
  }

  function getModalOdDuration() {
    if (!odDurationSelectEl) return getSelectedDuration();
    return Number(odDurationSelectEl.value) === 90 ? 90 : 60;
  }

  function formatShortDate(isoStr) {
    if (!isoStr) return 'Fecha reciente';
    try {
      const d = new Date(isoStr.includes('T') ? isoStr : isoStr.replace(' ', 'T') + 'Z');
      return isNaN(d.getTime()) ? isoStr : d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return isoStr;
    }
  }

  function renderExistingLessonBanner(match) {
    state.currentExistingMatch = match || null;
    if (!existingLessonBannerEl) return;

    if (!match) {
      existingLessonBannerEl.style.display = 'none';
      return;
    }

    const dateLabel = formatShortDate(match.created_at);
    const localPathHtml = match.library_local_path
      ? `<br>📁 <code>${escapeHtml(match.library_local_path)}</code>`
      : '';
    existingLessonMetaEl.innerHTML = `
      <strong>${escapeHtml(match.lesson_title || match.milestone_id)}</strong> (${match.duration} min • ${escapeHtml(dateLabel)})${localPathHtml}
    `;

    if (btnExistingOpenEl) {
      btnExistingOpenEl.href = match.preview_url || '#';
    }
    if (btnExistingEditEl) {
      if (match.id && match.can_edit !== false) {
        btnExistingEditEl.style.display = 'inline-flex';
        btnExistingEditEl.dataset.lessonId = match.id;
      } else {
        btnExistingEditEl.style.display = 'none';
        btnExistingEditEl.dataset.lessonId = '';
      }
    }
    if (btnExistingCopyPathEl) {
      const copyTarget = match.library_absolute_path || match.library_local_path || '';
      if (copyTarget) {
        btnExistingCopyPathEl.style.display = 'inline-flex';
        btnExistingCopyPathEl.dataset.copyPath = copyTarget;
        btnExistingCopyPathEl.title = `Copiar ruta completa: ${copyTarget}`;
        btnExistingCopyPathEl.textContent = '📋 Copiar ruta local';
      } else {
        btnExistingCopyPathEl.style.display = 'none';
      }
    }
    if (btnExistingOpenDriveEl) {
      if (match.drive_web_link) {
        btnExistingOpenDriveEl.style.display = 'inline-flex';
        btnExistingOpenDriveEl.href = match.drive_web_link;
      } else {
        btnExistingOpenDriveEl.style.display = 'none';
      }
    }

    existingLessonBannerEl.style.display = 'block';
  }

  async function checkExistingLessonForPrep() {
    if (!state.activeMilestone && !state.isOnDemand) {
      renderExistingLessonBanner(null);
      return;
    }
    const duration = getActiveOnDemandDuration() || getSelectedDuration();
    const params = new URLSearchParams({ duration: String(duration) });
    if (state.activeMilestone && !state.isOnDemand) {
      params.set('milestone_id', state.activeMilestone.milestone_id);
    } else if (state.isOnDemand && state.onDemandData?.topic) {
      params.set('topic', state.onDemandData.topic);
    }

    try {
      const res = await fetch(`/api/lessons/check?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      renderExistingLessonBanner(data.exists ? data.match : null);
    } catch (err) {
      console.warn('Error verificando lección existente:', err);
    }
  }

  if (btnExistingCopyPathEl) {
    btnExistingCopyPathEl.addEventListener('click', async () => {
      const p = btnExistingCopyPathEl.dataset.copyPath || '';
      if (!p) return;
      try {
        await navigator.clipboard.writeText(p);
        btnExistingCopyPathEl.textContent = '✓ Ruta copiada';
        showToast(`📋 Ruta completa copiada: ${p}`);
        setTimeout(() => { btnExistingCopyPathEl.textContent = '📋 Copiar ruta local'; }, 1800);
      } catch (e) {
        alert('Ruta local completa: ' + p);
      }
    });
  }

  async function openExistingLessonInEditor(lessonId) {
    if (!lessonId) return;
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/draft`);
      const data = await res.json();
      if (!res.ok || !data.draft) {
        throw new Error(data.error || 'No se encontró un borrador editable para esta lección.');
      }
      state.currentDraft = data.draft;
      if (!state.currentDraft.student_id && state.activeStudent) {
        state.currentDraft.student_id = state.activeStudent.id;
        state.currentDraft.student_name = state.activeStudent.name;
        state.currentDraft.student_type = state.activeStudent.student_type || 'individual';
      }
      openReviewModal(state.currentDraft);
      showToast('✏️ Lección cargada en el editor por etapas');
    } catch (err) {
      console.error('Error al reabrir lección en editor:', err);
      alert(err.message || 'No se pudo abrir esta lección en el editor.');
    }
  }

  if (btnExistingEditEl) {
    btnExistingEditEl.addEventListener('click', () => {
      const lid = btnExistingEditEl.dataset.lessonId || state.currentExistingMatch?.id;
      if (lid) openExistingLessonInEditor(lid);
    });
  }

  if (btnContinueEditingEl) {
    btnContinueEditingEl.addEventListener('click', () => {
      if (!state.currentDraft) return;
      lessonSuccessModalEl.style.display = 'none';
      openReviewModal(state.currentDraft);
    });
  }

  if (btnExistingRegenerateEl) {
    btnExistingRegenerateEl.addEventListener('click', () => {
      handleGenerateLesson(true);
    });
  }

  document.querySelectorAll('input[name="lesson-duration"]').forEach(radio => {
    radio.addEventListener('change', () => {
      checkExistingLessonForPrep();
    });
  });

  // Verificación en vivo al escribir tema similar en el modal Por Demanda
  let odCheckTimer = null;
  if (odTopicEl) {
    odTopicEl.addEventListener('input', () => {
      clearTimeout(odCheckTimer);
      const hintEl = document.getElementById('od-existing-hint');
      const val = odTopicEl.value.trim();
      if (val.length < 3) {
        if (hintEl) hintEl.style.display = 'none';
        return;
      }
      odCheckTimer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/lessons/check?topic=${encodeURIComponent(val)}&duration=${getModalOdDuration()}`);
          if (!res.ok) return;
          const data = await res.json();
          if (hintEl) {
            if (data.exists && data.match) {
              hintEl.innerHTML = `📚 Ya existe una clase similar guardada: <strong>${escapeHtml(data.match.lesson_title)}</strong> (${data.match.duration} min) — <a href="${escapeHtml(data.match.preview_url)}" target="_blank" rel="noopener" style="font-weight:700;">Abrir</a>`;
              hintEl.style.display = 'block';
            } else {
              hintEl.style.display = 'none';
            }
          }
        } catch (e) { }
      }, 320);
    });
  }

  async function changeMilestoneStatus(milestoneId, newStatus) {
    if (!state.activeStudent) return;
    try {
      const res = await fetch(`/api/students/${state.activeStudent.id}/milestone-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ milestone_id: milestoneId, status: newStatus })
      });
      if (!res.ok) throw new Error('Error al actualizar estado');

      const progRes = await fetch(`/api/students/${state.activeStudent.id}/curriculum-progress`);
      state.curriculumProgress = await progRes.json();

      const stRes = await fetch('/api/students');
      state.students = await stRes.json();
      state.activeStudent = state.students.find(s => s.id === state.activeStudent.id);

      renderStudentsList();
      renderStudentBanner();
      renderCurriculumView();
    } catch (err) {
      console.error(err);
      alert('Error al guardar el estado del hito en SQLite.');
    }
  }

  // ==========================================
  // GENERACIÓN CON IA & REVIEW MODAL (CON CANCELACIÓN EN TIEMPO REAL)
  // ==========================================
  const btnCancelGenerate = document.getElementById('btn-cancel-generate');
  const DEFAULT_GENERATE_BTN_HTML = '✨ Generar Lección con IA';
  let activeGenerateController = null;
  let latestGenerateRunId = 0;
  let cancelledRunId = 0;

  function resetGenerateUi(hintMessage = null) {
    btnGenerateLesson.disabled = !(state.activeStudent && (state.activeMilestone || state.isOnDemand));
    if (state.isOnDemand && state.onDemandData) {
      btnGenerateLesson.innerHTML = state.onDemandData.milestone_id
        ? `✨ Generar Sesión Temática (${escapeHtml(state.onDemandData.milestone_id)})`
        : `✨ Generar Sesión Temática con IA`;
    } else {
      btnGenerateLesson.innerHTML = DEFAULT_GENERATE_BTN_HTML;
    }
    if (btnCancelGenerate) btnCancelGenerate.style.display = 'none';
    if (hintMessage !== null && prepBtnHintEl) {
      prepBtnHintEl.textContent = hintMessage;
    }
  }

  function handleCancelGenerateLesson() {
    if (!activeGenerateController) return;
    cancelledRunId = latestGenerateRunId;
    const ctrl = activeGenerateController;
    activeGenerateController = null;
    try {
      ctrl.abort();
    } catch (e) { }
    resetGenerateUi('✖ Generación cancelada. Puedes ajustar opciones o generar de nuevo.');
  }

  if (btnCancelGenerate) {
    btnCancelGenerate.addEventListener('click', handleCancelGenerateLesson);
  }

  async function handleGenerateLesson(forceRegenerate = false) {
    if (!state.activeStudent) {
      alert('Por favor selecciona un estudiante primero.');
      return;
    }
    if (!state.activeMilestone && !state.isOnDemand) {
      alert('Por favor selecciona un hito o configura una sesión por demanda.');
      return;
    }

    // Confirmación explícita si esta lección ya existe en la biblioteca
    if (state.currentExistingMatch) {
      const m = state.currentExistingMatch;
      const ok = confirm(
        `Esta lección (${m.lesson_title || m.milestone_id} • ${m.duration} min) ya está guardada en tu biblioteca.\n\n` +
        `¿Seguro que deseas regenerarla de todos modos usando IA?`
      );
      if (!ok) return;
    }

    // Si hubiera una petición previa aún viva, abortarla antes de iniciar la nueva
    if (activeGenerateController) {
      cancelledRunId = latestGenerateRunId;
      try { activeGenerateController.abort(); } catch (e) { }
      activeGenerateController = null;
    }

    const runId = ++latestGenerateRunId;
    const controller = new AbortController();
    activeGenerateController = controller;

    btnGenerateLesson.disabled = true;
    btnGenerateLesson.innerHTML = `⏳ Generando lección con IA...`;
    if (btnCancelGenerate) btnCancelGenerate.style.display = 'inline-flex';
    if (prepBtnHintEl) prepBtnHintEl.textContent = 'Generando con IA... Puedes pulsar "✖ Cancelar" en cualquier momento.';

    try {
      const selectedDuration = getActiveOnDemandDuration() || getSelectedDuration();

      const payload = {
        student_id: state.activeStudent.id,
        milestone: state.activeMilestone,
        on_demand: state.isOnDemand ? state.onDemandData : null,
        duration: selectedDuration,
        include_reading: chkReadingEl.checked,
        include_listening: chkListeningEl.checked,
        context_format: selContextFormatEl ? selContextFormatEl.value : 'auto',
        vocab_activity_mode: selVocabGamesEl ? selVocabGamesEl.value : 'both'
      };

      const res = await fetch('/api/lessons/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      // Ignorar completamente si esta ejecución fue cancelada o superada por una más reciente
      if (runId !== latestGenerateRunId || runId === cancelledRunId || controller.signal.aborted) {
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = errData.error || 'Error al generar lección';
        const err = new Error(msg);
        err.code = errData.code || 'GENERATION_ERROR';
        throw err;
      }

      const data = await res.json();

      // Doble verificación tras leer el JSON (evita condiciones de carrera)
      if (runId !== latestGenerateRunId || runId === cancelledRunId || controller.signal.aborted) {
        return;
      }

      state.currentDraft = data.draft;
      if (!state.currentDraft.student_id && state.activeStudent) {
        state.currentDraft.student_id = state.activeStudent.id;
        state.currentDraft.student_name = state.activeStudent.name;
        state.currentDraft.student_type = state.activeStudent.student_type || 'individual';
      }

      // Refrescar progreso curricular y lista de alumnos para reflejar de inmediato el último hito generado y los previos como completados
      if (state.activeStudent) {
        try {
          const [progRes, stRes] = await Promise.all([
            fetch(`/api/students/${state.activeStudent.id}/curriculum-progress`),
            fetch('/api/students')
          ]);
          if (progRes.ok) {
            state.curriculumProgress = await progRes.json();
          }
          if (stRes.ok) {
            state.students = await stRes.json();
            state.activeStudent = state.students.find(s => s.id === state.activeStudent.id) || state.activeStudent;
          }
          renderStudentsList();
          renderStudentBanner();
          renderCurriculumView();
          const focusedMilestone = state.curriculumProgress?.last_generated_milestone || state.curriculumProgress?.next_recommended;
          if (focusedMilestone && !state.isOnDemand) {
            setMilestoneForPrep(focusedMilestone);
          }
        } catch (refreshErr) {
          console.warn('No se pudo refrescar progreso tras generar:', refreshErr);
        }
      }

      openReviewModal(state.currentDraft);
    } catch (err) {
      // Cancelación limpia: no tratar como error de red ni mostrar alert
      if (err?.name === 'AbortError' || runId === cancelledRunId || runId !== latestGenerateRunId) {
        return;
      }
      console.error(err);
      if (typeof showToast === 'function') {
        showToast('⚠️ ' + err.message, true);
      }
      if (prepBtnHintEl) {
        prepBtnHintEl.textContent = '⚠️ ' + err.message;
      }
      alert('⚠️ No se generó la lección con IA:\n\n' + err.message);
    } finally {
      // Solo restaurar la UI si esta ejecución sigue siendo la activa
      if (runId === latestGenerateRunId) {
        if (activeGenerateController === controller) {
          activeGenerateController = null;
        }
        const wasCancelled = runId === cancelledRunId;
        resetGenerateUi(wasCancelled ? '✖ Generación cancelada. Puedes ajustar opciones o generar de nuevo.' : null);
      }
    }
  }

  function openReviewModal(draft) {
    const fmtLabelMap = {
      dialogue: '💬 Diálogo',
      passage: '📖 Lectura',
      chat_whatsapp: '🟢 WhatsApp',
      email_thread: '✉️ Email',
      ticket_log: '🎫 Ticket'
    };
    const draftFmt = draft.context_format || draft.stage2_context_toolkit?.reading?.context_format || '';
    revBadgeMilestoneEl.textContent = draftFmt && fmtLabelMap[draftFmt]
      ? `${draft.milestone_id || 'ELT'} · ${fmtLabelMap[draftFmt]}`
      : (draft.milestone_id || 'ELT');
    revModalTitleEl.textContent = draft.lesson_title || 'Borrador de Lección';

    document.querySelectorAll('.rev-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.rev-tab-content').forEach(c => c.classList.remove('active'));
    document.querySelector('.rev-tab-btn[data-tab="tab-stages"]').classList.add('active');
    document.getElementById('tab-stages').classList.add('active');

    const s1 = draft.stage1_discovery || {};
    document.getElementById('rev-s1-context').value = s1.mini_situation || s1.context_situation || '';
    document.getElementById('rev-s1-examples').value = (s1.contrasted_examples || []).join('\n');
    document.getElementById('rev-s1-formula').value = s1.rule_formula || draft.target_grammar || '';
    document.getElementById('rev-s1-rule').value = s1.key_usage_rule || '';

    renderReviewStage2Items(draft.stage2_controlled_practice || []);
    renderReviewStage3Scenarios(draft.stage3_semi_controlled || []);

    const s4 = draft.stage4_free_production || {};
    document.getElementById('rev-s4-scenario').value = s4.real_life_scenario || '';
    document.getElementById('rev-s4-tasks').value = (s4.discussion_tasks || []).join('\n');
    document.getElementById('rev-s4-feedback').value = s4.wrap_up_feedback_focus || '';

    const readCard = document.getElementById('rev-reading-card');
    if (draft.optional_reading) {
      readCard.style.display = 'block';
      document.getElementById('rev-read-title').value = draft.optional_reading.title || '';
      document.getElementById('rev-read-body').value = draft.optional_reading.body || '';
    } else {
      readCard.style.display = 'none';
    }

    const listenCard = document.getElementById('rev-listening-card');
    if (draft.optional_listening) {
      listenCard.style.display = 'block';
      document.getElementById('rev-listen-title').value = draft.optional_listening.title || '';
      const linesContainer = document.getElementById('rev-listen-lines');
      linesContainer.innerHTML = (draft.optional_listening.dialogue_lines || []).map((l, idx) => `
        <div class="rev-item-row">
          <div class="form-row">
            <input type="text" class="form-input flex-1 rev-speaker-input" data-idx="${idx}" value="${escapeHtml(l.speaker)}">
            <input type="text" class="form-input flex-1 rev-emotion-input" data-idx="${idx}" value="${escapeHtml(l.emotion || '')}">
          </div>
          <input type="text" class="form-input rev-line-input" data-idx="${idx}" value="${escapeHtml(l.text)}">
        </div>
      `).join('');
    } else {
      listenCard.style.display = 'none';
    }

    const sum = draft.summary || {};
    document.getElementById('rev-hw-rule').value = sum.grammar_rule_30s || '';
    document.getElementById('rev-hw-mistake').value = sum.common_mistake_avoid || '';
    renderReviewVocabTable(sum.vocabulary_list || []);
    renderReviewHwExercises(draft.homework_exercises || []);
    document.getElementById('rev-hw-production-prompt').value = draft.homework_production_prompt || '';

    const prompts = draft.oral_prompts || [];
    document.getElementById('rev-oral-1').value = prompts[0] || '';
    document.getElementById('rev-oral-2').value = prompts[1] || '';
    document.getElementById('rev-oral-3').value = prompts[2] || '';

    const tn = draft.teacher_notes || {};
    renderReviewGlossary(tn.express_glossary || []);
    renderReviewAnswerKeys(tn.answer_keys_explained || []);
    document.getElementById('rev-rescue-questions').value = (tn.rescue_questions || []).join('\n');

    lessonReviewModalEl.style.display = 'flex';
  }

  function renderReviewStage2Items(items) {
    const container = document.getElementById('rev-s2-items-container');
    container.innerHTML = items.map((item, i) => `
      <div class="rev-item-row">
        <label>Ítem ${i + 1}:</label>
        <input type="text" class="form-input rev-s2-prompt" data-idx="${i}" value="${escapeHtml(item.prompt)}">
        <div class="form-row">
          <div class="form-group flex-1">
            <label>Respuesta Correcta:</label>
            <input type="text" class="form-input rev-s2-ans" data-idx="${i}" value="${escapeHtml(item.correct_answer)}">
          </div>
          <div class="form-group flex-2">
            <label>Justificación:</label>
            <input type="text" class="form-input rev-s2-exp" data-idx="${i}" value="${escapeHtml(item.explanation || '')}">
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderReviewStage3Scenarios(scenarios) {
    const container = document.getElementById('rev-s3-scenarios-container');
    container.innerHTML = scenarios.map((sc, i) => `
      <div class="rev-item-row">
        <label>Situación ${i + 1}:</label>
        <input type="text" class="form-input rev-s3-title" data-idx="${i}" value="${escapeHtml(sc.scenario_title || '')}">
        <textarea class="form-textarea rev-s3-context" data-idx="${i}" rows="2">${escapeHtml(sc.context || '')}</textarea>
        <div class="form-row">
          <input type="text" class="form-input flex-1 rev-s3-rolea" data-idx="${i}" placeholder="Rol A" value="${escapeHtml(sc.role_a || '')}">
          <input type="text" class="form-input flex-1 rev-s3-roleb" data-idx="${i}" placeholder="Rol B" value="${escapeHtml(sc.role_b || '')}">
        </div>
        <input type="text" class="form-input rev-s3-keywords" data-idx="${i}" placeholder="Palabras obligatorias (separadas por coma)" value="${escapeHtml((sc.mandatory_keywords || []).join(', '))}">
      </div>
    `).join('');
  }

  function renderReviewVocabTable(vocabList) {
    const container = document.getElementById('rev-vocab-table-container');
    container.innerHTML = `
      <table class="vocab-table">
        <thead>
          <tr>
            <th style="width: 25%;">Término</th>
            <th style="width: 35%;">Significado</th>
            <th style="width: 40%;">Ejemplo</th>
          </tr>
        </thead>
        <tbody>
          ${vocabList.map((v, i) => `
            <tr>
              <td><input type="text" class="form-input rev-vocab-term" data-idx="${i}" value="${escapeHtml(v.term || '')}"></td>
              <td><input type="text" class="form-input rev-vocab-mean" data-idx="${i}" value="${escapeHtml(v.meaning || '')}"></td>
              <td><input type="text" class="form-input rev-vocab-ex" data-idx="${i}" value="${escapeHtml(v.example || '')}"></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function renderReviewHwExercises(items) {
    const container = document.getElementById('rev-hw-exercises-container');
    container.innerHTML = items.map((ex, i) => `
      <div class="rev-item-row">
        <label>Ejercicio ${i + 1}:</label>
        <input type="text" class="form-input rev-hw-prompt" data-idx="${i}" value="${escapeHtml(ex.prompt)}">
        <div class="form-row">
          <input type="text" class="form-input flex-1 rev-hw-ans" data-idx="${i}" placeholder="Respuesta Correcta" value="${escapeHtml(ex.correct_answer)}">
          <input type="text" class="form-input flex-2 rev-hw-opts" data-idx="${i}" placeholder="Opciones (separadas por coma)" value="${escapeHtml((ex.options || []).join(', '))}">
        </div>
      </div>
    `).join('');
  }

  function renderReviewGlossary(glossary) {
    const container = document.getElementById('rev-glossary-container');
    container.innerHTML = glossary.map((g, i) => `
      <div class="rev-item-row">
        <div class="form-row">
          <input type="text" class="form-input flex-1 rev-glo-term" data-idx="${i}" value="${escapeHtml(g.term || '')}">
          <input type="text" class="form-input flex-2 rev-glo-def" data-idx="${i}" value="${escapeHtml(g.definition || '')}">
        </div>
      </div>
    `).join('');
  }

  function renderReviewAnswerKeys(keys) {
    const container = document.getElementById('rev-answers-container');
    container.innerHTML = keys.map((k, i) => `
      <div class="rev-item-row">
        <div class="form-row">
          <span style="font-weight: 700; min-width: 60px;">Ítem ${k.item_id || (i + 1)}:</span>
          <input type="text" class="form-input flex-1 rev-ak-ans" data-idx="${i}" value="${escapeHtml(k.answer || '')}">
          <input type="text" class="form-input flex-2 rev-ak-rat" data-idx="${i}" value="${escapeHtml(k.rationale || '')}">
        </div>
      </div>
    `).join('');
  }

  async function handleApproveLesson() {
    if (!state.currentDraft) return;

    btnApproveLessonEl.disabled = true;
    btnApproveLessonEl.innerHTML = `⏳ Compilando bundle y guardando...`;

    try {
      const d = state.currentDraft;
      if (!d.student_id && state.activeStudent) {
        d.student_id = state.activeStudent.id;
        d.student_name = state.activeStudent.name;
        d.student_type = state.activeStudent.student_type || 'individual';
      }

      d.stage1_discovery = d.stage1_discovery || {};
      const editedContext = document.getElementById('rev-s1-context').value.trim();
      d.stage1_discovery.context_situation = editedContext;
      d.stage1_discovery.mini_situation = editedContext;
      d.stage1_discovery.contrasted_examples = document.getElementById('rev-s1-examples').value.split('\n').filter(e => e.trim());
      d.stage1_discovery.rule_formula = document.getElementById('rev-s1-formula').value.trim();
      d.stage1_discovery.key_usage_rule = document.getElementById('rev-s1-rule').value.trim();

      document.querySelectorAll('.rev-s2-prompt').forEach(el => {
        const idx = el.dataset.idx;
        if (d.stage2_controlled_practice[idx]) {
          d.stage2_controlled_practice[idx].prompt = el.value.trim();
          d.stage2_controlled_practice[idx].correct_answer = document.querySelector(`.rev-s2-ans[data-idx="${idx}"]`).value.trim();
          d.stage2_controlled_practice[idx].explanation = document.querySelector(`.rev-s2-exp[data-idx="${idx}"]`).value.trim();
        }
      });

      d.stage4_free_production.real_life_scenario = document.getElementById('rev-s4-scenario').value.trim();
      d.stage4_free_production.discussion_tasks = document.getElementById('rev-s4-tasks').value.split('\n').filter(t => t.trim());
      d.stage4_free_production.wrap_up_feedback_focus = document.getElementById('rev-s4-feedback').value.trim();

      if (d.optional_reading) {
        const readTitle = document.getElementById('rev-read-title').value.trim();
        const readBody = document.getElementById('rev-read-body').value.trim();
        d.optional_reading.title = readTitle;
        d.optional_reading.body = readBody;
        if (d.stage2_context_toolkit?.reading) {
          d.stage2_context_toolkit.reading.title = readTitle;
          if (!d.stage2_context_toolkit.reading.is_dialogue) {
            d.stage2_context_toolkit.reading.body = readBody;
          }
        }
      }

      d.summary.grammar_rule_30s = document.getElementById('rev-hw-rule').value.trim();
      d.summary.common_mistake_avoid = document.getElementById('rev-hw-mistake').value.trim();
      d.homework_production_prompt = document.getElementById('rev-hw-production-prompt').value.trim();

      d.oral_prompts = [
        document.getElementById('rev-oral-1').value.trim(),
        document.getElementById('rev-oral-2').value.trim(),
        document.getElementById('rev-oral-3').value.trim()
      ].filter(p => p.length > 0);

      d.teacher_notes.rescue_questions = document.getElementById('rev-rescue-questions').value.split('\n').filter(q => q.trim());

      const res = await fetch('/api/lessons/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Error al aprobar la lección');
      }

      const result = await res.json();
      lessonReviewModalEl.style.display = 'none';
      openSuccessModal(result, d);

      // Recargar catálogo de lecciones existentes (60m ✓ / 90m ✓), progreso curricular y speaking bank sin recargar página
      await loadExistingLessons();
      if (state.activeStudent) {
        const [progRes, stRes] = await Promise.all([
          fetch(`/api/students/${state.activeStudent.id}/curriculum-progress`),
          fetch('/api/students')
        ]);
        state.curriculumProgress = await progRes.json();
        if (stRes.ok) {
          state.students = await stRes.json();
          state.activeStudent = state.students.find(s => s.id === state.activeStudent.id) || state.activeStudent;
        }
        renderStudentsList();
        renderStudentBanner();
        renderCurriculumView();
        const focusedMilestone = state.curriculumProgress?.last_generated_milestone || state.curriculumProgress?.next_recommended;
        if (focusedMilestone && !state.isOnDemand) {
          setMilestoneForPrep(focusedMilestone);
        }
        await loadSpeakingBank(state.activeStudent.id);
      }
      await checkExistingLessonForPrep();
    } catch (err) {
      console.error(err);
      alert('Error al aprobar: ' + err.message);
    } finally {
      btnApproveLessonEl.disabled = false;
      btnApproveLessonEl.innerHTML = `✅ Aprobar y Compilar Paquete`;
    }
  }

  function openSuccessModal(result, lessonData) {
    document.getElementById('success-lesson-title').textContent = lessonData.lesson_title || 'Lección aprobada';
    linkViewPresentationEl.href = result.urls.presentation;
    linkViewHomeworkEl.href = result.urls.homework;
    if (linkViewMetadataEl) linkViewMetadataEl.href = result.urls.metadata;

    const safePrefix = (lessonData.milestone_id || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '_');
    if (linkDownloadPresentationEl) {
      linkDownloadPresentationEl.href = result.urls.presentation;
      linkDownloadPresentationEl.setAttribute('download', `${safePrefix}_presentation.html`);
    }
    if (linkDownloadHomeworkEl) {
      linkDownloadHomeworkEl.href = result.urls.homework;
      linkDownloadHomeworkEl.setAttribute('download', `${safePrefix}_homework.html`);
    }

    let backupHtml = '';
    if (result.backup && result.backup.enabled) {
      const localRel = escapeHtml(result.backup.local?.relativePath || '');
      const localAbs = result.backup.local?.absolutePath || '';
      const copyBtn = localAbs
        ? ` <button type="button" id="btn-copy-success-abs-path" class="btn btn-outline btn-sm" style="padding:0.15rem 0.45rem; font-size:0.74rem; margin-left:0.35rem;" data-copy-path="${escapeHtml(localAbs)}" title="Copiar ruta completa de Windows">📋 Copiar ruta</button>`
        : '';
      const drive = result.backup.drive || {};
      const driveStatus = drive.synced
        ? `☁️ <strong>Google Drive:</strong> ${escapeHtml(drive.message || 'Sincronizado')}${drive.webViewLink ? ` (<a href="${escapeHtml(drive.webViewLink)}" target="_blank" rel="noopener">Abrir</a>)` : ''}`
        : `☁️ <strong>Google Drive:</strong> ${escapeHtml(drive.message || 'Pendiente de configurar')}`;
      backupHtml = `<br>💾 <strong>Respaldo Local:</strong> <code>${localRel}</code>${copyBtn}<br>${driveStatus}`;
    }

    speakingSaveNoticeEl.innerHTML = `🎙️ Se guardaron <strong>${result.oral_prompts_saved} preguntas orales</strong> automáticamente en el Speaking Bank de <strong>${escapeHtml(state.activeStudent.name)}</strong>.${backupHtml}`;
    const copySuccessBtn = document.getElementById('btn-copy-success-abs-path');
    if (copySuccessBtn) {
      copySuccessBtn.addEventListener('click', async () => {
        const p = copySuccessBtn.dataset.copyPath || '';
        if (!p) return;
        try {
          await navigator.clipboard.writeText(p);
          copySuccessBtn.textContent = '✓ Copiada';
          showToast(`📋 Ruta completa copiada: ${p}`);
          setTimeout(() => { copySuccessBtn.textContent = '📋 Copiar ruta'; }, 1800);
        } catch (e) {
          alert('Ruta local completa: ' + p);
        }
      });
    }
    lessonSuccessModalEl.style.display = 'flex';
  }

  // ==========================================
  // GESTIÓN DE EVENTOS
  // ==========================================
  function setupEventListeners() {
    // Switch de Pestañas Centrales (Ruta Curricular vs Speaking Bank)
    tabBtnCurriculumEl.addEventListener('click', () => switchCenterTab('view-curriculum'));
    tabBtnSpeakingEl.addEventListener('click', () => switchCenterTab('view-speaking'));

    // Botón Siguiente Hito
    btnSelectNextMilestone.addEventListener('click', () => {
      if (state.curriculumProgress && state.curriculumProgress.next_recommended) {
        setMilestoneForPrep(state.curriculumProgress.next_recommended);
      }
    });

    // Filtros de tabla de hitos
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.activeFilter = pill.dataset.filter;
        renderMilestonesTable();
      });
    });

    // Filtros de Speaking Bank (Paso 4)
    selectFilterClusterEl.addEventListener('change', () => {
      state.speakingFilterCluster = selectFilterClusterEl.value;
      if (state.activeStudent) loadSpeakingBank(state.activeStudent.id);
    });

    selectFilterMasteryEl.addEventListener('change', () => {
      state.speakingFilterStatus = selectFilterMasteryEl.value;
      if (state.activeStudent) loadSpeakingBank(state.activeStudent.id);
    });

    let searchTimer = null;
    inputSearchPromptsEl.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.speakingSearchQuery = inputSearchPromptsEl.value;
        if (state.activeStudent) loadSpeakingBank(state.activeStudent.id);
      }, 300);
    });

    // Abrir Modal de Evaluación Oral (Paso 4)
    btnProposeOralAssessmentEl.addEventListener('click', handleProposeAssessment);

    // Controles de Evaluación Oral
    btnModeListEl.addEventListener('click', () => {
      btnModeListEl.classList.add('active');
      btnModeProjectorEl.classList.remove('active');
      assessmentListViewEl.style.display = 'flex';
      assessmentProjectorViewEl.style.display = 'none';
    });

    btnModeProjectorEl.addEventListener('click', () => {
      btnModeProjectorEl.classList.add('active');
      btnModeListEl.classList.remove('active');
      assessmentListViewEl.style.display = 'none';
      assessmentProjectorViewEl.style.display = 'flex';
      renderAssessmentProjectorSlide();
    });

    btnProjPrevEl.addEventListener('click', () => {
      if (state.projectorIndex > 0) {
        state.projectorIndex--;
        renderAssessmentProjectorSlide();
      }
    });

    btnProjNextEl.addEventListener('click', () => {
      if (state.projectorIndex < state.assessmentProposal.length - 1) {
        state.projectorIndex++;
        renderAssessmentProjectorSlide();
      }
    });

    btnCopyAssessmentEl.addEventListener('click', copyAssessmentToClipboard);
    btnRegenAssessmentEl.addEventListener('click', handleProposeAssessment);

    btnCloseAssessmentModalEl.addEventListener('click', () => oralAssessmentModalEl.style.display = 'none');
    btnCloseAssessmentFooterEl.addEventListener('click', () => oralAssessmentModalEl.style.display = 'none');

    // Modal Pregunta Manual (Paso 4)
    btnOpenAddManualPromptEl.addEventListener('click', () => openManualPromptModal());
    btnCloseManualPromptModalEl.addEventListener('click', () => manualPromptModalEl.style.display = 'none');
    btnCancelManualPromptEl.addEventListener('click', () => manualPromptModalEl.style.display = 'none');

    manualPromptFormEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pid = manualPromptIdEl.value;
      const isEdit = !!pid;
      const payload = {
        prompt: inputManualPromptTextEl.value.trim(),
        functional_cluster: inputManualPromptClusterEl.value.trim() || 'general_speaking',
        milestone_id: inputManualPromptMilestoneEl.value.trim() || 'MANUAL',
        mastery_status: selectManualPromptMasteryEl.value
      };

      try {
        const url = isEdit ? `/api/speaking-bank/${pid}` : `/api/students/${state.activeStudent.id}/speaking-bank`;
        const method = isEdit ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Error al guardar pregunta');
        manualPromptModalEl.style.display = 'none';
        await loadSpeakingBank(state.activeStudent.id);
      } catch (err) {
        console.error(err);
        alert(err.message || 'Error al guardar');
      }
    });

    // Modales de Estudiante
    document.getElementById('btn-open-student-modal').addEventListener('click', () => openStudentModal());
    document.getElementById('btn-create-first-student').addEventListener('click', () => openStudentModal());
    document.getElementById('btn-edit-active-student').addEventListener('click', () => {
      if (state.activeStudent) openStudentModal(state.activeStudent);
    });

    document.getElementById('btn-delete-active-student').addEventListener('click', async () => {
      if (!state.activeStudent) return;
      const ok = confirm(`¿Estás seguro de eliminar el perfil "${state.activeStudent.name}" y todo su historial de lecciones y speaking bank?`);
      if (ok) {
        try {
          const res = await fetch(`/api/students/${state.activeStudent.id}`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Error al eliminar');
          state.activeStudent = null;
          await loadStudents();
        } catch (err) {
          console.error(err);
          alert('Error al eliminar estudiante');
        }
      }
    });

    document.getElementById('btn-close-student-modal').addEventListener('click', closeStudentModal);
    document.getElementById('btn-cancel-student-modal').addEventListener('click', closeStudentModal);

    btnAddErrorEl.addEventListener('click', addFossilizedErrorFromInput);
    inputNewErrorEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addFossilizedErrorFromInput();
      }
    });

    studentFormEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleSaveStudent();
    });

    // Sesión por demanda — catálogo completo del nivel (pendientes + completados, sin excluir nunca ningún hito)
    function getAllCurriculumMilestones() {
      const prog = state.curriculumProgress;
      if (!prog) return [];
      if (Array.isArray(prog.all_milestones) && prog.all_milestones.length) {
        return prog.all_milestones;
      }
      // Fallback defensivo: fusionar milestones (pendientes) + completed_milestones sin duplicados
      const map = new Map();
      [...(prog.milestones || []), ...(prog.completed_milestones || [])].forEach(m => {
        if (m && m.milestone_id && !map.has(m.milestone_id)) map.set(m.milestone_id, m);
      });
      return Array.from(map.values()).sort((a, b) => (a.sequence_order || 0) - (b.sequence_order || 0));
    }

    const OD_BOOK_TO_CEFR = {
      F2F_STR: 'A0-A1',
      F2F_ELEM: 'A1',
      F2F_PRE: 'A2',
      F2F_INT: 'B1',
      F2F_UPP: 'B2',
      F2F_ADV: 'C1'
    };

    function updateOnDemandLiveSummary() {
      if (!odLiveSummaryEl) return;
      const topic = (odTopicEl?.value || '').trim();
      const levelCode = odLevelSelectEl ? odLevelSelectEl.value : 'all';
      const levelLabel = levelCode === 'all'
        ? 'Todos los niveles'
        : `${levelCode}${OD_BOOK_TO_CEFR[levelCode] ? ` (${OD_BOOK_TO_CEFR[levelCode]})` : ''}`;
      const selVal = odMilestoneSelectEl ? odMilestoneSelectEl.value : '__custom__';
      const customGrammar = (odGrammarEl?.value || '').trim();
      const dur = getModalOdDuration();

      let focusText = 'A elegir (hito del catálogo o enfoque a la medida)';
      let vocabNote = '';
      if (selVal === '__custom__') {
        focusText = customGrammar ? `Personalizado: ${customGrammar}` : 'Enfoque a la medida (escribe tu tema abajo)';
      } else if (selVal) {
        const found = getAllCurriculumMilestones().find(m => m.milestone_id === selVal);
        focusText = found
          ? `${found.milestone_id}${found.status === 'completed' ? ' (repaso ✓)' : ''} — ${found.core_focus || found.target_grammar || ''}`
          : selVal;
        const incVocab = !!(odIncludeMilestoneVocabEl && odIncludeMilestoneVocabEl.checked);
        vocabNote = incVocab ? ' • 🧰 Vocabulario original del hito' : ' • 🧰 Vocabulario propio del tema nuevo';
      }

      odLiveSummaryEl.innerHTML = `
        <div><strong>📌 Tema:</strong> ${topic ? escapeHtml(topic) : '<span style="opacity:0.7;">(escribe el tema o situación arriba)</span>'}</div>
        <div><strong>🏷️ Nivel:</strong> ${escapeHtml(levelLabel)} &nbsp;•&nbsp; <strong>⏱️ ${dur} min</strong></div>
        <div><strong>🎯 Enfoque:</strong> ${escapeHtml(focusText)}${escapeHtml(vocabNote)}</div>
      `;
    }

    function populateOnDemandMilestoneSelect(levelOverride = null) {
      if (!odMilestoneSelectEl) return;
      const allMilestones = getAllCurriculumMilestones();
      const rawLevel = levelOverride !== null
        ? levelOverride
        : (odLevelSelectEl ? odLevelSelectEl.value : (state.curriculumProgress?.recommended_book || 'all'));
      const targetBook = rawLevel && rawLevel !== 'all' ? rawLevel : null;

      const levelMilestones = targetBook
        ? allMilestones.filter(m => (m.book_code || m.functional_cluster) === targetBook)
        : allMilestones;
      const listToShow = levelMilestones.length ? levelMilestones : (targetBook ? [] : allMilestones);
      const countLabel = targetBook ? `hitos de ${targetBook}` : 'hitos disponibles';

      const optionsHtml = [
        `<option value="">-- Selecciona un hito (${listToShow.length} ${countLabel}) --</option>`,
        ...listToShow.map(m => {
          const doneTag = m.status === 'completed' ? ' ✓' : (m.status === 'in_consolidation' ? ' 🔄' : '');
          const prefix = targetBook ? m.milestone_id : `${m.milestone_id} (${m.book_code || m.functional_cluster || ''})`;
          const focus = String(m.core_focus || m.target_grammar || m.communicative_goal || '').slice(0, 78);
          return `<option value="${escapeHtml(m.milestone_id)}">${escapeHtml(prefix)}${doneTag} — ${escapeHtml(focus)}</option>`;
        }),
        `<option value="__custom__">✍️ Enfoque a la medida (personalizado)</option>`
      ];
      odMilestoneSelectEl.innerHTML = optionsHtml.join('');
      odMilestoneSelectEl.value = listToShow.length ? '' : '__custom__';
      if (odCustomGrammarWrapEl) {
        odCustomGrammarWrapEl.style.display = odMilestoneSelectEl.value === '__custom__' ? 'block' : 'none';
      }
      if (odMilestoneVocabWrapEl) {
        odMilestoneVocabWrapEl.style.display = (odMilestoneSelectEl.value && odMilestoneSelectEl.value !== '__custom__') ? 'block' : 'none';
      }
      if (odIncludeMilestoneVocabEl) {
        odIncludeMilestoneVocabEl.checked = false;
      }
      updateOnDemandLiveSummary();
    }

    function readOnDemandFormData() {
      const topic = odTopicEl.value.trim();
      if (!topic) {
        alert('Por favor especifica el tema o situación de la clase.');
        odTopicEl.focus();
        return null;
      }
      const levelCode = odLevelSelectEl ? odLevelSelectEl.value : 'all';
      const overrideLevel = (levelCode && levelCode !== 'all') ? (OD_BOOK_TO_CEFR[levelCode] || null) : null;
      const durationMin = getModalOdDuration();
      const selectedVal = odMilestoneSelectEl ? odMilestoneSelectEl.value : '__custom__';
      let milestoneId = null;
      let grammarLabel = odGrammarEl.value.trim();

      if (selectedVal && selectedVal !== '__custom__') {
        milestoneId = selectedVal;
        const found = getAllCurriculumMilestones().find(m => m.milestone_id === milestoneId);
        grammarLabel = found
          ? `${found.milestone_id} — ${found.core_focus || found.target_grammar || ''}`
          : milestoneId;
      }

      return {
        topic,
        functionDesc: odFunctionEl.value.trim(),
        grammar: grammarLabel,
        milestone_id: milestoneId,
        level_code: levelCode,
        override_level: overrideLevel,
        duration_min: durationMin,
        duration_override: durationMin,
        include_milestone_vocab: !!(milestoneId && odIncludeMilestoneVocabEl && odIncludeMilestoneVocabEl.checked)
      };
    }

    if (odLevelSelectEl) {
      odLevelSelectEl.addEventListener('change', () => {
        populateOnDemandMilestoneSelect(odLevelSelectEl.value);
      });
    }

    if (odDurationSelectEl) {
      odDurationSelectEl.addEventListener('change', updateOnDemandLiveSummary);
    }

    if (odMilestoneSelectEl) {
      odMilestoneSelectEl.addEventListener('change', () => {
        const val = odMilestoneSelectEl.value;
        const isCustom = val === '__custom__';
        const hasMilestone = !!(val && !isCustom);
        if (odCustomGrammarWrapEl) {
          odCustomGrammarWrapEl.style.display = isCustom ? 'block' : 'none';
        }
        if (odMilestoneVocabWrapEl) {
          odMilestoneVocabWrapEl.style.display = hasMilestone ? 'block' : 'none';
        }
        if (isCustom && odGrammarEl) odGrammarEl.focus();
        updateOnDemandLiveSummary();
      });
    }
    if (odIncludeMilestoneVocabEl) odIncludeMilestoneVocabEl.addEventListener('change', updateOnDemandLiveSummary);
    if (odTopicEl) odTopicEl.addEventListener('input', updateOnDemandLiveSummary);
    if (odGrammarEl) odGrammarEl.addEventListener('input', updateOnDemandLiveSummary);

    // Autocompletado propio en localStorage para el modal Por Demanda
    const OD_HISTORY_MAX = 100;
    const OD_HISTORY_RECENT_LIMIT = 12;
    const OD_HISTORY_KEYS = {
      topic: 'lp_od_hist_topic',
      function: 'lp_od_hist_function',
      grammar: 'lp_od_hist_grammar'
    };

    function readOdHistory(storageKey) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        const seen = new Set();
        const result = [];
        for (const entry of parsed) {
          const val = String(entry || '').trim();
          if (!val) continue;
          const norm = normalizeSearchText(val);
          if (seen.has(norm)) continue;
          seen.add(norm);
          result.push(val);
          if (result.length >= OD_HISTORY_MAX) break;
        }
        return result;
      } catch {
        return [];
      }
    }

    function saveOdHistoryEntry(storageKey, rawValue) {
      const val = String(rawValue || '').trim();
      if (!val) return;
      const normTarget = normalizeSearchText(val);
      const current = readOdHistory(storageKey).filter(item => normalizeSearchText(item) !== normTarget);
      const updated = [val, ...current].slice(0, OD_HISTORY_MAX);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignorar si localStorage no está disponible o está lleno
      }
    }

    function removeOdHistoryEntry(storageKey, rawValue) {
      const normTarget = normalizeSearchText(String(rawValue || '').trim());
      const updated = readOdHistory(storageKey).filter(item => normalizeSearchText(item) !== normTarget);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignorar errores de almacenamiento
      }
      return updated;
    }

    function filterOdHistory(entries, rawQuery) {
      const q = normalizeSearchText(String(rawQuery || '').trim());
      if (!q) return entries.slice(0, OD_HISTORY_RECENT_LIMIT);
      const starts = [];
      const includes = [];
      for (const entry of entries) {
        const norm = normalizeSearchText(entry);
        if (norm.startsWith(q)) {
          starts.push(entry);
        } else if (norm.includes(q)) {
          includes.push(entry);
        }
      }
      return [...starts, ...includes];
    }

    function highlightOdMatch(text, rawQuery) {
      const src = String(text || '');
      const q = normalizeSearchText(String(rawQuery || '').trim());
      if (!q) return escapeHtml(src);
      let norm = '';
      const normToSrcStart = [];
      const normToSrcEnd = [];
      for (let i = 0; i < src.length; i++) {
        const n = normalizeSearchText(src[i]);
        for (let k = 0; k < n.length; k++) {
          norm += n[k];
          normToSrcStart.push(i);
          normToSrcEnd.push(i + 1);
        }
      }
      const idx = norm.indexOf(q);
      if (idx === -1) return escapeHtml(src);
      const start = normToSrcStart[idx];
      const end = normToSrcEnd[idx + q.length - 1];
      return (
        escapeHtml(src.slice(0, start)) +
        `<mark class="od-ac-mark">${escapeHtml(src.slice(start, end))}</mark>` +
        escapeHtml(src.slice(end))
      );
    }

    function persistOnDemandHistory(payload) {
      if (!payload) return;
      saveOdHistoryEntry(OD_HISTORY_KEYS.topic, payload.topic);
      if (payload.functionDesc) saveOdHistoryEntry(OD_HISTORY_KEYS.function, payload.functionDesc);
      if (!payload.milestone_id && odGrammarEl && odGrammarEl.value.trim()) {
        saveOdHistoryEntry(OD_HISTORY_KEYS.grammar, odGrammarEl.value.trim());
      }
    }

    const odAutocompleteClosers = [];
    function closeAllOdAutocompletes() {
      odAutocompleteClosers.forEach(fn => fn());
    }

    function attachOdAutocomplete(inputEl, storageKey) {
      if (!inputEl) return;
      const listId = `${inputEl.id}-ac-list`;
      inputEl.setAttribute('autocomplete', 'off');
      inputEl.setAttribute('aria-autocomplete', 'list');
      inputEl.setAttribute('aria-expanded', 'false');
      inputEl.setAttribute('aria-controls', listId);

      const dropdownEl = document.createElement('div');
      dropdownEl.id = listId;
      dropdownEl.className = 'od-ac-dropdown';
      dropdownEl.setAttribute('role', 'listbox');
      document.body.appendChild(dropdownEl);

      let isOpen = false;
      let activeIndex = -1;
      let currentItems = [];
      let suppressNextInput = false;

      function positionDropdown() {
        if (!isOpen) return;
        const rect = inputEl.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          close();
          return;
        }
        const width = Math.min(Math.max(rect.width, 220), window.innerWidth - 16);
        const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
        const spaceBelow = window.innerHeight - rect.bottom - 8;
        const spaceAbove = rect.top - 8;

        dropdownEl.style.left = `${left}px`;
        dropdownEl.style.width = `${width}px`;

        if (spaceBelow >= 170 || spaceBelow >= spaceAbove) {
          dropdownEl.style.top = `${rect.bottom + 4}px`;
          dropdownEl.style.bottom = 'auto';
          dropdownEl.style.maxHeight = `${Math.min(240, Math.max(96, spaceBelow))}px`;
        } else {
          dropdownEl.style.top = 'auto';
          dropdownEl.style.bottom = `${window.innerHeight - rect.top + 4}px`;
          dropdownEl.style.maxHeight = `${Math.min(240, Math.max(96, spaceAbove))}px`;
        }
      }

      function updateActiveVisual() {
        const rows = dropdownEl.querySelectorAll('.od-ac-item');
        rows.forEach((row, idx) => {
          const active = idx === activeIndex;
          row.classList.toggle('active', active);
          row.setAttribute('aria-selected', active ? 'true' : 'false');
          if (active) row.scrollIntoView({ block: 'nearest' });
        });
      }

      function close() {
        if (!isOpen && !dropdownEl.classList.contains('open')) return;
        isOpen = false;
        activeIndex = -1;
        currentItems = [];
        dropdownEl.classList.remove('open');
        dropdownEl.innerHTML = '';
        inputEl.setAttribute('aria-expanded', 'false');
      }

      function render() {
        if (!onDemandModalEl || onDemandModalEl.style.display === 'none') {
          close();
          return;
        }
        const query = inputEl.value;
        const filtered = filterOdHistory(readOdHistory(storageKey), query);
        if (!filtered.length) {
          close();
          return;
        }
        currentItems = filtered;
        if (activeIndex >= currentItems.length) activeIndex = currentItems.length - 1;

        const hasQuery = String(query || '').trim().length > 0;
        const headerLabel = hasQuery
          ? `Coincidencias (${filtered.length})`
          : `Recientes (${filtered.length})`;

        dropdownEl.innerHTML = `
          <div class="od-ac-header">${escapeHtml(headerLabel)}</div>
          ${filtered.map((item, idx) => `
            <div class="od-ac-item${idx === activeIndex ? ' active' : ''}" role="option" data-idx="${idx}" aria-selected="${idx === activeIndex ? 'true' : 'false'}">
              <span class="od-ac-text" title="${escapeHtml(item)}">${highlightOdMatch(item, query)}</span>
              <button type="button" class="od-ac-del" data-del-idx="${idx}" title="Eliminar del historial" aria-label="Eliminar del historial">&times;</button>
            </div>
          `).join('')}
        `;

        isOpen = true;
        dropdownEl.classList.add('open');
        inputEl.setAttribute('aria-expanded', 'true');
        positionDropdown();
      }

      function selectItem(val) {
        suppressNextInput = true;
        inputEl.value = val;
        close();
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      }

      inputEl.addEventListener('focus', () => {
        closeAllOdAutocompletes();
        activeIndex = -1;
        render();
      });

      inputEl.addEventListener('click', () => {
        if (!isOpen) {
          activeIndex = -1;
          render();
        }
      });

      inputEl.addEventListener('input', () => {
        if (suppressNextInput) {
          suppressNextInput = false;
          return;
        }
        activeIndex = -1;
        render();
      });

      inputEl.addEventListener('blur', () => {
        close();
      });

      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          if (!isOpen) {
            render();
            if (currentItems.length) {
              activeIndex = 0;
              updateActiveVisual();
            }
          } else if (currentItems.length) {
            activeIndex = (activeIndex + 1) % currentItems.length;
            updateActiveVisual();
          }
          e.preventDefault();
        } else if (e.key === 'ArrowUp') {
          if (!isOpen) {
            render();
            if (currentItems.length) {
              activeIndex = currentItems.length - 1;
              updateActiveVisual();
            }
          } else if (currentItems.length) {
            activeIndex = activeIndex <= 0 ? currentItems.length - 1 : activeIndex - 1;
            updateActiveVisual();
          }
          e.preventDefault();
        } else if (e.key === 'Enter' && isOpen && activeIndex >= 0 && currentItems[activeIndex] !== undefined) {
          selectItem(currentItems[activeIndex]);
          e.preventDefault();
        } else if (e.key === 'Escape' && isOpen) {
          close();
          e.preventDefault();
          e.stopPropagation();
        }
      });

      dropdownEl.addEventListener('mousedown', (e) => {
        // Evita blur del input antes de procesar clic en opción o botón ×
        e.preventDefault();
        const delBtn = e.target.closest('.od-ac-del');
        if (delBtn) {
          e.stopPropagation();
          const idx = parseInt(delBtn.dataset.delIdx, 10);
          if (!Number.isNaN(idx) && currentItems[idx] !== undefined) {
            removeOdHistoryEntry(storageKey, currentItems[idx]);
            render();
          }
          return;
        }
        const row = e.target.closest('.od-ac-item');
        if (row) {
          const idx = parseInt(row.dataset.idx, 10);
          if (!Number.isNaN(idx) && currentItems[idx] !== undefined) {
            selectItem(currentItems[idx]);
          }
        }
      });

      const modalBodyEl = onDemandModalEl?.querySelector('.modal-body');
      if (modalBodyEl) {
        modalBodyEl.addEventListener('scroll', () => {
          if (isOpen) positionDropdown();
        }, { passive: true });
      }
      window.addEventListener('resize', () => {
        if (isOpen) positionDropdown();
      });

      odAutocompleteClosers.push(close);
    }

    attachOdAutocomplete(odTopicEl, OD_HISTORY_KEYS.topic);
    attachOdAutocomplete(odFunctionEl, OD_HISTORY_KEYS.function);
    attachOdAutocomplete(odGrammarEl, OD_HISTORY_KEYS.grammar);

    document.getElementById('btn-open-on-demand-modal').addEventListener('click', () => {
      closeAllOdAutocompletes();
      odTopicEl.value = '';
      odFunctionEl.value = '';
      odGrammarEl.value = '';
      const defaultBook = state.curriculumProgress?.recommended_book || 'all';
      if (odLevelSelectEl) {
        const hasOpt = Array.from(odLevelSelectEl.options).some(o => o.value === defaultBook);
        odLevelSelectEl.value = hasOpt ? defaultBook : 'all';
      }
      if (odDurationSelectEl) {
        const activeDur = Number(
          getSelectedDuration()
          || state.activeStudent?.default_duration
          || state.activeStudent?.preferred_duration
          || state.activeStudent?.duration
          || 60
        ) === 90 ? '90' : '60';
        odDurationSelectEl.value = activeDur;
      }
      populateOnDemandMilestoneSelect(odLevelSelectEl ? odLevelSelectEl.value : 'all');
      onDemandModalEl.style.display = 'flex';
    });

    document.getElementById('btn-close-on-demand-modal').addEventListener('click', () => {
      closeAllOdAutocompletes();
      onDemandModalEl.style.display = 'none';
    });

    document.getElementById('btn-cancel-on-demand-modal').addEventListener('click', () => {
      closeAllOdAutocompletes();
      onDemandModalEl.style.display = 'none';
    });

    btnApplyOnDemandEl.addEventListener('click', () => {
      const payload = readOnDemandFormData();
      if (!payload) return;
      persistOnDemandHistory(payload);
      closeAllOdAutocompletes();
      setOnDemandForPrep(payload);
      onDemandModalEl.style.display = 'none';
      showToast(`📌 Configurada: ${payload.topic}`);
    });

    if (btnGenerateOnDemandNowEl) {
      btnGenerateOnDemandNowEl.addEventListener('click', () => {
        const payload = readOnDemandFormData();
        if (!payload) return;
        persistOnDemandHistory(payload);
        closeAllOdAutocompletes();
        setOnDemandForPrep(payload);
        onDemandModalEl.style.display = 'none';
        handleGenerateLesson(false);
      });
    }

    // Buscador Global de Hitos (todos los libros F2F_STR..F2F_ADV)
    let gsOpenedFromOnDemand = false;
    function normalizeSearchText(str) {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function extractUnitLabel(m) {
      const idMatch = String(m?.milestone_id || '').match(/-U(\d{2})([A-Z]+)-\d+$/i);
      if (idMatch) {
        const unitNum = parseInt(idMatch[1], 10);
        const letter = idMatch[2].toUpperCase();
        return letter === 'R' ? `Unit ${unitNum} · Review` : `Unit ${unitNum}${letter}`;
      }
      const refMatch = String(m?.source_ref || '').match(/Unit\s+\d+[A-D]?(?:\s+Review)?/i);
      return refMatch ? refMatch[0] : (m?.source_ref || '');
    }

    async function ensureGlobalMilestonesLoaded() {
      const studentList = getAllCurriculumMilestones();
      if (studentList.length > 0) return studentList;
      if (Array.isArray(state.globalCatalogMilestones) && state.globalCatalogMilestones.length > 0) {
        return state.globalCatalogMilestones;
      }
      try {
        const res = await fetch('/api/curriculum');
        if (!res.ok) throw new Error('Error al cargar catálogo');
        const data = await res.json();
        const flat = [];
        if (data && data.curriculum && typeof data.curriculum === 'object') {
          Object.values(data.curriculum).forEach(list => {
            if (Array.isArray(list)) flat.push(...list);
          });
        }
        state.globalCatalogMilestones = flat;
        return flat;
      } catch (err) {
        console.error('Error cargando catálogo global de hitos:', err);
        return [];
      }
    }

    function loadMilestoneIntoOnDemandModal(milestoneObj) {
      if (!milestoneObj || !milestoneObj.milestone_id) return;
      const bookCode = milestoneObj.book_code || milestoneObj.functional_cluster || 'all';

      // Si se abrió desde currículum (no desde Por Demanda), asegurar estado limpio
      if (!gsOpenedFromOnDemand && onDemandModalEl.style.display === 'none') {
        odTopicEl.value = '';
        odFunctionEl.value = '';
        odGrammarEl.value = '';
        if (odDurationSelectEl) {
          odDurationSelectEl.value = getSelectedDuration() === 90 ? '90' : '60';
        }
      }

      if (odLevelSelectEl) {
        const hasOpt = Array.from(odLevelSelectEl.options).some(o => o.value === bookCode);
        odLevelSelectEl.value = hasOpt ? bookCode : 'all';
      }
      populateOnDemandMilestoneSelect(odLevelSelectEl ? odLevelSelectEl.value : bookCode);

      if (odMilestoneSelectEl) {
        const hasMsOpt = Array.from(odMilestoneSelectEl.options).some(o => o.value === milestoneObj.milestone_id);
        if (hasMsOpt) {
          odMilestoneSelectEl.value = milestoneObj.milestone_id;
        }
      }
      if (odCustomGrammarWrapEl) odCustomGrammarWrapEl.style.display = 'none';
      if (odMilestoneVocabWrapEl) odMilestoneVocabWrapEl.style.display = 'block';
      updateOnDemandLiveSummary();

      if (globalSearchModalEl) globalSearchModalEl.style.display = 'none';
      onDemandModalEl.style.display = 'flex';
      if (odTopicEl && !odTopicEl.value.trim()) odTopicEl.focus();
      showToast(`🎯 Hito cargado en Por Demanda: ${milestoneObj.milestone_id} (${bookCode})`);
    }

    async function renderGlobalMilestoneSearchResults() {
      if (!gsResultsListEl || !gsResultsCountEl) return;
      const all = await ensureGlobalMilestonesLoaded();
      const rawQuery = (gsSearchInputEl?.value || '').trim();
      const tokens = normalizeSearchText(rawQuery).split(/\s+/).filter(Boolean);
      const bookFilter = gsBookFilterEl ? gsBookFilterEl.value : 'all';

      const matches = all.filter(m => {
        const bCode = m.book_code || m.functional_cluster || '';
        if (bookFilter !== 'all' && bCode !== bookFilter) return false;
        if (!tokens.length) return true;
        const unitLabel = extractUnitLabel(m);
        const haystack = normalizeSearchText([
          m.milestone_id,
          bCode,
          unitLabel,
          m.cefr_level,
          m.source_ref,
          m.core_focus,
          m.target_grammar,
          m.communicative_goal,
          m.communicative_function
        ].filter(Boolean).join(' '));
        return tokens.every(tok => haystack.includes(tok));
      });

      const MAX_VISIBLE = 60;
      const shown = matches.slice(0, MAX_VISIBLE);
      gsResultsCountEl.textContent = matches.length === 0
        ? `Sin coincidencias para "${rawQuery}"`
        : (matches.length > MAX_VISIBLE
            ? `Mostrando ${MAX_VISIBLE} de ${matches.length} coincidencias (${all.length} hitos en catálogo)`
            : `${matches.length} ${matches.length === 1 ? 'coincidencia' : 'coincidencias'} de ${all.length} hitos`);

      if (!shown.length) {
        gsResultsListEl.innerHTML = `<div class="gs-empty-state">No se encontraron hitos con esos criterios. Prueba con otra palabra clave (ej. <em>Comparatives</em>, <em>echo</em>, <em>U05A</em>) o cambia el filtro de libro.</div>`;
        return;
      }

      gsResultsListEl.innerHTML = shown.map(m => {
        const bCode = m.book_code || m.functional_cluster || 'ELT';
        const unitLbl = extractUnitLabel(m);
        const doneBadge = m.status === 'completed'
          ? `<span class="gs-badge gs-badge-done">✓ Completado</span>`
          : (m.status === 'in_consolidation' ? `<span class="gs-badge">🔄 Consolidación</span>` : '');
        const focus = m.core_focus || m.target_grammar || '';
        const goal = m.communicative_goal || m.communicative_function || '';
        return `
          <div class="gs-result-card">
            <div class="gs-result-main">
              <div class="gs-result-badges">
                <span class="gs-badge gs-badge-book">${escapeHtml(bCode)}</span>
                ${unitLbl ? `<span class="gs-badge gs-badge-unit">${escapeHtml(unitLbl)}</span>` : ''}
                <span class="m-id-badge">${escapeHtml(m.milestone_id)}</span>
                ${m.cefr_level ? `<span class="gs-badge">${escapeHtml(m.cefr_level)}</span>` : ''}
                ${doneBadge}
              </div>
              <div class="gs-result-focus">${escapeHtml(focus)}</div>
              <div class="gs-result-goal">${escapeHtml(goal)}</div>
            </div>
            <button type="button" class="btn btn-outline-primary btn-sm btn-gs-load-od" data-milestone-id="${escapeHtml(m.milestone_id)}">
              Cargar en Por Demanda
            </button>
          </div>
        `;
      }).join('');

      gsResultsListEl.querySelectorAll('.btn-gs-load-od').forEach(btn => {
        btn.addEventListener('click', () => {
          const mid = btn.dataset.milestoneId;
          const found = all.find(item => item.milestone_id === mid);
          if (found) loadMilestoneIntoOnDemandModal(found);
        });
      });
    }

    function openGlobalSearchModal(fromOnDemand = false) {
      gsOpenedFromOnDemand = !!fromOnDemand;
      if (!globalSearchModalEl) return;
      if (gsBookFilterEl) {
        const defaultBook = fromOnDemand && odLevelSelectEl ? odLevelSelectEl.value : 'all';
        gsBookFilterEl.value = Array.from(gsBookFilterEl.options).some(o => o.value === defaultBook) ? defaultBook : 'all';
      }
      globalSearchModalEl.style.display = 'flex';
      renderGlobalMilestoneSearchResults();
      if (gsSearchInputEl) {
        gsSearchInputEl.focus();
        gsSearchInputEl.select();
      }
    }

    function closeGlobalSearchModal() {
      if (globalSearchModalEl) globalSearchModalEl.style.display = 'none';
    }

    if (btnOpenGlobalSearchEl) btnOpenGlobalSearchEl.addEventListener('click', () => openGlobalSearchModal(false));
    if (btnOdOpenGlobalSearchEl) btnOdOpenGlobalSearchEl.addEventListener('click', () => openGlobalSearchModal(true));
    if (btnCloseGlobalSearchEl) btnCloseGlobalSearchEl.addEventListener('click', closeGlobalSearchModal);
    if (btnCancelGlobalSearchEl) btnCancelGlobalSearchEl.addEventListener('click', closeGlobalSearchModal);
    if (gsSearchInputEl) gsSearchInputEl.addEventListener('input', renderGlobalMilestoneSearchResults);
    if (gsBookFilterEl) gsBookFilterEl.addEventListener('change', renderGlobalMilestoneSearchResults);

    // Generar Lección
    btnGenerateLesson.addEventListener('click', () => handleGenerateLesson(false));

    // Modal de Revisión
    btnCloseReviewModalEl.addEventListener('click', () => lessonReviewModalEl.style.display = 'none');
    btnCancelReviewEl.addEventListener('click', () => lessonReviewModalEl.style.display = 'none');
    btnApproveLessonEl.addEventListener('click', handleApproveLesson);

    document.querySelectorAll('.rev-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.rev-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.rev-tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.tab;
        const targetEl = document.getElementById(target);
        if (targetEl) targetEl.classList.add('active');
      });
    });

    // Modal Éxito
    btnCloseSuccessModalEl.addEventListener('click', () => lessonSuccessModalEl.style.display = 'none');
    btnFinishSuccessEl.addEventListener('click', () => lessonSuccessModalEl.style.display = 'none');
  }

  function normalizeCefrOption(level) {
    const norm = String(level || '').trim().toUpperCase();
    if (norm === 'A0' || norm === 'A0-A1' || norm === 'STARTER' || norm === 'F2F_STR') return 'A0-A1';
    if (norm === 'A1' || norm === 'F2F_ELEM') return 'A1';
    if (norm === 'A2' || norm === 'A1-A2') return 'A2';
    if (norm === 'B1' || norm === 'A2-B1' || norm === 'B1+' || norm === 'F2F_INT') return 'B1';
    if (norm === 'B2' || norm === 'B1-B2') return 'B2';
    if (norm === 'C1' || norm === 'B2-C1' || norm === 'C1-C2') return 'C1';
    return 'B1';
  }

  // Helpers Modal Estudiante
  function openStudentModal(student = null) {
    studentFormEl.reset();
    state.modalErrorsList = [];

    if (student) {
      studentModalTitleEl.textContent = 'Editar Perfil de Estudiante / Pareja';
      studentIdFieldEl.value = student.id;
      formStudentNameEl.value = student.name;
      formStudentTypeEl.value = student.student_type || 'individual';
      if (formStudentFocusEl) formStudentFocusEl.value = student.lesson_focus === 'profession' ? 'profession' : 'general';
      formStudentProfessionEl.value = student.profession || '';
      formStudentLevelEl.value = normalizeCefrOption(student.target_cefr_level);
      formStudentInterestsEl.value = student.interests || '';
      state.modalErrorsList = Array.isArray(student.fossilized_errors) ? [...student.fossilized_errors] : [];
    } else {
      studentModalTitleEl.textContent = 'Registrar Nuevo Estudiante o Pareja';
      studentIdFieldEl.value = '';
      formStudentTypeEl.value = 'individual';
      if (formStudentFocusEl) formStudentFocusEl.value = 'general';
      formStudentLevelEl.value = 'B1';
    }

    renderModalErrorsList();
    studentModalEl.style.display = 'flex';
    formStudentNameEl.focus();
  }

  function closeStudentModal() {
    studentModalEl.style.display = 'none';
  }

  function addFossilizedErrorFromInput() {
    const val = inputNewErrorEl.value.trim();
    if (!val) return;
    if (state.modalErrorsList.length >= 5) {
      alert('Se recomienda un máximo de 5 errores fosilizados para mantener el foco pedagógico sin sobrecargar al alumno.');
      return;
    }
    state.modalErrorsList.push(val);
    inputNewErrorEl.value = '';
    renderModalErrorsList();
    inputNewErrorEl.focus();
  }

  function renderModalErrorsList() {
    if (state.modalErrorsList.length === 0) {
      fossilizedBuilderListEl.innerHTML = `<span class="field-hint">Sin errores añadidos aún (ej. Omisión de -s en 3ra persona).</span>`;
      return;
    }

    fossilizedBuilderListEl.innerHTML = state.modalErrorsList.map((err, idx) => `
      <div class="fossilized-builder-item">
        <span>⚠️ ${escapeHtml(err)}</span>
        <button type="button" class="btn-remove-error" data-idx="${idx}" title="Eliminar">&times;</button>
      </div>
    `).join('');

    fossilizedBuilderListEl.querySelectorAll('.btn-remove-error').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        state.modalErrorsList.splice(idx, 1);
        renderModalErrorsList();
      });
    });
  }

  async function handleSaveStudent() {
    const studentId = studentIdFieldEl.value;
    const isEdit = !!studentId;

    const payload = {
      name: formStudentNameEl.value.trim(),
      student_type: formStudentTypeEl.value,
      lesson_focus: formStudentFocusEl ? formStudentFocusEl.value : 'general',
      profession: formStudentProfessionEl.value.trim(),
      target_cefr_level: formStudentLevelEl.value,
      interests: formStudentInterestsEl.value.trim(),
      fossilized_errors: state.modalErrorsList
    };

    try {
      const url = isEdit ? `/api/students/${studentId}` : '/api/students';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al guardar');
      }

      const saved = await res.json();
      closeStudentModal();
      await loadStudents(saved.id);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error al registrar el estudiante');
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
