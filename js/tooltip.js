/* Tooltip for disabled buttons. Give a button off(true, "Why it's unavailable") and the
   reason shows on hover or keyboard focus. The button stays focusable; clicks are ignored in events.js. */
const off = (cond, tip) => (cond ? `aria-disabled="true" data-tip="${esc(tip)}"` : "");
const tipEl = document.createElement("div");
tipEl.className = "tip";
tipEl.id = "tip";
tipEl.setAttribute("role", "tooltip");
tipEl.hidden = true;
document.body.appendChild(tipEl);
let tipFor = null;
function showTip(el) {
  tipFor = el;
  tipEl.textContent = el.dataset.tip;
  tipEl.hidden = false;
  el.setAttribute("aria-describedby", "tip");
  const r = el.getBoundingClientRect(),
    t = tipEl.getBoundingClientRect();
  const left = Math.max(8, Math.min(r.left + r.width / 2 - t.width / 2, innerWidth - t.width - 8));
  // Above the button, unless that would hide it under the top bar.
  const below = r.top - t.height - 8 < 64;
  tipEl.style.left = left + "px";
  tipEl.style.top = (below ? r.bottom + 8 : r.top - t.height - 8) + "px";
}
function hideTip() {
  if (tipFor) tipFor.removeAttribute("aria-describedby");
  tipFor = null;
  tipEl.hidden = true;
}
document.addEventListener("mouseover", (e) => {
  const el = e.target.closest && e.target.closest("[data-tip]");
  if (el && el !== tipFor) showTip(el);
  else if (!el && tipFor) hideTip();
});
document.addEventListener("focusin", (e) => {
  const el = e.target.closest("[data-tip]");
  el ? showTip(el) : hideTip();
});
document.addEventListener("scroll", hideTip, true);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideTip();
});
