// Mảnh ghép dùng chung: tạo thẻ HTML, màu, chú nghé Bô.
(function (root) {
  // h("button.plate", {onclick}, con, con...)
  function h(sel, props, ...kids) {
    const [tag, ...cls] = sel.split(".");
    const el = document.createElement(tag || "div");
    if (cls.length) el.className = cls.join(" ");
    if (tag === "button") el.type = "button";
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style") for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat().filter(x => x != null && x !== false));
    return el;
  }

  // Thú cưng (mã "mate-…") vẽ ngay trong app nên không có file hình riêng.
  const pic = (id, cls = "", age = 0) => h("img" + cls, { src: id.startsWith("mate-") ? picture(id.slice(5), age) : id.startsWith("cast-") ? portrait(id.slice(5)) : id === "hero-bo" ? flat(buildHero("bo", "#E8353F", false), "-24 -4 284 330") : `img/${id}.webp`, alt: "", draggable: "false" });

  // Trộn màu với đen (k < 0) hoặc trắng (k > 0).
  function shade(hex, k) {
    const to = k < 0 ? 0 : 255, a = Math.abs(k);
    return "#" + [1, 3, 5].map(i => {
      const c = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(c + (to - c) * a).toString(16).padStart(2, "0");
    }).join("");
  }
  const tint = color => ({ "--c": color, "--c-dark": shade(color, -.16), "--c-deep": shade(color, -.42), "--c-light": shade(color, .72) });

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Bô đang mặc gì (đổi trong làng, hiện ở mọi màn).
  const look = { scarf: "#e8353f", head: null, eyes: null, age: 2, who: null }; // who: nhân vật Bô đang biến thành (xem cast.js)
  // Chỗ đặt mũ, kính trên đầu Bô: x, y, cỡ.
  const FIT = { "clothes-hat": [55, -48, 130], "clothes-glasses": [60, 28, 120], "shop-sunglasses": [58, 26, 124], "shop-crown": [70, -40, 100], "shop-tophat": [66, -62, 108], "shop-cap": [52, -34, 136], "shop-helmet": [56, -36, 128], "shop-ribbon": [132, -8, 74] };
  const wear = id => id && FIT[id] ? `<image href="img/${id}.webp" x="${FIT[id][0]}" y="${FIT[id][1]}" width="${FIT[id][2]}" height="${FIT[id][2]}"/>` : "";
  const line = (d, w = 5, c = "#7A3A3A") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const BROWS = line("M68 70q14-14 32-16M172 70q-14-14-32-16", 6, "#3C4768"), RED = '<g fill="#FF5E6C" opacity=".75"><ellipse cx="66" cy="114" rx="15" ry="10"/><ellipse cx="174" cy="114" rx="15" ry="10"/></g>';
  const drop = (x, y, cls) => `<path class="${cls}" d="M${x} ${y}c9 13 11 21 0 23-11-2-9-10 0-23z" fill="#8FE0FF" stroke="#fff" stroke-width="2"/>`;
  // Nét mặt khi Bô cần gì đó, vẽ chồng lên mặt thường.
  const FACES = {
    hungry: BROWS + '<g class="mouth-mood">' + line("M98 150q22 14 44 0") + '<path class="tongue" d="M108 157c0 24 26 24 26 0q-13 5-26 0z" fill="#FF7C88"/></g>' + drop(146, 154, "drool"),
    sleepy: '<g class="lids"><path d="M72 99Q84 84 104 84V68H72zM168 99Q156 84 136 84V68h32z" fill="#7486B0"/>' + line("M72 98Q84 84 104 84M168 98Q156 84 136 84", 5, "#1B2347") + line("M70 66q14-9 28-9M170 66q-14-9-28-9", 5, "#3C4768") + '</g><g class="mouth-mood"><ellipse class="yawn" cx="120" cy="157" rx="15" ry="16" fill="#8E2F3C"/></g>',
    potty: BROWS + RED + '<g class="mouth-mood">' + line("M95 158l8-8 9 8 8-8 8 8 9-8 8 8") + "</g>" + drop(196, 40, "sweat") + drop(44, 46, "sweat s2"),
    push: RED + line("M75 76l24 12-24 12M165 76l-24 12 24 12", 7, "#1B2347") + '<g class="mouth-mood">' + line("M95 158l8-8 9 8 8-8 8 8 9-8 8 8") + "</g>" + drop(196, 40, "sweat"),
    thirsty: BROWS + '<g class="mouth-mood">' + line("M98 148q22 10 44 0") + '<path class="tongue pant" d="M106 152c-2 36 30 36 28 0q-14 6-28 0z" fill="#FF7C88"/></g>' + drop(196, 40, "sweat") + drop(44, 46, "sweat s2"),
    bored: BROWS + '<g class="mouth-mood">' + line("M102 160q18-15 36 0") + '</g><path class="sigh" d="M150 158c10-4 16 4 24-1M152 166c8-2 12 4 20 1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    dirty: BROWS + '<g fill="#8A5A33"><path d="M70 40c12-10 30-2 26 10 10 6-2 18-12 12-12 6-26-10-14-22zM160 116c8-8 24-4 22 8 6 10-10 14-16 8-12 0-14-10-6-16zM16 74c8-6 20 0 16 8 2 8-14 8-18 2-4-2-4-8 2-10z"/><circle cx="104" cy="36" r="4"/><circle cx="150" cy="146" r="5"/><circle cx="92" cy="160" r="4"/></g><g class="mouth-mood">' + line("M102 162q18-15 36 0") + "</g>",
  };
  const MUD = '<g fill="#8A5A33"><path d="M84 198c12-8 26 0 22 10 8 8-6 16-14 10-14 4-20-12-8-20zM140 214c10-6 22 2 18 10 2 10-16 10-20 4-8-2-6-12 2-14z"/></g>';
  // Tuổi của Bô (0 đến 4): sừng dài ra, mình to lên, đầu bớt to; bé tí thì còn mặc bỉm, lớn hẳn thì đeo chuông vàng.
  const AGE = [[0, 1.13, .82], [.5, 1.07, .9], [.95, 1, 1], [1.3, .97, 1.05], [1.65, .94, 1.1]];
  const about = (x, y, k, dy = 0) => `transform="translate(${x} ${y + dy}) scale(${k}) translate(${-x} ${-y})"`;
  const HORN = ["M74 54C46 52 34 34 40 12c10 16 26 20 46 22z", "M166 54c28-2 40-20 34-42-10 16-26 20-46 22z"];
  const NAPPY = '<path d="M60 206c30 14 90 14 120 0l3 22c-18-2-28 4-32 12h-62c-4-8-14-14-32-12z" fill="#fff"/><path d="M60 206c30 14 90 14 120 0" fill="none" stroke="#CFDBE8" stroke-width="4"/><circle cx="120" cy="228" r="6" fill="#52D3E6"/>';
  const BELL = '<g transform="translate(120 196)"><path d="M-15 8c2-6 3-20 15-20S13 2 15 8z" fill="#FFC61A" stroke="#D99A12" stroke-width="3" stroke-linejoin="round"/><circle cy="12" r="5" fill="#D99A12"/></g>';
  function build(age, over = "", mud = "") {
    const [horn, head, body] = AGE[age];
    return dress(`<svg viewBox="0 0 240 250"><g class="calf-body"><g ${about(120, 244, body)}>${BODY}${age === 0 ? NAPPY : ""}${age === 4 ? BELL : ""}${mud}</g></g><g class="calf-head"><g ${about(120, 172, head, (1 - body) * 72)}>`
      + (horn ? `<path ${about(76, 48, horn)} d="${HORN[0]}" fill="#FFE9B8"/><path ${about(164, 48, horn)} d="${HORN[1]}" fill="#FFE9B8"/>` : "") + `${HEAD}${FEATURES}${over}</g></g></svg>`);
  }
  // Nhân vật Bô biến thành (UI.CAST). bare: đang đội mũ mua ở chợ nên bỏ mũ riêng.
  function buildCast(who, age, over = "", mud = "", bare = false) {
    const K = UI.CAST[who], [, head, body] = AGE[age], paint = svg => K.scarf ? svg.replaceAll("#E8353F", UI.look.scarf).replaceAll("#C4222F", shade(UI.look.scarf, -.18)) : svg;
    return paint(`<svg viewBox="0 0 240 250"><g class="calf-body"><g ${about(120, 244, body)}>${K.back || ""}${K.body}${mud}</g></g><g class="calf-head"><g ${about(120, 172, head, (1 - body) * 72)}>${bare ? "" : K.hatBack || ""}${castHead(K)}${bare ? "" : K.hat || ""}${FEATURES}${recolor(over, K.lid)}</g></g></svg>`);
  }
  const castHead = K => (K.behind || "") + K.head + (K.hair || "");
  // Mí mắt theo màu da từng bạn; bỏ vết bùn ở tai trâu.
  const recolor = (over, lid) => over.replaceAll("#7486B0", lid).replace("M16 74c8-6 20 0 16 8 2 8-14 8-18 2-4-2-4-8 2-10z", "");
  const mine = (age, over, mud, bare) => UI.CAST[UI.look.who] ? buildCast(UI.look.who, age, over, mud, bare) : build(age, over, mud);
  const dress = svg => svg.replace("#E8353F", UI.look.scarf).replace("#C4222F", shade(UI.look.scarf, -.18));

  // Nghé Bô. mood: "" | "happy" | "sleep" | một trong FACES
  const calf = (mood = "", age = UI.look.age) => h("div.calf" + (mood ? "." + mood : ""), {
    "aria-hidden": "true", html: mine(age, (FACES[mood] || "") + wear(UI.look.eyes) + wear(UI.look.head), mood === "dirty" ? MUD : "", !!UI.FIT[UI.look.head]) });

  // Bản ảnh để vẽ lên canvas hoặc đặt vào thẻ img. box: thú cưng tai dài hơn khung nên cần chừa chỗ.
  const flat = (svg, box = "0 0 240 250") => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/<svg viewBox="[^"]*"/, `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="500" viewBox="${box}"`).replace(">", "><style>.mouth-open,.eyes-shut{display:none}</style>"));
  // Chừa chỗ cho mũ: khung vẽ rộng IMAGE = x, y, rộng, cao quanh khung 240 × 250.
  const IMAGE = [-20, -41.67, 280, 291.67], calfImage = () => Object.assign(new Image(), { src: flat(mine(UI.look.age, "", "", !!UI.FIT[UI.look.head]), IMAGE.join(" ")) });

  /* ----- Thú cưng: cùng dáng ngồi, cùng nét mặt với Bô, khác màu, tai và đuôi. ear: chỗ cọ tai khi tắm (%). g: cỡ tai, sừng, cánh theo tuổi ----- */
  const PART = [.74, .87, 1, 1.1, 1.2];
  const both = d => d + `<g transform="matrix(-1 0 0 1 240 0)">${d}</g>`; // vẽ nửa trái, lật sang nửa phải
  const nose = (c, w = 13, y = 129) => `<ellipse cx="120" cy="${y}" rx="${w}" ry="${w * .68}" fill="${c}"/><ellipse cx="${120 - w * .3}" cy="${y - w * .25}" rx="${w * .28}" ry="${w * .17}" fill="#fff" opacity=".6"/>`;
  const muzzle = (c, rx = 38, ry = 29) => `<ellipse cx="120" cy="148" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const MATES = {
    puppy: { head: "#E3A868", body: "#D79A5C", belly: "#F9E3C6", leg: "#C48549", foot: "#8A5730", collar: "#2F6BFF", ear: [15, 36],
      back: g => `<path ${about(170, 226, g)} d="M168 232c30 2 48-18 42-46" fill="none" stroke="#C48549" stroke-width="17" stroke-linecap="round"/>`,
      ears: g => both(`<path ${about(74, 52, g)} d="M82 38C52 30 24 44 18 82c-4 28 4 48 20 48 20 0 22-30 28-48z" fill="#96592F"/>`),
      face: '<path d="M126 44c24-8 58 8 58 48 0 20-14 34-32 32-22-2-34-22-34-42 0-14 0-32 8-38z" fill="#C8894B"/>' + muzzle("#FCEBD3") + nose("#3A2A2A") },
    kitten: { head: "#FFB35C", body: "#F7A347", belly: "#FFE9CC", leg: "#E8903A", foot: "#FFF3E2", collar: "#E8353F", ear: [28, 14],
      back: g => `<path ${about(168, 230, g)} d="M166 234c44 6 60-30 38-62" fill="none" stroke="#E8903A" stroke-width="15" stroke-linecap="round"/>`,
      ears: g => both(`<g ${about(84, 50, g)}><path d="M56 78C42 52 40 26 48 4c22 8 44 22 58 38z" fill="#FFB35C"/><path d="M62 54c-7-13-8-24-5-34 11 5 22 12 30 20z" fill="#FF9DAF"/></g>`),
      face: '<g fill="#E8862E"><path d="M113 30h14l-3 28q-4 5-8 0z"/><path d="M94 33l11-3 3 22q-3 4-7 0zM146 33l-11-3-3 22q3 4 7 0z"/><path d="M55 104l20 3v7l-19 0zM185 104l-20 3v7l19 0z"/></g>' + muzzle("#FFF3E2", 34, 25) + nose("#F0708A", 9, 131) + '<path d="M80 140l-36-7M80 150l-36 5M160 140l36-7M160 150l36 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
    bunny: { head: "#F7EEF7", body: "#E9DBEC", belly: "#FFFFFF", leg: "#D9C6DF", foot: "#FFFFFF", collar: "#8A3FFC", ear: [33, 5],
      back: () => '<circle cx="182" cy="218" r="17" fill="#fff"/>',
      ears: g => `<g ${about(92, 46, g)}><path d="M74 56C52 18 50-22 68-26c22-2 36 38 36 74z" fill="#F7EEF7"/><path d="M80 44C66 16 64-8 71-11c11 0 20 28 21 52z" fill="#FFB3C8"/></g><g ${about(148, 46, g)}><path d="M136 48c0-40 16-70 36-66 14 4 14 22 10 34l-20 40z" fill="#F7EEF7"/><path d="M182 16c12-2 26 10 26 30 0 14-10 20-18 12-10-10-16-24-18-38z" fill="#E4D2E8"/><path d="M147 42c2-26 11-44 21-44 7 2 6 12 3 20z" fill="#FFB3C8"/></g>`,
      face: muzzle("#fff", 34, 25) + nose("#F0708A", 8, 131) + '<path d="M112 162h16v9q-8 6-16 0z" fill="#fff" stroke="#D9C6DF" stroke-width="2"/>' },
    piglet: { head: "#FFB6C4", body: "#FFA3B5", belly: "#FFD3DB", leg: "#F78EA3", foot: "#B65A6E", collar: "#1FA35B", ear: [22, 18],
      back: g => `<path ${about(172, 222, g)} d="M174 222c20 6 26-14 12-14s-8 22 12 18 20-20 14-28" fill="none" stroke="#F78EA3" stroke-width="8" stroke-linecap="round"/>`,
      ears: g => both(`<g ${about(78, 52, g)}><path d="M98 34C76 14 46 10 36 20c0 26 12 46 28 54z" fill="#F78EA3"/><path d="M84 42C70 30 56 26 49 29c2 16 8 26 16 32z" fill="#E8718A"/></g>`),
      face: '<ellipse cx="120" cy="128" rx="31" ry="19" fill="#FF8DA4"/><ellipse cx="109" cy="128" rx="5.5" ry="8" fill="#B84B66"/><ellipse cx="131" cy="128" rx="5.5" ry="8" fill="#B84B66"/>' },
    panda: { head: "#FFFFFF", body: "#FFFFFF", belly: "#FFFFFF", leg: "#3A4468", foot: "#2B3350", collar: "#FF7A2F", ear: [26, 15],
      back: () => "", arms: '<path d="M64 196c-4-22 8-38 24-40 10 14 10 40-2 56-10 6-20 0-22-16zM176 196c4-22-8-38-24-40-10 14-10 40 2 56 10 6 20 0 22-16z" fill="#3A4468"/>',
      ears: g => both(`<g ${about(74, 46, g)}><circle cx="66" cy="40" r="25" fill="#3A4468"/><circle cx="68" cy="43" r="12" fill="#6A769E"/></g>`),
      face: both('<ellipse cx="86" cy="91" rx="22" ry="27" transform="rotate(24 86 91)" fill="#8089AB"/>') + '<path d="M58 120c8 36 30 52 62 52s54-16 62-52" fill="none"/>' + nose("#2B3350", 11, 131), lid: "#8089AB" },
    dragon: { head: "#5FCB8E", body: "#4DBA7D", belly: "#FFE9A8", leg: "#3DA56B", foot: "#2B7F50", collar: "#FF5FA2", ear: [24, 14],
      back: g => both(`<path ${about(78, 180, g)} d="M82 188C60 150 30 132 2 134c10 12 8 22 4 32 14-2 20 4 22 14 12-4 20 2 24 14 10-4 20 2 26 10z" fill="#FF9A4D"/>`) + `<path ${about(170, 232, g)} d="M166 240c36 6 56-14 48-44l12-8-22-10-10 20 10 2c4 18-14 26-38 22z" fill="#3DA56B"/>`,
      ears: g => both(`<path ${about(84, 44, g)} d="M72 52C60 38 58 18 66 2c8 14 20 24 32 32z" fill="#F6CF86"/>`) + `<path ${about(120, 40, g)} d="M96 40l8-26 14 16 2-28 14 26 12-14 2 26z" fill="#FF9A4D"/>`,
      face: '<path d="M120 112c34 0 50 12 50 32 0 22-22 32-50 32s-50-10-50-32c0-20 16-32 50-32z" fill="#C9F2D4"/><circle cx="106" cy="128" r="4" fill="#2B7F50"/><circle cx="134" cy="128" r="4" fill="#2B7F50"/>' },
  };
  function buildMate(kind, age, over = "", mud = "") {
    const K = MATES[kind], [, head, body] = AGE[age], g = PART[age];
    return `<svg viewBox="0 0 240 250"><g class="calf-body"><g ${about(120, 244, body)}>${K.back(g)}
      <path d="M62 244c-10-54 14-92 58-92s68 38 58 92z" fill="${K.body}"/><path d="M88 244c-4-36 8-60 32-60s36 24 32 60z" fill="${K.belly}"/>${K.arms || ""}
      <path d="M66 244c-4-20 4-32 18-32s20 12 17 32zM174 244c4-20-4-32-18-32s-20 12-17 32z" fill="${K.leg}"/><path d="M65 235h36v9H65zM139 235h36v9h-36z" fill="${K.foot}"/>${age === 0 ? NAPPY : ""}
      <path d="M78 164c26 16 58 16 84 0l4 13c-30 17-62 17-92 0z" fill="${K.collar}"/>${age === 4 ? BELL : age ? '<circle cx="120" cy="193" r="9" fill="#FFC61A" stroke="#D99A12" stroke-width="3"/>' : ""}${mud}</g></g>
      <g class="calf-head"><g ${about(120, 172, head, (1 - body) * 72)}>${K.ears(g)}<path d="M120 28c44 0 66 26 66 66 0 48-26 78-66 78s-66-30-66-78c0-40 22-66 66-66z" fill="${K.head}"/>${K.face}${FEATURES}${recolor(over, K.lid || K.head)}</g></g></svg>`;
  }
  // kind: "bo" hoặc một trong MATES. Trả về thẻ giống hệt calf() nên dùng chung nét mặt và chuyển động.
  const mate = (kind, mood = "", age = 0) => !MATES[kind] ? calf(mood, age) : h("div.calf.mate" + (mood ? "." + mood : ""), { "aria-hidden": "true", html: buildMate(kind, age, FACES[mood], mood === "dirty" ? MUD : "") });
  const picture = (kind, age = 0) => MATES[kind] ? flat(buildMate(kind, age), "-18 -36 276 288") : UI.CAST[UI.look.who] ? portrait(UI.look.who, age) : flat(build(age), "-10 -10 260 262");
  const portrait = (who, age = 2) => who === "bo" ? flat(build(age), "-10 -10 260 262") : flat(buildCast(who, age), "-22 -46 284 296"); // "cast-bo" là chính Bô

  /* ----- Siêu nhân: đầu của Bô hoặc thú cưng trên thân mặc áo choàng. Tay, chân là nhóm riêng để CSS cử động (xoay quanh vai, hông) ----- */
  function buildHero(kind, suit, hat = true) {
    const K = MATES[kind], C = !K && UI.CAST[UI.look.who], dark = shade(suit, -.24), deep = shade(suit, -.42), light = shade(suit, .35), horn = AGE[UI.look.age][0];
    const top = K ? `${K.ears(1)}<path d="M120 28c44 0 66 26 66 66 0 48-26 78-66 78s-66-30-66-78c0-40 22-66 66-66z" fill="${K.head}"/>${K.face}` : C ? castHead(C)
      : (horn ? `<path ${about(76, 48, horn)} d="${HORN[0]}" fill="#FFE9B8"/><path ${about(164, 48, horn)} d="${HORN[1]}" fill="#FFE9B8"/>` : "") + HEAD;
    const arm = (cls, x, k) => `<g class="${cls}"><path d="M${x} 192q${10 * k} 18 ${6 * k} 36" fill="none" stroke="${dark}" stroke-width="23" stroke-linecap="round"/><path d="M${x + 6 * k - 13} 222h26v10h-26z" fill="#FFC61A"/><circle cx="${x + 6 * k}" cy="243" r="18" fill="#fff"/><path d="M${x + 6 * k - 9} 249q9 6 18 0" fill="none" stroke="#C9D3E6" stroke-width="4" stroke-linecap="round"/></g>`;
    const leg = (cls, x) => `<g class="${cls}"><path d="M${x} 252v38" stroke="${dark}" stroke-width="28" stroke-linecap="round"/><path d="M${x - 15} 282h29c14 2 20 12 20 28h-49z" fill="#fff"/><path d="M${x - 15} 282h29v8h-29z" fill="#FFC61A"/></g>`;
    return `<svg viewBox="0 0 240 320"><path class="cape" d="M88 174C52 196 14 236-18 296c22-6 38 6 58-2 20 10 44 6 64-4 14 4 30 0 40-8l12-106z" fill="${deep}"/>
      ${leg("leg-l", 100)}${leg("leg-r", 140)}
      <path d="M82 180q38-16 76 0c6 26 4 52-4 74q-34 14-68 0c-8-22-10-48-4-74z" fill="${suit}"/><path d="M85 242q35 12 70 0l-2 14q-33 12-66 0z" fill="#fff"/><path d="M108 243h24v17h-24z" fill="#FFC61A"/>
      <path d="M120 190l8 15 17 3-12 12 2 17-15-8-15 8 2-17-12-12 17-3z" fill="#FFC61A" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      ${arm("arm-l", 84, -1)}
      <g class="calf-head">${top}<path d="M50 86C52 60 94 56 120 74 146 56 188 60 190 86c2 30-30 38-50 24q-20-12-40 0c-20 14-52 6-50-24z" fill="${suit}" stroke="${light}" stroke-width="4"/>
        <ellipse cx="88" cy="88" rx="19" ry="21" fill="#fff"/><ellipse cx="152" cy="88" rx="19" ry="21" fill="#fff"/>${FEATURES}<path d="M66 60l38 14M174 60l-38 14" stroke="${deep}" stroke-width="8" stroke-linecap="round"/>${hat && !K ? wear(UI.look.head) : ""}</g>
      ${arm("arm-r", 156, 1)}</svg>`;
  }
  const fighter = (kind, suit) => h("div.calf.fighter", { "aria-hidden": "true", html: buildHero(kind, suit) });

  const BODY = `
    <path d="M62 244c-10-54 14-92 58-92s68 38 58 92z" fill="#66779F"/>
    <path d="M92 244c-4-36 6-58 28-58s32 22 28 58z" fill="#8E9DC0"/>
    <path d="M66 244c-4-20 4-32 18-32s20 12 17 32z" fill="#56658B"/><path d="M174 244c4-20-4-32-18-32s-20 12-17 32z" fill="#56658B"/>
    <path d="M65 236h36v8H65zM139 236h36v8h-36z" fill="#2B3350"/>
    <path d="M78 164c26 16 58 16 84 0l4 14c-30 18-62 18-92 0z" fill="#E8353F"/>
    <path d="M128 180l22 30-20 2-14-30z" fill="#C4222F"/>
`, HEAD = `
    <g class="ear-l"><path d="M60 76C34 58 12 62 6 74c4 22 28 32 56 26z" fill="#66779F"/><path d="M54 80C38 70 24 70 18 76c6 12 20 16 38 14z" fill="#FFB3B8"/></g>
    <g class="ear-r"><path d="M180 76c26-18 48-14 54-2-4 22-28 32-56 26z" fill="#66779F"/><path d="M186 80c16-10 30-10 36-4-6 12-20 16-38 14z" fill="#FFB3B8"/></g>
    <path d="M120 28c44 0 66 26 66 66 0 48-26 78-66 78s-66-30-66-78c0-40 22-66 66-66z" fill="#7486B0"/>
    <path d="M98 34c4-16 14-22 24-22-4 6-2 10 2 12 6-6 14-6 20-2-6 2-6 8-4 14-12-6-30-6-42-2z" fill="#3C4768"/>
    <path d="M120 112c34 0 52 12 52 32 0 22-22 34-52 34s-52-12-52-34c0-20 18-32 52-32z" fill="#FFD9C9"/>
    <ellipse cx="102" cy="131" rx="6" ry="4.5" fill="#B4675F"/><ellipse cx="138" cy="131" rx="6" ry="4.5" fill="#B4675F"/>
`, FEATURES = `
    <g class="mouth-shut"><path d="M100 150c10 12 30 12 40 0" fill="none" stroke="#7A3A3A" stroke-width="5" stroke-linecap="round"/></g>
    <g class="mouth-open"><path d="M98 147h44c0 32-44 32-44 0z" fill="#8E2F3C"/><path d="M108 164c6-8 18-8 24 0-6 8-18 8-24 0z" fill="#FF8C94"/></g>
    <g class="eyes-open"><ellipse cx="88" cy="88" rx="12" ry="15" fill="#1B2347"/><ellipse cx="152" cy="88" rx="12" ry="15" fill="#1B2347"/>
      <circle cx="92" cy="82" r="5" fill="#fff"/><circle cx="156" cy="82" r="5" fill="#fff"/></g>
    <g class="eyes-shut" fill="none" stroke="#1B2347" stroke-width="6" stroke-linecap="round"><path d="M76 92c6-12 18-12 24 0"/><path d="M140 92c6-12 18-12 24 0"/></g>
    <ellipse cx="68" cy="112" rx="10" ry="7" fill="#FF9DA5" opacity=".7"/><ellipse cx="172" cy="112" rx="10" ry="7" fill="#FF9DA5" opacity=".7"/>`;

  const ICON = {
    speaker: '<path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    next: '<path d="M8 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    back: '<path d="M16 4L7 12l9 8" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  };
  const icon = name => h("span.icon", { "aria-hidden": "true", html: `<svg viewBox="0 0 24 24">${ICON[name]}</svg>` });

  // Góc trên trái: quay lại chỗ vừa rồi, và về thẳng làng (ẩn nếu hai nút dẫn tới cùng một chỗ).
  const nav = (app, home = app.away()) => [
    h("button.back-btn", { "aria-label": "Quay lại", onclick: () => { root.Sound.fx("tap"); app.back(); } }, icon("back")),
    home && h("button.home-btn", { "aria-label": "Về làng", onclick: () => { root.Sound.fx("tap"); app.village(); } }, pic("ui-home"))];

  // Một nhân vật khác tới làng chơi, là ai cũng được, không phụ thuộc Bô đang biến thành ai.
  const visitor = who => h("div.calf", { "aria-hidden": "true", html: buildCast(who, 2) });

  const UI = root.UI = { nav, visitor, h, pic, shade, tint, shuffle, calf, calfImage, IMAGE, mate, MATES, CAST: {}, fighter, icon, look, FIT };
})(window);
