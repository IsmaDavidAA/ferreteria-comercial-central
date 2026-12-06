const schedule = {
  0: [],
  1: [[8 * 60, 19 * 60]],
  2: [[8 * 60, 19 * 60]],
  3: [[8 * 60, 19 * 60]],
  4: [[8 * 60, 19 * 60]],
  5: [[8 * 60, 19 * 60]],
  6: [[8 * 60, 13 * 60]],
};

const dayName = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];

function clock(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function nextOpen(day) {
  for (let i = 1; i <= 7; i++) {
    const next = (day + i) % 7;
    if (schedule[next].length) return "Abre " + dayName[next] + " a las " + clock(schedule[next][0][0]);
  }
  return "cerrado";
}

function statusFor(day, mins) {
  const spans = schedule[day];
  if (!spans.length) return "Cerrado ahora. " + nextOpen(day);
  for (const [open, close] of spans) {
    if (mins >= open && mins < close) return "Abierto ahora, hasta las " + clock(close);
  }
  const upcoming = spans.find(([open]) => mins < open);
  if (upcoming) return "Cerrado ahora. Abre a las " + clock(upcoming[0]);
  return "Cerrado ahora. " + nextOpen(day);
}

function renderStatus() {
  const el = document.querySelector("[data-status]");
  if (!el) return;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/La_Paz",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const day = days[map.weekday];
  const mins = Number(map.hour) * 60 + Number(map.minute);
  el.textContent = statusFor(day, mins);
  // La persiana de la portada baja cuando la tienda está cerrada.
  const isOpen = schedule[day].some(([open, close]) => mins >= open && mins < close);
  document.querySelector(".front").classList.toggle("is-closed", !isOpen);
  document.querySelectorAll("[data-days]").forEach((row) => {
    const list = row.dataset.days.split(",").map(Number);
    row.classList.toggle("is-today", list.includes(day));
  });
}

function setupList() {
  const picked = [];
  const cards = [...document.querySelectorAll("[data-item]")];
  const listEl = document.querySelector("[data-list]");
  const empty = document.querySelector("[data-empty]");
  const count = document.querySelector("[data-count]");
  const live = document.querySelector("[data-live]");
  const form = document.querySelector("[data-add]");

  function render() {
    listEl.replaceChildren(...picked.map((name) => {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Quitar";
      remove.setAttribute("aria-label", "Quitar " + name);
      remove.addEventListener("click", () => {
        toggle(name);
        form.elements.otro.focus({ preventScroll: true });
      });
      li.append(label, remove);
      return li;
    }));
    cards.forEach((card) => card.setAttribute("aria-pressed", String(picked.includes(card.dataset.item))));
    empty.hidden = picked.length > 0;
    count.textContent = picked.length;
  }

  function toggle(name) {
    const at = picked.indexOf(name);
    if (at >= 0) picked.splice(at, 1);
    else picked.push(name);
    live.textContent = name + (at >= 0 ? " salió de tu lista" : " está en tu lista");
    render();
  }

  cards.forEach((card) => card.addEventListener("click", () => toggle(card.dataset.item)));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.elements.otro;
    const name = input.value.trim();
    if (name && !picked.includes(name)) toggle(name);
    input.value = "";
  });
  render();
}

renderStatus();
setupList();
setInterval(renderStatus, 60000);
