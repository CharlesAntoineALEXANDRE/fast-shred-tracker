const STORAGE_KEY = "fast-shred-tracker.sessions";

/** @typedef {{id: string, date: string, exercise: string, sets: number, reps: number, notes: string}} Session */

/** @type {Session[]} */
let sessions = loadSessions();
let progressChart = null;

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function totalReps(session) {
  return session.sets * session.reps;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateISO, delta) {
  const d = new Date(dateISO + "T00:00:00");
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

function uniqueDatesSorted() {
  return [...new Set(sessions.map((s) => s.date))].sort();
}

function computeStreaks() {
  const dates = new Set(uniqueDatesSorted());
  if (dates.size === 0) return { current: 0, best: 0 };

  let best = 0;
  let run = 0;
  const sorted = [...dates].sort();
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && addDays(sorted[i - 1], 1) === sorted[i]) {
      run += 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
  }

  let current = 0;
  let cursor = dates.has(todayISO()) ? todayISO() : addDays(todayISO(), -1);
  while (dates.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
}

function computeDiscipline() {
  const dates = new Set(uniqueDatesSorted());
  let activeDays = 0;
  for (let i = 0; i < 30; i++) {
    if (dates.has(addDays(todayISO(), -i))) activeDays += 1;
  }
  return Math.round((activeDays / 30) * 100);
}

function renderStats() {
  const totalSessions = sessions.length;
  const totalRepsCount = sessions.reduce((sum, s) => sum + totalReps(s), 0);
  const { current, best } = computeStreaks();
  const discipline = computeDiscipline();

  document.getElementById("statSessions").textContent = totalSessions;
  document.getElementById("statReps").textContent = totalRepsCount.toLocaleString("fr-FR");
  document.getElementById("statStreak").textContent = current;
  document.getElementById("statBestStreak").textContent = best;
  document.getElementById("statDiscipline").textContent = `${discipline}%`;
}

function renderExerciseOptions() {
  const exercises = [...new Set(sessions.map((s) => s.exercise))].sort();

  const datalist = document.getElementById("exerciseList");
  datalist.innerHTML = exercises.map((e) => `<option value="${escapeHtml(e)}">`).join("");

  const filter = document.getElementById("exerciseFilter");
  const currentValue = filter.value;
  filter.innerHTML =
    `<option value="__all__">Toutes les répétitions (total/jour)</option>` +
    exercises.map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join("");
  if ([...filter.options].some((o) => o.value === currentValue)) {
    filter.value = currentValue;
  }
}

function renderTable() {
  const body = document.getElementById("sessionsBody");
  const emptyState = document.getElementById("emptyState");
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  body.innerHTML = sorted
    .map(
      (s) => `
      <tr>
        <td>${formatDateFr(s.date)}</td>
        <td>${escapeHtml(s.exercise)}</td>
        <td>${s.sets}</td>
        <td>${s.reps}</td>
        <td>${totalReps(s)}</td>
        <td>${escapeHtml(s.notes || "")}</td>
        <td><button class="row-delete" data-id="${s.id}" title="Supprimer">✕</button></td>
      </tr>`
    )
    .join("");

  emptyState.style.display = sessions.length === 0 ? "block" : "none";

  body.querySelectorAll(".row-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      sessions = sessions.filter((s) => s.id !== btn.dataset.id);
      persistAndRenderAll();
    });
  });
}

function formatDateFr(dateISO) {
  const d = new Date(dateISO + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderHeatmap() {
  const container = document.getElementById("heatmap");
  container.innerHTML = "";

  const repsByDate = {};
  sessions.forEach((s) => {
    repsByDate[s.date] = (repsByDate[s.date] || 0) + totalReps(s);
  });

  const weeks = 12;
  const totalDays = weeks * 7;
  const end = todayISO();
  const endDow = new Date(end + "T00:00:00").getDay(); // 0=Sunday
  const start = addDays(end, -(totalDays - 1) - endDow);

  const maxReps = Math.max(1, ...Object.values(repsByDate));

  const frag = document.createDocumentFragment();
  for (let i = 0; i < totalDays + endDow + 7; i++) {
    const date = addDays(start, i);
    if (date > end) break;
    const cell = document.createElement("div");
    const reps = repsByDate[date] || 0;
    cell.className = `heatmap-day level-${levelForReps(reps, maxReps)}`;
    cell.title = `${formatDateFr(date)} — ${reps} répétition${reps > 1 ? "s" : ""}`;
    frag.appendChild(cell);
  }
  container.appendChild(frag);
}

function levelForReps(reps, maxReps) {
  if (reps === 0) return 0;
  const ratio = reps / maxReps;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}

function renderChart() {
  const filter = document.getElementById("exerciseFilter").value;
  const filtered = filter === "__all__" ? sessions : sessions.filter((s) => s.exercise === filter);

  const repsByDate = {};
  filtered.forEach((s) => {
    repsByDate[s.date] = (repsByDate[s.date] || 0) + totalReps(s);
  });

  const labels = Object.keys(repsByDate).sort();
  const data = labels.map((d) => repsByDate[d]);

  const ctx = document.getElementById("progressChart");
  if (progressChart) progressChart.destroy();

  progressChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.map(formatDateFr),
      datasets: [
        {
          label: filter === "__all__" ? "Répétitions totales / jour" : `Répétitions — ${filter}`,
          data,
          backgroundColor: "#ff5a3c",
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#9aa1ac" }, grid: { color: "#262b36" } },
        y: { ticks: { color: "#9aa1ac" }, grid: { color: "#262b36" }, beginAtZero: true },
      },
    },
  });
}

function persistAndRenderAll() {
  saveSessions();
  renderStats();
  renderExerciseOptions();
  renderTable();
  renderHeatmap();
  renderChart();
}

document.getElementById("inputDate").value = todayISO();

document.getElementById("sessionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const date = document.getElementById("inputDate").value;
  const exercise = document.getElementById("inputExercise").value.trim();
  const sets = Number(document.getElementById("inputSets").value);
  const reps = Number(document.getElementById("inputReps").value);
  const notes = document.getElementById("inputNotes").value.trim();

  if (!date || !exercise || sets < 1 || reps < 1) return;

  sessions.push({
    id: crypto.randomUUID(),
    date,
    exercise,
    sets,
    reps,
    notes,
  });

  persistAndRenderAll();
  e.target.reset();
  document.getElementById("inputDate").value = todayISO();
  document.getElementById("inputSets").value = 3;
  document.getElementById("inputReps").value = 10;
});

document.getElementById("exerciseFilter").addEventListener("change", renderChart);

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fast-shred-tracker-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = JSON.parse(text);
    if (!Array.isArray(imported)) throw new Error("Format invalide");
    sessions = imported;
    persistAndRenderAll();
  } catch (err) {
    alert("Impossible d'importer ce fichier : " + err.message);
  } finally {
    e.target.value = "";
  }
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (confirm("Supprimer toutes les séances enregistrées ? Cette action est irréversible.")) {
    sessions = [];
    persistAndRenderAll();
  }
});

persistAndRenderAll();
