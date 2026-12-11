// Zeichnungen für die Feedback-Knöpfe im Chat (je Bild-Schlüssel ein Paar: gut / schlecht).
// Alle Bilder: viewBox 0 0 32 32, flach, ohne Verläufe und ohne ids (mehrere Bilder je Seite).
// Die Datenbank (chat_texts.icon) liefert nur den Schlüssel. Er wählt hier ein Bild aus,
// wird aber nie selbst in die Seite eingesetzt. Unbekannter Schlüssel -> "leuchtfeuer".
// Jedes Bild zeigt seine Aussage schon im Stillstand; die Bewegung beim Klick erzählt, wie es dazu kam.
// Bewegung: Teile mit Klasse tdk-… bewegen sich beim Klick (CSS in css/chat-widget.css).
// Regel: Eine Bewegungs-Klasse sitzt immer auf einem eigenen <g> oder auf einem Element ohne
// transform-Attribut, sonst überschreibt die Bewegung die Lage.
(function () {
  // kleiner Funkelstern (4 Zacken) um den Punkt x/y
  const FUNKEL = function (x, y, r, klasse) {
    const k = r / 3;
    return '<path class="' + klasse + '" d="M' + x + ' ' + (y - 3 * k) + ' L' + (x + k) + ' ' + (y - k) + ' L' + (x + 3 * k) + ' ' + y + ' L' + (x + k) + ' ' + (y + k) +
      ' L' + x + ' ' + (y + 3 * k) + ' L' + (x - k) + ' ' + (y + k) + ' L' + (x - 3 * k) + ' ' + y + ' L' + (x - k) + ' ' + (y - k) + ' Z"/>';
  };
  const TURM = function (an) {
    return '<path d="M11 28 L13 13 H19 L21 28 Z" fill="#fff" stroke="' + (an ? '#7a2a22' : '#7e8a90') + '" stroke-width="1.2"/>' +
      '<path d="M12.6 17 H19.4 L19.8 20.5 H12.2 Z M11.6 24.5 H20.4 L20.9 28 H11.1 Z" fill="' + (an ? '#b8322a' : '#a8b2b7') + '"/>' +
      '<rect x="12" y="11.8" width="8" height="1.4" rx=".4" fill="#2a2f3a"/>' +
      '<rect x="13" y="7" width="6" height="5" rx=".6" fill="' + (an ? '#ffd76a' : '#8a969c') + '" stroke="#2a2a2a" stroke-width="1"/>' +
      '<path d="M12.4 7 L16 3.4 L19.6 7 Z" fill="' + (an ? '#b8322a' : '#a8b2b7') + '"/>';
  };
  // Tasse mit Tee, aufrecht (Henkel rechts)
  const TASSE = '<path d="M6 14 h16 v6 a6 6 0 0 1 -6 6 h-4 a6 6 0 0 1 -6 -6 z" fill="#fff" stroke="#6b4226" stroke-width="1.5"/><path d="M22 16 a3.4 3.4 0 0 1 0 6.8" fill="none" stroke="#6b4226" stroke-width="1.5"/><ellipse cx="14" cy="14.6" rx="7.2" ry="1.5" fill="#c98a3a"/>' +
    '<path d="M9 19 h10" stroke="#22365a" stroke-width="1" stroke-dasharray="1.4 1"/>';
  // kleinere Tasse für „daneben“: Henkel links, Fußkante rechts bei 13/25 (dort kippt sie)
  const TASSE_KLEIN = '<path d="M2 15 h11 v5 a5 5 0 0 1 -5 5 h-1 a5 5 0 0 1 -5 -5 z" fill="#fff" stroke="#6b4226" stroke-width="1.4"/><path d="M2 17 a2.8 2.8 0 0 0 0 5.6" fill="none" stroke="#6b4226" stroke-width="1.4"/><ellipse cx="7.5" cy="15.5" rx="5" ry="1.1" fill="#c98a3a"/>' +
    '<path d="M4.5 19.5 h6" stroke="#22365a" stroke-width=".9" stroke-dasharray="1.2 .9"/>';
  const BOOT = '<path d="M6 17 h20 l-3 5 h-14 z" fill="#b8322a" stroke="#7a2a22" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 18.6 h16" stroke="#fff" stroke-width=".8"/><line x1="15" y1="5" x2="15" y2="17" stroke="#4a2e1a" stroke-width="1.3"/><path d="M15.8 6 L23 15.5 H15.8 Z" fill="#fff" stroke="#5b6f7a" stroke-width="1"/>';
  // Segelschiff wie im 18. Jahrhundert: Holzrumpf mit hohem Heck, Kanonenpforten, Bugspriet, zwei Masten mit Rahen
  const RUMPF_HOLZ = '<path d="M1 15.8 h3.8 l1 2.6 h15 l3.2 -1.4 l-2.8 5.8 h-14.2 q-2.8 -1 -6 -7 z" fill="#6a3e22" stroke="#3e2210" stroke-width=".8" stroke-linejoin="round"/>' +
    '<path d="M5.4 20.4 h17" stroke="#e0b040" stroke-width=".9"/><g fill="#2a1a10"><rect x="8" y="21.2" width="1.2" height="1"/><rect x="11.4" y="21.2" width="1.2" height="1"/><rect x="14.8" y="21.2" width="1.2" height="1"/><rect x="18.2" y="21.2" width="1.2" height="1"/></g>' +
    '<rect x="2" y="16.6" width="1.6" height="1.2" fill="#ffd76a"/><path d="M23.8 18 L28 14.6" stroke="#3e2210" stroke-width=".9" stroke-linecap="round"/>';
  const RUMPF = RUMPF_HOLZ + '<path d="M8.5 2.6 V18.4 M15.5 1.6 V18.4" stroke="#3e2210" stroke-width="1"/><path d="M5.2 9.3 h6.6 M12.2 8.3 h6.6 M6 4.6 h5 M13 3.6 h5" stroke="#3e2210" stroke-width=".7" stroke-linecap="round"/>';
  // Wrack: vorderer Mast steht mit zerrissenem Segel, hinterer Mast ist abgeknickt
  const WRACK = '<path d="M8.5 3.6 V18.4" stroke="#3e2210" stroke-width="1"/><path d="M5.2 9.3 h6.6" stroke="#3e2210" stroke-width=".7" stroke-linecap="round"/>' +
    '<path d="M5.2 9.3 H11.8 L11.2 12 L12 13.4 L9.8 15 L8.4 12.8 L6.6 15.2 L6 12.2 Z" fill="#d8d4ca" stroke="#7a8288" stroke-width=".6" stroke-linejoin="round"/>' +
    '<path d="M15.5 18.4 V11.6 l.6 -.8 l-.2 1 l.5 -.4" stroke="#3e2210" stroke-width="1" fill="none"/>' +
    '<g transform="rotate(48 16 11)"><path d="M16 11 V3.4 M13.2 5.4 h5.4" stroke="#3e2210" stroke-width=".9" stroke-linecap="round"/><path d="M13.6 5.6 h4.6 l-1 3 l-1.4 -1 l-1 1.4 z" fill="#d8d4ca" stroke="#7a8288" stroke-width=".5"/></g>' +
    '<path d="M8.5 3.6 l1.8 .6 l-.6 .5 l1 .5 l-2.2 .2 z" fill="#8a3a32"/>';
  // Rahsegel, prall im Wind (bauchig)
  const RAH_VOLL = function (x, y1, y2, w) {
    const m = (y1 + y2) / 2;
    return '<path d="M' + (x - w) + ' ' + y1 + ' Q' + x + ' ' + (y1 - .8) + ' ' + (x + w) + ' ' + y1 + ' Q' + (x + w + 1.6) + ' ' + m + ' ' + (x + w) + ' ' + y2 + ' Q' + x + ' ' + (y2 + 1) + ' ' + (x - w) + ' ' + y2 + ' Q' + (x - w + 1.2) + ' ' + m + ' ' + (x - w) + ' ' + y1 + ' Z" fill="#fbf7f0" stroke="#8a7a5a" stroke-width=".6"/>';
  };
  const SEGEL_VOLL = '<path d="M15.8 3.8 L27.6 14.6 H16.4 Z" fill="#f3e6d3" stroke="#8a7a5a" stroke-width=".5"/>' +
    RAH_VOLL(8.5, 9.3, 15.6, 3.3) + RAH_VOLL(8.5, 4.6, 8.8, 2.5) + RAH_VOLL(15.5, 8.3, 14.8, 3.3) + RAH_VOLL(15.5, 3.6, 7.8, 2.5) +
    '<path d="M8.5 2.6 l3.4 .8 l-3.4 .8 z M15.5 1.6 l3.4 .8 l-3.4 .8 z" fill="#b8322a"/><path d="M1.6 15.8 V12.4 l-2.4 1 z" fill="#22365a"/>';
  // Möwe von der Seite, Kopf rechts oben
  const MOEWE = '<path d="M12 25 v4 M16 25 v4 M10.6 29 h3 M14.6 29 h3" stroke="#e8902a" stroke-width="1.1" stroke-linecap="round"/>' +
    '<path d="M3 22 q3 -8 12 -8 q6 0 8 4 l-1 4 q-3 4 -10 3.5 q-6 -.3 -9 -3.5 z" fill="#fff" stroke="#4a4a4a" stroke-width="1.1"/>' +
    '<path d="M6 19.5 q7 -4 14 0 q-7 4.5 -14 0 z" fill="#a8b2b7" stroke="#7e8a90" stroke-width=".6"/><path d="M3 22 l-2.4 -1.2 l1.6 2.8 z" fill="#2a2a2a"/>';
  const MOEWE_KOPF = '<circle cx="20" cy="11" r="5.2" fill="#fff" stroke="#4a4a4a" stroke-width="1.1"/>';
  const STERN = function (x, y) { return '<path transform="translate(' + x + ' ' + y + ')" d="M0 -2.2 l.8 1.4 1.5 .2 -1.1 1.1 .3 1.5 -1.5 -.8 -1.5 .8 .3 -1.5 -1.1 -1.1 1.5 -.2 z" fill="#d9a521"/>'; };
  // Kescher (Fangnetz mit Stiel), Ring oben bei y 12
  const KESCHER_STIEL = '<path d="M29 2.5 L21 11" stroke="#7a5a32" stroke-width="2" stroke-linecap="round"/>';
  const KESCHER_RING = '<ellipse cx="13" cy="12" rx="9" ry="2.6" fill="none" stroke="#4a2e1a" stroke-width="1.5"/>';
  const MASCHEN = '<g stroke="#7e8a90" stroke-width=".6" fill="none"><path d="M6 15 L17 25.5 M5.4 19.5 L11 25.5 M9 13.6 L20.4 21 M14 14 L21 17.6 M20 14 L8 25.5 M15.6 14 L5.8 21 M10.4 14 L5 16.6 M21 18 L14 25.8"/></g>';
  const NETZSACK = '<path d="M4 12 L7 23.5 Q13 27.5 19 23.5 L22 12" fill="#eef3f5" stroke="#4a4a4a" stroke-width="1.1" stroke-linejoin="round"/>';
  const FISCH = function (x, y, farbe, klasse) {
    return '<path' + (klasse ? ' class="' + klasse + '"' : '') + ' d="M' + x + ' ' + y + ' q3 -2.6 6 0 l2.2 -1.8 v3.6 l-2.2 -1.8 q-3 2.6 -6 0 z" fill="' + farbe + '" stroke="#5b6f7a" stroke-width=".7"/>';
  };
  // Fernglas: zwei Okulare oben, zwei große Gläser unten
  const FERNGLAS = '<rect x="5" y="7.5" width="8" height="5" rx="1.2" fill="#22365a"/><rect x="19" y="7.5" width="8" height="5" rx="1.2" fill="#22365a"/><rect x="13" y="13" width="6" height="4" rx="1" fill="#22365a"/>' +
    '<circle cx="9" cy="19.5" r="7.2" fill="#22365a"/><circle cx="23" cy="19.5" r="7.2" fill="#22365a"/>';

  window.TUDELE_BILDER = {
    // Leuchtfeuer: warmer Lichthof, Strahlen blitzen, Funken / grauer Turm, Licht flackert aus, Nebel zieht herein
    leuchtfeuer: {
      gut: '<circle class="tdk-glut" cx="16" cy="9.5" r="8.5" fill="#ffe08a" opacity=".5"/>' +
        '<g class="tdk-strahl" fill="#ffd76a"><path d="M19 8.5 L31.5 3.5 V14.5 Z"/><path d="M13 8.5 L.5 3.5 V14.5 Z"/></g>' + TURM(true) +
        '<path d="M0 27.5 q4 -2 8 0 t8 0 t8 0 t8 0 V32 H0 Z" fill="#3f86a8"/>' +
        '<g fill="#d9a521">' + FUNKEL(4.5, 20.5, 2.4, 'tdk-funkel') + FUNKEL(27.5, 21, 2.4, 'tdk-funkel tdk-spaeter') + '</g>',
      schlecht: TURM(false) + '<rect class="tdk-flacker" x="13" y="7" width="6" height="5" rx=".6" fill="#ffd76a"/>' +
        '<path d="M0 27.5 q4 -2 8 0 t8 0 t8 0 t8 0 V32 H0 Z" fill="#8a9aa2"/>' +
        '<g fill="#eef1f3" stroke="#9aa7ae" stroke-width=".8"><rect class="tdk-nebel-l" x="0" y="14" width="19" height="4.2" rx="2.1"/><rect class="tdk-nebel-r" x="11" y="19.5" width="21" height="4.2" rx="2.1"/><rect class="tdk-nebel-l tdk-spaeter" x="2" y="8.5" width="12" height="3.4" rx="1.7"/></g>'
    },
    // Kluntje: plumpst in den Tee, spritzt, Dampf steigt / fällt daneben, stößt die Tasse um, Tee läuft aus
    kluntje: {
      gut: TASSE + '<g class="tdk-fall"><rect x="11.2" y="9.2" width="6" height="6" rx=".8" fill="#fffdf6" stroke="#8a6a3a" stroke-width="1.1" transform="rotate(14 14.2 12.2)"/></g>' +
        '<g class="tdk-spritz" fill="#c98a3a"><circle cx="8.2" cy="11.6" r="1"/><circle cx="19.8" cy="11" r="1"/><circle cx="6.6" cy="9" r=".7"/></g>' +
        '<g fill="none" stroke="#b8a48a" stroke-width="1.1" stroke-linecap="round"><path class="tdk-dampf" d="M8 10 q-1.4 -1.8 0 -3.6 q1.4 -1.8 0 -3.6"/><path class="tdk-dampf tdk-spaeter" d="M21 9.6 q-1.4 -1.8 0 -3.6 q1.4 -1.8 0 -3.6"/></g>',
      schlecht: '<path d="M1 25.6 H31" stroke="#c9b48a" stroke-width="1" stroke-linecap="round"/>' +
        '<ellipse class="tdk-lache" cx="26.5" cy="25.4" rx="5" ry="1.2" fill="#c98a3a"/>' +
        '<g class="tdk-kippe"><g transform="rotate(90 13 25)">' + TASSE_KLEIN + '</g></g>' +
        '<g class="tdk-daneben"><rect x="2.6" y="20.4" width="4.6" height="4.6" rx=".7" fill="#fffdf6" stroke="#8a6a3a" stroke-width="1"/></g>' +
        '<path d="M8.6 19.6 l1.4 -1 M8.4 22 l1.8 0" stroke="#8a6a3a" stroke-width=".8" stroke-linecap="round"/>'
    },
    // Windsack: prall im Wind, Windböen ziehen vorbei / hängt schlaff und blass, pendelt aus
    windsack: {
      gut: '<line x1="5" y1="3" x2="5" y2="29" stroke="#4a4a4a" stroke-width="1.8" stroke-linecap="round"/><circle cx="5" cy="3" r="1.2" fill="#4a4a4a"/>' +
        '<g class="tdk-flatter"><path d="M6 6 L12 6.9 V15.1 L6 16 Z" fill="#b8322a"/><path d="M12 6.9 L18 7.8 V14.2 L12 15.1 Z" fill="#fff"/><path d="M18 7.8 L23.5 8.6 V13.4 L18 14.2 Z" fill="#b8322a"/><path d="M23.5 8.6 L28 9.2 V12.8 L23.5 13.4 Z" fill="#fff"/><path d="M6 6 L28 9.2 V12.8 L6 16 Z" fill="none" stroke="#7a2a22" stroke-width="1"/></g>' +
        '<g fill="none" stroke="#5b9fc0" stroke-width="1.3" stroke-linecap="round"><path class="tdk-wind" d="M9 20.5 q4 -1.6 8 0 q2 .8 3 -.6"/><path class="tdk-wind tdk-spaeter" d="M12 25 q4 -1.6 8 0 q3 1 5 -1"/></g>',
      schlecht: '<line x1="5" y1="3" x2="5" y2="29" stroke="#4a4a4a" stroke-width="1.8" stroke-linecap="round"/><circle cx="5" cy="3" r="1.2" fill="#4a4a4a"/>' +
        '<g class="tdk-schlaff"><path d="M6 6 C 10 9 11 15 10 24 L 7.6 24 C 8.2 16 7.6 10 6 8.6 Z" fill="#c98a84" stroke="#8a5a54" stroke-width="1"/><path d="M8.8 12 L10.6 13.6 L10.3 17.4 L8.5 16 Z" fill="#f4eeee"/></g>' +
        '<path d="M16 26 h12" stroke="#a8b2b7" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="1.2 2.2"/>'
    },
    // Fischbrötchen: Deckel hebt sich, Fisch mit Zwiebel und Salat / Gräte mit Kopf klappert
    fischbroetchen: {
      gut: '<path d="M3 20.6 h19 q3.4 -2.4 6 -1.6 l2.6 -1.8 v5.4 l-2.6 -1.8 q-2.6 .8 -6 -1.6" fill="#c9d3d8" stroke="#6c7a82" stroke-width="1"/>' +
        '<path d="M4 18.6 q2 1.6 4 0 q2 1.6 4 0 q2 1.6 4 0 q2 1.6 4 0 q2 1.6 4 0" fill="none" stroke="#6aa84f" stroke-width="1.6"/>' +
        '<path d="M4 22 q11 6 22 0 z" fill="#d9a25a" stroke="#8a5a2a" stroke-width="1.2"/>' +
        '<g class="tdk-deckel"><path d="M4 18 q11 -12 22 0 z" fill="#d9a25a" stroke="#8a5a2a" stroke-width="1.2"/><g fill="#fff3d6"><circle cx="10.5" cy="13.5" r=".7"/><circle cx="14.5" cy="11.6" r=".7"/><circle cx="18.5" cy="12.4" r=".7"/></g></g>' +
        '<circle cx="9" cy="18.2" r="2" fill="none" stroke="#b07ab0" stroke-width=".9"/>',
      schlecht: '<g class="tdk-wackel" stroke="#5b6f7a" stroke-linecap="round" fill="none">' +
        '<path d="M3 16 q1.5 -5 6.5 -5.2 V21.2 q-5 -.2 -6.5 -5.2 z" fill="#e4eaed" stroke-width="1.2"/><path d="M4.6 13.6 l2 2 M6.6 13.6 l-2 2" stroke="#2a2a2a" stroke-width=".9"/>' +
        '<path d="M9.5 16 H25" stroke-width="1.7"/><path d="M12.5 16 l-1.3 -4.2 M12.5 16 l-1.3 4.2 M16 16 l-1.3 -4.6 M16 16 l-1.3 4.6 M19.5 16 l-1.3 -4.2 M19.5 16 l-1.3 4.2 M22.5 16 l-1 -3.2 M22.5 16 l-1 3.2" stroke-width="1.2"/>' +
        '<path d="M25 16 l4 -4 M25 16 l4 4" stroke-width="1.5"/></g>'
    },
    // Sonne: Strahlen drehen, Sonne glüht / dunkle Wolke, Tropfen fallen nacheinander
    wetter: {
      gut: '<g class="tdk-strahlen" stroke="#e0a020" stroke-width="2" stroke-linecap="round"><path d="M16 2.5v3.5M16 26v3.5M2.5 16h3.5M26 16h3.5M6.5 6.5l2.5 2.5M23 23l2.5 2.5M6.5 25.5l2.5-2.5M23 9l2.5-2.5"/></g>' +
        '<circle class="tdk-kern" cx="16" cy="16" r="6.5" fill="#ffd76a" stroke="#c48a10" stroke-width="1.3"/>',
      schlecht: '<g fill="#5b8fa8"><path class="tdk-tropfen" d="M10.5 22 q1.3 2 1.3 2.9 a1.3 1.3 0 0 1 -2.6 0 q0 -.9 1.3 -2.9 z"/><path class="tdk-tropfen tdk-spaeter" d="M16 23 q1.3 2 1.3 2.9 a1.3 1.3 0 0 1 -2.6 0 q0 -.9 1.3 -2.9 z"/><path class="tdk-tropfen tdk-noch-spaeter" d="M21.5 22 q1.3 2 1.3 2.9 a1.3 1.3 0 0 1 -2.6 0 q0 -.9 1.3 -2.9 z"/></g>' +
        '<path d="M7 20h16a4.8 4.8 0 0 0 .4 -9.6 a7 7 0 0 0 -13.4 -1.7 A5.6 5.6 0 0 0 7 20z" fill="#b9c4ca" stroke="#5b6f7a" stroke-width="1.4"/><path d="M10 17 q3 1.2 6 0" stroke="#8a989f" stroke-width="1" fill="none"/>'
    },
    // Paket: Schleife bindet sich, Anhänger / Kordel vertüdelt sich zu einem Knäuel
    paket: {
      gut: '<rect x="5" y="13" width="22" height="14" rx="1.2" fill="#c79a63" stroke="#7a5a32" stroke-width="1.2"/><path d="M16 13 V27 M5 20 H27" stroke="#b8322a" stroke-width="1.8"/>' +
        '<path class="tdk-schleife" d="M16 13 C 11 6, 8 12, 16 13 C 21 6, 24 12, 16 13" fill="none" stroke="#b8322a" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M20 22 l4 0 l1.2 1.6 l-1.2 1.6 h-4 z" fill="#fffaf2" stroke="#7a5a32" stroke-width=".7"/>',
      schlecht: '<rect x="5" y="15" width="22" height="12" rx="1.2" fill="#c79a63" stroke="#7a5a32" stroke-width="1.2"/><path d="M5 15 l3 -3 M27 15 l-3 -3" stroke="#7a5a32" stroke-width="1.1"/>' +
        '<g class="tdk-tuedel"><path d="M9 14 c4 -10 13 -3 6 0 c-7 3 -5 -9 3 -6 c7 3 -3 10 -6 4 c-3 -6 9 -5 8 1 c-.5 3 -4 4 -6 2" fill="none" stroke="#b8322a" stroke-width="1.5" stroke-linecap="round"/></g>' +
        '<path d="M22 14.5 q4 3 2 8 M7 21 q-3 2 -1 5" fill="none" stroke="#b8322a" stroke-width="1.3" stroke-linecap="round"/>'
    },
    // Möwe: zwinkert und lupft die Mütze / Kringelauge, Sterne kreisen um den Kopf
    moewe: {
      gut: MOEWE + MOEWE_KOPF + '<path d="M24.8 10.6 l5 1 l-5 1.6 z" fill="#f2b630" stroke="#c48a10" stroke-width=".5"/><circle cx="28" cy="12" r=".6" fill="#c8322a"/>' +
        '<circle class="tdk-zwinker" cx="21.4" cy="10.4" r="1.15" fill="#2a2a2a"/>' +
        '<g class="tdk-muetze"><path d="M14.4 7.2 q5.6 -4.8 11.2 0 z" fill="#22365a"/><rect x="13.6" y="6.8" width="12.8" height="1.8" rx=".9" fill="#14223d"/></g>',
      schlecht: MOEWE + MOEWE_KOPF + '<path d="M24.8 11.4 l4.6 2.4 l-4.8 .4 z" fill="#f2b630" stroke="#c48a10" stroke-width=".5"/>' +
        '<path d="M20.4 10.6 a1.2 1.2 0 1 1 1.2 1.2 a2 2 0 1 1 1.6 -2.4" fill="none" stroke="#2a2a2a" stroke-width=".9" stroke-linecap="round"/>' +
        '<g class="tdk-sterne">' + STERN(15, 4.5) + STERN(26, 4) + STERN(20.5, 1.8) + '</g>'
    },
    // Segelschiff (18. Jh.): segelt mit vollen Rahsegeln an den Steg / läuft auf einen Felsen, Schiffbruch, Mast knickt, Wrack sinkt halb
    segelschiff: {
      gut: '<path d="M27 19.6 h5 v1.8 h-5 z" fill="#8a6a4a"/><path d="M28.2 21.4 V29 M31 21.4 V29" stroke="#6a4a2e" stroke-width="1.2"/>' +
        '<g class="tdk-ansegeln">' + RUMPF + SEGEL_VOLL + '</g>' +
        '<path class="tdk-welle" d="M-2 23.6 q3 -1.8 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V32 H-2 Z" fill="#3f86a8"/>' +
        '<g class="tdk-kielwasser" stroke="#bfe3f5" stroke-width="1" stroke-linecap="round"><path d="M.5 26.5 h3.5 M1.5 29 h5"/></g>',
      schlecht: '<path d="M-2 22 q3 -1.4 6 .4 t6 -.4 t6 .4 t6 -.4 t6 .4 t6 -.4 V32 H-2 Z" fill="#4e6a7a"/>' +
        '<g class="tdk-schiffbruch"><g transform="translate(-3 2.6) rotate(-18 22 20)">' + RUMPF_HOLZ + WRACK + '</g></g>' +
        '<path d="M19.5 27 L21.6 19.6 L24 18.4 L26.4 20.6 L28.6 19.8 L31 27 Z" fill="#4a4a50" stroke="#2a2a30" stroke-width=".8" stroke-linejoin="round"/><path d="M22 20.4 L23.8 19.6 L25 21" fill="none" stroke="#7a7a82" stroke-width=".6"/>' +
        '<path class="tdk-welle" d="M-2 25 q3 -1.8 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V32 H-2 Z" fill="#5f7f90"/>' +
        '<g class="tdk-truemmer"><rect x="2" y="25.6" width="5" height="1.2" rx=".4" fill="#6a3e22" transform="rotate(-8 4.5 26.2)"/><ellipse cx="11.6" cy="27.6" rx="1.4" ry="1" fill="#8a5a32" stroke="#3e2210" stroke-width=".5"/></g>' +
        '<path d="M2 29.6 q3 -1.2 6 0 M16 30 q3 -1.2 6 0" fill="none" stroke="#a8bcc6" stroke-width=".8"/>'
    },
    // Gezeiten: Boot schaukelt auf der Flut / Boot liegt schief im Watt, letzte Pfütze trocknet
    gezeiten: {
      gut: '<g class="tdk-schaukeln">' + BOOT + '</g><path class="tdk-welle" d="M-2 22 q3 -2 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V32 H-2 Z" fill="#3f86a8"/><path d="M2 26 q3 -1.4 6 0 M18 27 q3 -1.4 6 0" fill="none" stroke="#bfe3f5" stroke-width=".9"/>',
      schlecht: '<path d="M0 24 q16 -3 32 0 V32 H0 Z" fill="#a58b6a"/><path d="M3 27.5 q3 -1 6 0 M12 29.5 q3 -1 6 0 M22 28 q2 -.8 4 0" fill="none" stroke="#8a7052" stroke-width=".8"/>' +
        '<g class="tdk-kippen"><g transform="rotate(16 16 20) translate(0 3)">' + BOOT + '</g></g><ellipse class="tdk-pfuetze" cx="25" cy="26.5" rx="3" ry=".9" fill="#7fb3c9"/>'
    },
    // Kescher: voller Fang, ein Fisch springt / Möwe klaut den Fisch aus dem Netz und lässt dabei was fallen
    netze: {
      gut: KESCHER_STIEL + '<g class="tdk-netz">' + NETZSACK + FISCH(7, 18.5, '#f2a03a') + FISCH(11, 22, '#c9d3d8') + FISCH(12.5, 15.8, '#c9d3d8') + MASCHEN + KESCHER_RING + '</g>' +
        '<g class="tdk-sprung"><path d="M9 6.5 q3 -2.8 6 0 l2.4 -2 v4 l-2.4 -2 q-3 2.8 -6 0 z" fill="#f2a03a" stroke="#a85a1a" stroke-width=".7"/><circle cx="10.6" cy="6.1" r=".5" fill="#2a2a2a"/></g>' +
        '<g fill="#5b9fc0"><circle cx="20" cy="5" r=".7"/><circle cx="22" cy="7.5" r=".5"/></g>',
      schlecht: KESCHER_STIEL + NETZSACK + MASCHEN + KESCHER_RING +
        '<path class="tdk-platsch" d="M9.8 23.2 q.3 -2 2 -1.3 q.7 -1.8 2.2 -.6 q1.8 -1 2 .8 q1.5 .5 .5 1.6 q-3.2 1.3 -6.3 0 q-.7 -.3 -.4 -.5 z" fill="#fbfaf4" stroke="#5b6f7a" stroke-width=".7"/><g class="tdk-platsch" fill="#7a8a70"><circle cx="12.6" cy="22.6" r=".4"/><circle cx="14.6" cy="23" r=".35"/></g>' +
        '<path class="tdk-schiss" opacity="0" d="M13.2 19.2 q1.2 1.6 1.2 2.4 a1.2 1.2 0 0 1 -2.4 0 q0 -.8 1.2 -2.4 z" fill="#fbfaf4" stroke="#5b6f7a" stroke-width=".7"/>' +
        '<g class="tdk-beute"><path d="M2.6 6 q1.6 1.2 0 3.4 l1.2 1.6 h-2.4 l1.2 -1.6 q-1.6 -2.2 0 -3.4 z" fill="#c9d3d8" stroke="#5b6f7a" stroke-width=".5"/></g>' +
        '<g class="tdk-klau"><path d="M4.4 5 q2.4 -1.8 6.4 -.6 l1.8 -.6 l-.8 1.4 q-3.6 1.8 -7.4 -.2 z" fill="#fff" stroke="#4a4a4a" stroke-width=".7"/><circle cx="4" cy="4.4" r="1.5" fill="#fff" stroke="#4a4a4a" stroke-width=".7"/><circle cx="3.6" cy="4.1" r=".35" fill="#2a2a2a"/><path d="M2.6 4.4 l-1.4 .6 l1.5 .3 z" fill="#f2b630"/>' +
        '<path class="tdk-fluegel" d="M6.4 4.6 q1.6 -4.2 5.6 -4 q-2 1.4 -2.4 4 z" fill="#a8b2b7" stroke="#7e8a90" stroke-width=".5"/></g>'
    },
    // Fernglas: klare Sicht auf Leuchtturm und Segelboot, Gläser blitzen / beschlagen, Dunst zieht durch
    fernglas: {
      gut: FERNGLAS +
        '<circle cx="9" cy="19.5" r="5.8" fill="#bfe3f5"/><path d="M3.2 20.5 A5.8 5.8 0 0 0 14.8 20.5 Z" fill="#3f86a8"/>' +
        '<path d="M8.2 20.5 L8.6 15.6 H9.4 L9.8 20.5 Z" fill="#fff"/><path d="M8.4 17.6 h1.2 v1 h-1.2 z" fill="#b8322a"/><rect x="8.3" y="14.6" width="1.4" height="1" fill="#ffd76a"/>' +
        '<circle cx="23" cy="19.5" r="5.8" fill="#bfe3f5"/><path d="M17.2 20.5 A5.8 5.8 0 0 0 28.8 20.5 Z" fill="#3f86a8"/><circle cx="20.6" cy="16.6" r="1.3" fill="#ffd76a"/>' +
        '<path d="M23.6 20.2 V15.6 L26 19.6 Z" fill="#fff"/><path d="M22 20.4 h4.4 l-.8 1 h-2.8 z" fill="#b8322a"/>' +
        '<g fill="#fff" class="tdk-blitzlicht"><circle cx="9" cy="19.5" r="5.8"/><circle cx="23" cy="19.5" r="5.8"/></g>' +
        '<g fill="#fff" stroke="#d9a521" stroke-width=".5">' + FUNKEL(13.6, 15, 3.4, 'tdk-glanz') + FUNKEL(27.4, 15, 3.4, 'tdk-glanz tdk-spaeter') + '</g>',
      schlecht: FERNGLAS +
        '<circle cx="9" cy="19.5" r="5.8" fill="#c9d0d4"/><circle cx="23" cy="19.5" r="5.8" fill="#c9d0d4"/>' +
        '<g class="tdk-dunst" fill="none" stroke="#f2f4f5" stroke-width="1.4" stroke-linecap="round"><path d="M4.6 18 q2.2 -1.6 4.4 0 t4.4 0"/><path d="M5 21.6 q2 -1.4 4 0 t4 0"/><path d="M18.6 18 q2.2 -1.6 4.4 0 t4.4 0"/><path d="M19 21.6 q2 -1.4 4 0 t4 0"/></g>'
    },
    // Sandburg: Fahne weht, Eimer und Schaufel daneben / Welle bricht über die Burg, Burg sackt zusammen, Fahne umgekippt
    sandburg: {
      gut: '<path d="M0 25 h32 V32 H0 Z" fill="#e8d3a8"/>' +
        '<path d="M3 25 V18 h3 v-2 h2 v2 h6 v-2 h2 v2 h3 v7 Z" fill="#d9b77a" stroke="#8a6a3a" stroke-width="1.1"/><path d="M8.5 18 V12 h5 V18" fill="#d9b77a" stroke="#8a6a3a" stroke-width="1.1"/>' +
        '<path d="M9.2 22 a1.8 1.8 0 0 1 3.6 0 V25 h-3.6 z" fill="#8a6a3a"/><line x1="11" y1="12" x2="11" y2="4.5" stroke="#4a2e1a" stroke-width="1"/><path class="tdk-flagge" d="M11 4.5 l5.4 1.7 l-5.4 1.7 z" fill="#b8322a"/>' +
        '<path d="M22 19.5 h6.4 l-1 5.5 h-4.4 z" fill="#e2584a" stroke="#a83a2a" stroke-width=".8"/><path d="M22.4 19.5 q2.8 -4 5.6 0" fill="none" stroke="#a83a2a" stroke-width=".8"/><path d="M30.6 25 l-1.6 -8" stroke="#5b8fa8" stroke-width="1" stroke-linecap="round"/>',
      schlecht: '<path d="M0 25 h32 V32 H0 Z" fill="#cdb88e"/>' +
        '<path class="tdk-zerfliessen" d="M12 25 q1 -3.4 4.5 -3.8 q1.4 -1.8 3.4 -.6 q3.6 .2 6 4.4 Z" fill="#c9a86a" stroke="#8a6a3a" stroke-width="1"/>' +
        '<path d="M21 23 l6.4 -3.6" stroke="#4a2e1a" stroke-width="1"/><path d="M27.4 19.4 l.4 4.2 l2.6 -2.8 z" fill="#b8322a"/>' +
        '<g class="tdk-woge"><path d="M-1 25.5 V18 q1 -9 9.5 -9 q6 0 7 5.2 q-2.6 -2.4 -5 -.6 q-2.6 2.2 -.4 5.4 q2 2.4 5.6 2 q-2.4 4.5 -7 4.5 Z" fill="#3f86a8"/>' +
        '<path d="M2 14 q2.4 -5 6.5 -5 q6 0 7 5.2 q-2.6 -2.4 -5 -.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><g fill="#fff"><circle cx="17" cy="12.6" r=".8"/><circle cx="18.4" cy="15" r=".6"/><circle cx="16.6" cy="21.6" r=".7"/></g></g>'
    }
  };
})();
