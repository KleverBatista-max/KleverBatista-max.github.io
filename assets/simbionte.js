/* JK · simbionte: el botón se deja comer por algo vivo. Sin librerías.
   Crece como el Physarum polycephalum (el moho que busca comida): sale una hebra finísima de una letra, avanza a contracciones
   como un gusano hasta el cursor, y desde ahí se expande bifurcándose y uniéndose en una red. No engorda: se multiplica.
   WebGL pinta la película negra y las hebras como piel mojada (luz, reflejos y sombra).
   Solo con ratón. El cursor del sistema no se toca. Con «reducir movimiento» no hace nada. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var C = 1.25;

  var VS = 'attribute vec2 a;uniform vec2 W;varying vec2 p;void main(){p=a;gl_Position=vec4(a.x/W.x*2.-1.,1.-a.y/W.y*2.,0.,1.);}';
  var FS = 'precision highp float;varying vec2 p;uniform sampler2D X;uniform vec2 W,G;uniform float T,E;' +
    'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}' +
    'float t1(vec2 q){return texture2D(X,q/W).r*E;}' +
    /* muestreo bicúbico: el relieve sale liso, sin cuadritos */
    'float al(vec2 q){vec2 c=q/W*G-.5,f=fract(c);c=floor(c);vec2 f2=f*f,f3=f2*f;vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;' +
    'vec2 g0=w0+w1,g1=w2+w3,h0=(c-.5+w1/g0)/G+0.,h1=(c+1.5+w3/g1)/G;return E*(g0.y*(g0.x*texture2D(X,vec2(h0.x,h0.y)).r+g1.x*texture2D(X,vec2(h1.x,h0.y)).r)+g1.y*(g0.x*texture2D(X,vec2(h0.x,h1.y)).r+g1.x*texture2D(X,vec2(h1.x,h1.y)).r));}' +
    'float caj(vec2 e,vec2 c,vec2 m,float s){vec2 d=abs(e-c)-m;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}' +
    'float ggx(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d);}' +
    'void main(){float h=al(p);float a=smoothstep(.55,1.35,h);' +
    /* sombra arrojada: se camina hacia la luz por el relieve */
    'vec2 l2=normalize(vec2(-.52,-.85));float so=0.;for(int i=1;i<=9;i++){float s=float(i)*2.3;so=max(so,(t1(p+l2*s)-h-s*.42)/(2.2+s*.22));}so=clamp(so,0.,1.);' +
    'float oc=0.;for(int i=0;i<8;i++){float g=float(i)*.7854+.3;vec2 o=vec2(cos(g),sin(g));oc+=smoothstep(.5,6.,t1(p+o*4.5))+.7*smoothstep(.5,6.,t1(p+o*10.));}oc/=13.6;' +
    'float fondo=clamp(so*.46+oc*.40,0.,.70)*(1.-a);' +
    'if(a<.004){if(fondo<.004)discard;gl_FragColor=vec4(vec3(.004,.007,.010)*fondo,fondo);return;}' +
    'float e=.9;vec2 gr=vec2(al(p+vec2(e,0.))-al(p-vec2(e,0.)),al(p+vec2(0.,e))-al(p-vec2(0.,e)))/(2.*e);' +
    /* piel: poros, pliegues finos y película mojada que se mueve */
    'vec2 q=p*.62+gr*1.4;float b0=ru(q)+.5*ru(q*2.3+4.),b1=ru(q+vec2(.35,0.))+.5*ru(q*2.3+4.+vec2(.8,0.)),b2=ru(q+vec2(0.,.35))+.5*ru(q*2.3+4.+vec2(0.,.8));' +
    'vec2 mi=vec2(b1-b0,b2-b0)*.20;vec2 ag=vec2(ru(p*.11+vec2(T*.35,0.))-.5,ru(p*.11+vec2(7.,-T*.3))-.5)*.20;' +
    'vec3 n=normalize(vec3(-gr*.95-mi-ag,1.));vec3 nl=normalize(vec3(-gr*.95-ag*.7-mi*.25,1.));' +
    'vec3 V=vec3(0.,0.,1.),L1=normalize(vec3(-.52,-.85,.95)),L2=normalize(vec3(.85,.15,.55)),L3=normalize(vec3(-.1,.95,.35));' +
    'float som=1.-so*.8,cav=1.-clamp(oc*.95-h*.05,0.,.55);' +
    'float s1=ggx(max(dot(nl,normalize(L1+V)),0.),.33)*max(dot(nl,L1),0.)*som;float s2=ggx(max(dot(n,normalize(L2+V)),0.),.40)*max(dot(n,L2),0.);float s3=ggx(max(dot(n,normalize(L3+V)),0.),.46)*max(dot(n,L3),0.);' +
    'vec3 r=reflect(-V,nl);vec2 u=r.xy;float fr=.04+.96*pow(1.-max(nl.z,0.),5.);' +
    'float ve=caj(u,vec2(-.18,-.60),vec2(.40,.17),.06)*(1.-.8*caj(u,vec2(-.12,-.60),vec2(.02,.5),.015));float ti=caj(u,vec2(-.82,.0),vec2(.09,.5),.08);float me=caj(u,vec2(.2,.80),vec2(.6,.08),.12);' +
    /* luz que se cuela por lo delgado: borde vino y verde petróleo */
    'float fi=exp(-h*.42);vec3 sub=mix(vec3(.050,.010,.022),vec3(.010,.050,.052),ru(p*.045+3.))*fi*1.5*(.45+.55*max(dot(n,L1),0.));' +
    'vec3 c=vec3(.0055,.0058,.0075)*(.6+.8*b0)+sub;' +
    'c+=vec3(1.,.97,.92)*min(s1,7.)*.085+vec3(.35,.66,.76)*min(s2,3.)*.032+vec3(.30,.27,.44)*min(s3,3.)*.050;' +
    'c+=(vec3(.62,.72,.84)*ve*.27*som+vec3(.34,.46,.55)*ti*.20+vec3(.12,.24,.26)*me*.4)*(.55+fr)+vec3(.30,.50,.58)*pow(1.-max(nl.z,0.),2.6)*.24;' +
    'c*=cav;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.25;c+=(az(p+T)-.5)*.012;' +
    'float al2=max(a,fondo);gl_FragColor=vec4(clamp(c,0.,1.)*a,al2);}';

  var VP = 'attribute vec2 a;attribute vec4 b;attribute vec2 t;uniform vec2 W;uniform float S;varying vec4 v;varying vec2 g;void main(){v=b;g=t;vec2 q=a+S*(vec2(-t.y,t.x)*b.x*2.6+vec2(1.3,2.1));gl_Position=vec4(q.x/W.x*2.-1.,1.-q.y/W.y*2.,0.,1.);}';
  /* v.x a lo ancho, v.y medio ancho en px, v.z opacidad, v.w posición raíz->punta; g = tangente. Brillo tipo cabello. */
  var FP = 'precision highp float;uniform float S;varying vec4 v;varying vec2 g;void main(){if(S>.5){float o=1.-abs(v.x);gl_FragColor=vec4(0.,0.,0.,o*o*.42*v.z*min(1.,v.y*1.2));return;}float w=v.y+.7;float e=abs(v.x)*w;float a=(1.-smoothstep(v.y-.45,v.y+.55,e))*v.z*min(1.,v.y*2.2+.35);' +
    'if(a<.004)discard;vec2 t=normalize(g);float x=clamp(v.x*w/max(v.y,.3),-1.,1.);vec3 n=normalize(vec3(-t.y*x,t.x*x,sqrt(max(1.-x*x,.02))));' +
    'vec3 L=normalize(vec3(-.45,-.75,.80));vec3 H=normalize(L+vec3(0.,0.,1.));float th=dot(vec3(t,0.),H);float k=pow(max(1.-th*th,0.),34.);' +
    'float d=max(dot(n,H),0.);float s=mix(.012+.030*d,pow(d,26.)*.75+k*d*.24,smoothstep(.30,1.10,v.y));float bo=pow(1.-n.z,2.)*.30;' +
    'vec3 c=vec3(.008,.009,.012)+vec3(.80,.90,.97)*1.15*s*(.35+.65*v.w*(1.3-v.w)*2.)+vec3(.16,.30,.36)*bo;gl_FragColor=vec4(c*a,a);}';


  var az = Math.random;

  function simbionte(b) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl || !gl.getExtension('OES_texture_float')) return;
    var lineal = !!gl.getExtension('OES_texture_float_linear'), U = {};
    function programa(vs, fs) {
      var q = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && window.console) console.warn('simbionte', gl.getShaderInfoLog(o)); gl.attachShader(q, o); });
      gl.linkProgram(q); return gl.getProgramParameter(q, gl.LINK_STATUS) ? q : null;
    }
    var pr = programa(VS, FS), pp = programa(VP, FP); if (!pr || !pp) return;
    gl.useProgram(pr); ['X', 'W', 'G', 'T', 'E'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var bq = gl.createBuffer(), la = gl.getAttribLocation(pr, 'a'), bp = gl.createBuffer(), bi = gl.createBuffer();
    var uW2 = gl.getUniformLocation(pp, 'W'), uS = gl.getUniformLocation(pp, 'S'), pA = gl.getAttribLocation(pp, 'a'), pB = gl.getAttribLocation(pp, 'b'), pT = gl.getAttribLocation(pp, 't');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.clearColor(0, 0, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var tx = document.createElement('span'); tx.className = 'simb-tx'; tx.setAttribute('aria-hidden', 'true');
    cv.className = 'simb-cv'; cv.setAttribute('aria-hidden', 'true');
    b.parentNode.insertBefore(cv, b.nextSibling); b.parentNode.insertBefore(tx, cv.nextSibling);

    /* réplica del cursor: solo se ve mientras se lo está comiendo; el resto del tiempo es el cursor normal del sistema */
    var FL = 12, LN = 46, mac = /Mac/.test(navigator.platform || navigator.userAgent), FO = {
      flecha: { d: 'M0 0V16.3L3.7 12.8 6.1 18.5 8.7 17.4 6.3 11.8H11.6Z', c: [4.2, 8.6], a: mac ? '#000' : '#fff', o: mac ? '#fff' : '#000' },
      mano: { d: 'M-1.7 1.2a1.7 1.7 0 0 1 3.4 0V7.2a1.6 1.6 0 0 1 3 .3 1.6 1.6 0 0 1 2.9.7 1.5 1.5 0 0 1 2.6 1.1V13c0 4-2.3 6.5-5.9 6.5-3 0-4.5-1.2-6-3.7L-4.8 11.3c-.9-1.6.9-2.9 2.1-1.7l1 1.1Z', c: [1.8, 10], a: '#fff', o: '#000' },
      texto: { d: 'M-3-8.6H-.6V7.4H-3V8.6H3V7.4H.6V-8.6H3V-9.8H-3Z', c: [0, 0], a: mac ? '#000' : '#fff', o: mac ? '#fff' : '#000' } }, fo = FO.flecha, ojo = document.createElement('span'), oculto = false;
    ojo.className = 'simb-ojo'; ojo.setAttribute('aria-hidden', 'true'); ojo.innerHTML = '<svg width="46" height="46" viewBox="-12 -12 46 46"><path stroke-width="1.5" stroke-linejoin="round" paint-order="stroke"/></svg>'; b.parentNode.insertBefore(ojo, cv);
    var trazo = ojo.querySelector('path'), KC = new Float32Array(LN * LN), KD = new Float32Array(LN * LN), RC = new Float32Array(LN * LN), comido = 0, toca = 0;
    Object.keys(FO).forEach(function (k) {      /* relieve con la silueta exacta de cada cursor */
      var c2 = document.createElement('canvas'), g = c2.getContext('2d', { willReadFrequently: true }), f = FO[k], q, x, y, i, j, d, z, e = 4; c2.width = c2.height = LN * e; g.scale(e, e); g.translate(FL, FL); var ca = new Path2D(f.d); g.fill(ca); g.lineWidth = 2.9; g.lineJoin = 'round'; g.stroke(ca);
      var im = g.getImageData(0, 0, LN * e, LN * e).data; f.h = new Float32Array(LN * LN);
      function lleno(x, y) { x = x * e + 2 | 0; y = y * e + 2 | 0; return x >= 0 && y >= 0 && x < LN * e && y < LN * e && im[(y * LN * e + x) * 4 + 3] > 120; }
      for (y = 0; y < LN; y++) for (x = 0; x < LN; x++) { if (!lleno(x, y)) continue; d = 6; for (j = -12; j <= 12; j++) for (i = -12; i <= 12; i++) if (!lleno(x + i / 2, y + j / 2)) d = Math.min(d, Math.hypot(i, j) / 2); z = Math.min(1, d / 5); f.h[y * LN + x] = 1.5 + 4.4 * Math.sqrt(1 - (1 - z) * (1 - z)); }
      for (i = 0; i < 2; i++) { var o = f.h, l = new Float32Array(LN * LN); for (y = 1; y < LN - 1; y++) for (x = 1; x < LN - 1; x++) { q = y * LN + x; l[q] = (o[q] * 4 + (o[q - 1] + o[q + 1] + o[q - LN] + o[q + LN]) * 1) / 8; } f.h = l; }
    });
    for (var ri = 0; ri < LN * LN; ri++) RC[ri] = .012 + .06 * az() * az();
    function viste() { trazo.setAttribute('d', fo.d); trazo.setAttribute('fill', fo.a); trazo.setAttribute('stroke', fo.o); }
    function tapaCursor(si) { if (si === oculto) return; oculto = si; if (si) viste(); document.documentElement.classList.toggle('simb-come', si); ojo.style.opacity = si ? 1 : 0; }
    function rango(x, y) { if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y); var c = document.caretPositionFromPoint && document.caretPositionFromPoint(x, y), r; if (!c || !c.offsetNode) return null; r = document.createRange(); r.setStart(c.offsetNode, c.offset); return r; }
    function queCursor(e) {
      var t = e.target, f = FO.flecha, g, n, i, c; if (!t || !t.closest) return;
      if (t.closest('a,button,[role=button]')) f = FO.mano;
      else if ((g = rango(e.clientX, e.clientY)) && (n = g.startContainer).nodeType === 3 && t.contains(n)) { g.selectNodeContents(n); c = g.getClientRects(); for (i = 0; i < c.length; i++) if (e.clientX >= c[i].left && e.clientX <= c[i].right && e.clientY >= c[i].top && e.clientY <= c[i].bottom) { f = FO.texto; break; } }
      if (f !== fo) { fo = f; if (oculto) viste(); }
    }
    /* el negro entra por donde lo tocó la hebra y lo va cubriendo hasta quedarse con toda su forma */
    function comeCursor() {
      var i, q, x, y, v, t, n = 0, su = 0, max = 0; 
      for (i = 0; i < F.length; i++) if (F[i].e === 1) { if (fase !== 3 && ag > .05 && !(tick % 8)) { t = F[i].n[F[i].n.length - 1]; x = Math.max(1, Math.min(LN - 2, t.x - m.x + FL | 0)); y = Math.max(1, Math.min(LN - 2, t.y - m.y + FL | 0)); q = y * LN + x; if (KC[q] < .11) KC[q] = .11; } }
      if (!toca && !comido) return;
      for (y = 1; y < LN - 1; y++) for (x = 1; x < LN - 1; x++) { q = y * LN + x; v = KC[q]; v += (KC[q - 1] + KC[q + 1] + KC[q - LN] + KC[q + LN] - 4 * v) * .06; v = toca ? v + RC[q] * (.8 + ag * 1.8) * v * (1 - v) + (comido > .7 ? .004 * (1 - v) : 0) : v * .95 - .006 - RC[q] * .25; KD[q] = v = v < .002 ? 0 : v; if (fo.h[q]) { n++; su += Math.min(1, v * 1.2); if (v > max) max = v; } }
      v = KC; KC = KD; KD = v; comido = max > 0 ? su / n : 0; if (!comido) KC.fill(0); var fuera = mr.x < 0 || mr.y < 0 || mr.x > W || mr.y > H; if (fuera) { KC.fill(0); comido = 0; } tapaCursor(comido > 0 && max > .06 && !fuera);
    }

    var W, H, bw, bh, cx, cy, ha, hb, gw, gh, esc = 1, by = null, tope = 2, lentos = 0, raf = 0, vis = true, cerca = false, listo = false;
    var HT, HB, K, K2, DE, rit, fue, GR, dbx = [0, 0, 0, 0], quieto = 0, mr = { x: 0, y: 0 }, re = { x: 0, y: 0 }, vs = { x: 0, y: 0 }, ag = 0, hund = 0, pf = 0, en = 0, calma = 0, vh = { x: 0, y: 0 }, ma = { x: 0, y: 0 }, tn = 0, dNet = 1e9, jala = false, SUB, up = null, TS = 32, tw, th, TO, TQ, nq = 0, ox0 = 0, oy0 = 0,   // mr: mano real; m: cursor que se ve; ag: fuerza del agarre 0-1; ab: cuánto se lo ha tragado
      PX = 0, PY = 0, muerta = false, letras, kx0, kx1, ky0, ky1, m = { x: 0, y: 0 }, s = { x: 0, y: 0 };
    var fase = 0, t0 = 0, acum = 0, tick = 0, desde = 0, cub = 0, tapa = 0;   // fase: 0 dormido, 1 sale la primera hebra, 2 se expande, 3 se recoge

    function giro(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
    function ruido(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); function h(a, c) { var v = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return v - Math.floor(v); } return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; }
    function pastilla(x, y) { var a = Math.max(0, Math.abs(x - cx) - (ha - hb)); return Math.hypot(a, y - cy) - hb; }
    function celda(x, y) { return Math.max(0, Math.min(gh - 1, y / C | 0)) * gw + Math.max(0, Math.min(gw - 1, x / C | 0)); }

    /* ruido fijo de la materia: se calcula una vez y se repite en espejo, sin costuras */
    var NT = 190, TR = null, TH = null;
    function espejo(i) { i %= 2 * NT; return i < NT ? i : 2 * NT - 1 - i; }
    function tablas() {
      if (TR) return; TR = new Float32Array(NT * NT); TH = new Float32Array(NT * NT);
      for (var y = 0; y < NT; y++) for (var x = 0; x < NT; x++) { var px = x * C, py = y * C, cr = 1 - Math.abs(ruido(px * .10, py * .10) * 2 - 1); TR[y * NT + x] = .0035 + .050 * cr * cr * cr * (.3 + 1.4 * ruido(px * .33 + 9, py * .33)); TH[y * NT + x] = 1.3 + 1.5 * ruido(px * .13 + 4, py * .13) + .7 * ruido(px * .42, py * .42 + 7); }
    }
    function medir() {
      bw = b.offsetWidth; bh = b.offsetHeight; if (!bw) return;
      var pa = (b.closest('.panel') || b.parentNode).getBoundingClientRect(), ba = b.parentNode.getBoundingClientRect(); W = Math.min(2000, pa.width); H = Math.min(1300, pa.height); ox0 = pa.left - ba.left; oy0 = pa.top - ba.top; cx = b.offsetLeft + bw / 2 - ox0; cy = b.offsetTop + bh / 2 - oy0; ha = bw / 2 + 3; hb = bh / 2 + 3;
      gw = Math.ceil(W / C); gh = Math.ceil(H / C); var n = gw * gh, i, x, y, q;
      HT = new Float32Array(n); HB = new Float32Array(n); K = new Float32Array(n); K2 = new Float32Array(n); GR = new Float32Array(n); DE = new Float32Array(n); rit = new Float32Array(n); fue = new Float32Array(n); letras = []; SUB = new Float32Array(n); up = null; tw = Math.ceil(gw / TS); th = Math.ceil(gh / TS); TO = new Uint8Array(tw * th); TQ = new Float32Array(tw * th * 12); tablas();
      kx0 = Math.max(1, (cx - ha) / C - 2 | 0); kx1 = Math.min(gw - 2, (cx + ha) / C + 2 | 0); ky0 = Math.max(1, (cy - hb) / C - 2 | 0); ky1 = Math.min(gh - 2, (cy + hb) / C + 2 | 0);
      /* las letras: de ahí nace todo */
      var c2 = document.createElement('canvas'), k = c2.getContext('2d', { willReadFrequently: true }), cs = getComputedStyle(b); c2.width = gw; c2.height = gh; k.scale(1 / C, 1 / C);
      k.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; k.textBaseline = 'middle'; k.fillStyle = '#000';
      var tt = b.textContent.trim(); if (cs.textTransform === 'uppercase') tt = tt.toUpperCase();
      var es = parseFloat(cs.letterSpacing) || 0, an = 0; for (i = 0; i < tt.length; i++) an += k.measureText(tt[i]).width + es;
      x = cx - an / 2; for (i = 0; i < tt.length; i++) { k.fillText(tt[i], x, cy + .5); x += k.measureText(tt[i]).width + es; }
      var aw = kx1 - kx0, im = k.getImageData(kx0, ky0, aw, ky1 - ky0).data;
      for (y = ky0; y < ky1; y++) for (x = kx0; x < kx1; x++) if (im[((y - ky0) * aw + x - kx0) * 4 + 3] > 90) letras.push(y * gw + x);
      if (!letras.length) letras.push(celda(cx, cy));
      for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) {
        q = y * gw + x; var px = x * C, py = y * C, o = pastilla(px, py), ti = espejo(y) * NT + espejo(x); fue[q] = o; rit[q] = TR[ti];
        var z = o > 0 ? 0 : Math.min(1, -o / (hb * .92)); HB[q] = o < 0 ? Math.max(TH[ti], Math.sqrt(1 - (1 - z) * (1 - z)) * 8.5 + (ruido(px * .045, py * .045) - .5) * 1.6 * z) : TH[ti];
      }
      esc = Math.min(tope, window.devicePixelRatio || 1); cv.width = Math.round(W * esc); cv.height = Math.round(H * esc);
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = ox0 + 'px'; cv.style.top = oy0 + 'px';
      tx.textContent = b.textContent; tx.style.left = b.offsetLeft + 'px'; tx.style.top = b.offsetTop + 'px'; tx.style.width = bw + 'px'; tx.style.height = bh + 'px'; tx.style.lineHeight = bh + 'px';
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.W, W, H); gl.uniform2f(U.G, gw, gh); gl.uniform1f(U.E, lineal ? 1 : 20); gl.uniform1i(U.X, 0);
      if (lineal) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.FLOAT, HT); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(n));
      hs.forEach(function (h) { h.fijo = 0; h.v = 0; h.on = 0; });
      listo = true; if (fase) duerme();
    }
    function duerme() { fase = 0; b.classList.remove('simb-vivo'); up = null; HT.fill(0); tn = 0; dNet = 1e9; F.length = 0; K.fill(0); K2.fill(0); GR.fill(0); DE.fill(0); KC.fill(0); KD.fill(0); comido = quieto = ag = hund = pf = en = 0; tapaCursor(false); cub = tapa = 0; hs.forEach(function (h) { h.v = 0; h.on = 0; }); tx.style.opacity = 0; gl.clear(gl.COLOR_BUFFER_BIT); t0 = 0; }

    /* ---- la red ----
       Cada hebra vive pegada a la superficie y solo crece por la punta. Avanza como gusano: una onda de contracción recorre el
       cuerpo de atrás hacia adelante y, cuando llega a la punta, la empuja un poquito; luego descansa. No engorda: se expande
       bifurcándose. Las puntas huyen de donde ya hay hebras, y si tocan otra se unen. Solo el tronco que alimenta a muchas gana algo de cuerpo.
       Las que agarran el cursor quedan pegadas a él: al alejarse se despegan de la superficie, se estiran y se sueltan. */
    var F = [], PS = 3.4, MAXH = 260, MAXN = 2600, ONDA = .15, act = 0;
    function nodo(x, y) { return { x: x, y: y, vx: 0, vy: 0, hx: x, hy: y, r: .12, q: 1, j: az() - .5, ir: Math.pow(ruido(x * .13 + 50, y * .13), 1.5) * 1.9 + .45, ex: 0, b: tick }; }
    function hebra(n0, a, padre, piel) {
      var f = { n: [n0, nodo(n0.hx + Math.cos(a) * .6, n0.hy + Math.sin(a) * .6)], a: a, padre: padre || null, piel: !!piel, hijos: 0, e: 0, edad: 0, fs: az() * 6.283, w: .050 + az() * .022, g: .30 + az() * .28, mov: 1, aga: 0, sem: az() * 900,
        im: piel ? 0 : toca ? .006 + .034 * az() * az() : .030 + .02 * az(), max: (piel ? 16 + 44 * az() : 24 + 74 * az()) / PS, lado: az() < .5 ? -1 : 1, vida: 700 + az() * 900, an: 0, ra: 0, lim: 0, st: 1 };
      if (padre) padre.hijos++; F.push(f); act++; return f;
    }
    function sella(x, y) { var gx = x / C | 0, gy = y / C | 0; if (gx < 4 || gy < 4 || gx > gw - 5 || gy > gh - 5) return; for (var j = -4; j <= 4; j++) for (var i = -4; i <= 4; i++) { var d = i * i + j * j; if (d < 17) DE[(gy + j) * gw + gx + i] += 1 - d / 17; } }
    function huele(x, y, a, f) { var px = x + Math.cos(a) * 8.5, py = y + Math.sin(a) * 8.5; return Math.min(3, DE[celda(px, py)]) + (f.piel ? Math.max(0, pastilla(px, py) + 4) * .7 : 0) + (px < 9 || py < 9 || px > W - 9 || py > H - 9 ? 6 : 0); }

    function crece(f) {
      var n = f.n, t = n[n.length - 1], u = n[n.length - 2], dx = s.x - t.hx, dy = s.y - t.hy, d = Math.hypot(dx, dy) || 1;
      var v = f.g * (.84 + .16 * Math.sin(f.edad * f.w + f.fs)) * Math.min(1, .35 + f.edad / 80) * (!f.piel && d < 26 ? .55 + .45 * d / 26 : 1);
      if (v > .02) {
        /* olfatea a los lados y gira hacia donde hay menos hebras; el cursor atrae como comida */
        var iz = huele(t.hx, t.hy, f.a - .65, f), de = huele(t.hx, t.hy, f.a + .65, f), fr = huele(t.hx, t.hy, f.a, f), g = (iz - de) * (f.primero ? .01 : .055);
        if (fr > iz && fr > de) g += f.lado * .05;
        g += (ruido(f.n.length * .23 + f.edad * .006, f.sem) - .5) * (f.primero ? .20 : .26);
        if (!f.piel) { var dir = Math.atan2(dy, dx); g += giro(dir - f.a) * (f.primero ? .030 + .12 * Math.exp(-d / 26) : d < 26 ? (comido > .5 ? -.03 : .10) : f.im); }
        f.a += Math.max(-.22, Math.min(.22, g)) * Math.min(1, .5 + v);
        t.hx += Math.cos(f.a) * v; t.hy += Math.sin(f.a) * v;
      }
      if (Math.hypot(t.hx - u.hx, t.hy - u.hy) >= PS) {
        sella(t.hx, t.hy); var largo = n.length, k, j, o, z, nn = nodo(t.hx + Math.cos(f.a) * .3, t.hy + Math.sin(f.a) * .3); nn.x = t.x; nn.y = t.y; n.push(nn);
        if (fase === 2 && largo > 3 && act < tope2() && F.length < MAXH && tn < MAXN && az() < (d < 40 ? .17 : .12)) { z = az() < .5 ? -1 : 1; o = hebra(t, f.a + z * (.42 + az() * .5), f, f.piel); o.fs = f.edad * f.w + f.fs - .5; if (f.primero) o.im = .03; else f.a -= z * (.12 + az() * .2); }
        /* toca a otra: se unen y ya es red */
        if (!f.primero && largo > 5) busca: for (k = 0; k < F.length; k++) { o = F[k]; if (o === f || o === f.padre && largo < 9) continue; for (j = 1; j < o.n.length - 1; j++) { z = o.n[j]; if (Math.abs(z.hx - nn.hx) < 2.3 && Math.abs(z.hy - nn.hy) < 2.3 && z !== n[0]) { if (az() < .8) { nn.hx = z.hx; nn.hy = z.hy; f.e = 2; f.une = z; f.vida *= 2.2; } break busca; } } }
        if (!f.primero && largo > f.max * (d < 90 || toca ? 1 : 2.4) || largo > 300) f.e = 2;
      }
      if (!f.piel && f.e === 0 && toca < 9 && d < 7 + 2 * Math.sin(f.sem) && fase !== 3) { f.e = 1; f.an = Math.atan2(t.hy - s.y, t.hx - s.x); f.ra = Math.min(5, d); f.desde = tick; f.aga = 0; toca++; f.lim = 34 + az() * 62; if (fase === 1) { fase = 2; desde = tick; } }
      if (fase === 1 && n.length > 8) { fase = 2; desde = tick; }      /* se puebla igual que nació: otras puntas salen y siguen el mismo camino */
    }
    function tope2() { return tn > MAXN ? 0 : !toca ? 7 : 4 + ag * 26 * en; }

    function vive() {
      var i, k, f, n, t, p, q, d, g, L, e;
      act = tn = 0; for (i = 0; i < F.length; i++) { tn += F[i].n.length; if (F[i].e === 0) act++; }
      if (!(tick % 5)) { dNet = 1e9; for (i = 0; i < F.length; i++) for (n = F[i].n, k = n.length - 1; k > 0; k -= 3) dNet = Math.min(dNet, Math.hypot(n[k].x - mr.x, n[k].y - mr.y)); }
      if (!(tick % 24)) { DE.fill(0); for (i = 0; i < F.length; i++) for (n = F[i].n, k = 1; k < n.length - 1; k++) sella(n[k].hx, n[k].hy); }
      for (i = F.length - 1; i >= 0; i--) {
        f = F[i]; n = f.n; f.edad++;
        if (f.e === 0 && fase !== 3) crece(f);
        if (fase === 3 && f.e !== 3) { if (f.e === 1) { f.e = 2; f.suelta = tick; } if (!f.hijos && az() < .12) f.e = 3; }
        t = n[n.length - 1];
        if (f.e === 1) { if (Math.hypot(t.x - t.hx, t.y - t.hy) > 40 + f.lim * 1.9 * ag) { f.e = 2; f.suelta = tick; f.vida = f.edad + 60 + az() * 160; } }
        else if (f.e === 2 && !f.hijos && f.edad > f.vida * (Math.hypot(s.x - t.hx, s.y - t.hy) > 78 && !f.piel ? .5 : 1) && (f.suelta || tn > MAXN * .85) && az() < .02) f.e = 3;     /* lo que ya no sirve se reabsorbe */
        if (f.e === 3) {
          if (f.hijos) f.e = 2;
          else { for (k = fase === 3 ? 1 + (az() * 2.6 | 0) : az() < .4 ? 1 : 0; k > 0 && n.length > 1; k--) n.pop(); f.une = null; if (n.length < 2) { if (f.padre) f.padre.hijos--; F.splice(i, 1); continue; } }
        }
        /* cuerpo: la onda lo recorre, se estira y se encoge a lo largo y serpentea; lo viejo ya está pegado y casi no se mueve */
        L = n.length - 1; var ph = f.edad * f.w + f.fs, viva = f.mov += ((f.e === 0 ? 1 : 0) - f.mov) * .03; if (viva < .004) viva = 0;
        for (k = 1; k <= L; k++) {
          p = n[k]; q = n[k - 1]; e = n[k + 1] || p; var ax = e.hx - q.hx, ay = e.hy - q.hy, al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al; d = (L - k) * PS;
          var env = viva * Math.exp(-d / 30) * Math.min(1, k / 5), lo = .8 * Math.sin(ph - 1.2 + d * ONDA) * env, la2 = 1.1 * Math.sin(ph * .5 + d * ONDA * .62 + f.sem) * env;
          if (f.une && k === L) { lo = la2 = 0; p.hx = f.une.hx; p.hy = f.une.hy; }
          g = f.suelta && tick - f.suelta < 70 ? .83 : .70;
          p.vx = (p.vx + (p.hx + ax * lo - ay * la2 - p.x) * .13) * g; p.vy = (p.vy + (p.hy + ay * lo + ax * la2 - p.y) * .13) * g; p.x += p.vx; p.y += p.vy;
          p.r += (Math.min(1.5, (.27 + .15 * Math.sqrt(p.q)) * (1 + (p.ir - 1) * Math.min(1, (tick - p.b) / 500))) - p.r) * .009;
        }
        if (f.e === 1) {      /* pegada al cursor: jala, despega y cede como algo viscoso */
          /* primero apenas lo roza y se le pega; el agarre entra suave */
          f.aga = Math.min(1, f.aga + .014); g = .03 + .62 * f.aga * f.aga * (3 - 2 * f.aga); t.x += (s.x + Math.cos(f.an) * f.ra - t.x) * g; t.y += (s.y + Math.sin(f.an) * f.ra - t.y) * g; t.vx = t.vy = 0;
          /* si te lo llevas, la hebra crece detrás del cursor y se va pegando al piso: así se deja arrastrar sin límite */
          for (var nu = 0; nu < 2 && tn < MAXN + 500; nu++) {
            p = n[L - 1]; ax = t.x - p.x; ay = t.y - p.y; al = Math.hypot(ax, ay); if (al < PS * 1.5 || f.aga < .25) break;
            var nw = nodo(p.x + ax / al * PS + (az() - .5) * .9, p.y + ay / al * PS + (az() - .5) * .9); nw.r = p.r * .8; n.splice(L, 0, nw); L++; tn++; sella(nw.hx, nw.hy); t.hx = t.x; t.hy = t.y;
          }
          /* y si él lo recoge, la hebra se acorta */
          if (jala && L > 4 && !n[L - 1].ex && Math.hypot(t.x - n[L - 2].x, t.y - n[L - 2].y) < PS * 1.2) { n.splice(L - 1, 1); L--; t.hx = t.x; t.hy = t.y; }
          for (k = L - 1; k > 0; k--) { p = n[k]; e = n[k + 1]; ax = e.x - p.x; ay = e.y - p.y; al = Math.hypot(ax, ay); if (al > PS * 1.15) { g = (al - PS * 1.15) / al * .86; p.x += ax * g; p.y += ay * g; p.vx *= .5; p.vy *= .5; } p.hx += (p.x - p.hx) * .006; p.hy += (p.y - p.hy) * .006; }
          t.hx += (t.x - t.hx) * .006; t.hy += (t.y - t.hy) * .006;
        }
        al = 0; for (k = 1; k <= L; k++) al += Math.hypot(n[k].x - n[k - 1].x, n[k].y - n[k - 1].y); f.st = Math.max(1, al / Math.max(PS, L * PS));
      }
      /* cuánto líquido pasa por cada tramo: las puntas que alimenta */
      if (!(tick % 9)) {
        for (i = 0; i < F.length; i++) for (n = F[i].n, k = 0; k < n.length; k++) n[k].ex = 0;
        for (i = F.length - 1; i >= 0; i--) { f = F[i]; n = f.n; g = f.e === 3 ? .2 : f.une ? 2 : 1; for (k = n.length - 1; k > 0; k--) { g += n[k].ex; n[k].q = g; } if (f.padre) n[0].ex += g; }
      }
      if (fase !== 2) return;
      if (!F.length) raiz(0);
      var te = tick - desde;
      if ((ag > .12 || tapa) && cub < .9 && act < tope2() + 7 && F.length < MAXH && az() < .035) raiz(1);
      if (act < tope2() && F.length < MAXH) {
        if (F.length && az() < .10) {       /* rama lateral, de preferencia cerca del cursor */
          var me = 1e9, mf = null, mk = 0; for (i = 0; i < 14; i++) { f = F[(az() * F.length) | 0]; if (f.piel || f.e === 3 || f.n.length < 5 || f.edad < 24) continue; k = 2 + (az() * (f.n.length - 4) | 0); d = Math.hypot(f.n[k].hx - s.x, f.n[k].hy - s.y) + az() * 60; if (d < me) { me = d; mf = f; mk = k; } }
          if (mf) { n = mf.n; hebra(n[mk], Math.atan2(n[mk + 1].hy - n[mk - 1].hy, n[mk + 1].hx - n[mk - 1].hx) + (az() < .5 ? -1 : 1) * (.75 + az() * .6), mf); }
        }
        if (ag > .2 && en > .3 && az() < .012) raiz(0);
        if (0) raiz(1);
      }
    }
    function raiz(piel) {
      var c = 0, i, q, me = 1e9, x, y, d; for (i = 0; i < (piel ? 1 : 7); i++) { q = letras[(az() * letras.length) | 0]; x = (q % gw) * C; y = (q / gw | 0) * C; d = Math.hypot(x - s.x, y - s.y); if (d < me) { me = d; c = q; } }
      x = (c % gw) * C; y = (c / gw | 0) * C; hebra(nodo(x, y), piel ? az() * 6.283 : Math.atan2(s.y - y, s.x - x) + (az() - .5) * 1.9, null, piel);
    }

    /* ---- película: una lámina irregular que sale de las hebras. Donde hay varias juntas las une como membrana, donde hay pocas deja huecos;
       sobre el botón sigue hasta taparlo. Primero es finita y mucho después toma cuerpo ---- */
    function pelicula() {
      var x, y, q, k, i, n, v, p, sum = 0, tot = 0, cap, vivo = 0, x0 = kx0, x1 = kx1, y0 = ky0, y1 = ky1;
      for (i = 0; i < F.length; i++) for (n = F[i].n, k = 0; k < n.length; k += 2) { p = n[k]; x = p.hx / C | 0; y = p.hy / C | 0; if (x - 9 < x0) x0 = x - 9; if (x + 9 > x1) x1 = x + 9; if (y - 9 < y0) y0 = y - 9; if (y + 9 > y1) y1 = y + 9; }
      if (tapa) { x0 = Math.min(x0, dbx[0]); y0 = Math.min(y0, dbx[1]); x1 = Math.max(x1, dbx[2]); y1 = Math.max(y1, dbx[3]); }
      x0 = Math.max(1, x0); y0 = Math.max(1, y0); x1 = Math.min(gw - 2, x1); y1 = Math.min(gh - 2, y1); dbx = [x0, y0, x1, y1];
      if (fase === 2 && (ag > .10 || tapa) && !(tick % 6)) for (i = 0; i < F.length; i++) for (n = F[i].n, k = 0; k < n.length; k++) if (tick - n[k].b > 60 + 110 * n[k].ir) { q = celda(n[k].hx, n[k].hy); if (K[q] < .16 && (fue[q] > 0 || ag > .12 || tapa)) K[q] = .16; }
      if (fase !== 2 && !tapa) return;
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        q = y * gw + x; v = K[q]; var de = fue[q] < 0, vz = K[q - 1] + K[q + 1] + K[q - gw] + K[q + gw]; if (de) tot++; if (!v && !vz) { K2[q] = 0; continue; }
        if (de) cap = 1; else { cap = (DE[q] * (.30 + HB[q] * .36) - 1.15) / 1.9; if (comido) { var rc = Math.hypot(x * C - s.x, y * C - s.y); if (rc < 15) cap *= Math.max(0, (rc - 11) / 4); } cap = cap < 0 ? 0 : cap > 1 ? 1 : cap; }
        v += (vz - 4 * v) * (de ? .034 : .050);
        if (fase === 3) v = v * .988 - .0022 - .0075 * Math.min(1.5, Math.hypot((x * C - cx) / ha, (y * C - cy) / ha)) - rit[q] * .035; else { v += (de ? rit[q] * (.55 + ag * .8) : .022 + rit[q] * .6) * v * (cap - v); if (cap < .12) v -= .004; }
        K2[q] = v = v < .002 ? 0 : v; GR[q] += (v - GR[q]) * .0040; vivo += v; if (de) sum += v;
      }
      v = K; K = K2; K2 = v; cub = tot ? sum / tot : 0; tapa = vivo > 0 ? 1 : 0; if (!tapa) { K.fill(0); K2.fill(0); GR.fill(0); }
    }

    /* ---- agarre: el cursor es una presa. La mano lo mueve, pero cada vez pesa más porque el hongo lo sujeta; si la mano se queda quieta,
       lo va recogiendo hacia el botón. Despacio se deja arrastrar y crece detrás; de un tirón, se rompe ---- */
    function agarra() {
      var i, f, n, k, d, bx, by2, px = m.x, py = m.y, dx = mr.x - ma.x, dy = mr.y - ma.y, mano = Math.hypot(dx, dy); ma.x = mr.x; ma.y = mr.y;
      toca = 0; for (i = 0; i < F.length; i++) if (F[i].e === 1) toca++;
      calma = mano < .4 ? calma + 1 : 0;
      if (toca) { if (ag < .004) { re.x = m.x; re.y = m.y; en = 1; } ag = Math.min(1, ag + .0026 + .004); if (ag > .02) ag -= .004; en = Math.max(0, Math.min(1, en - .0009 + mano * .012)); } else ag = Math.max(0, ag - .012);
      if (oculto) {
        if (toca) {
          k = 1 - .38 * ag; vh.x += (dx * k - vh.x) * .32; vh.y += (dy * k - vh.y) * .32; m.x += vh.x; m.y += vh.y;
          pf += ((calma > 14 && ag > .40 && comido > .9 ? 1 : 0) - pf) * (calma > 14 ? .012 : .12);
          bx = Math.max(cx - ha + hb, Math.min(cx + ha - hb, m.x + fo.c[0])) - fo.c[0]; by2 = cy - fo.c[1]; d = Math.hypot(bx - m.x, by2 - m.y) || 1;
          k = Math.min(d * .035, .62) * pf; m.x += (bx - m.x) / d * k; m.y += (by2 - m.y) / d * k; hund += ((d < 7 ? 1 : 0) - hund) * .02;
        } else { m.x += dx + (mr.x - m.x) * .10; m.y += dy + (mr.y - m.y) * .10; vh.x = vh.y = pf = 0; hund *= .85; }
      } else vh.x = vh.y = pf = hund = 0;
      jala = pf > .05;
      d = Math.hypot(m.x - re.x, m.y - re.y); k = d ? Math.min(1, (1.0 + 1.7 * ag) / d) : 0; re.x += (m.x - re.x) * k; re.y += (m.y - re.y) * k; esf = toca ? d : 0;
      if (toca && (esf > 22 + 52 * ag || Math.hypot(mr.x - m.x, mr.y - m.y) > 460)) { for (i = 0; i < F.length; i++) if (F[i].e === 1) { F[i].e = 2; F[i].suelta = tick; F[i].vida = F[i].edad + 200 + az() * 500; } ag *= .15; toca = 0; }
      vs.x = m.x - px; vs.y = m.y - py;
      if (oculto && toca && jala) for (i = 0; i < F.length; i++) for (f = F[i], n = f.n, k = 1; k < n.length; k++) { d = Math.hypot(n[k].hx - s.x, n[k].hy - s.y); if (d < 46 && !f.piel) { d = 1 - d / 46; d *= .9 * (2 - d); n[k].hx += vs.x * d; n[k].hy += vs.y * d; } }      /* la masa que lo envuelve se va con él */
    }

    function simula() {
      tick++; var i, x, y, me = 1e9, c = letras[0], d, f;
      var ox = m.x + fo.c[0], oy = m.y + fo.c[1], mv = Math.hypot(ox - s.x, oy - s.y); s.x += (ox - s.x) * .5; s.y += (oy - s.y) * .5;
      if (fase === 0) { ma.x = mr.x; ma.y = mr.y; quieto = cerca ? Math.max(0, quieto + (mv < 2 ? 1 : -4)) : 0; if (quieto < (pastilla(mr.x, mr.y) < 6 ? 14 : 38)) return; }      /* tiene que quedarse ahí un rato: es un secreto */
      if (cerca && (fase === 0 || fase === 3 && !F.length)) {      /* una sola hebra, desde la letra más cercana */
        fase = 1; for (i = 0; i < letras.length; i += 2) { x = (letras[i] % gw) * C - s.x; y = (letras[i] / gw | 0) * C - s.y; d = x * x + y * y; if (d < me) { me = d; c = letras[i]; } }
        x = (c % gw) * C; y = (c / gw | 0) * C; f = hebra(nodo(x, y), Math.atan2(s.y - y, s.x - x) + (az() < .5 ? -1 : 1) * .7, null); f.primero = 1; f.g = .62; f.w = .05; f.fs = 0; b.classList.add('simb-vivo');
      }
      if (!cerca && (fase === 1 || fase === 2)) fase = 3;
      if (cerca && fase === 3 && F.length) { fase = 2; desde = tick - 90; }
      agarra(); vive(); pelicula(); comeCursor();
    }

    function relieve() {
      var q, x, y, i, k, p, c, z, o, h, u = [gw - 2, gh - 2, 1, 1], w2, h2; if (up) for (y = up[1]; y <= up[3]; y++) HT.fill(0, y * gw + up[0], y * gw + up[2] + 1);
      if (tapa) u = [Math.max(1, dbx[0] - 3), Math.max(1, dbx[1] - 3), Math.min(gw - 2, dbx[2] + 3), Math.min(gh - 2, dbx[3] + 3)];
      if (comido) { x = (m.x - FL) / C | 0; y = (m.y - FL) / C | 0; u = [Math.max(1, Math.min(u[0], x - 1)), Math.max(1, Math.min(u[1], y - 1)), Math.min(gw - 2, Math.max(u[2], x + 40)), Math.min(gh - 2, Math.max(u[3], y + 40))]; }
      if (tapa) for (y = dbx[1]; y <= dbx[3]; y++) for (x = dbx[0]; x <= dbx[2]; x++) { q = y * gw + x; c = K[q]; if (c < .09) continue; c = (c - .09) / .40; c = c > 1 ? 1 : c * (2 - c); z = GR[q] < .45 ? 0 : (GR[q] - .45) / .5; z = z > 1 ? 1 : z * z * (3 - 2 * z); var fi = Math.min(HB[q], 1.3 + HB[q] * .16); HT[q] = c * (fi + (HB[q] - fi) * z); }
      /* las venas que quedaron debajo de la película se le notan por encima */
      if (tapa) for (i = 0; i < F.length; i++) for (p = F[i].n, k = 1; k < p.length; k++) { q = celda(p[k].x, p[k].y); if (K[q] < .15 || comido && Math.hypot(p[k].x - s.x, p[k].y - s.y) < 13) continue; z = p[k].r * (1.5 - (fue[q] < 0 ? 1.1 * Math.min(1, GR[q] * 1.2) : 0)) * Math.min(1, K[q] * 1.6) * (.8 + .5 * p[k].ir); c = HT[q] + z; for (y = -1; y <= 1; y++) for (x = -1; x <= 1; x++) { o = q + y * gw + x; h = c - (x * x + y * y) * .42 * z; if (h > HT[o] && K[o] > .12) HT[o] += (h - HT[o]) * .7; } }
      if (comido) {      /* el cursor devorado: su silueta en negro mojado, pegada al punto exacto del ratón */
        var ax = Math.max(1, (m.x - FL) / C | 0), ay = Math.max(1, (m.y - FL) / C | 0), bx = Math.min(gw - 2, ax + LN / C | 0), by3 = Math.min(gh - 2, ay + LN / C | 0);
        for (y = ay; y <= by3; y++) for (x = ax; x <= bx; x++) {
          var lx = (x + .5) * C - m.x + FL - .5, ly = (y + .5) * C - m.y + FL - .5, i0 = lx | 0, j0 = ly | 0; if (lx < 0 || ly < 0 || i0 > LN - 2 || j0 > LN - 2) continue; lx -= i0; ly -= j0; q = j0 * LN + i0;
          h = (fo.h[q] * (1 - lx) + fo.h[q + 1] * lx) * (1 - ly) + (fo.h[q + LN] * (1 - lx) + fo.h[q + LN + 1] * lx) * ly; if (h < .1) continue;
          c = Math.min(1, Math.max(0, (KC[q] - .08) / .4)); h *= c * (1 - .9 * hund) ; o = y * gw + x; if (h > .05) HT[o] = Math.max(HT[o] * (1 - .5 * c) + h, h);
        }
      }
      var a = up ? [Math.min(up[0], u[0]), Math.min(up[1], u[1]), Math.max(up[2], u[2]), Math.max(up[3], u[3])] : u; up = u[2] >= u[0] && u[3] >= u[1] ? u : null; nq = 0; w2 = a[2] - a[0] + 1; h2 = a[3] - a[1] + 1; if (w2 < 1 || h2 < 1) return;
      TO.fill(0); k = 0;
      if (!lineal && !by) by = new Uint8Array(SUB.length); if (!lineal && by.length !== SUB.length) by = new Uint8Array(SUB.length);
      for (y = a[1]; y <= a[3]; y++) { i = (y / TS | 0) * tw; for (x = a[0], q = y * gw + x; x <= a[2]; x++, q++, k++) { h = HT[q]; if (h > 0) TO[i + (x / TS | 0)] = 1; if (lineal) SUB[k] = h; else by[k] = Math.max(0, Math.min(255, h * 12.75)); } }
      if (lineal) gl.texSubImage2D(gl.TEXTURE_2D, 0, a[0], a[1], w2, h2, gl.LUMINANCE, gl.FLOAT, SUB.subarray(0, k)); else gl.texSubImage2D(gl.TEXTURE_2D, 0, a[0], a[1], w2, h2, gl.LUMINANCE, gl.UNSIGNED_BYTE, by.subarray(0, k));
      for (y = 0; y < th; y++) for (x = 0; x < tw; x++) {
        c = 0; for (i = Math.max(0, y - 1); i <= Math.min(th - 1, y + 1) && !c; i++) for (k = Math.max(0, x - 1); k <= Math.min(tw - 1, x + 1); k++) if (TO[i * tw + k]) { c = 1; break; } if (!c) continue;
        var x0 = x * TS * C, y0 = y * TS * C, x1 = Math.min(W, x0 + TS * C), y1 = Math.min(H, y0 + TS * C); TQ[nq++] = x0; TQ[nq++] = y0; TQ[nq++] = x1; TQ[nq++] = y0; TQ[nq++] = x0; TQ[nq++] = y1; TQ[nq++] = x1; TQ[nq++] = y0; TQ[nq++] = x1; TQ[nq++] = y1; TQ[nq++] = x0; TQ[nq++] = y1;
      }
    }

    /* ---- cintas: hebras y pelitos se dibujan como tubos finos con el mismo programa ---- */
    var MV = 64000, vt = new Float32Array(MV * 8), ix = new Uint16Array(MV * 3), nv = 0, ni = 0, corte = 0;
    function punto(x, y, gx, gy, w, a, p, sigue) {
      if (nv + 2 > MV) return; var e = w + .7, o = nv * 8;
      for (var l = -1; l <= 1; l += 2) { vt[o++] = x - gy * e * l; vt[o++] = y + gx * e * l; vt[o++] = l; vt[o++] = w; vt[o++] = a; vt[o++] = p; vt[o++] = gx; vt[o++] = gy; }
      if (sigue) { ix[ni++] = nv - 2; ix[ni++] = nv - 1; ix[ni++] = nv; ix[ni++] = nv - 1; ix[ni++] = nv + 1; ix[ni++] = nv; } nv += 2;
    }
    function tiende() {
      nv = ni = 0; var o;
      for (var i = 0; i < F.length; i++) {
        var f = F[i], n = f.n, L = n.length - 1, ph = f.edad * f.w + f.fs, fi = 1 / Math.sqrt(f.st), cu = Math.min(.5, Math.max(0, f.st - 1.25) * .9), viva = .05 + .20 * f.mov;
        for (var k = 0; k < L; k++) {
          var a = n[k - 1] || n[k], p = n[k], q = n[k + 1], c = n[k + 2] || q, ra = k ? p.r : Math.min(p.r, q.r * 1.7);
          for (var j = 0; j < (k === L - 1 ? 4 : 3); j++) {       /* curva de Catmull-Rom: nunca se ven quiebres */
            var t = j / 3, t2 = t * t, t3 = t2 * t;
            var x = .5 * (2 * p.x + (q.x - a.x) * t + (2 * a.x - 5 * p.x + 4 * q.x - c.x) * t2 + (3 * p.x - a.x - 3 * q.x + c.x) * t3), y = .5 * (2 * p.y + (q.y - a.y) * t + (2 * a.y - 5 * p.y + 4 * q.y - c.y) * t2 + (3 * p.y - a.y - 3 * q.y + c.y) * t3);
            var gx = (q.x - a.x) + 2 * (2 * a.x - 5 * p.x + 4 * q.x - c.x) * t + 3 * (3 * p.x - a.x - 3 * q.x + c.x) * t2, gy = (q.y - a.y) + 2 * (2 * a.y - 5 * p.y + 4 * q.y - c.y) * t + 3 * (3 * p.y - a.y - 3 * q.y + c.y) * t2, g = Math.hypot(gx, gy) || 1;
            var d = (L - k - t) * PS, r = (ra + (q.r - ra) * t) * fi * (1 + .42 * (p.j + (q.j - p.j) * t)), env = Math.min(1, (k + t) / 4);
            r *= 1 + viva * env * Math.sin(ph + d * ONDA) + cu * env * Math.sin((k + t) * 1.5 + f.sem);
            if (f.e === 0) r = (r + .17 * Math.exp(-(d - 3) * (d - 3) / 9)) * Math.min(1, .35 + d / 2.4); else if (f.e === 3 || f.e === 2 && !f.une) r *= Math.min(1, .25 + d / 11);
            var sc = 1; if (comido && x > m.x - FL && y > m.y - FL && x < m.x + 33 && y < m.y + 33) { o = (y - m.y + FL | 0) * LN + (x - m.x + FL | 0); if (fo.h[o]) sc = 1 - Math.min(1, KC[o] * 2); }
            punto(x, y, gx / g, gy / g, Math.max(.16, r), sc * (1 - (fue[o = celda(x, y)] < 0 ? .92 : .6) * Math.min(1, Math.max(0, K[o] - .15) * 1.8)), .55, k || j);
          }
        }
      }
      corte = ni;
    }

    /* ---- pelitos: cortos, en el borde ya cubierto y sobre las hebras maduras ---- */
    var SEG = 5, NP = 1750, BO = 420, FR = 1150, hs = [], nve = 0;      // borde del botón; orilla de la masa; el resto, sobre las hebras
    for (var hi = 0; hi < NP; hi++) { var gr = az() < .24; hs.push({ bo: hi < BO, fr: hi >= BO && hi < FR, u: az(), w: (az() + az() + az() - 1.5) / 1.5, c: (az() + az() - 1), f: az() * 6.283, g: .5 + az(), v: 0, on: 0, x: 0, y: 0, nx: 0, ny: 0, ex: 0, ey: 0, vx: 0, vy: 0, l: gr ? 3 + 5 * az() : hi < BO ? 5 + 15 * az() * az() + 4 * az() : 4 + 12 * az() * az() + 4 * az(), a: gr ? .24 + .22 * az() : .12 + .13 * az(), o: gr ? .82 : .36 + .42 * az() }); }
    function peina(t) {
      var tv = nve; nve = 0;
      for (var i = 0; i < NP; i++) {
        var h = hs[i], gx, gy, k, meta = 0, j;
        if (h.bo) {
          if (!h.fijo) { var re = ha - hb, z = h.u * (4 * re + 6.283 * hb), dx, dy; h.fijo = 1;
            if (z < 2 * re) { h.x = cx - re + z; h.y = cy - hb; h.nx = 0; h.ny = -1; } else if ((z -= 2 * re) < 2 * re) { h.x = cx + re - z; h.y = cy + hb; h.nx = 0; h.ny = 1; }
            else { z = (z - 2 * re) / hb; dx = Math.sin(z); dy = -Math.cos(z); h.x = cx + (dx > 0 ? re : -re) + dx * hb; h.y = cy + dy * hb; h.nx = dx; h.ny = dy; }
            h.x -= h.nx * 2.5; h.y -= h.ny * 2.5; }
          meta = Math.max(0, Math.min(1, (K[celda(h.x - h.nx * 3, h.y - h.ny * 3)] - .55) * 4 - h.g * .3));
        } else if (h.fr) {      /* la masa avanza con pelusa por delante: nace en la orilla y mira hacia afuera */
          var qf; if (h.v < .04 && !h.on && tapa && az() < .10) { qf = (dbx[1] + az() * (dbx[3] - dbx[1]) | 0) * gw + (dbx[0] + az() * (dbx[2] - dbx[0]) | 0); if (K[qf] > .12 && K[qf] < .62) { gx = K[qf - 2] - K[qf + 2]; gy = K[qf - 2 * gw] - K[qf + 2 * gw]; k = Math.hypot(gx, gy); if (k > .05) { h.nx = gx / k; h.ny = gy / k; h.x = h.ex = (qf % gw + .5) * C - h.nx; h.y = h.ey = ((qf / gw | 0) + .5) * C - h.ny; h.vx = h.vy = 0; h.on = 1; } } }
          if (h.on) { qf = K[celda(h.x + h.nx * 3, h.y + h.ny * 3)]; k = K[celda(h.x, h.y)]; meta = k > .07 && qf < .85 && fase !== 3 ? .9 : 0; if (!meta && h.v < .05) h.on = 0; }
        } else {
          var fi = h.fi, nd = fi && fi.n[h.ni];
          if (h.v < .04 && (!nd || fi.e === 3)) { h.on = 0; fi = F[(az() * F.length) | 0]; if (fi && fi.e < 3 && fi.n.length > 5 && tv < tn * 1.5 && az() < .06) { nve++; h.fi = fi; h.ni = 1 + (az() * (fi.n.length - 3) | 0); h.la = az() < .5 ? -1 : 1; nd = fi.n[h.ni]; h.on = 1; } }
          if (h.on && nd && fi.n[h.ni + 1]) { var n1 = fi.n[h.ni - 1] || nd, n2 = fi.n[h.ni + 1]; gx = n2.x - n1.x; gy = n2.y - n1.y; k = Math.hypot(gx, gy) || 1; h.nx = -gy / k * h.la; h.ny = gx / k * h.la; h.x = nd.x + (n2.x - nd.x) * h.u; h.y = nd.y + (n2.y - nd.y) * h.u; if (h.v < .05) { h.ex = h.x; h.ey = h.y; h.vx = h.vy = 0; } nve++; meta = fi.e < 3 && fase !== 3 ? Math.min(.9, .25 + (fi.n.length - h.ni) * .06) : 0; } else if (h.v < .04) h.fi = null;
        }
        h.v += (meta - h.v) * (meta > h.v ? .030 : .10);
        if (h.v < .04) { h.ex = h.x; h.ey = h.y; continue; }
        var ax = s.x - h.x, ay = s.y - h.y, D0 = Math.hypot(ax, ay) || 1, im = fase === 3 ? 0 : Math.exp(-D0 / 60), on = Math.sin(t * .0009 * h.g + h.f) * .35, L = h.l * h.v * (h.bo ? .7 + 1.2 * im : .8 + .7 * im);
        var tx1 = h.nx + ax / D0 * im * .8 - h.ny * (h.w * .6 + on * .14), ty1 = h.ny + ay / D0 * im * .8 + h.nx * (h.w * .6 + on * .14); k = Math.hypot(tx1, ty1) || 1;
        h.vx = (h.vx + (h.x + tx1 / k * L - h.ex) * .16) * .72; h.vy = (h.vy + (h.y + ty1 / k * L - h.ey) * .16) * .72; h.ex += h.vx; h.ey += h.vy;
        var ex = h.ex, ey = h.ey, l = Math.hypot(ex - h.x, ey - h.y) || 1, ux = (ex - h.x) / l, uy = (ey - h.y) / l, ba = (h.c * .5 + on * .1) * l, x1 = h.x + h.nx * l * .4, y1 = h.y + h.ny * l * .4, x2 = h.x + ux * l * .7 - uy * ba, y2 = h.y + uy * l * .7 + ux * ba;
        for (j = 0; j <= SEG; j++) {
          var p = j / SEG, c = 1 - p; gx = 3 * c * c * (x1 - h.x) + 6 * c * p * (x2 - x1) + 3 * p * p * (ex - x2); gy = 3 * c * c * (y1 - h.y) + 6 * c * p * (y2 - y1) + 3 * p * p * (ey - y2); k = Math.hypot(gx, gy) || 1;
          punto(c * c * c * h.x + 3 * c * c * p * x1 + 3 * c * p * p * x2 + p * p * p * ex, c * c * c * h.y + 3 * c * c * p * y1 + 3 * c * p * p * y2 + p * p * p * ey, gx / k, gy / k, h.a * (1 - p * .7) + .16 * Math.pow(c, 5), h.o * Math.min(1, h.v * 1.6) * (1 - .5 * p), p, j);
        }
      }
    }
    function pinta(t) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (oculto) ojo.style.opacity = comido > .95 ? 0 : 1;
      var rp = b.parentNode.getBoundingClientRect(); ojo.style.transform = 'translate(' + (PX - mr.x + m.x - rp.left - FL) + 'px,' + (PY - mr.y + m.y - rp.top - FL) + 'px)';
      if (nq) {
        gl.disable(gl.BLEND); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, TQ.subarray(0, nq), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0); gl.uniform1f(U.T, t / 9000 % 500); gl.drawArrays(gl.TRIANGLES, 0, nq / 2); gl.disableVertexAttribArray(la);
      }
      if (ni) {
        gl.enable(gl.BLEND); gl.useProgram(pp); gl.uniform2f(uW2, W, H);
        gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, vt.subarray(0, nv * 8), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix.subarray(0, ni), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(pA); gl.vertexAttribPointer(pA, 2, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(pB); gl.vertexAttribPointer(pB, 4, gl.FLOAT, false, 32, 8); gl.enableVertexAttribArray(pT); gl.vertexAttribPointer(pT, 2, gl.FLOAT, false, 32, 24);
        gl.uniform1f(uS, 1); gl.drawElements(gl.TRIANGLES, corte, gl.UNSIGNED_SHORT, 0); gl.uniform1f(uS, 0); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
        gl.disableVertexAttribArray(pA); gl.disableVertexAttribArray(pB); gl.disableVertexAttribArray(pT);
      }
      tx.style.opacity = Math.max(0, Math.min(1, (cub - .16) / .4)).toFixed(3); 
    }
    function paso(t) {
      raf = 0; if (!vis || !listo || muerta) return;
      var rc = cv.getBoundingClientRect(); mr.x = PX - rc.left; mr.y = PY - rc.top; if (!oculto) { m.x = mr.x; m.y = mr.y; } if (pastilla(mr.x, mr.y) > 130 && !(fase && (toca || dNet < 130))) cerca = false;      /* el botón tiene imán: se mide contra el lienzo tal como está en pantalla */
      var hizo = 0, bruto = t0 ? t - t0 : 16.7; t0 = t; acum = Math.min(40, acum + bruto);
      if (fase && bruto > 34 && bruto < 400 && tope > 1 && ++lentos > 45) { tope = 1; if (esc > 1) { esc = 1; cv.width = Math.round(W); cv.height = Math.round(H); gl.viewport(0, 0, cv.width, cv.height); hizo = 1; } }
      for (var v = 0; acum >= 15.5 && v < 2; v++) { simula(); acum -= 16.7; hizo++; }
      if (!fase) { raf = requestAnimationFrame(paso); if (!cerca) { cancelAnimationFrame(raf); raf = 0; quieto = 0; t0 = 0; } return; }
      if (hizo) { relieve(); tiende(); peina(t); pinta(t); }
      if (fase === 3 && !F.length && !tapa && !comido) { duerme(); return; }
      raf = requestAnimationFrame(paso);
    }
    function despierta() { if (!raf && vis) raf = requestAnimationFrame(paso); }
    addEventListener('pointermove', function (e) {
      if (!listo || muerta || e.pointerType !== 'mouse') return;
      var r = b.parentNode.getBoundingClientRect(), x = e.clientX - r.left - ox0, y = e.clientY - r.top - oy0;
      var lejos = pastilla(x, y); cerca = lejos < 115 || !!fase && (toca > 0 || Math.min(dNet, Math.hypot(x - mr.x, y - mr.y) + dNet) < 125); if (!cerca && !fase) return; if (fase || cerca) queCursor(e);
      PX = e.clientX; PY = e.clientY; despierta();
    }, { passive: true });
    function suelta() { cerca = false; KC.fill(0); comido = ag = hund = pf = 0; tapaCursor(false); }
    /* si ya se tragó el cursor, el clic vale para lo que se ve, no para donde quedó la mano */
    document.addEventListener('click', function (e) { if (!e.isTrusted || !oculto || Math.hypot(m.x - mr.x, m.y - mr.y) < 14) return; e.preventDefault(); e.stopPropagation(); if (pastilla(m.x + fo.c[0], m.y + fo.c[1]) < 2) b.click(); }, true);
    document.addEventListener('mouseleave', suelta); addEventListener('blur', suelta); addEventListener('scroll', function () { if (fase || cerca) suelta(); }, { passive: true, capture: true });
    ['pointercancel', 'dragstart', 'contextmenu'].forEach(function (k) { addEventListener(k, suelta); }); addEventListener('resize', function () { suelta(); medir(); }); medir(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    if (window.MutationObserver) new MutationObserver(medir).observe(b, { childList: true, characterData: true, subtree: true });
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (fase) despierta(); } else { cerca = false; if (fase) duerme(); } }).observe(b);
    cv.addEventListener('webglcontextlost', function () { vis = false; muerta = true; suelta(); cv.remove(); tx.remove(); ojo.remove(); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.btn.simbionte'), simbionte);
})();
