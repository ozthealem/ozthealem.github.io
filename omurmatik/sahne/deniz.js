// Ömürmatik v3.54: yükselen sular. Ana betikten önce yüklenir; aileSahnesi() ve aileKare() kullanır.
// Su verisi gerçek: dünya ortalaması, 1995-2014'e göre cm. 1993-2023 uydu ölçümü (NASA, toplam 11,1 cm), 2050 ve sonrası IPCC AR6 Tablo 9.9,
// SSP5-8.5 (çok yüksek salım) medyanı. 1978 ve ara yıllar [hesap]. Rıhtım yüksekliği (bugünkü sudan 13 cm) ve tekneler oyunun varsayımı.
const DENIZ = {
  seviye: [[1978, -6.1], [1993, -2.9], [2005, 0], [2023, 8.2], [2050, 23], [2090, 63], [2100, 77], [2150, 132]],
  rihtim: 13, gorun: 2041, torba: 2050, tekne: 2065, iskele: 2085, yuzen: 2095,
  cmBirim: .115,   // sahnede 1 cm kaç birim (yetişkin 20,2 birim = 175 cm)
};
function denizSeviye(y) {
  const L = DENIZ.seviye; let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++;
  const [a, b] = [L[i], L[i + 1]]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
}
const denizFark = (y, bas = 2026) => denizSeviye(y) - denizSeviye(bas);          // cm
const denizY = y => 63.5 + (DENIZ.rihtim - denizFark(y)) * DENIZ.cmBirim;        // su yüzünün sahnedeki yeri
const denizde = y => y >= DENIZ.tekne;                                           // taşıtlar suya indi mi

// Arka parçalar (yürüyenlerin arkasında, zeminle kayar): rıhtım duvarı, kum torbası, iskele, yüzen evler. Karo 278 birim, iki kez çizilir.
function denizArka(y) {
  if (y < DENIZ.gorun) return "";   // su 2040'tan sonra sahneye girer
  const W = 278, su = denizY(y); let s = "";
  s += `<rect x="0" y="64.6" width="${W}" height="5.4" fill="#a39a84"/><path d="M0 64.6 H${W}" stroke="#5d5644" stroke-width=".8"/>`;
  for (let x = 6.95; x < W; x += 13.9) s += `<path d="M${x.toFixed(2)} 65 V70" stroke="#7b725d" stroke-width=".5"/>`;
  if (y >= DENIZ.torba && y < DENIZ.iskele) {
    const torba = (x, t) => `<rect x="${x}" y="${t}" width="6.4" height="2.9" rx="1.3" fill="#d2b988" stroke="#6f5a36" stroke-width=".5"/><path d="M${x + 1.6} ${t + .5} V${t + 2.4}" stroke="#a88d5a" stroke-width=".4"/>`;
    for (const x of [8, 92, 178, 236]) s += [0, 6.2, 12.4, 18.6].map(d => torba(x + d, 60.8)).join("") + [3.1, 9.3, 15.5].map(d => torba(x + d, 58.2)).join("") + [6.2, 12.4].map(d => torba(x + d, 55.6)).join("");
  }
  if (y >= DENIZ.iskele) {
    const d = su - 3.6;
    for (let x = 5; x < W; x += 19.86) s += `<rect x="${x.toFixed(1)}" y="${(d - 3).toFixed(1)}" width="2" height="${(73 - d).toFixed(1)}" rx=".6" fill="#6b4d2a" stroke="#3a2a18" stroke-width=".4"/>`;
    s += `<rect x="0" y="${d.toFixed(1)}" width="${W}" height="1.9" fill="#b58a52"/><path d="M0 ${d.toFixed(1)} H${W} M0 ${(d + 1.9).toFixed(1)} H${W}" stroke="#5a3f20" stroke-width=".5"/>`;
  }
  if (y >= DENIZ.yuzen) {
    const ev = (x, duvar, cati) => `<g transform="translate(${x} ${(su + .6).toFixed(1)})" stroke="#1e1a14" stroke-width=".6" stroke-linejoin="round"><path d="M0 -3 H34 L32 1.5 H2 Z" fill="#8a6a3a"/><rect x="4" y="-15" width="24" height="12" fill="${duvar}"/><path d="M1.5 -15 L16 -22 L30.5 -15 Z" fill="${cati}"/><rect x="8" y="-11.5" width="5" height="4.6" fill="#bfe0e6"/><rect x="18.5" y="-11.5" width="5" height="8.5" fill="#6b3d22"/></g>`;
    s += ev(62, "#f0dcae", "#b3261e") + ev(196, "#cfe0d4", "#2a6fd1");
  }
  return `<g id="deniz-yol">${s}<g transform="translate(${W} 0)">${s}</g></g>`;
}
// Ön su (yürüyenlerin önünde): yüz çizgisi dalgalı, zeminle kayar. Dalga boyu karonun tam böleni.
function denizOn(y) {
  if (y < DENIZ.gorun) return "";
  const W = 278, n = 20, dx = W / n, su = denizY(y), b = Math.min(.9, .45 + Math.max(0, denizFark(y)) * .01);
  let d = `M0 ${su.toFixed(2)}`;
  for (let i = 0; i < n * 2; i++) d += ` q${(dx / 4).toFixed(3)} ${(-b).toFixed(2)} ${(dx / 2).toFixed(3)} 0 t${(dx / 2).toFixed(3)} 0`;
  const duba = y >= DENIZ.tekne ? [40, 160].map(x => [x, x + W].map(k => `<g transform="translate(${k} ${(su + 1.4).toFixed(1)})"><path d="M-2.6 0 A2.6 2.6 0 0 1 2.6 0 Z" fill="#e0512f" stroke="#1e1a14" stroke-width=".5"/><path d="M0 -2.6 V-5.6" stroke="#1e1a14" stroke-width=".7"/></g>`).join("")).join("") : "";
  return `<g id="deniz-on"><path d="${d} V72 H0 Z" fill="#2f8199" fill-opacity=".82"/><path d="${d}" fill="none" stroke="#eaf6f5" stroke-width=".8"/>`
    + `<path d="M0 ${(su + 3).toFixed(1)} H${W * 2}" stroke="#bfe3e6" stroke-opacity=".55" stroke-width=".6" stroke-dasharray="9 14 5 27.6"/>${duba}</g>`;
}

// Tekneler: su çizgisi y = 0, burun sağda ve kalkık. w: boy, kafa: aile üyelerinin yeri [ilk x, son x, baş yüksekliği], kopuk: kıçta kalan köpük [x, kalınlık].
const TEKNE_CIZ = {
  ucuz: { w: 60, kafa: [15, 38, -13.5], kopuk: [-1, .8], kurek: true,
    govde: r => `<path d="M1 -6.4C14 -4.6 36 -4.8 49 -9.4L60 -14.6C56.6 -5 52 1.6 46 3.6H8C4 2.6 1.8 -1 1 -6.4Z" fill="${r}"/><path d="M2 -3.4C16 -1.6 38 -2 56 -8.6" fill="none" stroke="#fbf3df" stroke-width="1.5"/><circle cx="54.6" cy="-9.6" r="1" fill="#1e1a14"/>` },
  orta: { w: 72, kafa: [12, 33, -16], kopuk: [-4, 1.1],
    govde: r => `<path d="M35 -8.6 41.4 -17.4H44L48.6 -10Z" fill="#dfe8ea"/><path d="M1.6 -8.2H36C50 -9.4 62 -12.6 72 -17.4C68.4 -6 60 1.4 49 3.6H6C3 2 1.8 -3 1.6 -8.2Z" fill="${r}"/><path d="M2.4 -4.4H40C52 -5.4 60 -7.8 67.6 -11" fill="none" stroke="#fbf3df" stroke-width="1.7"/><path d="M-5 -14.4H2.4V-6.4H.8L0 4.4H-3.6L-3 -6.4H-5Z" fill="#1e1a14"/><path d="M-4.4 -11.8H2" stroke="#e0261b" stroke-width="1.4"/><circle cx="64" cy="-13.4" r="1.5" fill="#ffd447" stroke-width=".7"/>` },
  luks: { w: 116, kafa: [26, 42, -29.5], kopuk: [-2, 1.3],
    govde: r => `<path d="M20 -18.4 22 -25H46L56 -18.4Z" fill="#fbf3df"/><path d="M47 -25 50.6 -30 53 -29.4 53.6 -20.4Z" fill="#dfe8ea" stroke-width=".8"/><path d="M8 -9 11 -18.4H58C68 -17.6 76 -13.6 82 -9.4Z" fill="#fbf3df"/><path d="M17 -15.8H56C63.6 -15.4 69 -13.4 73.4 -11.4H15.8Z" fill="#23424c" stroke-width=".6"/><path d="M0 -9H70C88 -10 102 -13.6 116 -19.6C109.6 -6.6 100 2 88 4.4H7C3 1.6 .8 -4 0 -9Z" fill="#fbf3df"/><path d="M1.4 -4.4H76C90 -5.2 100 -7.6 108.6 -11" fill="none" stroke="${r}" stroke-width="2.6"/><path d="M84 -10.6V-15.4C94 -16.6 104 -19.4 112 -22.6V-18.6M98 -13.4V-18" fill="none" stroke-width=".8"/><path d="M2 -9V-18" stroke-width=".9"/><path d="M2 -18H-7V-12.8H2Z" fill="#d0202a" stroke-width=".5"/><circle cx="106.6" cy="-14.4" r="1.5" fill="#ffd447" stroke-width=".7"/>` },
};
// kopuklu: yalnız Durum sahnesinde; ikonda taşar, raporda servet çizgisini örter
function tekneSvg(seg, renk, uyeler, n, kopuklu = false) {
  const T = TEKNE_CIZ[seg] || TEKNE_CIZ.orta, [a, b, h] = T.kafa, k = uyeler.length, adim = k > 1 ? (b - a) / (k - 1) : 0, [kx, kg] = T.kopuk;
  const aile = uyeler.map((u, i) => { const x = k > 1 ? b - adim * i : (a + b) / 2, c = u.sen ? "#c23b2a" : "#1e1a14", r = u.cocuk ? 1.9 : 2.5, yy = h + (u.cocuk ? 2.4 : 0);
    return `<path d="M${x.toFixed(1)} ${(h + 9).toFixed(1)} V${(yy + r + 1).toFixed(1)}" stroke="${c}" stroke-width="${u.cocuk ? 2.2 : 3}" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}" fill="${c}" stroke="none"/>`; }).join("");
  const f = n / 15 * Math.PI * 2;
  const kurek = T.kurek ? `<g transform="translate(27 -5.4) rotate(${(Math.sin(f) * 20).toFixed(1)})" stroke="#4d5a60" stroke-linecap="round"><path d="M5 -7 -7 8.4" stroke-width="1.5"/><path d="M-6 7 -9.4 11.6" stroke-width="3.2"/></g>` : "";
  const kopuk = kopuklu ? `<path d="M${kx} .6q-3 -3.4 -6.5 -.6q-2.4 -2 -5 .4M${kx - 14} 1h-5" fill="none" stroke="#fbf3df" stroke-width="${(1.5 * kg).toFixed(1)}" stroke-linecap="round"/>` : "";
  return `<g stroke="#1e1a14" stroke-width="1.1" stroke-linejoin="round">${kopuk}${aile}${T.govde(renk)}${kurek}</g>`;
}
// Bilanço kutusundaki küçük tekne
const kucukTekne = (seg, renk) => { const T = TEKNE_CIZ[seg] || TEKNE_CIZ.orta, s = 50 / (T.w + 8); return `<svg class="kcz" viewBox="0 0 56 44" width="56" height="44" aria-hidden="true"><g transform="translate(${(3 + 7 * s).toFixed(1)} 33) scale(${s.toFixed(3)})">${tekneSvg(seg, renk, [], 0)}</g><path d="M2 36 q3.2 -2.4 6.5 0 t6.5 0 t6.5 0 t6.5 0 t6.5 0 t6.5 0 t6.5 0 t6.5 0" fill="none" stroke="#2f8199" stroke-width="1.8" stroke-linecap="round"/></svg>`; };

// Teknesi olmayan aile can simidiyle yüzer. x: gövde, g: boy katsayısı, n: kare (0-7). su: yüzey.
function simitli(x, g, n, renk, su) {
  const f = n / 8 * Math.PI * 2, b = Math.max(.72, g), y = su - 2.4 * b + Math.sin(f) * .45, R = 6.1 * b, r = 2.3 * b, kol = Math.sin(f) * 2.2;
  const st = `stroke="${renk}" stroke-width="${(2.35 * b).toFixed(2)}" stroke-linecap="round" fill="none"`;
  const halka = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${(2.6 * b).toFixed(2)}"/>`;
  const on = `M${(x - R).toFixed(1)} ${y.toFixed(1)} A${R.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(x + R).toFixed(1)} ${y.toFixed(1)}`, arka = on.replace("0 0 0", "0 0 1");
  const kes = `stroke-dasharray="${(2.7 * b).toFixed(2)} ${(2.7 * b).toFixed(2)}"`;
  return `<g>${halka(arka, "#f7f1e2")}<path d="M${x} ${y.toFixed(1)} V${(y - 7.6 * b).toFixed(1)}" ${st}/>`
    + `<circle cx="${x}" cy="${(y - 11.6 * b).toFixed(1)}" r="${(2.75 * b).toFixed(2)}" fill="${renk}"/>`
    + `<path d="${on}" fill="none" stroke="#1e1a14" stroke-width="${(3.7 * b).toFixed(2)}"/>${halka(on, "#f7f1e2")}${halka(on, "#d8392b").replace("/>", ` ${kes}/>`)}`
    + `<path d="M${x} ${(y - 6.6 * b).toFixed(1)} L${(x + 4.4 * b).toFixed(1)} ${(y - 4.4 * b + kol * .3).toFixed(1)} L${(x + 7.6 * b).toFixed(1)} ${(y - 2.4 * b + kol).toFixed(1)}" ${st}/></g>`;
}
// Suda evcil hayvan: köpek can yeleğiyle yüzer, balık sudan zıplar
function denizHayvan(tur, x, t, su) {
  if (tur === "kopek") { const y = su + Math.sin(t * 3) * .4;
    return `<g transform="translate(${x} ${y.toFixed(2)})" stroke="#1e1a14" stroke-width=".7" stroke-linejoin="round"><path d="M-7 -1 C-10 -3 -10 -6 -8.6 -7.4" fill="none" stroke="#7a5230" stroke-width="1.6" stroke-linecap="round"/><path d="M-7.5 1.5 C-8 -4 3 -4.6 5 -2.5 L5.6 1.5 Z" fill="#ef7d1a"/><path d="M-3 -3.4 V1.5 M1.6 -3.6 V1.5" stroke="#f7e27a" stroke-width="1.1"/><path d="M3.4 -2 C2.6 -7.4 5 -9.4 8 -9 C10 -8.8 10.4 -7 13 -6.4 C13.6 -4.4 11.6 -3.4 9 -3.2 L7 -.6 Z" fill="#a8743f"/><path d="M5 -8.6 C2.6 -8.4 2.6 -4.6 4.4 -3.6 C6 -4.6 6.4 -7 5 -8.6 Z" fill="#6b4323"/><circle cx="8.4" cy="-6.9" r=".6" fill="#1e1a14" stroke="none"/><circle cx="12.8" cy="-6" r=".8" fill="#1e1a14" stroke="none"/></g>`; }
  if (tur === "balik") { const p = (t % 2.6) / 2.6, u = Math.min(1, p / .45), yy = su + 3.5 - Math.sin(u * Math.PI) * 15, a = p < .45 ? -55 + u * 110 : 0;
    return p >= .45 ? "" : `<g transform="translate(${(x + u * 14).toFixed(1)} ${yy.toFixed(1)}) rotate(${a.toFixed(0)})" stroke="#1e1a14" stroke-width=".6" stroke-linejoin="round"><path d="M-4 0 L-8 -3 V3 Z" fill="#d8571f"/><path d="M-5 0 C-2 -4 4 -3.6 6 0 C4 3.6 -2 4 -5 0 Z" fill="#f28a2a"/><circle cx="3" cy="-.8" r=".7" fill="#1e1a14" stroke="none"/></g>`; }
  return "";
}
