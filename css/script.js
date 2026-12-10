/* ==========================================================================
   CRONOMETRO DE DISCIPLINA — js/script.js
   Cronómetro 00:00:00 con audio al iniciar, hora automática xx:xx,
   racha con historial de fecha/hora y lista de tareas con tilde.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos del DOM ---
    const timerDisplay = document.getElementById('timerDisplay');
    const sessionSubtitle = document.getElementById('sessionSubtitle');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const worldClockDisplay = document.getElementById('worldClockDisplay');

    // Racha y Modal de Racha
    const openStreakBtn = document.getElementById('openStreakBtn');
    const closeStreakBtn = document.getElementById('closeStreakBtn');
    const streakModal = document.getElementById('streakModal');
    const streakText = document.getElementById('streakText');
    const modalStreakCount = document.getElementById('modalStreakCount');
    const incrementStreakBtn = document.getElementById('incrementStreakBtn');
    const decrementStreakBtn = document.getElementById('decrementStreakBtn');
    const streakHistoryList = document.getElementById('streakHistoryList');
    const historyCountBadge = document.getElementById('historyCountBadge');

    // Tareas y Modal de Tareas
    const openTasksBtn = document.getElementById('openTasksBtn');
    const closeTasksBtn = document.getElementById('closeTasksBtn');
    const tasksModal = document.getElementById('tasksModal');
    const addTaskForm = document.getElementById('addTaskForm');
    const taskInput = document.getElementById('taskInput');
    const tasksListContainer = document.getElementById('tasksListContainer');
    const tasksStatsBadge = document.getElementById('tasksStatsBadge');
    const pendingTasksDot = document.getElementById('pendingTasksDot');

    // --- Claves de Almacenamiento ---
    const STORAGE_KEYS = {
        STREAK_COUNT: 'disciplina_streak_count_v1',
        STREAK_HISTORY: 'disciplina_streak_history_v1',
        TASKS_LIST: 'disciplina_tasks_list_v1'
    };

    // --- Estado del Cronómetro (siempre inicia en 0) ---
    let isRunning = false;
    let startTimestamp = 0;
    let elapsedMs = 0;
    let rafId = null;
    let audioCtx = null;

    function playStartSound() {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;

            if (!audioCtx) {
                audioCtx = new AudioContextClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, now);       // D5
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.11); // A5

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.24);
        } catch (_) {
            // Ignorar si el navegador bloquea audio antes de interacción
        }
    }

    function formatTimer(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const hh = String(hours).padStart(2, '0');
        const mm = String(minutes).padStart(2, '0');
        const ss = String(seconds).padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
    }

    function updateTimerFrame() {
        if (!isRunning) return;
        const currentElapsed = elapsedMs + (performance.now() - startTimestamp);
        timerDisplay.textContent = formatTimer(currentElapsed);
        rafId = requestAnimationFrame(updateTimerFrame);
    }

    function setTimerRunningState(running) {
        isRunning = running;

        if (running) {
            playIcon.classList.add('hidden');
            pauseIcon.classList.remove('hidden');
            timerDisplay.classList.add('timer-glow');
            sessionSubtitle.innerHTML = `
                <span class="text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-purewhite/80">
                    EN CURSO
                </span>
            `;
            startTimestamp = performance.now();
            playStartSound();
            rafId = requestAnimationFrame(updateTimerFrame);
        } else {
            elapsedMs += performance.now() - startTimestamp;
            cancelAnimationFrame(rafId);
            timerDisplay.textContent = formatTimer(elapsedMs);
            playIcon.classList.remove('hidden');
            pauseIcon.classList.add('hidden');
            timerDisplay.classList.remove('timer-glow');
            sessionSubtitle.innerHTML = `
                <span class="text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white/30">
                    PAUSADO
                </span>
            `;
        }
    }

    playPauseBtn.addEventListener('click', () => {
        setTimerRunningState(!isRunning);
    });

    // --- Horario Automático xx:xx según zona horaria / país del usuario ---
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;

    function updateLocalClock() {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat(navigator.language || 'es-ES', {
            timeZone: userTimeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(now);
        worldClockDisplay.textContent = formatted;
    }

    updateLocalClock();
    setInterval(updateLocalClock, 1000);

    // --- Estado y Funciones de Racha ---
    let streakCount = (() => {
        const saved = parseInt(localStorage.getItem(STORAGE_KEYS.STREAK_COUNT), 10);
        return Number.isNaN(saved) || saved < 0 ? 1 : saved;
    })();

    let streakHistory = (() => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.STREAK_HISTORY));
            return Array.isArray(raw) ? raw : [];
        } catch (_) {
            return [];
        }
    })();

    function formatDayLabel(count) {
        return `${count} ${count === 1 ? 'día' : 'días'}`;
    }

    function formatNowDateTime() {
        const now = new Date();
        const datePart = new Intl.DateTimeFormat(navigator.language || 'es-ES', {
            timeZone: userTimeZone,
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(now);

        const timePart = new Intl.DateTimeFormat(navigator.language || 'es-ES', {
            timeZone: userTimeZone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).format(now);

        return `${datePart} · ${timePart}`;
    }

    function renderStreakUI() {
        const label = formatDayLabel(streakCount);
        streakText.textContent = label;
        modalStreakCount.textContent = label;
        historyCountBadge.textContent = `${streakHistory.length} ${streakHistory.length === 1 ? 'registro' : 'registros'}`;

        if (streakHistory.length === 0) {
            streakHistoryList.innerHTML = `
                <div class="text-center py-6 text-xs text-white/35 tracking-wide">
                    Aún no hay incrementos registrados.
                </div>
            `;
            return;
        }

        streakHistoryList.innerHTML = streakHistory
            .map(entry => `
                <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10">
                    <span class="text-xs font-semibold text-purewhite tracking-wide">${escapeHtml(entry.label)}</span>
                    <span class="tabular-nums text-[11px] text-white/50">${escapeHtml(entry.timestamp)}</span>
                </div>
            `)
            .join('');
    }

    function saveStreakState() {
        localStorage.setItem(STORAGE_KEYS.STREAK_COUNT, String(streakCount));
        localStorage.setItem(STORAGE_KEYS.STREAK_HISTORY, JSON.stringify(streakHistory));
    }

    incrementStreakBtn.addEventListener('click', () => {
        streakCount += 1;
        streakHistory.unshift({
            id: Date.now() + Math.random(),
            label: `+1 → ${formatDayLabel(streakCount)}`,
            timestamp: formatNowDateTime()
        });
        saveStreakState();
        renderStreakUI();
    });

    decrementStreakBtn.addEventListener('click', () => {
        if (streakCount > 0) {
            streakCount -= 1;
            saveStreakState();
            renderStreakUI();
        }
    });

    // --- Estado y Funciones de Lista de Tareas ---
    let tasks = (() => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS_LIST));
            return Array.isArray(raw) ? raw : [];
        } catch (_) {
            return [];
        }
    })();

    function saveTasks() {
        localStorage.setItem(STORAGE_KEYS.TASKS_LIST, JSON.stringify(tasks));
    }

    function renderTasksUI() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;

        tasksStatsBadge.textContent = `${completed} / ${total} completadas`;
        if (pending > 0) {
            pendingTasksDot.classList.remove('hidden');
        } else {
            pendingTasksDot.classList.add('hidden');
        }

        if (total === 0) {
            tasksListContainer.innerHTML = `
                <div class="text-center py-7 text-xs text-white/35 tracking-wide">
                    No hay tareas registradas todavía.
                </div>
            `;
            return;
        }

        tasksListContainer.innerHTML = tasks
            .map(task => `
                <div class="group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border transition-colors ${
                    task.completed
                        ? 'bg-white/[0.02] border-white/[0.06]'
                        : 'bg-white/[0.05] border-white/10'
                }">
                    <button type="button"
                            data-toggle-task="${task.id}"
                            aria-label="${task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}"
                            class="w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                                task.completed
                                    ? 'bg-purewhite border-purewhite text-pureblack'
                                    : 'border-white/30 hover:border-purewhite text-transparent'
                            }">
                        <!-- Til / Checkmark -->
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </button>

                    <span class="flex-1 text-sm leading-snug break-words ${
                        task.completed ? 'line-through text-white/40' : 'text-purewhite'
                    }">
                        ${escapeHtml(task.text)}
                    </span>

                    <button type="button"
                            data-delete-task="${task.id}"
                            aria-label="Eliminar tarea"
                            class="w-7 h-7 rounded-lg text-white/30 hover:text-purewhite hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer">
                        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                            <path d="M10 11v6"></path>
                            <path d="M14 11v6"></path>
                        </svg>
                    </button>
                </div>
            `)
            .join('');
    }

    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        tasks.unshift({
            id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
            text,
            completed: false
        });
        taskInput.value = '';
        saveTasks();
        renderTasksUI();
    });

    tasksListContainer.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('[data-toggle-task]');
        if (toggleBtn) {
            const id = toggleBtn.getAttribute('data-toggle-task');
            tasks = tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t));
            saveTasks();
            renderTasksUI();
            return;
        }

        const deleteBtn = e.target.closest('[data-delete-task]');
        if (deleteBtn) {
            const id = deleteBtn.getAttribute('data-delete-task');
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasksUI();
        }
    });

    // --- Control de Modales con Desenfoque ---
    function openModal(modalEl) {
        modalEl.classList.remove('hidden');
        modalEl.classList.add('flex');
    }

    function closeModal(modalEl) {
        modalEl.classList.add('hidden');
        modalEl.classList.remove('flex');
    }

    openStreakBtn.addEventListener('click', () => {
        renderStreakUI();
        openModal(streakModal);
    });
    closeStreakBtn.addEventListener('click', () => closeModal(streakModal));
    streakModal.addEventListener('click', (e) => {
        if (e.target === streakModal) closeModal(streakModal);
    });

    openTasksBtn.addEventListener('click', () => {
        renderTasksUI();
        openModal(tasksModal);
        setTimeout(() => taskInput.focus(), 60);
    });
    closeTasksBtn.addEventListener('click', () => closeModal(tasksModal));
    tasksModal.addEventListener('click', (e) => {
        if (e.target === tasksModal) closeModal(tasksModal);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal(streakModal);
            closeModal(tasksModal);
        }
    });

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // --- Render Inicial ---
    renderStreakUI();
    renderTasksUI();
});