// Minimal client JS (R-S06): age tabs, mobile menu, message draft. Nothing is sent from the site.
const FB_URL = "https://www.facebook.com/EscapeLabua";
const $$ = <T extends HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const tabs = $$<HTMLButtonElement>("[data-age-tab]");
const panels = $$<HTMLElement>("[data-age-panel]");
const ageRadios = $$<HTMLInputElement>("[data-age-radio]");
const courseChips = $$<HTMLLabelElement>("[data-ages]");
const courseRadios = courseChips.map((c) => c.querySelector("input") as HTMLInputElement);
const gapAge = document.querySelector<HTMLElement>('[data-gap="age"]');
const gapCourse = document.querySelector<HTMLElement>('[data-gap="course"]');
const draft = document.getElementById("draft");
const copied = document.querySelector<HTMLElement>("[data-copied]");

let age = "9-11";
let started = false;

function flash(el: HTMLElement | null) {
  if (!el || reduce) return;
  el.classList.remove("is-flash");
  void el.offsetWidth;
  el.classList.add("is-flash");
}
function labelOf(id: string) {
  const t = tabs.find((x) => x.dataset.ageTab === id);
  return (t?.querySelector("span:nth-child(2)")?.textContent ?? id).trim();
}
function agesOf(chip: HTMLElement) { return (chip.dataset.ages ?? "").split(" "); }

function setCourseText() {
  const r = courseRadios.find((x) => x.checked);
  if (!gapCourse || !r) return;
  const full = `[${r.value}]`;
  if (gapCourse.textContent !== full) { gapCourse.textContent = full; if (started) flash(gapCourse); }
}

function setAge(next: string, fromUser = true) {
  age = next;
  tabs.forEach((t) => {
    const on = t.dataset.ageTab === age;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach((p) => {
    const on = p.dataset.agePanel === age;
    const was = !p.hidden;
    p.hidden = !on;
    if (on && !was && started && fromUser) { p.classList.remove("is-entering"); void p.offsetWidth; p.classList.add("is-entering"); }
  });
  ageRadios.forEach((r) => { r.checked = r.dataset.ageRadio === age; });
  const text = `[${labelOf(age)}]`;
  if (gapAge && gapAge.textContent !== text) { gapAge.textContent = text; if (started) flash(gapAge); }
  const cur = courseRadios.find((x) => x.checked);
  if (cur && !agesOf(cur.closest<HTMLElement>("[data-ages]")!).includes(age)) {
    const first = courseChips.find((c) => agesOf(c).includes(age))?.querySelector("input");
    if (first) first.checked = true;
  }
  courseChips.forEach((c) => c.classList.toggle("is-dim", !agesOf(c).includes(age)));
  setCourseText();
}

if (tabs.length) {
  setAge(age, false);
  started = true;
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => setAge(t.dataset.ageTab!));
    t.addEventListener("keydown", (e) => {
      let n = -1;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n >= 0) { e.preventDefault(); tabs[n].focus(); setAge(tabs[n].dataset.ageTab!); }
    });
  });
  $$<HTMLElement>("[data-age-key]").forEach((a) => a.addEventListener("click", () => setAge(a.dataset.ageKey!)));
  ageRadios.forEach((r) => r.addEventListener("change", () => setAge(r.dataset.ageRadio!)));
  courseRadios.forEach((r) => r.addEventListener("change", () => {
    const ages = agesOf(r.closest<HTMLElement>("[data-ages]")!);
    if (!ages.includes(age)) setAge(ages.includes("9-11") ? "9-11" : ages[0]);
    else { courseChips.forEach((c) => c.classList.toggle("is-dim", !agesOf(c).includes(age))); setCourseText(); }
  }));
}

// Copy the draft and open Facebook (the site itself sends nothing)
const copyBtn = document.querySelector<HTMLButtonElement>("[data-copy]");
if (copyBtn && draft) {
  copyBtn.hidden = false;
  copyBtn.addEventListener("click", () => {
    const text = (draft.textContent ?? "").replace(/\s+/g, " ").trim();
    window.open(FB_URL, "_blank", "noopener,noreferrer");
    const ok = () => { if (copied) copied.textContent = "Скопійовано, вставте у вікно повідомлення Facebook"; };
    const fail = () => {
      const r = document.createRange(); r.selectNodeContents(draft);
      const s = getSelection(); s?.removeAllRanges(); s?.addRange(r);
      if (copied) copied.textContent = "Не вдалося скопіювати автоматично — текст виділено, скопіюйте його вручну";
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, fail); else fail();
  });
}

// Mobile menu
const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
const menu = document.getElementById("menu");
if (toggle && menu) {
  const set = (open: boolean) => {
    document.documentElement.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => set(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("a")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { set(false); toggle.focus(); } });
  matchMedia("(min-width: 900px)").addEventListener("change", (m) => { if (m.matches) set(false); });
}
