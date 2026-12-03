/* Postulo — scène 3D pilotée par le scroll (CSS 3D, sans librairie).
   Le scroll de la section .film donne une progression p de 0 à 1 ; chaque élément de la scène
   a des états clés (nuage, chaos, trop tard, tourbillon, fil, document, suivi) interpolés selon p. */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const range = (p, a, b) => clamp((p - a) / (b - a));          // 0 avant a, 1 après b
  const bump = (p, a, b, c, d) => Math.min(range(p, a, b), 1 - range(p, c, d)); // monte a→b, descend c→d

  /* ---------- données fictives ---------- */
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const OFFERS = [
    ["Alternance Développeur·se Full-Stack", "Kairo Santé", "Nantes", 82],
    ["Développeur·se junior", "Lumen Pay", "Nantes", 76],
    ["Alternance Data analyst", "Ardoise", "Rennes", 71],
    ["Alternance DevOps", "Corail Cloud", "Nantes", 68],
    ["Développeur·se mobile", "Maré Studio", "À distance", 64],
    ["Chef·fe de projet digital", "Opale", "Angers"], ["Alternance UX designer", "Brume", "Paris"],
    ["Alternance Cybersécurité", "Granit", "Lyon"], ["Développeur·se Back-end", "Vélin", "Nantes"],
    ["Alternance IA / Data", "Héron Labs", "Paris"], ["Intégrateur·rice web", "Tilleul", "Tours"],
    ["Alternance QA / Tests", "Pivoine", "Nantes"], ["Product owner junior", "Sémaphore", "Bordeaux"],
    ["Alternance Réseaux", "Basalte", "Brest"], ["Développeur·se Front-end", "Nacre", "Lille"],
    ["Alternance Cloud", "Albâtre", "Nantes"], ["Data engineer junior", "Ombre", "Paris"],
    ["Alternance Support IT", "Cèdre", "Le Mans"], ["Développeur·se Java", "Quartz", "Rennes"],
    ["Alternance Marketing digital", "Saule", "Nantes"]
  ];
  const SOURCES = ["job board", "site carrière", "réseau pro", "école", "forum alternance", "spontanée"];
  const COLORS = ["#037F73", "#013F40", "#00A86B", "#3B6E8F", "#7A5AA6", "#C2683D", "#2F7D5B", "#B04A5A", "#506A8C"];
  const CONTRACTS = ["Alternance · 2 ans", "Alternance · 1 an", "CDI", "Alternance · 3 ans"];

  const film = $("#histoire"), stage = $(".stage"), world = $("#world"), cardsBox = $("#cards");
  if (!film || !world) return;

  const small = innerWidth < 820;
  const N = small ? 22 : 40;
  const FEED = 5;
  const cards = [];
  for (let i = 0; i < N; i++) {
    const o = OFFERS[i % OFFERS.length];
    const el = document.createElement("div");
    el.className = "card";
    const chaosStamp = i % 3 === 0 ? ["s-none", "Sans réponse"] : i % 3 === 1 ? ["s-dup", "Doublon"] : null;
    el.innerHTML =
      `<span class="c-top"><span class="c-logo" style="--c:${COLORS[i % COLORS.length]}">${o[1][0]}</span>` +
      `<span><span class="c-title">${o[0]}</span><span class="c-sub" style="display:block">${o[1]} · ${o[2]} · ${CONTRACTS[i % 4]}</span></span></span>` +
      `<span class="c-meta"><span class="c-src">${SOURCES[i % SOURCES.length]}</span>` +
      (i < FEED ? `<span class="c-score">${o[3]}<small>%</small></span>` : "") + `</span>` +
      (chaosStamp ? `<span class="stamp a ${chaosStamp[0]}">${chaosStamp[1]}</span>` : "") +
      `<span class="stamp b s-late">Déjà pourvue</span>`;
    cardsBox.appendChild(el);
    const r = Array.from({ length: 12 }, rnd);
    cards.push({ el, i, k: i < FEED ? i : -1, r, stampA: !!chaosStamp, late: r[10] < .72 || i < FEED, st: {} });
  }

  // CV et lettres froissés (rendus 3D) qui tourbillonnent avec les offres, puis sont aspirés au centre
  const PAPER_IMGS = ["papier-cv-1", "papier-lettre-1", "papier-cv-2", "papier-lettre-2"];
  const papersBox = document.createElement("div");
  papersBox.className = "papers";
  world.insertBefore(papersBox, cardsBox);
  const papers = [];
  for (let i = 0; i < (small ? 5 : 9); i++) {
    const el = new Image();
    el.src = `img/3d/${PAPER_IMGS[i % PAPER_IMGS.length]}.webp`;
    el.className = "paper"; el.alt = ""; el.decoding = "async";
    papersBox.appendChild(el);
    papers.push({ el, r: Array.from({ length: 8 }, rnd) });
  }
  function paperState(pp, p, t) {
    const { r } = pp, W = L.W * L.u, H = L.H * L.u, cx = L.cx * L.u;
    const ch = range(p, 0, .46), dir = r[1] < .5 ? 1 : -1;
    const ang = r[0] * Math.PI * 2 + dir * (ch * Math.PI * 1.7 + t * .04);
    const rad = (.55 + r[2] * .5) * (L.mobile ? .4 : .3) * W;
    let x = cx + (L.mobile ? 0 : W * .05) + Math.cos(ang) * rad;
    let y = Math.sin(ang) * rad * .7 + (r[3] - .5) * H * .25 + Math.sin(t * .5 + r[6] * 6) * 14;
    let z = -520 - r[4] * 1300 + ch * 380;
    let s = (L.mobile ? .7 : 1) * (.75 + r[7] * .35);
    // 1) elles rejoignent l'anneau du tourbillon (centré sur le logo, comme les offres),
    // 2) puis spiralent jusqu'au logo et disparaissent dedans
    const jn = ease(range(p, .4, .47)), col = ease(range(p, .47, .515));
    const a2 = r[0] * Math.PI * 2 + t * .35 + col * Math.PI * 1.5;
    const R = Math.min(W, H) * (.36 + r[2] * .12) * (1 - col);
    x = lerp(x, Math.cos(a2) * R, jn);
    y = lerp(y, Math.sin(a2) * R * .5, jn);
    z = lerp(z, lerp(-380 + Math.sin(a2) * 260, -320, col), jn);
    s = lerp(s, .6, jn) * lerp(1, .15, col);
    const spin = ch * 260 + jn * 120 + col * 300;
    return {
      x, y, z, s,
      rx: (r[5] - .5) * 50 + spin * (r[5] < .5 ? .4 : -.3) + Math.sin(t * .3 + r[6] * 6) * 8,
      ry: (r[6] - .5) * 70 + spin * (r[6] < .5 ? .5 : -.4),
      rz: (r[7] - .5) * 60 + spin * .2 * dir,
      o: clamp(.98 + z / 2600, .35, .92) * (1 - range(p, .5, .52)),
    };
  }


  /* ---------- mise en page (en pixels écran, convertie en unités du monde) ---------- */
  const L = {};
  function layout() {
    const W = innerWidth, H = innerHeight;
    L.W = W; L.H = H; L.mobile = W < 820;
    if (L.mobile) {
      L.scale = clamp(W / 470, .6, .9);
      L.oy = -H * .19; // la scène occupe le haut de l'écran, le texte le bas
      L.cx = 0;
    } else {
      L.scale = clamp(Math.min(W / 1440, H / 860), .66, 1.05);
      L.oy = 0;
      const capRight = Math.max(28, (W - 1200) / 2) + Math.min(460, W * .42);
      const left = capRight + 40 - W / 2, right = W / 2 - 170;
      L.cx = (left + right) / 2;
    }
    L.u = 1 / L.scale; // pixels écran -> unités monde
    // anchres de navigation vers les chapitres
    $$(".film-anchor").forEach(a => {
      a.style.top = (+a.dataset.p * (film.offsetHeight - H)) + "px";
    });
  }

  /* ---------- états clés d'une offre ---------- */
  function cardState(c, name, t) {
    const { r } = c, W = L.W * L.u, H = L.H * L.u, cx = L.cx * L.u;
    switch (name) {
      case "cloud": {
        // nuage décalé à droite et en profondeur : le titre, à gauche, reste dégagé
        const z = L.mobile ? -250 - r[2] * 1500 : -700 - r[2] * 2400;
        const x = L.mobile ? (r[0] - .5) * W * 1.7 : (r[0] * 1.05 - .12) * W;
        const y = L.mobile ? (r[1] * .85 - .72) * H * .62 : (r[1] - .5) * H * 1.25; // téléphone : au-dessus du titre
        return { x, y: y + Math.sin(t * .4 + r[3] * 6) * 18,
          z, rx: (r[4] - .5) * 40, ry: (r[5] - .5) * 60 - 18, rz: (r[6] - .5) * 30, s: 1,
          o: L.mobile ? clamp(.95 + z / 2400, .3, .75) : clamp(.85 + z / 3200, .14, .6) };
      }
      case "chaos": case "chaos2": {
        const k = name === "chaos2" ? 1 : 0;
        return { x: (r[0] * 1.3 - (L.mobile ? .65 : .38)) * W + k * (r[7] - .5) * 160, y: (r[1] - .5) * H * 1.05 + k * (r[8] - .5) * 90,
          z: -950 + r[2] * 1150 - k * 160, rx: (r[4] - .5) * 70 + k * 12, ry: (r[5] - .5) * 90 - k * 14,
          rz: (r[6] - .5) * 40 + Math.sin(t * .7 + r[3] * 6) * 2.5, s: 1, o: 1 };
      }
      case "late":
        return { x: (r[0] - .5) * W * 1.15, y: (r[1] - .5) * H * .95 + 70, z: -1350 + r[2] * 900,
          rx: (r[4] - .5) * 50 + 8, ry: (r[5] - .5) * 70, rz: (r[6] - .5) * 30, s: .95, o: c.late ? .62 : .9 };
      case "swirl": {
        const a = (c.i / N) * Math.PI * 2 + t * .35;
        const R = Math.min(W, H) * (.36 + r[9] * .12);
        return { x: Math.cos(a) * R, y: Math.sin(a) * R * .5 + L.oy * L.u * 0, z: -380 + Math.sin(a) * 260,
          rx: 62, ry: 0, rz: (a * 180) / Math.PI + 90, s: .62, o: .95 };
      }
      case "collapse":
        return { x: 0, y: 0, z: -320, rx: 70, ry: 0, rz: c.i * 9, s: .04, o: 0 };
      case "feed":
        if (c.k < 0) return cardState(c, "collapse", t);
        if (L.mobile) // sur téléphone : 3 offres bien espacées, les autres derrière
          return { x: 0, y: Math.min(c.k, 3) * 150 - 80, z: -c.k * 40 - (c.k > 2 ? 160 : 0), rx: 4, ry: 0, rz: 0,
            s: 1 - Math.min(c.k, 3) * .03, o: c.k > 2 ? 0 : 1 - c.k * .12 };
        return { x: cx - 10, y: (c.k - 2) * 122 + 20, z: -c.k * 24,
          rx: 4, ry: -16, rz: 0, s: 1, o: 1 - c.k * .13 };
      case "feedDim":
        if (c.k < 0) return cardState(c, "collapse", t);
        return { x: cx - (L.mobile ? 0 : 150), y: (c.k - 2) * 122 + 20, z: -c.k * 24 - 80,
          rx: 4, ry: L.mobile ? 0 : -22, rz: 0, s: .94, o: L.mobile ? (c.k === 0 ? .3 : .12) : (c.k === 0 ? 1 : .45 - c.k * .06) };
      case "out":
        if (c.k < 0) return cardState(c, "collapse", t);
        return { x: cx - 160, y: (c.k - 2) * 122 - 160, z: -900, rx: 10, ry: -22, rz: 0, s: .9, o: 0 };
    }
  }
  const CARD_KEYS = [
    [0, "cloud"], [.16, "chaos"], [.27, "chaos2"], [.355, "late"], [.42, "late"],
    [.47, "swirl"], [.512, "collapse"], [.54, "collapse"], [.595, "feed"], [.615, "feed"], [.655, "feedDim"],
    [.69, "feedDim"], [.725, "out"]
  ];
  const PROPS = ["x", "y", "z", "rx", "ry", "rz", "s", "o"];
  function sampleKeys(keys, p, stateFn, t) {
    let i = 0;
    while (i < keys.length - 2 && p >= keys[i + 1][0]) i++;
    const [p0, s0] = keys[i], [p1, s1] = keys[Math.min(i + 1, keys.length - 1)];
    const k = p1 === p0 ? 1 : ease(clamp((p - p0) / (p1 - p0)));
    const a = stateFn(s0, t), b = s0 === s1 ? a : stateFn(s1, t), out = {};
    for (const q of PROPS) out[q] = lerp(a[q], b[q], k);
    return out;
  }
  const tf = s => `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,${s.z.toFixed(1)}px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) rotateZ(${s.rz.toFixed(2)}deg) scale(${s.s.toFixed(3)})`;
  function put(el, s) {
    el.style.transform = tf(s);
    el.style.opacity = s.o.toFixed(3);
    el.style.visibility = s.o < .01 ? "hidden" : "visible";
  }

  /* ---------- autres éléments de la scène ---------- */
  const core = $("#core"), notif = $("#notif"), score = $("#score"), scoreN = $("#scoreN"), ringFg = $("#ringFg");
  const profile = $("#profile"), cv = $("#cv"), threads = $("#threads"), apply = $("#apply"), cursor = $("#cursor");
  const kanban = $("#kanban"), kcNew = $("#kcNew");
  const scoreLis = $$("li", score), cvLis = $$("li", cv), profLis = $$("li", profile);
  stage.appendChild(threads); // les fils se dessinent en coordonnées écran, par-dessus la scène
  threads.removeAttribute("viewBox");
  Object.assign(threads.style, { position: "absolute", inset: "0", width: "100%", height: "100%", zIndex: 2 });

  const capsBox = $(".captions"), caps = $$(".cap"), rail = $$(".rail li");
  const CAPS = [[-1, .05], [.1, .25], [.29, .41], [.445, .53], [.565, .685], [.72, .84], [.87, 2]];
  const hint = $("#hint"), mockLabel = $(".mock-label"), glow = $(".glow-a");

  function ui(p, t) {
    const u = L.u, cx = L.cx * u, m = L.mobile;

    // cœur
    const kc = bump(p, .45, .5, .545, .585);
    put(core, { x: 0, y: 0, z: lerp(-500, 0, ease(range(p, .45, .515))), rx: 0, ry: 0, rz: 0, s: lerp(.3, 1.15, kc), o: kc });
    glow.style.setProperty("--glow", (.25 + kc * .55).toFixed(3));

    // notification
    const kn = bump(p, .565, .59, .7, .72);
    // jamais sous la barre de navigation : son centre reste au moins à 150 px du haut de l'écran
    put(notif, { x: cx + (m ? 0 : 150), y: m ? -175 : Math.max(-350, (150 - L.H / 2) * u) + (1 - ease(range(p, .565, .59))) * -80, z: 90, rx: 0, ry: m ? 0 : -16, rz: 0, s: 1, o: kn });

    // score expliqué
    const ks = bump(p, .615, .645, .7, .72);
    put(score, { x: m ? 0 : cx + 170, y: m ? 25 : -10, z: m ? 40 : 60 + (1 - ease(range(p, .615, .645))) * -200,
      rx: 0, ry: m ? 0 : -16, rz: 0, s: 1, o: ks });
    const v = ease(range(p, .63, .67));
    ringFg.style.strokeDashoffset = (327 * (1 - .82 * v)).toFixed(1);
    scoreN.textContent = Math.round(82 * v);
    scoreLis.forEach((li, i) => (li.style.opacity = range(p, .64 + i * .008, .65 + i * .008).toFixed(2)));

    // profil réel -> CV vérifié
    const kd = bump(p, .715, .745, .85, .87);
    const gap = m ? 0 : 160;
    put(profile, { x: m ? 0 : cx - gap, y: m ? -120 : 0, z: m ? -200 : 0, rx: 0, ry: m ? 0 : 16, rz: 0, s: m ? .85 : 1, o: m ? kd * .35 : kd });
    put(cv, { x: m ? 0 : cx + gap, y: m ? 45 : 10, z: m ? 20 : 30, rx: 0, ry: m ? 0 : -16, rz: 0, s: 1, o: kd });
    cvLis.forEach((li, i) => li.classList.toggle("on", p > .755 + i * .012));
    cv.classList.toggle("done", p > .82);
    drawThreads(p, kd);

    // postuler
    const ka = bump(p, .865, .885, .925, .95);
    const fly = ease(range(p, .925, .95));
    put(apply, { x: cx + fly * 60, y: lerp(0, 40, fly), z: lerp(0, -500, fly), rx: 0, ry: m ? 0 : -12, rz: 0, s: m ? 1.02 : 1, o: ka });
    const kcur = ease(range(p, .885, .91));
    cursor.style.transform = `translate(${lerp(110, -150, kcur)}px, ${lerp(110, -26, kcur)}px)`;
    apply.classList.toggle("pressed", p > .912 && p < .93);
    apply.classList.toggle("sent", p > .918);

    // suivi
    const kk = ease(range(p, .925, .955));
    put(kanban, { x: cx, y: lerp(80, 0, kk) + (m ? 50 : 0), z: lerp(-400, 0, kk), rx: m ? 0 : 8, ry: m ? 0 : -10, rz: 0, s: m ? .64 : 1.12, o: kk });
    const kn2 = ease(range(p, .955, .985));
    kcNew.style.transform = `translateY(${lerp(-60, 0, kn2)}px)`;
    kcNew.style.opacity = kn2.toFixed(2);

    // textes, rail, repères
    let active = 0;
    caps.forEach((c, i) => {
      const [a, b] = CAPS[i];
      const o = Math.min(range(p, a - .025, a), 1 - range(p, b, b + .025));
      if (p >= a - .01) active = i;
      c.style.opacity = o.toFixed(3);
      c.classList.toggle("on", o > .02);
      const dy = (1 - o) * (p < a ? 30 : -30);
      c.style.transform = `translateY(${dy.toFixed(1)}px)`;
    });
    rail.forEach((li, i) => li.classList.toggle("on", i === active));
    hint.classList.toggle("off", p > .008);
    capsBox.style.setProperty("--scrim", (L.mobile ? 1 - range(p, .05, .09) : 1 - range(p, .5, .535)).toFixed(3));
    mockLabel.classList.toggle("on", p > .085 && p < .995);
  }

  // fils lumineux entre chaque fait du profil et la ligne du CV qui l'utilise
  let threadOn = false;
  function drawThreads(p, kd) {
    const show = !L.mobile && kd > .5 && p > .76;
    if (!show) {
      if (threadOn) { threads.innerHTML = ""; threads.style.opacity = 0; threadOn = false; }
      return;
    }
    threadOn = true;
    const sr = stage.getBoundingClientRect();
    let d = "";
    cvLis.forEach(li => {
      const k = li.dataset.k;
      if (!k || !li.classList.contains("on")) return;
      const src = profLis.find(x => x.dataset.k === k);
      const a = src.getBoundingClientRect(), b = li.getBoundingClientRect();
      const x1 = a.right - sr.left, y1 = a.top + a.height / 2 - sr.top, x2 = b.left - sr.left, y2 = b.top + b.height / 2 - sr.top;
      const mx = (x1 + x2) / 2;
      d += `M${x1.toFixed(1)} ${y1.toFixed(1)} C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
    });
    threads.innerHTML = d ? `<path d="${d}"/>` : "";
    threads.style.opacity = (Math.min(kd, range(p, .76, .78))).toFixed(2);
  }

  /* ---------- champ d'étoiles (profondeur + vitesse liée au scroll) ---------- */
  const cvs = $(".stars"), ctx = cvs.getContext("2d");
  const STARS = Array.from({ length: small ? 90 : 230 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
  let dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cvs.width = innerWidth * dpr; cvs.height = innerHeight * dpr;
  }
  function stars(dt, speed) {
    const W = cvs.width, H = cvs.height, f = Math.max(W, H) * .5;
    ctx.clearRect(0, 0, W, H);
    for (const s of STARS) {
      const pz = s.z;
      s.z -= speed * dt;
      if (s.z <= .02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; continue; }
      const X = W / 2 + (s.x / s.z) * f * .5, Y = H / 2 + (s.y / s.z) * f * .5;
      if (X < 0 || X > W || Y < 0 || Y > H) { s.z = 1; continue; }
      const a = (1 - s.z) * .9;
      if (speed > .12) {
        const X0 = W / 2 + (s.x / pz) * f * .5, Y0 = H / 2 + (s.y / pz) * f * .5;
        ctx.strokeStyle = `rgba(150,240,205,${a.toFixed(3)})`;
        ctx.lineWidth = (1 - s.z) * 2 * dpr;
        ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X, Y); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(190,245,225,${a.toFixed(3)})`;
        const r = (1 - s.z) * 1.8 * dpr;
        ctx.fillRect(X - r / 2, Y - r / 2, r, r);
      }
    }
  }

  /* ---------- boucle ---------- */
  let sp = 0, target = 0, mx = 0, my = 0, cmx = 0, cmy = 0, last = performance.now(), visible = true, t = 0;
  function readScroll() {
    const top = film.getBoundingClientRect().top;
    target = clamp(-top / (film.offsetHeight - innerHeight));
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduce) t += dt;
    if (visible) {
      readScroll();
      sp = reduce ? target : sp + (target - sp) * Math.min(1, dt * 7);
      if (Math.abs(target - sp) < .0002) sp = target;
      const p = sp;
      cmx += (mx - cmx) * Math.min(1, dt * 3); cmy += (my - cmy) * Math.min(1, dt * 3);

      // caméra : légère parallaxe à la souris + roulis pendant le chaos
      const chaos = bump(p, .1, .18, .4, .47);
      const camY = cmx * 5 + Math.sin(t * .25) * 3 * chaos;
      const camX = -cmy * 4 + chaos * 4;
      // la caméra avance dès le premier coup de molette, puis se stabilise pendant le chaos
      const push = Math.sin(range(p, 0, .16) * Math.PI / 2);
      const camZ = push * 220 * (1 - range(p, .4, .47));
      world.style.transform = `translate3d(0px, ${L.oy.toFixed(1)}px, ${camZ.toFixed(1)}px) scale(${L.scale.toFixed(3)}) rotateX(${(camX + push * 6 * (1 - chaos)).toFixed(2)}deg) rotateY(${(camY - push * 8 * (1 - chaos)).toFixed(2)}deg)`;

      for (const c of cards) {
        put(c.el, sampleKeys(CARD_KEYS, p, n => cardState(c, n, t), t));
        c.el.classList.toggle("is-stamped", c.stampA && p > .17 + c.r[9] * .08 && p < .5);
        c.el.classList.toggle("is-late", c.late && p > .29 + c.r[9] * .07 && p < .5);
        c.el.classList.toggle("is-feed", c.k >= 0 && p > .585);
        c.el.classList.toggle("is-top", c.k === 0 && p > .6 && p < .72);
      }
      for (const pp of papers) put(pp.el, paperState(pp, p, t));
      ui(p, t);
      warpNow = bump(p, .4, .47, .52, .57) * .55;
    } else warpNow = 0;

    // le reste de la page : étoiles, aurores, halo, assemblage 3D, mots en relief
    const y = scrollY, vy = Math.abs(y - lastY) / Math.max(dt, .001); lastY = y;
    velS += (Math.min(1.2, vy / 2600) - velS) * Math.min(1, dt * 6);
    if (!reduce) stars(dt, .022 + velS + warpNow);
    else if (!stars.done) { stars(0, 0); stars.done = true; }
    page();
    requestAnimationFrame(frame);
  }
  let lastY = scrollY, velS = 0, warpNow = 0;

  // repères de navigation dans le film
  [["probleme", .13], ["solution", .5]].forEach(([id, p]) => {
    const a = document.createElement("span");
    a.id = id; a.className = "film-anchor"; a.dataset.p = p;
    a.style.cssText = "position:absolute;left:0;width:1px;height:1px";
    film.appendChild(a);
  });

  layout(); sizeCanvas();
  addEventListener("resize", () => { layout(); sizeCanvas(); stars.done = false; });
  if (finePointer && !reduce) {
    addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" }).observe(film);
  requestAnimationFrame(frame);

  /* ---------- profondeur des sections ----------
     Chaque carte arrive de la profondeur (recul, inclinaison, fondu) puis se pose à plat,
     en suivant le scroll ; les grands mots d'arrière-plan défilent plus lentement que le contenu. */
  const space = $(".space"), spot = $(".spot"), rig = $(".phone-rig");
  const depthEls = $$(".tilt, .compare li, .principles article, .timeline li, .why, .video, .cta-block");
  depthEls.forEach(el => {
    el.classList.add("depth");
    el.classList.remove("reveal"); // l'assemblage remplace l'apparition simple
    const sibs = [...el.parentElement.children];
    el._idx = Math.min(sibs.indexOf(el), 6);
    el._side = el.getBoundingClientRect().left + el.offsetWidth / 2 < innerWidth / 2 ? -1 : 1;
  });
  const ghosts = $$(".ghost");
  const near = new Set();
  const nio = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))), { rootMargin: "25% 0px" });
  [...depthEls, ...ghosts].forEach(el => nio.observe(el));

  let docH = 1;
  const measure = () => { docH = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  measure(); addEventListener("resize", measure); addEventListener("load", measure);

  let smx = innerWidth / 2, smy = innerHeight / 2, tmx = smx, tmy = smy;
  if (finePointer && !reduce) {
    addEventListener("pointermove", e => { tmx = e.clientX; tmy = e.clientY; spot.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerleave", () => spot.classList.remove("on"));
  }

  function page() {
    if (reduce) return;
    const vh = innerHeight;
    space.style.setProperty("--pg", (scrollY / docH).toFixed(4));
    smx += (tmx - smx) * .12; smy += (tmy - smy) * .12;
    spot.style.transform = `translate3d(${smx.toFixed(1)}px, ${smy.toFixed(1)}px, 0)`;
    if (rig) { // le téléphone pivote en suivant le scroll et flotte doucement
      const r = rig.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const k = clamp((vh - r.top) / (vh + r.height));
        const f = performance.now() / 1000;
        rig.style.setProperty("--pry", (lerp(-34, 16, ease(k)) + Math.sin(f * .6) * 3).toFixed(2) + "deg");
        rig.style.setProperty("--prx", (lerp(12, -6, k)).toFixed(2) + "deg");
        rig.style.setProperty("--pfy", (Math.sin(f * 1.1) * 9).toFixed(1) + "px");
      }
    }
    for (const el of near) {
      const r = el.getBoundingClientRect();
      if (el.classList.contains("ghost")) {
        el.style.setProperty("--gy", ((r.top + r.height / 2 - vh / 2) * -.28).toFixed(1) + "px");
        continue;
      }
      const k = clamp(((vh - r.top) / (vh * .62)) * 1.12 - el._idx * .07);
      const e = 1 - Math.pow(1 - k, 3);
      const q = 1 - e;
      el.style.setProperty("--ay", (q * 110).toFixed(1) + "px");
      el.style.setProperty("--az", (q * -320).toFixed(1) + "px");
      el.style.setProperty("--ar", (q * 32).toFixed(2) + "deg");
      el.style.setProperty("--aw", (q * 14 * el._side).toFixed(2) + "deg");
      el.style.setProperty("--ao", (.08 + .92 * e).toFixed(3));
    }
  }

  /* ---------- sections : apparition, compteurs, inclinaison, frise ---------- */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add("in");
      io.unobserve(el);
      $$("[data-count]", el).forEach(countUp);
    }
  }, { rootMargin: "0px 0px -12% 0px" });
  // décalage en cascade entre éléments frères
  $$(".reveal").forEach(el => {
    const sibs = [...el.parentElement.children].filter(x => x.classList.contains("reveal"));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 70 + "ms");
    io.observe(el);
  });
  depthEls.forEach(el => { if (el.querySelector("[data-count]")) io.observe(el); });

  function countUp(el) {
    const n = +el.dataset.count;
    if (reduce) { el.textContent = n; return; }
    const t0 = performance.now(), dur = 1200;
    const step = now => {
      const k = clamp((now - t0) / dur);
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = 0;
    requestAnimationFrame(step);
  }

  if (finePointer && !reduce) {
    $$(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - .5) * 7).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((.5 - y) * 7).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  const tl = $("#timeline");
  if (tl) {
    const tlItems = [...tl.children];
    const upd = () => {
      const r = tl.getBoundingClientRect();
      const k = reduce ? .25 : clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .4));
      tl.style.setProperty("--tl", k.toFixed(3));
      // chaque point s'allume quand la ligne l'atteint (sur téléphone, sans ligne : quand on arrive dessus)
      const vertical = innerWidth <= 860;
      tlItems.forEach(li => {
        const on = vertical ? li.getBoundingClientRect().top < innerHeight * .7
                            : k * tl.offsetWidth >= li.offsetLeft + 4;
        li.classList.toggle("reached", on);
      });
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }
})();
