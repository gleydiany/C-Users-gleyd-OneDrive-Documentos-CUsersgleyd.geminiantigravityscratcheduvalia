/**
 * AvaliaEdu - Performance Evaluation Web Application
 * Core JS Logic Controller
 */

// ==========================================
// CRITERIA DATA STRUCTURE
// ==========================================
const CRITERIA_CONFIG = {
    "RESPONSABILIDADE": {
        icon: "check-square",
        questions: [
            "Resolve problemas de aprendizagem dos educandos",
            "Atende adequadamente os educandos",
            "Realiza reposição de aulas previstas"
        ],
        scales: [5, 5, 5]
    },
    "PRODUTIVIDADE": {
        icon: "trending-up",
        questions: [
            "Diversifica técnicas e recursos didáticos",
            "Índice de aproveitamento médio das turmas"
        ],
        scales: [5, 10]
    },
    "ASSIDUIDADE / PONTUALIDADE": {
        icon: "clock",
        questions: [
            "Entrega documentação em tempo hábil",
            "Cumpre jornada de trabalho",
            "Número de faltas injustificadas (Nota de assiduidade de 0 a 10)"
        ],
        scales: [5, 5, 10]
    },
    "INTEGRAÇÃO AOS OBJETIVOS INSTITUCIONAIS": {
        icon: "target",
        questions: [
            "Participa do PPP (Projeto Político Pedagógico)",
            "Demonstra compromisso com formação integral",
            "Assume atribuições sem cobrança",
            "Atua conforme objetivos do PPP"
        ],
        scales: [5, 5, 5, 5]
    },
    "RELAÇÃO INTERPESSOAL": {
        icon: "smile",
        questions: [
            "Colabora com trabalhos coletivos",
            "Atende comunidade com eficiência",
            "Mantém bom relacionamento profissional"
        ],
        scales: [5, 5, 5]
    },
    "PLANEJAMENTO": {
        icon: "layers",
        questions: [
            "Elabora e executa planejamento",
            "Aplica conhecimentos da formação continuada",
            "Desenvolve ações de intervenção",
            "Define objetivos e competências"
        ],
        scales: [5, 5, 5, 5]
    },
    "CONHECIMENTO TÉCNICO": {
        icon: "book-open",
        questions: [
            "Domina os conhecimentos da função",
            "Comunicação clara e objetiva",
            "Participa da formação continuada"
        ],
        scales: [5, 5, 5]
    },
    "CRIATIVIDADE E INICIATIVA": {
        icon: "lightbulb",
        questions: [
            "Utiliza recursos pedagógicos",
            "Colabora com ideias e sugestões",
            "Estimula interesse dos educandos",
            "Inova a prática pedagógica"
        ],
        scales: [5, 5, 5, 5]
    },
    "DISCIPLINA": {
        icon: "heart",
        questions: [
            "Aceita críticas e mudanças",
            "Respeita normas institucionais",
            "Mantém postura ética"
        ],
        scales: [5, 5, 5]
    }
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
let appState = {
    currentStep: 1,
    theme: localStorage.getItem("avaliaedu-theme") || "light",
    evaluations: JSON.parse(localStorage.getItem("avaliaedu-evaluations")) || [],
    currentEvalId: null, // If loading an existing one
    formData: {
        servidor: {},
        avaliador: {},
        criterios: {}, // Structure: { "RESPONSABILIDADE": [4, 5, 3], ... }
        justificativa: "",
        sugestoesMelhoria: "",
        dataAvaliacao: ""
    }
};

// Initialize empty criteria scores based on config
function resetFormScores() {
    appState.formData.criterios = {};
    for (const [key, config] of Object.entries(CRITERIA_CONFIG)) {
        appState.formData.criterios[key] = new Array(config.questions.length).fill(null);
    }
    appState.formData.justificativa = "";
    appState.formData.sugestoesMelhoria = "";
    appState.formData.dataAvaliacao = new Date().toLocaleDateString("pt-BR");
    appState.currentEvalId = null;
}

// ==========================================
// DOM ELEMENTS
// ==========================================
const DOM = {
    themeToggle: document.getElementById("themeToggle"),
    sidebar: document.getElementById("sidebar"),
    openSidebar: document.getElementById("openSidebar"),
    closeSidebar: document.getElementById("closeSidebar"),
    historyList: document.getElementById("historyList"),
    btnImport: document.getElementById("btnImport"),
    btnExportAll: document.getElementById("btnExportAll"),
    btnNewEval: document.getElementById("btnNewEval"),
    
    stepperSection: document.getElementById("stepperSection"),
    progressFill: document.getElementById("progressFill"),
    stepIndicators: document.querySelectorAll(".step-indicator"),
    
    formContainer: document.getElementById("formContainer"),
    evalForm: document.getElementById("evalForm"),
    formSteps: document.querySelectorAll(".form-step"),
    
    // Step 1 Inputs
    servNome: document.getElementById("servNome"),
    servMatricula: document.getElementById("servMatricula"),
    servUnidade: document.getElementById("servUnidade"),
    servInep: document.getElementById("servInep"),
    servAdmissao: document.getElementById("servAdmissao"),
    servCargo: document.getElementById("servCargo"),
    servFormacao: document.getElementById("servFormacao"),
    servEscolaridade: document.getElementById("servEscolaridade"),
    avalNome: document.getElementById("avalNome"),
    avalMatricula: document.getElementById("avalMatricula"),
    
    // Step 5 Inputs
    evalJustificativa: document.getElementById("evalJustificativa"),
    evalMelhorias: document.getElementById("evalMelhorias"),
    justificativaLines: document.getElementById("justificativaLines"),
    declaracaoAceite: document.getElementById("declaracaoAceite"),
    validationSummaryCard: document.getElementById("validationSummaryCard"),
    validationErrorList: document.getElementById("validationErrorList"),
    
    // Dashboard & Print
    resultsDashboard: document.getElementById("resultsDashboard"),
    printDocument: document.getElementById("printDocument"),
    
    // Footer Controls
    footerControls: document.getElementById("footerControls"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    stepDots: document.querySelectorAll(".step-dots .dot"),
    
    toastContainer: document.getElementById("toastContainer")
};

// ==========================================
// CORE INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Apply theme
    document.documentElement.setAttribute("data-theme", appState.theme);
    
    // Setup Lucide icons
    lucide.createIcons();
    
    // Reset state & render interactive rating items
    resetFormScores();
    renderRatingButtons();
    
    // Event Listeners
    setupEventHandlers();
    
    // Render sidebar evaluations
    renderHistoryList();
    
    // Set default admission date max to today
    const today = new Date().toISOString().split("T")[0];
    DOM.servAdmissao.setAttribute("max", today);
});

// ==========================================
// INTERACTIVE RATINGS RENDERER
// ==========================================
function renderRatingButtons() {
    // Find all rating containers in steps 2, 3, 4
    const ratingContainers = document.querySelectorAll(".rating-buttons");
    
    ratingContainers.forEach(container => {
        const scale = parseInt(container.getAttribute("data-scale"));
        const parentItem = container.closest(".rating-item");
        const criterion = container.closest(".rating-group").getAttribute("data-criterion");
        const qIdx = parseInt(parentItem.getAttribute("data-question-idx"));
        
        container.innerHTML = ""; // Clear
        
        // Generate buttons
        const startVal = scale === 10 ? 0 : 1;
        for (let i = startVal; i <= scale; i++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "rating-btn";
            btn.textContent = i;
            btn.dataset.value = i;
            
            // Click Handler
            btn.addEventListener("click", () => {
                // Remove selected class from siblings
                container.querySelectorAll(".rating-btn").forEach(b => b.classList.remove("selected"));
                
                // Add selected class to this
                btn.classList.add("selected");
                
                // Save rating to state
                appState.formData.criterios[criterion][qIdx] = i;
                
                // Remove warning classes if present
                parentItem.classList.remove("unanswered");
            });
            
            container.appendChild(btn);
        }
    });
}

// Update UI rating selections based on state (useful when loading a saved evaluation)
function updateRatingSelectionsInUI() {
    const ratingGroups = document.querySelectorAll(".rating-group");
    ratingGroups.forEach(group => {
        const criterion = group.getAttribute("data-criterion");
        const scores = appState.formData.criterios[criterion];
        
        if (!scores) return;
        
        const ratingItems = group.querySelectorAll(".rating-item");
        ratingItems.forEach(item => {
            const qIdx = parseInt(item.getAttribute("data-question-idx"));
            const score = scores[qIdx];
            
            const buttonsContainer = item.querySelector(".rating-buttons");
            buttonsContainer.querySelectorAll(".rating-btn").forEach(btn => {
                if (score !== null && parseInt(btn.dataset.value) === score) {
                    btn.classList.add("selected");
                } else {
                    btn.classList.remove("selected");
                }
            });
            
            item.classList.remove("unanswered");
        });
    });
}

// ==========================================
// EVENT HANDLERS REGISTRATION
// ==========================================
function setupEventHandlers() {
    // Theme Toggle
    DOM.themeToggle.addEventListener("click", toggleTheme);
    
    // Sidebar Controls
    DOM.openSidebar.addEventListener("click", () => DOM.sidebar.classList.add("open"));
    DOM.closeSidebar.addEventListener("click", () => DOM.sidebar.classList.remove("open"));
    
    // Navigation
    DOM.btnPrev.addEventListener("click", handlePreviousStep);
    DOM.btnNext.addEventListener("click", handleNextStep);
    
    // Form triggers / calculations
    DOM.btnNewEval.addEventListener("click", startNewEvaluation);
    
    // Justificativa lines counter
    DOM.evalJustificativa.addEventListener("input", handleJustificativaInput);
    DOM.evalJustificativa.addEventListener("keydown", limitTextAreaLines);
    
    // Import/Export
    DOM.btnImport.addEventListener("click", handleImportJSON);
    DOM.btnExportAll.addEventListener("click", handleExportAllJSON);
    
    // Navigation step clicks
    DOM.stepIndicators.forEach(indicator => {
        indicator.addEventListener("click", () => {
            const targetStep = parseInt(indicator.getAttribute("data-step"));
            if (targetStep < appState.currentStep) {
                goToStep(targetStep);
            } else if (targetStep > appState.currentStep) {
                // Validate steps up to target
                let canAdvance = true;
                for (let i = appState.currentStep; i < targetStep; i++) {
                    if (!validateStep(i)) {
                        canAdvance = false;
                        showToast(`Por favor, complete as pendências no Passo ${i} antes de avançar.`, "warning");
                        break;
                    }
                }
                if (canAdvance) {
                    goToStep(targetStep);
                }
            }
        });
    });
}

// ==========================================
// CORE NAVIGATION & VALIDAÇÃO (STEPPER)
// ==========================================

function goToStep(stepNum) {
    // Hide all steps
    DOM.formSteps.forEach(step => step.classList.remove("active"));
    
    // Show target step
    const targetStepEl = document.querySelector(`.form-step[data-step-content="${stepNum}"]`);
    if (targetStepEl) targetStepEl.classList.add("active");
    
    appState.currentStep = stepNum;
    
    // Update Stepper header indicator
    DOM.stepIndicators.forEach(ind => {
        const indStep = parseInt(ind.getAttribute("data-step"));
        ind.classList.remove("active");
        
        if (indStep === stepNum) {
            ind.classList.add("active");
        }
        
        if (indStep < stepNum) {
            ind.classList.add("completed");
        } else {
            ind.classList.remove("completed");
        }
    });
    
    // Update dot indicators at footer
    DOM.stepDots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === (stepNum - 1));
    });
    
    // Update footer buttons visibility & text
    if (stepNum === 1) {
        DOM.btnPrev.style.visibility = "hidden";
        DOM.btnNext.style.visibility = "visible";
        DOM.btnNext.innerHTML = 'Avançar <i data-lucide="arrow-right"></i>';
    } else if (stepNum === 5) {
        DOM.btnPrev.style.visibility = "visible";
        DOM.btnNext.style.visibility = "visible";
        DOM.btnNext.innerHTML = 'Concluir Avaliação <i data-lucide="check"></i>';
        DOM.footerControls.style.display = "flex";
        DOM.stepperSection.style.display = "block";
    } else if (stepNum === 6) {
        // Results Dashboard - Hide standard footer navigation
        DOM.footerControls.style.display = "none";
        DOM.stepperSection.style.display = "block";
        renderDashboard();
    } else {
        DOM.btnPrev.style.visibility = "visible";
        DOM.btnNext.style.visibility = "visible";
        DOM.btnNext.innerHTML = 'Avançar <i data-lucide="arrow-right"></i>';
        DOM.footerControls.style.display = "flex";
        DOM.stepperSection.style.display = "block";
    }
    
    lucide.createIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleNextStep() {
    if (validateStep(appState.currentStep)) {
        if (appState.currentStep === 5) {
            // Save evaluation and go to dashboard
            saveEvaluationToDatabase();
            goToStep(6);
        } else {
            goToStep(appState.currentStep + 1);
        }
    }
}

function handlePreviousStep() {
    if (appState.currentStep > 1) {
        goToStep(appState.currentStep - 1);
    }
}

// ==========================================
// VALIDATION LOGIC
// ==========================================
function validateStep(stepNum) {
    let isValid = true;
    
    if (stepNum === 1) {
        // Validate Inputs
        const fields = [
            DOM.servNome, DOM.servMatricula, DOM.servUnidade, 
            DOM.servInep, DOM.servAdmissao, DOM.servCargo, 
            DOM.servFormacao, DOM.servEscolaridade, DOM.avalNome, DOM.avalMatricula
        ];
        
        fields.forEach(field => {
            const group = field.closest(".input-group");
            if (!field.value || field.value.trim() === "") {
                group.classList.add("invalid");
                isValid = false;
            } else {
                group.classList.remove("invalid");
            }
        });
        
        // Validate INEP code (8 numbers)
        if (DOM.servInep.value && !/^\d{8}$/.test(DOM.servInep.value)) {
            const group = DOM.servInep.closest(".input-group");
            group.classList.add("invalid");
            group.querySelector(".error-msg").textContent = "O código INEP deve conter exatamente 8 dígitos numéricos.";
            isValid = false;
        }
        
        // Validate Radios (Tipo de Avaliador)
        const radioChecked = document.querySelector('input[name="tipoAvaliador"]:checked');
        const radioGroup = document.querySelector('input[name="tipoAvaliador"]').closest(".input-group");
        if (!radioChecked) {
            radioGroup.classList.add("invalid");
            isValid = false;
        } else {
            radioGroup.classList.remove("invalid");
        }
        
        if (!isValid) {
            showToast("Por favor, preencha todos os campos obrigatórios corretamente.", "danger");
        }
        
    } else if (stepNum >= 2 && stepNum <= 4) {
        // Determine which criteria blocks belong to this step
        let criteriaList = [];
        if (stepNum === 2) {
            criteriaList = ["RESPONSABILIDADE", "PRODUTIVIDADE", "ASSIDUIDADE / PONTUALIDADE"];
        } else if (stepNum === 3) {
            criteriaList = ["INTEGRAÇÃO AOS OBJETIVOS INSTITUCIONAIS", "RELAÇÃO INTERPESSOAL", "PLANEJAMENTO"];
        } else if (stepNum === 4) {
            criteriaList = ["CONHECIMENTO TÉCNICO", "CRIATIVIDADE E INICIATIVA", "DISCIPLINA"];
        }
        
        criteriaList.forEach(criterion => {
            const scores = appState.formData.criterios[criterion];
            const config = CRITERIA_CONFIG[criterion];
            
            const groupEl = document.querySelector(`.rating-group[data-criterion="${criterion}"]`);
            const items = groupEl.querySelectorAll(".rating-item");
            
            scores.forEach((score, idx) => {
                if (score === null) {
                    items[idx].classList.add("unanswered");
                    isValid = false;
                } else {
                    items[idx].classList.remove("unanswered");
                }
            });
        });
        
        if (!isValid) {
            showToast("Todas as questões de avaliação deste bloco devem ser respondidas.", "danger");
        }
        
    } else if (stepNum === 5) {
        // Validate Justificativa & Melhorias & Declaração
        const justValid = DOM.evalJustificativa.value && DOM.evalJustificativa.value.trim() !== "";
        const melhValid = DOM.evalMelhorias.value && DOM.evalMelhorias.value.trim() !== "";
        const decValid = DOM.declaracaoAceite.checked;
        
        // Lines check for justificativa
        const lines = countJustificativaLines(DOM.evalJustificativa.value);
        const linesValid = lines <= 20;
        
        if (!justValid || !linesValid) {
            DOM.evalJustificativa.closest(".input-group").classList.add("invalid");
            if (!justValid) {
                DOM.evalJustificativa.closest(".input-group").querySelector(".error-msg").textContent = "A justificativa é obrigatória.";
            } else {
                DOM.evalJustificativa.closest(".input-group").querySelector(".error-msg").textContent = "A justificativa excede o limite máximo de 20 linhas físicas.";
            }
            isValid = false;
        } else {
            DOM.evalJustificativa.closest(".input-group").classList.remove("invalid");
        }
        
        if (!melhValid) {
            DOM.evalMelhorias.closest(".input-group").classList.add("invalid");
            isValid = false;
        } else {
            DOM.evalMelhorias.closest(".input-group").classList.remove("invalid");
        }
        
        if (!decValid) {
            document.getElementById("declaracaoError").style.display = "block";
            isValid = false;
        } else {
            document.getElementById("declaracaoError").style.display = "none";
        }
        
        // Overall completeness check of all previous steps
        const pendingIssues = checkGlobalCompleteness();
        if (pendingIssues.length > 0) {
            renderValidationErrorSummary(pendingIssues);
            isValid = false;
            showToast("A avaliação contém critérios não preenchidos nos passos anteriores.", "danger");
        } else {
            DOM.validationSummaryCard.classList.remove("active");
        }
        
        if (!isValid && pendingIssues.length === 0) {
            showToast("Verifique as pendências da justificativa ou assine a declaração.", "warning");
        }
    }
    
    return isValid;
}

// Check all criteria in config to ensure nothing is null
function checkGlobalCompleteness() {
    let pendencies = [];
    for (const [criterion, config] of Object.entries(CRITERIA_CONFIG)) {
        const scores = appState.formData.criterios[criterion];
        scores.forEach((score, idx) => {
            if (score === null) {
                pendencies.push({
                    criterion: criterion,
                    qIdx: idx,
                    qText: config.questions[idx]
                });
            }
        });
    }
    return pendencies;
}

function renderValidationErrorSummary(errors) {
    DOM.validationErrorList.innerHTML = "";
    errors.forEach(err => {
        const li = document.createElement("li");
        li.innerHTML = `<i data-lucide="x-circle"></i> <strong>${err.criterion} (Q${err.qIdx + 1}):</strong> ${err.qText.substring(0, 50)}...`;
        DOM.validationErrorList.appendChild(li);
    });
    DOM.validationSummaryCard.classList.add("active");
    lucide.createIcons();
}

// ==========================================
// JUSTIFICATIVA TEXTAREA UTILITIES
// ==========================================
function countJustificativaLines(text) {
    if (!text) return 0;
    
    // Estimate physical lines considering standard character wrap (approx 75 chars per line in a typical form card layout)
    const charsPerLine = 75;
    const paragraphs = text.split("\n");
    let totalLines = 0;
    
    paragraphs.forEach(p => {
        if (p.length === 0) {
            totalLines += 1;
        } else {
            totalLines += Math.ceil(p.length / charsPerLine);
        }
    });
    
    return totalLines;
}

function handleJustificativaInput(e) {
    const text = e.target.value;
    const lines = countJustificativaLines(text);
    
    DOM.justificativaLines.textContent = `${lines} / 20 Linhas`;
    
    if (lines > 20) {
        DOM.justificativaLines.classList.add("over-limit");
    } else {
        DOM.justificativaLines.classList.remove("over-limit");
    }
}

// Intercept typing if it goes over limit
function limitTextAreaLines(e) {
    const lines = countJustificativaLines(e.target.value);
    
    // If over limit, block any typing except backspace, delete, arrows
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab"];
    if (lines >= 20 && !allowedKeys.includes(e.key)) {
        // Check if key would add characters
        if (e.key.length === 1 || e.key === "Enter") {
            e.preventDefault();
            showToast("Limite de 20 linhas físicas atingido para a Justificativa.", "warning");
        }
    }
}

// ==========================================
// CALCULATIONS & RESULTS COMPILER
// ==========================================

// Calculates the global average exact matching Python CLI: sum of all scores / count of all questions (29)
function calculateGlobalAverage() {
    let total = 0;
    let count = 0;
    
    for (const scores of Object.values(appState.formData.criterios)) {
        scores.forEach(score => {
            if (score !== null) {
                total += score;
                count++;
            }
        });
    }
    
    return count > 0 ? (total / count) : 0;
}

// Calculates raw category average
function calculateCategoryAverage(criterion) {
    const scores = appState.formData.criterios[criterion];
    if (!scores || scores.length === 0) return 0;
    
    let total = 0;
    let count = 0;
    scores.forEach(score => {
        if (score !== null) {
            total += score;
            count++;
        }
    });
    
    return count > 0 ? (total / count) : 0;
}

// Return performance tag and classification based on average (range: 0.93 to 5.34)
function getPerformanceStatus(average) {
    if (average >= 4.80) {
        return { text: "Excelente", class: "excellent", color: "var(--success)" };
    } else if (average >= 3.80) {
        return { text: "Bom", class: "good", color: "var(--accent)" };
    } else if (average >= 2.50) {
        return { text: "Regular", class: "regular", color: "var(--warning)" };
    } else {
        return { text: "Insuficiente", class: "insufficient", color: "var(--danger)" };
    }
}

// ==========================================
// LOCAL STORAGE & SIDEBAR CONTROLLERS
// ==========================================

function saveEvaluationToDatabase() {
    // Collect all data from form inputs
    const checkedRadio = document.querySelector('input[name="tipoAvaliador"]:checked');
    const tipoAvaliador = checkedRadio ? checkedRadio.value : "Não informado";
    
    const evaluation = {
        id: appState.currentEvalId || "eval_" + Date.now(),
        savedAt: new Date().toISOString(),
        servidor: {
            nome: DOM.servNome.value,
            matricula: DOM.servMatricula.value,
            unidade: DOM.servUnidade.value,
            codigoInep: DOM.servInep.value,
            dataAdmissao: DOM.servAdmissao.value,
            cargo: DOM.servCargo.value,
            formacao: DOM.servFormacao.value,
            escolaridade: DOM.servEscolaridade.value
        },
        avaliador: {
            nome: DOM.avalNome.value,
            matricula: DOM.avalMatricula.value,
            tipo: tipoAvaliador
        },
        criterios: JSON.parse(JSON.stringify(appState.formData.criterios)),
        justificativa: DOM.evalJustificativa.value,
        sugestoesMelhoria: DOM.evalMelhorias.value,
        dataAvaliacao: appState.formData.dataAvaliacao || new Date().toLocaleDateString("pt-BR")
    };
    
    // Check if updating or creating
    const existingIdx = appState.evaluations.findIndex(e => e.id === evaluation.id);
    if (existingIdx !== -1) {
        appState.evaluations[existingIdx] = evaluation;
        showToast("Avaliação atualizada e salva com sucesso!", "success");
    } else {
        appState.evaluations.push(evaluation);
        showToast("Avaliação concluída e salva com sucesso!", "success");
    }
    
    appState.currentEvalId = evaluation.id;
    
    // Persist & Update UI
    localStorage.setItem("avaliaedu-evaluations", JSON.stringify(appState.evaluations));
    renderHistoryList();
}

function loadEvaluationFromDatabase(id) {
    const evaluation = appState.evaluations.find(e => e.id === id);
    if (!evaluation) return;
    
    // Populate simple inputs
    DOM.servNome.value = evaluation.servidor.nome;
    DOM.servMatricula.value = evaluation.servidor.matricula;
    DOM.servUnidade.value = evaluation.servidor.unidade;
    DOM.servInep.value = evaluation.servidor.codigoInep;
    DOM.servAdmissao.value = evaluation.servidor.dataAdmissao;
    DOM.servCargo.value = evaluation.servidor.cargo;
    DOM.servFormacao.value = evaluation.servidor.formacao;
    DOM.servEscolaridade.value = evaluation.servidor.escolaridade;
    
    DOM.avalNome.value = evaluation.avaliador.nome;
    DOM.avalMatricula.value = evaluation.avaliador.matricula;
    
    // Select correct radio
    const radio = document.querySelector(`input[name="tipoAvaliador"][value="${evaluation.avaliador.tipo}"]`);
    if (radio) radio.checked = true;
    
    // Populate textareas
    DOM.evalJustificativa.value = evaluation.justificativa;
    DOM.evalMelhorias.value = evaluation.sugestoesMelhoria;
    DOM.justificativaLines.textContent = `${countJustificativaLines(evaluation.justificativa)} / 20 Linhas`;
    DOM.declaracaoAceite.checked = true;
    
    // Set criteria scores
    appState.formData.criterios = JSON.parse(JSON.stringify(evaluation.criterios));
    appState.formData.dataAvaliacao = evaluation.dataAvaliacao;
    appState.currentEvalId = evaluation.id;
    
    // Reflect rating selections in UI
    updateRatingSelectionsInUI();
    
    // Close mobile sidebar
    DOM.sidebar.classList.remove("open");
    
    // Clear validation warnings
    document.querySelectorAll(".input-group").forEach(el => el.classList.remove("invalid"));
    DOM.validationSummaryCard.classList.remove("active");
    
    // Jump directly to Dashboard step
    goToStep(6);
    showToast(`Avaliação de ${evaluation.servidor.nome} carregada com sucesso.`, "success");
}

function deleteEvaluationFromDatabase(id, e) {
    e.stopPropagation(); // Avoid loading the card
    
    if (confirm("Tem certeza de que deseja excluir permanentemente esta avaliação?")) {
        appState.evaluations = appState.evaluations.filter(e => e.id !== id);
        localStorage.setItem("avaliaedu-evaluations", JSON.stringify(appState.evaluations));
        
        renderHistoryList();
        showToast("Avaliação excluída com sucesso.", "success");
        
        // If the deleted evaluation was currently loaded, reset the form
        if (appState.currentEvalId === id) {
            startNewEvaluation();
        }
    }
}

function startNewEvaluation() {
    DOM.evalForm.reset();
    resetFormScores();
    renderRatingButtons();
    
    DOM.justificativaLines.textContent = "0 / 20 Linhas";
    DOM.justificativaLines.classList.remove("over-limit");
    DOM.validationSummaryCard.classList.remove("active");
    DOM.declaracaoAceite.checked = false;
    
    // Go to first step
    goToStep(1);
    showToast("Novo formulário de avaliação iniciado.", "success");
}

function renderHistoryList() {
    DOM.historyList.innerHTML = "";
    
    if (appState.evaluations.length === 0) {
        DOM.historyList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="clipboard-list"></i>
                <p>Nenhuma avaliação salva localmente ainda.</p>
            </div>
        `;
        DOM.btnExportAll.disabled = true;
        lucide.createIcons();
        return;
    }
    
    DOM.btnExportAll.disabled = false;
    
    appState.evaluations.sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt)).forEach(evalData => {
        const avg = calculateSavedGlobalAverage(evalData.criterios);
        const status = getPerformanceStatus(avg);
        const formattedDate = new Date(evalData.savedAt).toLocaleDateString("pt-BR", {day: 'numeric', month: 'short'});
        
        const card = document.createElement("div");
        card.className = `history-card ${appState.currentEvalId === evalData.id ? 'active' : ''}`;
        card.addEventListener("click", () => loadEvaluationFromDatabase(evalData.id));
        
        card.innerHTML = `
            <div class="history-card-header">
                <h4 class="history-card-name" title="${evalData.servidor.nome}">${evalData.servidor.nome}</h4>
                <span class="history-card-badge bg-${status.class}">${avg.toFixed(2)}</span>
            </div>
            <div class="history-card-details">
                ${evalData.servidor.cargo} <br>
                <small>${evalData.servidor.unidade}</small>
            </div>
            <div class="history-card-footer">
                <span class="history-card-date">${formattedDate} • ${evalData.avaliador.tipo}</span>
                <div class="history-card-actions">
                    <button class="history-card-btn delete" aria-label="Excluir avaliação" title="Excluir">
                        <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Attach delete listener
        card.querySelector(".delete").addEventListener("click", (e) => deleteEvaluationFromDatabase(evalData.id, e));
        
        DOM.historyList.appendChild(card);
    });
    
    lucide.createIcons();
}

// Calculate score for a loaded criteria object
function calculateSavedGlobalAverage(criterios) {
    let total = 0;
    let count = 0;
    for (const scores of Object.values(criterios)) {
        scores.forEach(score => {
            if (score !== null) {
                total += score;
                count++;
            }
        });
    }
    return count > 0 ? (total / count) : 0;
}

// ==========================================
// RENDER PORTAL RESULTS DASHBOARD (STEP 6)
// ==========================================

function renderDashboard() {
    const avg = calculateGlobalAverage();
    const status = getPerformanceStatus(avg);
    
    // Math logic for SVG Gauge (Radius = 90, Circumference = 565.48)
    // Map avg from range [0.93, 5.34] to [0, 100] percentage
    const maxVal = 5.3448;
    const minVal = 0.931;
    const percentage = Math.max(0, Math.min(100, ((avg - minVal) / (maxVal - minVal)) * 100));
    
    const circumference = 565.48;
    const offset = circumference - (percentage / 100) * circumference;
    
    let htmlContent = `
        <div class="step-intro">
            <h2>Resultado Consolidado da Avaliação</h2>
            <p>Relatório de desempenho técnico e analítico gerado sob os termos da Lei nº 198/2019.</p>
        </div>
        
        <div class="dashboard-container">
            <!-- Left Panel: Global Score -->
            <div class="form-card score-panel">
                <h3 class="card-title mb-6"><i data-lucide="award"></i> Média Geral</h3>
                
                <div class="gauge-chart">
                    <svg class="gauge-svg" width="200" height="200" viewBox="0 0 200 200">
                        <defs>
                            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="var(--primary)" />
                                <stop offset="100%" stop-color="var(--accent)" />
                            </linearGradient>
                        </defs>
                        <circle class="gauge-bg" cx="100" cy="100" r="90" />
                        <circle class="gauge-fill" id="gaugeCircle" cx="100" cy="100" r="90" style="stroke-dashoffset: ${offset};" />
                    </svg>
                    <div class="gauge-text">
                        <div class="gauge-score">${avg.toFixed(2)}</div>
                        <div class="gauge-label">Pontos</div>
                    </div>
                </div>
                
                <div class="performance-status ${status.class}">
                    ${status.text}
                </div>
                
                <p class="text-xs text-secondary mt-6" style="margin-top: 1.5rem; line-height: 1.4;">
                    * Média calculada dividindo a soma dos 29 critérios avaliados pelo número de questões. 
                    Pontuação máxima atingível: <strong>5.34</strong>.
                </p>
            </div>
            
            <!-- Right Panel: Category Breakdown Bar Chart -->
            <div class="form-card categories-chart-container">
                <div class="chart-title-group">
                    <h3 class="card-title"><i data-lucide="bar-chart-3"></i> Análise por Competência</h3>
                    <span class="badge text-xs">Aproveitamento</span>
                </div>
                
                <div class="chart-bars-list">
    `;
    
    // Add bars dynamically
    for (const [criterion, config] of Object.entries(CRITERIA_CONFIG)) {
        const catAvg = calculateCategoryAverage(criterion);
        
        // Max possible average for this category
        let catMax = 5.00;
        if (criterion === "PRODUTIVIDADE") catMax = 7.50; // (5 + 10) / 2
        if (criterion === "ASSIDUIDADE / PONTUALIDADE") catMax = 6.67; // (5 + 5 + 10) / 3
        
        const pct = (catAvg / catMax) * 100;
        
        // Bar color based on score
        let barColor = "var(--primary)";
        if (criterion === "PRODUTIVIDADE") barColor = "var(--accent)";
        if (criterion === "ASSIDUIDADE / PONTUALIDADE") barColor = "var(--warning)";
        
        htmlContent += `
            <div class="chart-bar-item">
                <div class="chart-bar-header">
                    <span>${criterion}</span>
                    <span class="chart-bar-val">${catAvg.toFixed(2)} <small style="color:var(--text-muted); font-weight:normal;">/ ${catMax.toFixed(2)}</small></span>
                </div>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${barColor};"></div>
                </div>
            </div>
        `;
    }
    
    htmlContent += `
                </div>
            </div>
        </div>
        
        <!-- Bottom: Justification and Action Plan Summaries -->
        <div class="summary-grid">
            <div class="summary-card">
                <div class="summary-card-header">
                    <i data-lucide="message-square"></i>
                    <span>Justificativa do Avaliador</span>
                </div>
                <div class="summary-card-text">${DOM.evalJustificativa.value}</div>
            </div>
            
            <div class="summary-card">
                <div class="summary-card-header">
                    <i data-lucide="sparkles"></i>
                    <span>Ações de Desenvolvimento</span>
                </div>
                <div class="summary-card-text">${DOM.evalMelhorias.value}</div>
            </div>
            
            <!-- Actions buttons row -->
            <div class="action-row no-print">
                <button type="button" class="btn btn-secondary" id="btnRestart">
                    <i data-lucide="rotate-ccw"></i>
                    Nova Avaliação
                </button>
                <button type="button" class="btn btn-secondary" id="btnExportSingle">
                    <i data-lucide="download"></i>
                    Exportar JSON
                </button>
                <button type="button" class="btn btn-primary" id="btnPrint">
                    <i data-lucide="printer"></i>
                    Imprimir Ficha Oficial
                </button>
            </div>
        </div>
    `;
    
    DOM.resultsDashboard.innerHTML = htmlContent;
    
    // Attach buttons listeners
    document.getElementById("btnRestart").addEventListener("click", startNewEvaluation);
    document.getElementById("btnExportSingle").addEventListener("click", handleExportSingleJSON);
    document.getElementById("btnPrint").addEventListener("click", executePrintProcess);
    
    // Smooth transition trigger for circles and bars in DOM
    setTimeout(() => {
        const circle = document.getElementById("gaugeCircle");
        if (circle) circle.style.strokeDashoffset = offset;
    }, 100);
}

// ==========================================
// PRINT DOCUMENT BUILDER & RENDER
// ==========================================

function executePrintProcess() {
    // Generate layout and inject into print Document container
    buildOfficialPrintTemplate();
    
    // Trigger print
    window.print();
}

function buildOfficialPrintTemplate() {
    const avg = calculateGlobalAverage();
    const status = getPerformanceStatus(avg);
    
    const checkedRadio = document.querySelector('input[name="tipoAvaliador"]:checked');
    const tipoAvaliador = checkedRadio ? checkedRadio.value : "Não informado";
    
    let html = `
        <div class="print-header">
            <h1>Ficha de Avaliação de Desempenho dos Servidores da Educação</h1>
            <h2>Critérios Profissionais e Pedagógicos • Artigo 46 da Lei nº 198/2019</h2>
            <div class="law-reference">Secretaria Municipal de Educação • Estado de Direto e Administração Pública</div>
        </div>
        
        <!-- Identificação do Servidor -->
        <h3 class="print-essay-title" style="margin-top: 10px;">I. Identificação do Servidor Avaliado</h3>
        <div class="print-info-grid">
            <div class="print-info-cell">
                <span class="print-info-label">Nome Completo:</span>
                <span class="print-info-val">${DOM.servNome.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Matrícula:</span>
                <span class="print-info-val">${DOM.servMatricula.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Cargo / Função:</span>
                <span class="print-info-val">${DOM.servCargo.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Unidade Escolar:</span>
                <span class="print-info-val">${DOM.servUnidade.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Código INEP:</span>
                <span class="print-info-val">${DOM.servInep.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Data de Admissão:</span>
                <span class="print-info-val">${new Date(DOM.servAdmissao.value).toLocaleDateString("pt-BR")}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Formação Acadêmica:</span>
                <span class="print-info-val">${DOM.servFormacao.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Escolaridade:</span>
                <span class="print-info-val">${DOM.servEscolaridade.value}</span>
            </div>
        </div>
        
        <!-- Identificação do Avaliador -->
        <h3 class="print-essay-title">II. Identificação do Avaliador</h3>
        <div class="print-info-grid">
            <div class="print-info-cell">
                <span class="print-info-label">Nome Completo:</span>
                <span class="print-info-val">${DOM.avalNome.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Matrícula:</span>
                <span class="print-info-val">${DOM.avalMatricula.value}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Categoria / Tipo de Avaliação:</span>
                <span class="print-info-val">${tipoAvaliador}</span>
            </div>
            <div class="print-info-cell">
                <span class="print-info-label">Data da Avaliação:</span>
                <span class="print-info-val">${appState.formData.dataAvaliacao || new Date().toLocaleDateString("pt-BR")}</span>
            </div>
        </div>

        <div class="page-break"></div>

        <!-- Grade de Notas -->
        <h3 class="print-essay-title">III. Demonstração de Notas e Critérios Pedagógicos</h3>
        <table class="print-table">
            <thead>
                <tr>
                    <th style="width: 50%;">Critério Pedagógico / Questão Funcional</th>
                    <th style="width: 25%; text-align: center;">Escala Requerida</th>
                    <th style="width: 25%; text-align: center;">Nota Atribuída</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Inject criteria items
    for (const [criterion, config] of Object.entries(CRITERIA_CONFIG)) {
        html += `
            <tr>
                <td colspan="3" class="table-section-title">${criterion}</td>
            </tr>
        `;
        
        const scores = appState.formData.criterios[criterion];
        config.questions.forEach((qText, idx) => {
            const scale = config.scales[idx];
            const score = scores[idx];
            html += `
                <tr>
                    <td>${qText}</td>
                    <td style="text-align: center;">0 a ${scale}</td>
                    <td style="text-align: center; font-weight: bold;">${score}</td>
                </tr>
            `;
        });
    }
    
    html += `
            </tbody>
        </table>
        
        <!-- Score and Status -->
        <div class="print-info-grid" style="margin-top: 20px;">
            <div class="print-info-cell" style="text-align: center; padding: 15px;">
                <span class="print-info-label">MÉDIA GERAL ALCANÇADA:</span>
                <span class="print-info-val" style="font-size: 18pt; font-weight: bold;">${avg.toFixed(2)}</span>
            </div>
            <div class="print-info-cell" style="text-align: center; padding: 15px;">
                <span class="print-info-label">CLASSIFICAÇÃO DO SERVIDOR:</span>
                <span class="print-info-val" style="font-size: 14pt; font-weight: bold; text-transform: uppercase;">${status.text}</span>
            </div>
        </div>

        <div class="page-break"></div>
        
        <!-- Textarea fields print version -->
        <h3 class="print-essay-title">IV. Fundamentação Teórico-Pedagógica (Justificativa)</h3>
        <div class="print-essay-box" style="margin-bottom: 25px;">${DOM.evalJustificativa.value}</div>
        
        <h3 class="print-essay-title">V. Proposta de Ações Coletivas e Melhorias Individuais</h3>
        <div class="print-essay-box" style="margin-bottom: 30px;">${DOM.evalMelhorias.value}</div>
        
        <!-- Veracity statement and signatures -->
        <div class="declaration-box" style="border: 1px solid #000000; background-color: #fcfcfc;">
            <p><strong>DECLARAÇÃO:</strong> Declaro, sob a responsabilidade civil e criminal, que os dados constantes nesta Ficha de Avaliação de Desempenho dos Servidores da Educação são expressão da verdade dos fatos e foram obtidos com imparcialidade ética profissional e plena observância do art. 46 da Lei nº 198/2019.</p>
        </div>
        
        <div class="print-signatures">
            <div class="signature-block">
                <div class="signature-line"></div>
                <strong>${DOM.avalNome.value}</strong>
                <div class="signature-title">${tipoAvaliador} (Avaliador)</div>
            </div>
            <div class="signature-block">
                <div class="signature-line"></div>
                <strong>${DOM.servNome.value}</strong>
                <div class="signature-title">Servidor da Educação (Avaliado)</div>
            </div>
        </div>
    `;
    
    DOM.printDocument.innerHTML = html;
}

// ==========================================
// IMPORT & EXPORT (JSON MANAGEMENT)
// ==========================================

function handleExportSingleJSON() {
    // Finds the current evaluation
    const current = appState.evaluations.find(e => e.id === appState.currentEvalId);
    if (!current) {
        showToast("Nenhuma avaliação carregada para exportação.", "danger");
        return;
    }
    
    const filename = `Avaliacao_${current.servidor.nome.replace(/\s+/g, '_')}_${current.dataAvaliacao.replace(/\//g, '-')}.json`;
    triggerJSONDownload(current, filename);
}

function handleExportAllJSON() {
    if (appState.evaluations.length === 0) return;
    const filename = `Avaliacoes_Exportadas_Total_${new Date().toLocaleDateString("pt-BR").replace(/\//g, '-')}.json`;
    triggerJSONDownload(appState.evaluations, filename);
}

function triggerJSONDownload(data, filename) {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Arquivo JSON baixado com sucesso!", "success");
}

function handleImportJSON() {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json";
    
    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const imported = JSON.parse(evt.target.result);
                
                // Check if single or array
                if (Array.isArray(imported)) {
                    // Array of evaluations
                    let addedCount = 0;
                    let skippedCount = 0;
                    
                    imported.forEach(item => {
                        if (validateImportedData(item)) {
                            // Avoid exact ID collision
                            const idx = appState.evaluations.findIndex(e => e.id === item.id);
                            if (idx !== -1) {
                                appState.evaluations[idx] = item;
                            } else {
                                appState.evaluations.push(item);
                            }
                            addedCount++;
                        } else {
                            skippedCount++;
                        }
                    });
                    
                    showToast(`${addedCount} avaliações importadas com sucesso.${skippedCount > 0 ? ` ${skippedCount} registros inválidos pulados.` : ''}`, "success");
                } else {
                    // Single evaluation
                    if (validateImportedData(imported)) {
                        const idx = appState.evaluations.findIndex(e => e.id === imported.id);
                        if (idx !== -1) {
                            appState.evaluations[idx] = imported;
                        } else {
                            appState.evaluations.push(imported);
                        }
                        
                        // Load it immediately
                        appState.currentEvalId = imported.id;
                        loadEvaluationFromDatabase(imported.id);
                        showToast("Avaliação importada e carregada com sucesso!", "success");
                    } else {
                        showToast("O arquivo JSON de avaliação carregado possui estrutura inválida.", "danger");
                    }
                }
                
                // Save and update
                localStorage.setItem("avaliaedu-evaluations", JSON.stringify(appState.evaluations));
                renderHistoryList();
                
            } catch(err) {
                showToast("Erro ao processar o arquivo JSON. Certifique-se de que é um formato válido.", "danger");
            }
        };
        reader.readAsText(file);
    });
    
    fileInput.click();
}

// Simple schema validation
function validateImportedData(data) {
    if (!data) return false;
    return (
        data.id &&
        data.servidor &&
        data.servidor.nome &&
        data.avaliador &&
        data.avaliador.nome &&
        data.criterios &&
        data.justificativa !== undefined
    );
}

// ==========================================
// THEME SWITCHER
// ==========================================
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    
    document.documentElement.setAttribute("data-theme", newTheme);
    appState.theme = newTheme;
    localStorage.setItem("avaliaedu-theme", newTheme);
    
    showToast(`Tema alterado para modo ${newTheme === "dark" ? "escuro" : "claro"}.`, "success");
}

// ==========================================
// TOAST NOTIFICATIONS HELPER
// ==========================================
function showToast(message, type = "primary") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let iconName = "info";
    if (type === "success") iconName = "check-circle";
    if (type === "danger") iconName = "alert-circle";
    if (type === "warning") iconName = "alert-triangle";
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i data-lucide="${iconName}"></i>
        </div>
        <div class="toast-message">${message}</div>
    `;
    
    DOM.toastContainer.appendChild(toast);
    lucide.createIcons();
    
    // Animate exit
    setTimeout(() => {
        toast.classList.add("fade-out");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}
