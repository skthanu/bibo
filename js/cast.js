// Các nhân vật Bô biến thành được: cùng khung, cùng mắt miệng với Bô nên mọi nét mặt, cử động và trò chơi dùng chung.
// Tự vẽ hết, không vẽ lại nhân vật có bản quyền. Tên, giá nằm ở "cast" trong extra-data.js.
// back: sau lưng; behind: sau đầu; head: đầu; hair: tóc; hat: mũ (nhường chỗ khi bé đội cho Bô mũ mua ở chợ), hatBack: phần mũ sau đầu;
// body: thân; scarf: phần màu đỏ đổi theo màu khăn bé chọn cho Bô; ear: chỗ cọ tai khi tắm (%); lid: màu mí mắt khi buồn ngủ.
(function (root) {
  const { shade } = root.UI, INK = "#1B2347", GOLD = "#FFC61A", GOLD_D = "#D99A12";
  const both = d => d + `<g transform="matrix(-1 0 0 1 240 0)">${d}</g>`;
  const SKULL = "M120 28c44 0 66 26 66 66 0 48-26 78-66 78s-66-30-66-78c0-40 22-66 66-66z";
  const star = (x, y, r, c = GOLD, edge = "#fff", w = 3) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .46 : r; d += `${i ? "L" : "M"}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; } return `<path d="${d}z" fill="${c}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`; };
  const heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-16-3-9-13-3-10-1-9 0-7 0-6 0-7 1-9 3-10 9-13 16-3 0 9z" fill="${c}"/>`;

  // Đầu người: tai, da, mũi. brow: lông mày.
  const face = (skin, brow) => both(`<circle cx="53" cy="102" r="14" fill="${shade(skin, -.1)}"/><circle cx="54" cy="103" r="7" fill="${shade(skin, -.22)}"/>`) + `<path d="${SKULL}" fill="${skin}"/>`
    + both(`<path d="M74 66q12-8 25-3" fill="none" stroke="${brow}" stroke-width="6" stroke-linecap="round"/>`) + `<path d="M113 121q7 7 14 0" fill="none" stroke="${shade(skin, -.3)}" stroke-width="5" stroke-linecap="round"/>`;
  const SHORT = c => `<path d="M50 96C40 44 76 12 122 12c48 0 78 34 68 84-5-20-12-32-24-41-24 9-60 9-88 0-13 9-22 21-28 41z" fill="${c}"/>`;
  const LONG = c => `<path d="M48 84C38 26 84 6 120 6s82 20 72 78c4 36 14 66 4 96-34 16-118 16-152 0-10-30 0-60 4-96z" fill="${c}"/>`;
  const FRINGE = c => `<path d="M50 96C44 44 80 14 120 14s76 30 70 82c-16-8-28-22-34-38-22 20-62 30-106 38z" fill="${c}"/>`;
  // Thân người ngồi: áo, tay, quần, giày.
  const suit = ({ top, sleeve = top, hand, legs = top, shoe, chest = "" }) =>
    `<path d="M62 244c-10-54 14-92 58-92s68 38 58 92z" fill="${top}"/>${chest}`
    + both(`<path d="M66 244c-4-20 4-32 18-32s20 12 17 32z" fill="${shade(legs, -.12)}"/><path d="M61 235c0-6 6-9 12-9h20c6 0 10 4 10 9v9H61z" fill="${shoe}"/>`)
    + both(`<path d="M80 172C62 180 56 192 60 206" fill="none" stroke="${shade(sleeve, -.12)}" stroke-width="23" stroke-linecap="round"/><circle cx="63" cy="214" r="13" fill="${hand}"/>`);
  const cape = (c, fold = shade(c, -.2)) => `<path d="M84 160C56 176 34 206 18 244h204c-16-38-38-68-66-84z" fill="${c}"/><path d="M84 160c-14 24-24 54-28 84M156 160c14 24 24 54 28 84" fill="none" stroke="${fold}" stroke-width="5" stroke-linecap="round"/>`;
  const collar = c => `<path d="M80 163c26 16 54 16 80 0l5 12c-28 19-62 19-90 0z" fill="${c}"/>`;
  const mask = c => `<path d="M50 86C52 62 94 58 120 75c26-17 68-13 70 11 2 28-30 35-50 21q-20-12-40 0c-20 14-52 7-50-21z" fill="${c}"/><ellipse cx="88" cy="88" rx="19" ry="20" fill="#fff"/><ellipse cx="152" cy="88" rx="19" ry="20" fill="#fff"/>`;
  const belt = (c, buckle = GOLD) => `<path d="M60 214q60 16 120 0l1 13q-61 15-122 0z" fill="${c}"/><rect x="108" y="217" width="24" height="17" rx="5" fill="${buckle}"/>`;
  const PEACH = "#FFD9B8", TAN = "#F2BE92", BROWN = "#C98B5E";

  root.UI.CAST = {
    // Chó cảnh sát: giống chó chăn cừu tai vểnh, đội mũ kê-pi
    chief: { ear: [23, 14], lid: "#5A443B",
      back: '<path d="M166 236c36 6 56-22 42-54" fill="none" stroke="#5A443B" stroke-width="18" stroke-linecap="round"/>',
      head: both('<path d="M54 82C34 56 32 22 44-6c26 8 46 28 56 52z" fill="#5A443B"/><path d="M62 58C52 40 50 24 53 10c13 7 22 17 28 30z" fill="#E9A98F"/>') + `<path d="${SKULL}" fill="#CF9150"/>`
        + '<path d="M54 90c0-38 24-62 66-62s66 24 66 62c-10 8-22 10-32 6-14-6-20-18-34-18s-20 12-34 18c-10 4-22 2-32-6z" fill="#5A443B"/>' + both('<ellipse cx="88" cy="89" rx="19" ry="21" fill="#E3AE71"/>')
        + '<path d="M120 108c30 0 42 16 42 36s-16 27-42 27-42-7-42-27 12-36 42-36z" fill="#F8E3C4"/><ellipse cx="120" cy="127" rx="15" ry="10.5" fill="#2E2624"/><ellipse cx="115" cy="124" rx="4.5" ry="2.8" fill="#fff" opacity=".6"/>',
      hat: `<path d="M46 34C50-8 84-22 120-22S190-8 194 34c-4 10-10 14-18 17-34-10-78-10-112 0-8-3-14-7-18-17z" fill="#2F5BD8"/><path d="M58 40c34-14 90-14 124 0l-4 15c-32-11-84-11-116 0z" fill="#1E3A94"/><path d="M62 53c32-12 84-12 116 0 4 8 0 15-6 17-30-11-74-11-104 0-6-2-10-9-6-17z" fill="${INK}"/><path d="M82 56q38-9 76 0" fill="none" stroke="#4A568C" stroke-width="4" stroke-linecap="round"/>` + star(120, 12, 19),
      body: suit({ top: "#2F5BD8", hand: "#F8E3C4", legs: "#1E3A94", shoe: "#5A443B", chest: '<path d="M96 160l24 22 24-22 6 8-22 26h-16l-22-26z" fill="#fff"/><path d="M113 182h14l5 34-12 10-12-10z" fill="#E8353F"/>' + belt(INK) + star(152, 196, 14, GOLD, GOLD_D, 2.5) }) },

    hero: { scarf: true, ear: [22, 41], lid: "#E8353F", back: cape("#E8353F", "#C4222F"),
      head: face(PEACH, "#4A2E22") + mask("#E8353F"),
      hair: '<path d="M50 90C42 44 74 10 118 10c22 0 34 6 40 14 18 6 38 28 32 66-6-16-12-24-22-30-30 8-46-2-58-16 0 12-6 22-18 26-20-2-34 12-42 30z" fill="#4A2E22"/><path d="M120 14c22-12 38 4 26 18-6 6-14 4-14-2" fill="none" stroke="#4A2E22" stroke-width="9" stroke-linecap="round"/>',
      body: suit({ top: "#2F6BFF", hand: "#E8353F", shoe: "#E8353F", chest: belt("#E8353F") + '<path d="M93 178h54l7 14-34 32-34-32z" fill="#FFC61A"/><path d="M126 182l-19 21h11l-5 16 20-22h-11z" fill="#E8353F"/>' }) + collar("#C4222F") },

    nova: { ear: [22, 41], lid: "#8A3FFC", back: cape("#FF5FA2"), behind: LONG("#7A3B1E"),
      head: face(TAN, "#7A3B1E") + mask("#8A3FFC"), hair: FRINGE("#7A3B1E") + '<path d="M58 60C74 26 166 26 182 60l-7 9C156 42 84 42 65 69z" fill="#FFC61A"/>' + star(120, 40, 15, "#FF5FA2"),
      body: suit({ top: "#8A3FFC", hand: "#FFC61A", legs: "#8A3FFC", shoe: "#FF5FA2", chest: belt("#FFC61A", "#FF5FA2") + star(120, 196, 21) }) + collar("#FF5FA2") },

    // Cảnh sát trưởng miền Tây
    sheriff: { scarf: true, ear: [22, 41], lid: PEACH,
      head: face(PEACH, "#B5521F") + '<g fill="#E08E5A"><circle cx="62" cy="122" r="3"/><circle cx="72" cy="126" r="3"/><circle cx="178" cy="122" r="3"/><circle cx="168" cy="126" r="3"/></g>', hair: SHORT("#B5521F"),
      hat: `<path d="M68 46C60-2 78-34 102-32c9 1 11 9 18 9s9-8 18-9c24-2 42 30 34 78-32 14-72 14-104 0z" fill="#A5673A"/><path d="M67 30c34 13 72 13 106 0l0 17c-34 14-72 14-106 0z" fill="#6B3E20"/><path d="M12 38c30 14 66 20 108 20s78-6 108-20c4 16-10 30-34 37-46 11-102 11-148 0C22 68 8 54 12 38z" fill="#8A5230"/>` + star(120, 34, 17),
      body: suit({ top: "#F4E2B8", hand: PEACH, legs: "#3F6FB5", shoe: "#6B3E20", chest: '<path d="M62 244c-9-50 10-84 38-91 2 30 0 62-6 91zM178 244c9-50-10-84-38-91-2 30 0 62 6 91z" fill="#8A5230"/>' + belt("#6B3E20") + star(84, 196, 15, GOLD, GOLD_D, 2.5) }) + '<path d="M78 162c26 16 58 16 84 0l3 10-34 14-11 18-11-18-34-14z" fill="#E8353F"/>' },

    fire: { ear: [22, 41], lid: BROWN,
      head: face(BROWN, "#33211B"), hair: SHORT("#33211B"),
      hat: '<path d="M52 56C46 4 82-24 120-24s74 28 68 80z" fill="#E8353F"/><path d="M112-24h16v78h-16z" fill="#C4222F"/><path d="M28 58c30-16 154-16 184 0 6 12-2 20-12 19-46-12-114-12-160 0-10 1-18-7-12-19z" fill="#C4222F"/><path d="M98 6q22-14 44 0v24q-6 16-22 22-16-6-22-22z" fill="#FFC61A"/><path d="M121 10c12 10 14 18 10 26-2 5-7 8-11 8s-10-3-11-9c-1-7 4-9 6-15 4 2 5 5 5 8 3-5 3-11 1-18z" fill="#E8353F"/>',
      body: suit({ top: "#F0A92B", hand: "#3A4468", legs: "#F0A92B", shoe: INK, chest: '<path d="M60 206q60 16 120 0l1 12q-61 16-122 0z" fill="#F4F7FB"/><path d="M114 164h12v80h-12z" fill="#3A4468"/><path d="M64 184q16 5 34 7v9q-20-2-36-7zM176 184q-16 5-34 7v9q20-2 36-7z" fill="#F4F7FB"/>' }) + collar("#3A4468") },

    astro: { ear: [22, 41], lid: PEACH,
      hatBack: '<circle cx="120" cy="92" r="97" fill="#DDE6F4"/><circle cx="120" cy="92" r="86" fill="#5B6FA8"/>' + both('<rect x="14" y="74" width="20" height="40" rx="9" fill="#FF7A2F"/>'),
      head: face(PEACH, "#2B2F45"), hair: SHORT("#2B2F45"),
      hat: '<circle cx="120" cy="92" r="86" fill="#BFE8FF" opacity=".2"/><path d="M56 62C66 38 86 22 108 17" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><circle cx="50" cy="82" r="5" fill="#fff" opacity=".85"/>',
      body: suit({ top: "#F1F5FC", sleeve: "#F1F5FC", hand: "#FF7A2F", legs: "#DDE6F4", shoe: "#FF7A2F", chest: '<rect x="88" y="186" width="64" height="36" rx="9" fill="#C6D3E8"/><circle cx="102" cy="204" r="7" fill="#E8353F"/><circle cx="120" cy="204" r="7" fill="#FFC61A"/><circle cx="138" cy="204" r="7" fill="#1FA35B"/>' }) + collar("#FF7A2F") },

    princess: { ear: [22, 41], lid: PEACH, behind: LONG("#F2B233"),
      head: face(PEACH, "#F2B233"), hair: FRINGE("#F2B233"),
      hat: '<path d="M80 34l-10-46 27 22 23-38 23 38 27-22-10 46q-40 14-80 0z" fill="#FFD533" stroke="#D99A12" stroke-width="3" stroke-linejoin="round"/><circle cx="120" cy="18" r="8" fill="#FF5FA2"/><circle cx="95" cy="23" r="5.5" fill="#52D3E6"/><circle cx="145" cy="23" r="5.5" fill="#52D3E6"/><circle cx="120" cy="-28" r="6" fill="#FF5FA2"/>',
      body: `<path d="M44 244c4-42 26-90 76-90s72 48 76 90z" fill="#FF93BC"/><path d="M44 244c1-8 3-16 6-24q12 12 23 0 12 14 24 0 11 14 23 0 12 14 23 0 12 14 24 0 11 12 23 0c3 8 5 16 6 24z" fill="#FFC9DE"/>` + both(`<path d="M76 184C62 188 58 196 62 206" fill="none" stroke="${PEACH}" stroke-width="16" stroke-linecap="round"/><circle cx="65" cy="211" r="12" fill="${PEACH}"/><ellipse cx="78" cy="176" rx="20" ry="17" fill="#FF6FA5"/>`) + '<path d="M84 212q36 12 72 0v10q-36 12-72 0z" fill="#FF6FA5"/>' + heart(120, 192, 1.5, "#FF5FA2") + '<path d="M84 166c24 14 48 14 72 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray=".1 11"/>' },

    pirate: { ear: [22, 41], lid: TAN,
      head: face(TAN, INK) + '<circle cx="50" cy="120" r="7" fill="none" stroke="#FFC61A" stroke-width="4"/>', hair: '<path d="M50 92C46 48 78 22 120 22s74 26 70 70c-6-12-12-18-20-22-32-12-68-12-100 0-8 4-14 10-20 22z" fill="#E8353F"/><path d="M186 84c16 2 26 12 30 26-12 0-20-2-26-8 0 12-4 20-10 26-6-14-4-32 6-44z" fill="#C4222F"/>',
      hat: `<path d="M18 50C40 10 78-30 120-30s80 40 102 80c-14 14-34 18-50 12-32-12-72-12-104 0-16 6-36 2-50-12z" fill="#2B3350"/><path d="M18 50c14 14 34 18 50 12 32-12 72-12 104 0 16 6 36 2 50-12" fill="none" stroke="#FFC61A" stroke-width="7" stroke-linecap="round"/><path d="M120-12c16 0 24 10 24 22 0 8-4 13-9 15v9h-30v-9c-5-2-9-7-9-15 0-12 8-22 24-22z" fill="#fff"/><circle cx="111" cy="12" r="5.5" fill="#2B3350"/><circle cx="129" cy="12" r="5.5" fill="#2B3350"/>`,
      body: suit({ top: "#fff", sleeve: "#fff", hand: TAN, legs: "#2B3350", shoe: "#6B3E20", chest: '<g fill="none" stroke="#E8353F" stroke-width="9"><path d="M70 184q50 16 100 0M63 202q57 16 114 0M60 220q60 16 120 0"/></g><path d="M61 244c-9-50 9-84 35-91 2 32-2 62-10 91zM179 244c9-50-9-84-35-91-2 32 2 62 10 91z" fill="#2B3350"/>' }) },

    ninja: { ear: [22, 41], lid: PEACH, behind: '<path d="M176 52c24-14 44-10 58 2-14 4-26 6-36 14 14 2 24 10 28 22-20 0-40-8-52-22z" fill="#C4222F"/>',
      head: `<path d="M120 18c50 0 76 30 76 76 0 52-30 86-76 86S44 146 44 94c0-46 26-76 76-76z" fill="#33406E"/><path d="M120 62c38 0 58 10 58 36 0 42-22 70-58 70s-58-28-58-70c0-26 20-36 58-36z" fill="${PEACH}"/>` + both(`<path d="M75 69q12-6 24-1" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`) + `<path d="M113 121q7 7 14 0" fill="none" stroke="${shade(PEACH, -.3)}" stroke-width="5" stroke-linecap="round"/>`,
      hair: '<path d="M48 66C70 36 170 36 192 66l-4 14C164 54 76 54 52 80z" fill="#E8353F"/>' + star(120, 53, 13, "#F1F5FC", "#A9B6D6", 2),
      body: suit({ top: "#33406E", hand: "#26305A", shoe: "#26305A", chest: '<path d="M88 160l44 50-12 14-50-46zM152 160l-44 50 12 14 50-46z" fill="#26305A"/><path d="M60 212q60 16 120 0l1 14q-61 16-122 0z" fill="#E8353F"/><path d="M134 222l20 4-6 22h-14z" fill="#C4222F"/>' }) },

    doctor: { ear: [22, 41], lid: PEACH, behind: '<circle cx="120" cy="2" r="30" fill="#5B3A2A"/>' + both('<path d="M52 70c-14 24-14 50-4 66 14 0 20-14 20-30z" fill="#5B3A2A"/>'),
      head: face(PEACH, "#5B3A2A"), hair: FRINGE("#5B3A2A"),
      hat: '<path d="M54 58C76 32 164 32 186 58l-5 11C158 46 82 46 59 69z" fill="#1FA39A"/><circle cx="120" cy="42" r="20" fill="#C6D3E8"/><circle cx="120" cy="42" r="14" fill="#F1F5FC"/><path d="M112 36l8-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
      body: suit({ top: "#F7FAFE", sleeve: "#F7FAFE", hand: PEACH, legs: "#7FD3CC", shoe: "#1FA39A", chest: '<path d="M94 156l26 34 26-34-26-6z" fill="#7FD3CC"/><path d="M94 156l26 36v52M146 156l-26 36" fill="none" stroke="#C6D3E8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' + heart(152, 206, 1.05, "#E8353F") }) + '<path d="M88 160c-6 30 4 44 16 48M152 160c4 14 2 26-4 34" fill="none" stroke="#3A4468" stroke-width="5" stroke-linecap="round"/><circle cx="106" cy="212" r="9" fill="#C6D3E8" stroke="#3A4468" stroke-width="4"/>' },

    robot: { ear: [15, 39], lid: "#D9ECFF",
      head: both('<rect x="26" y="78" width="26" height="40" rx="10" fill="#FF7A2F"/>') + '<path d="M120 28V2" stroke="#7E8FB5" stroke-width="8"/><circle cx="120" cy="-6" r="13" fill="#E8353F"/><circle cx="116" cy="-10" r="4" fill="#fff" opacity=".8"/><rect x="44" y="24" width="152" height="148" rx="40" fill="#9FB1D3"/><rect x="58" y="44" width="124" height="118" rx="30" fill="#D9ECFF"/><path d="M76 34h88" stroke="#C6D3E8" stroke-width="7" stroke-linecap="round"/>',
      body: suit({ top: "#9FB1D3", sleeve: "#7E8FB5", hand: "#FF7A2F", legs: "#7E8FB5", shoe: "#FF7A2F", chest: '<rect x="84" y="178" width="72" height="46" rx="12" fill="#3A4468"/>' + heart(104, 201, 1.3, "#FF5E6C") + '<path d="M126 192h20M126 202h20M126 212h12" stroke="#7FE3FF" stroke-width="6" stroke-linecap="round"/>' }) },

    dino: { ear: [20, 42], lid: "#35B6A6", back: '<path d="M164 244c40 6 70-10 72-46-16 16-34 20-52 14z" fill="#2B9A8C"/>', behind: both('<path d="M64 62l-28-8 12 28-26 6 22 20-18 18 34 6z" fill="#FF9A3D"/>') + '<path d="M84 40L74 4l28 18 18-34 18 34 28-18-10 36z" fill="#FF9A3D"/>',
      head: `<path d="${SKULL}" fill="#35B6A6"/><g fill="#2B9A8C"><path d="M104 32h32l-6 20q-10 6-20 0zM56 78l16 6-1 10-17 0zM184 78l-16 6 1 10 17 0z"/></g><path d="M120 110c36 0 54 12 54 34 0 20-24 28-54 28s-54-8-54-28c0-22 18-34 54-34z" fill="#C9F4E4"/><ellipse cx="106" cy="126" rx="5" ry="4" fill="#2B9A8C"/><ellipse cx="134" cy="126" rx="5" ry="4" fill="#2B9A8C"/><path d="M84 150l6 11 7-9zM156 150l-6 11-7-9z" fill="#fff"/>`,
      body: '<path d="M62 244c-10-54 14-92 58-92s68 38 58 92z" fill="#35B6A6"/><path d="M86 244c-4-40 8-66 34-66s38 26 34 66z" fill="#FFE9A8"/><path d="M92 204h56M89 222h62" stroke="#F2CE72" stroke-width="5" stroke-linecap="round"/>' + both('<path d="M66 244c-4-20 4-32 18-32s20 12 17 32z" fill="#2B9A8C"/><path d="M66 244l6-10 7 8 6-8 7 8 6-8 4 10z" fill="#fff"/><path d="M78 184c-10 2-16 8-14 16" fill="none" stroke="#2B9A8C" stroke-width="16" stroke-linecap="round"/>') },
  };
})(window);
