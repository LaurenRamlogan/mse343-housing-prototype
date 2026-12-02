/* Small shared helpers: HTML escaping, money format, avatars, localStorage wrapper. */
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const money = (n) => "$" + Number(n).toLocaleString("en-CA");
const COLORS = [
  "#e4572e",
  "#2a9d8f",
  "#6a4c93",
  "#f4a261",
  "#1d3557",
  "#8d6e63",
  "#43aa8b",
  "#c44569",
];
// Profile icon with initials. Verified users get a shield badge in the corner, wherever the icon shows.
// Your own picture ("You") is the same person icon as the Profile button in the top bar.
const avatar = (name, i) =>
  `<span class="av${name === "You" ? " me" : ""}" ${name === "You" ? 'role="img" aria-label="You"' : `style="background:${COLORS[i % COLORS.length]}"`}>${name === "You" ? ic("user") : esc(
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2),
  )}${isVerified(name) ? `<span class="avbadge" title="Identity verified" role="img" aria-label="Verified">${ic("vshield")}</span>` : ""}</span>`;
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("mh_" + k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("mh_" + k, JSON.stringify(v));
    } catch (e) {}
  },
};
