// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The claw takes the pink one, drops it, then brings the yellow one home
  const F = 462, sh = [[440, "s2"], [330, "s1"], [250, "s0"]];
  function scene(p) {
    const T = [[0, 140, 0, 1], [0.12, 440, 0, 1], [0.22, 440, 1, 1], [0.26, 440, 1, 0], [0.36, 440, 0.15, 0], [0.48, 300, 0.12, 0], [0.5, 300, 0.12, 0.7], [0.58, 330, 0.1, 1], [0.66, 332, 1, 1], [0.69, 332, 1, 0], [0.77, 332, 0.1, 0], [0.87, 138, 0.1, 0], [0.89, 138, 0.1, 1], [1, 138, 0, 1]];
    let i = 0; while (i < T.length - 2 && p > T[i + 1][0]) i++; let t = part(p, T[i][0], T[i + 1][0]); t = t * t * (3 - 2 * t); const L = (n) => T[i][n] + (T[i + 1][n] - T[i][n]) * t, x = L(1), y = 196 + L(2) * 172, o = L(3), sw = Math.sin(p * 80) * 4 * (i === 0 || i === 4 || i === 10 ? 1 : 0);
    $("cl").setAttribute("transform", `translate(${x} ${y}) rotate(${sw} 0 -200)`); $("ro").setAttribute("d", `M0 ${-y + 124}V-40`); $("tr").setAttribute("x", x - 32); [["cL", -1], ["cR", 1]].forEach(([k, s]) => $(k).setAttribute("d", `M${s * 16}-18L${s * (54 + o * 26)} ${26}L${s * (30 + o * 40)} 74`));
    const hy = y + 92, f1 = part(p, 0.49, 0.56), f2 = part(p, 0.88, 0.94); let a = [440, F], b = [332, F - 0];
    if (p > 0.26) a = p < 0.49 ? [x, Math.min(F, hy)] : [300 + f1 * 134, 209 + f1 * f1 * (F - 209)]; if (p > 0.69) b = p < 0.88 ? [x, Math.min(F, hy)] : [138, 206 + f2 * f2 * 330];
    $("s2").setAttribute("transform", `translate(${a[0]} ${a[1]}) rotate(${f1 * 360 * (f1 < 1 ? 1 : 0)} 0 -40)`); $("s1").setAttribute("transform", `translate(${b[0]} ${b[1]}) rotate(${f2 * -50}) scale(${1 - f2 * 0.3})`); $("s1").style.opacity = 1 - part(p, 0.93, 0.95); $("s0").setAttribute("transform", `translate(236 ${F})`);
    $("js").setAttribute("transform", `translate(340 532) rotate(${Math.max(-26, Math.min(26, (T[i + 1][1] - T[i][1]) * 0.4))})`); $("bt").setAttribute("fill", T[i + 1][2] > T[i][2] ? "#ffd21f" : "#8fd8ff"); $("tl").textContent = p < 0.06 ? "INSERT COIN" : p < 0.26 ? "GOOD LUCK" : p < 0.49 ? "WOW" : p < 0.6 ? "OOPS" : p < 0.9 ? "GOOD LUCK" : "WINNER";
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
