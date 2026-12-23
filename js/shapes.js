// Nét chữ để tô và tranh để tô màu, tất cả tự vẽ bằng đường SVG.
(function (root) {
  // Mỗi chữ là danh sách nét theo đúng thứ tự viết, trong khung 100 x 150 (dòng kẻ ở 110).
  const BOWL = "M78 62C66 42 20 44 20 80C20 116 66 118 78 96";
  const UPPER = {
    A: ["M50 10L14 110", "M50 10L86 110", "M28 74H72"], B: ["M22 10V110", "M22 10H48C84 10 84 56 48 56H22", "M22 56H52C92 56 92 110 52 110H22"],
    C: ["M84 30C70 4 16 2 16 60C16 118 70 116 84 90"], D: ["M22 10V110", "M22 10H42C100 10 100 110 42 110H22"],
    E: ["M24 10V110", "M24 10H80", "M24 60H70", "M24 110H80"], F: ["M24 10V110", "M24 10H80", "M24 60H70"],
    G: ["M84 30C70 4 16 2 16 60C16 118 84 122 84 66H56"], H: ["M20 10V110", "M80 10V110", "M20 60H80"],
    I: ["M50 10V110", "M30 10H70", "M30 110H70"], J: ["M66 10V82C66 118 24 118 22 86"],
    K: ["M24 10V110", "M80 10L24 64", "M42 48L82 110"], L: ["M26 10V110H80"],
    M: ["M16 10V110", "M16 10L50 74L84 10V110"], N: ["M20 10V110", "M20 10L80 110V10"],
    O: ["M50 10C4 10 4 110 50 110C96 110 96 10 50 10"], P: ["M24 10V110", "M24 10H50C90 10 90 62 50 62H24"],
    Q: ["M50 10C4 10 4 110 50 110C96 110 96 10 50 10", "M58 82L88 116"], R: ["M24 10V110", "M24 10H50C90 10 90 62 50 62H24", "M48 62L82 110"],
    S: ["M80 28C70 2 22 4 22 34C22 64 82 52 82 84C82 118 26 118 18 88"], T: ["M50 10V110", "M14 10H86"],
    U: ["M18 10V72C18 122 82 122 82 72V10"], V: ["M14 10L50 110L86 10"], W: ["M10 10L30 110L50 30L70 110L90 10"],
    X: ["M18 10L82 110", "M82 10L18 110"], Y: ["M16 10L50 60", "M84 10L50 60V110"], Z: ["M18 10H82L18 110H82"],
  };
  const LOWER = {
    a: [BOWL, "M78 48V110"], b: ["M24 10V110", "M24 64C36 42 82 44 82 80C82 116 36 118 24 96"],
    c: ["M78 60C64 42 20 44 20 80C20 116 64 118 78 100"], d: [BOWL, "M78 10V110"],
    e: ["M20 80H80C80 36 20 36 20 80C20 118 66 120 78 98"], f: ["M74 20C62 4 44 10 44 32V110", "M24 50H66"],
    g: [BOWL, "M78 48V116C78 148 30 148 24 126"], h: ["M24 10V110", "M24 70C36 42 76 42 76 72V110"],
    i: ["M50 50V110", "M50 20V28"], j: ["M58 50V118C58 146 30 146 24 130", "M58 20V28"],
    k: ["M26 10V110", "M74 50L26 86", "M44 74L78 110"], l: ["M50 10V110"],
    m: ["M14 50V110", "M14 66C20 44 50 42 50 68V110", "M50 68C56 44 86 42 86 68V110"], n: ["M24 50V110", "M24 70C36 42 76 42 76 72V110"],
    o: ["M50 48C8 48 8 112 50 112C92 112 92 48 50 48"], p: ["M24 50V144", "M24 64C36 42 82 44 82 80C82 116 36 118 24 96"],
    q: [BOWL, "M78 50V144"], r: ["M30 50V110", "M30 72C36 50 56 44 74 54"],
    s: ["M74 60C64 42 26 46 28 64C30 82 76 76 76 94C76 116 32 116 22 100"], t: ["M48 22V92C48 112 64 114 74 104", "M26 50H70"],
    u: ["M22 50V84C22 118 66 116 78 90", "M78 50V110"], v: ["M20 50L50 110L80 50"], w: ["M12 50L31 110L50 62L69 110L88 50"],
    x: ["M24 50L76 110", "M76 50L24 110"], y: ["M22 50L50 106", "M80 50L42 144"], z: ["M24 50H76L24 110H76"],
  };

  // Đồ vật để tô, mỗi thứ trong khung 100 x 100. class="f" là phần đổi màu, "w" là phần luôn trắng, "k" là phần đen.
  const F = d => `<path class="f" d="${d}"/>`, W = d => `<path class="w" d="${d}"/>`, LINE = d => `<path class="n" d="${d}"/>`;
  const wheel = (x, y, r = 10) => `<circle class="k" cx="${x}" cy="${y}" r="${r}"/><circle class="w" cx="${x}" cy="${y}" r="${r * .4}"/>`;
  const THINGS = {
    "nature-sun": LINE("M50 4V16M50 84V96M4 50H16M84 50H96M17 17l9 9M74 74l9 9M83 17l-9 9M26 74l-9 9") + '<circle class="f" cx="50" cy="50" r="26"/>',
    "nature-cloud": F("M26 74C4 74 4 46 24 46C24 24 56 18 62 38C82 30 98 54 84 66C86 72 80 74 74 74Z"),
    "nature-tree": '<path class="wood" d="M43 64H57V96H43Z"/>' + F("M50 6C72 6 78 22 74 32C92 36 90 68 66 68H34C10 68 8 36 26 32C22 22 28 6 50 6Z"),
    "nature-flower": '<path class="stem" d="M50 52V96M50 84C62 84 70 78 72 68"/>' + [[50, 16], [70, 30], [62, 53], [38, 53], [30, 30]].map(([x, y]) => `<circle class="f" cx="${x}" cy="${y}" r="13"/>`).join("") + '<circle class="w" cx="50" cy="37" r="10"/>',
    "nature-star": F("M50 6L62 36L94 38L69 58L78 90L50 72L22 90L31 58L6 38L38 36Z") + '<circle class="k" cx="43" cy="50" r="3"/><circle class="k" cx="57" cy="50" r="3"/>' + LINE("M44 59C48 63 52 63 56 59"),
    "nature-leaf": F("M12 88C4 40 36 10 90 10C92 62 62 96 12 88Z") + LINE("M12 88C34 66 52 46 70 30M34 66H56M48 52V34"),
    "vehicles-car": F("M6 72V56C6 50 14 48 22 47L34 28H66L80 47C92 48 96 52 96 60V72Z") + W("M40 35H49V47H32ZM55 35H63L72 47H55Z") + wheel(28, 73) + wheel(74, 73),
    "vehicles-bus": F("M6 24C6 18 10 16 16 16H84C92 16 94 22 94 28V74H6Z") + W("M14 26H34V44H14ZM40 26H60V44H40ZM66 26H86V44H66Z") + wheel(27, 75) + wheel(73, 75),
    "vehicles-truck": F("M4 22H58V72H4ZM62 38H78L95 54V72H62Z") + W("M69 44H76L86 54H69Z") + wheel(22, 74) + wheel(78, 74),
    "vehicles-plane": F("M6 52C6 44 20 42 30 42H76L90 20H98L94 58C92 62 88 62 80 62H24C12 62 6 58 6 52Z") + F("M38 54H60L78 84H66Z") + '<circle class="w" cx="30" cy="51" r="4"/><circle class="w" cx="44" cy="51" r="4"/><circle class="w" cx="70" cy="51" r="4"/>',
    "vehicles-boat": LINE("M50 8V66") + W("M55 14L82 58H55ZM45 22V58H20Z") + F("M8 66H92L78 90H22Z"),
    "animals-fish": F("M8 50C24 22 58 22 72 46L92 28V72L72 54C58 78 24 78 8 50Z") + '<circle class="k" cx="26" cy="46" r="4"/>' + LINE("M42 36C48 46 48 54 42 64"),
    "toys-ball": '<circle class="f" cx="50" cy="50" r="40"/>' + LINE("M12 42C40 52 60 52 88 42M50 10C36 38 36 62 50 90"),
    "toys-kite": F("M50 4L82 38L50 74L18 38Z") + LINE("M50 4V74M18 38H82M50 74C62 80 38 88 52 97"),
    "toys-balloon": LINE("M50 74C58 82 42 88 50 97") + F("M50 4C84 4 84 50 50 70C16 50 16 4 50 4ZM44 76L50 69L56 76Z"),
    "toys-book": F("M14 14H86V86H22C16 86 14 82 14 78Z") + W("M30 28H70V46H30Z") + LINE("M14 78C14 72 18 70 22 70H86"),
    "toys-drum": F("M12 34V74C12 92 88 92 88 74V34Z") + '<ellipse class="w" cx="50" cy="34" rx="38" ry="14"/>' + LINE("M12 48L30 82L46 52L58 86L72 50L88 72"),
    "food-cake": F("M12 52H88V84C88 90 12 90 12 84Z") + W("M12 52C12 38 88 38 88 52C88 64 76 64 75 55C74 68 58 68 57 56C56 66 42 66 41 55C40 68 26 66 25 55C24 62 12 64 12 52Z") + LINE("M50 40V22") + '<path class="flame" d="M50 6C58 16 56 22 50 22C44 22 42 16 50 6Z"/>',
    "food-candy": F("M32 42L8 28V72L32 58ZM68 42L92 28V72L68 58Z") + '<circle class="f" cx="50" cy="50" r="23"/>' + LINE("M36 40C48 40 56 52 50 70M50 28C60 34 66 46 64 62"),
    "clothes-hat": F("M24 64C22 16 78 16 76 64Z") + W("M24 54H76V65H24Z") + F("M4 64H96C94 80 6 80 4 64Z"),
    "clothes-shirt": F("M34 14C40 24 60 24 66 14L94 30L84 50L74 44V88H26V44L16 50L6 30Z") + '<circle class="k" cx="50" cy="40" r="2.5"/><circle class="k" cx="50" cy="55" r="2.5"/><circle class="k" cx="50" cy="70" r="2.5"/>',
    "clothes-pants": F("M26 10H74L82 92H56L50 40L44 92H18Z") + LINE("M25 22H75"),
    "clothes-dress": F("M34 8L42 24H58L66 8L72 14L62 44L90 88C70 96 30 96 10 88L38 44L28 14Z") + LINE("M38 44H62"),
    "clothes-shoe": F("M8 34C18 42 30 40 36 32L60 56C74 60 92 60 92 78H8Z") + W("M6 78H94V88H6Z") + LINE("M46 54L54 46M54 62L62 54"),
    "clothes-socks": F("M30 8H60V50L84 66C94 76 84 94 68 90C52 86 30 72 30 56Z") + LINE("M30 22H60"),
    "clothes-bag": LINE("M34 36C34 6 66 6 66 36") + F("M12 36H88L82 92H18Z") + W("M38 54H62V70H38Z"),
  };
  // Tranh: nền rồi tới [đồ vật, x, y, cỡ]. Khung 500 x 440.
  const hill = (y, c) => `<path d="M-10 ${y}C120 ${y - 34} 260 ${y + 22} 510 ${y - 18}V450H-10Z" fill="${c}"/>`;
  const SCENES = [
    { sky: "#e3f5ff", back: hill(300, "#dff0c8"), things: [["nature-sun", 20, 14, 1.15], ["nature-cloud", 300, 6, 1.6], ["nature-tree", 20, 150, 2], ["vehicles-car", 200, 236, 1.75], ["nature-flower", 394, 210, 1.05], ["toys-ball", 392, 326, 1]] },
    { sky: "#e9f7ff", back: hill(230, "#cfeef5") + hill(372, "#fbeecb"), things: [["toys-kite", 24, 14, 1.4], ["nature-cloud", 184, 4, 1.3], ["vehicles-boat", 280, 78, 2], ["animals-fish", 40, 220, 1.5], ["nature-star", 70, 346, .9], ["clothes-hat", 330, 326, 1.15]] },
    { sky: "#fff0f5", back: '<path d="M-10 318H510V450H-10Z" fill="#f3dfc8"/>', things: [["toys-balloon", 30, 10, 1.6], ["toys-kite", 330, 14, 1.45], ["food-cake", 168, 150, 1.75], ["toys-drum", 18, 262, 1.5], ["toys-book", 352, 204, 1.2], ["food-candy", 250, 338, 1]] },
    { sky: "#eef3ff", back: '<path d="M-10 300H510V450H-10Z" fill="#dcdfe8"/><path d="M10 376H90M150 376H230M290 376H370M430 376H500" stroke="#fff" stroke-width="10"/>', things: [["vehicles-plane", 30, 6, 1.7], ["nature-sun", 370, 14, 1.15], ["nature-tree", 332, 132, 1.65], ["vehicles-bus", 12, 162, 1.9], ["nature-flower", 230, 184, 1.1], ["vehicles-truck", 270, 286, 1.6]] },
    { sky: "#fdf6e3", back: '<path d="M0 20H500" stroke="#c98d5a" stroke-width="12"/><path d="M-10 340H510V450H-10Z" fill="#f0dcc0"/>', things: [["clothes-shirt", 14, 20, 1.6], ["clothes-dress", 182, 20, 1.7], ["clothes-pants", 352, 20, 1.5], ["clothes-hat", 14, 226, 1.35], ["clothes-bag", 182, 214, 1.4], ["clothes-shoe", 344, 226, 1.4]] },
    { sky: "#e8f8ec", back: hill(310, "#d7ecc0"), things: [["nature-leaf", 24, 16, 1.4], ["toys-balloon", 200, 4, 1.45], ["nature-cloud", 344, 16, 1.4], ["clothes-socks", 40, 226, 1.45], ["food-cake", 196, 196, 1.45], ["vehicles-car", 340, 270, 1.4]] },
  ];
  root.Shapes = { UPPER, LOWER, THINGS, SCENES };
})(window);
