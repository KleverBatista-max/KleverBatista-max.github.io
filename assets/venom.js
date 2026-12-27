/* JK · venom: el botón «Contactar» es un simbionte. Lo enciende y apaga fx.js (VENOM, o ?venom=1 y ?venom=0 por navegador).
   Botón negro mojado; el borde que mira al cursor se hincha y se eriza; sale un tendón, luego otros, lo agarran, se trenzan en un haz
   tenso (se juntan y se separan dejando huecos), le dan vueltas, lo giran hacia el botón y lo jalan. Sin librerías. Solo con ratón. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var C = 1.25, az = Math.random, R0 = document.documentElement;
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
    'vec2 mi=vec2(b1-b0,b2-b0)*.045;vec2 ag=vec2(ru(p*.11+vec2(T*.35,0.))-.5,ru(p*.11+vec2(7.,-T*.3))-.5)*.035;' +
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
  var FP = 'precision highp float;uniform float S;varying vec4 v;varying vec2 g;void main(){if(S>.5){float o=1.-abs(v.x);gl_FragColor=vec4(0.,0.,0.,o*o*.42*v.z*min(1.,v.y*1.2));return;}float w=v.y+.7;float e=abs(v.x)*w;float a=(1.-smoothstep(v.y-.45,v.y+.55,e))*min(v.z,1.)*min(1.,v.y*2.6+.62);' +
    'if(a<.004)discard;vec2 t=normalize(g);float x=clamp(v.x*w/max(v.y,.3),-1.,1.);vec3 n=normalize(vec3(-t.y*x,t.x*x,sqrt(max(1.-x*x,.02))));' +
    'vec3 L=normalize(vec3(-.45,-.75,.80));vec3 H=normalize(L+vec3(0.,0.,1.));float th=dot(vec3(t,0.),H);float k=pow(max(1.-th*th,0.),34.);' +
    'float d=max(dot(n,H),0.);float gl=.5+.5*sin(v.w*3.1+sin(v.w*1.27)*2.);gl*=.5+.5*sin(v.w*7.7+1.);float an=smoothstep(.28,1.05,v.y)*clamp(2.-v.z,0.,1.);' +
    'vec3 H2=normalize(vec3(.70,.35,.62)+vec3(0.,0.,1.));float d2=max(dot(n,H2),0.);' +
    'float s=mix(.03,pow(d,30.)*(.25+1.9*gl*gl),an)+k*d*.10*an;float bo=pow(1.-n.z,2.2)*(.04+.96*an);' +
    'vec3 c=vec3(.0055,.0060,.0080)+vec3(.86,.94,1.)*s+vec3(.30,.55,.60)*pow(d2,18.)*.22*an+vec3(.16,.33,.37)*bo*.55;gl_FragColor=vec4(c*a,a);}';


  var az = Math.random;


  var css = document.createElement('style'), aq = (document.currentScript && document.currentScript.src || '').replace(/venom\.js.*$/, '');
  css.textContent = 'html.venom,html.venom *{cursor:url(' + aq + 'venom-cursor.png) 4 4,default;cursor:-webkit-image-set(url(' + aq + 'venom-cursor.png) 1x,url(' + aq + 'venom-cursor-2x.png) 2x) 4 4,default;cursor:image-set(url(' + aq + 'venom-cursor.png) 1x,url(' + aq + 'venom-cursor-2x.png) 2x) 4 4,default}' +
    'html.venom.vn-preso,html.venom.vn-preso *{cursor:none!important}' +
    'html.venom .btns .btn.main{transform:none!important;background:#07090b!important;border-color:#07090b!important;box-shadow:none!important;color:transparent!important}' +
    '.vn-cv,.vn-tx,.vn-cur,.vn-luz{position:absolute;pointer-events:none;max-width:none}.vn-luz{z-index:0;border-radius:50%;background:radial-gradient(closest-side,rgba(126,214,204,.34),rgba(111,210,200,.12) 55%,transparent);opacity:.35}' +
    '.vn-cv{z-index:3}.vn-tx{z-index:4;text-align:center;white-space:nowrap;color:#f2f6f7;text-shadow:0 1px 2px #000}' +
    '.vn-cur{left:0;top:0;width:32px;height:32px;z-index:2;opacity:0;transform-origin:8.2px 12.6px}html.venom .btns .btn:not(.main){z-index:1;position:relative}';

  function venom(b) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl || !gl.getExtension('OES_texture_float')) return;
    var lineal = !!gl.getExtension('OES_texture_float_linear'), U = {};
    function programa(vs, fs) {
      var q = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && window.console) console.warn('venom', gl.getShaderInfoLog(o)); gl.attachShader(q, o); });
      gl.linkProgram(q); return gl.getProgramParameter(q, gl.LINK_STATUS) ? q : null;
    }
    var pr = programa(VS, FS), pp = programa(VP, FP); if (!pr || !pp) return;
    document.head.appendChild(css); R0.classList.add('venom');
    ['X', 'W', 'G', 'T', 'E'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var la = gl.getAttribLocation(pr, 'a'), bq = gl.createBuffer(), bp = gl.createBuffer(), bi = gl.createBuffer(), uW2 = gl.getUniformLocation(pp, 'W'), uS = gl.getUniformLocation(pp, 'S'), pA = gl.getAttribLocation(pp, 'a'), pB = gl.getAttribLocation(pp, 'b'), pT = gl.getAttribLocation(pp, 't');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.clearColor(0, 0, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function pon(c) { var e = document.createElement(c === 'vn-cur' ? 'canvas' : 'span'); e.className = c; e.setAttribute('aria-hidden', 'true'); return e; }
    var luz = pon('vn-luz'), cur = pon('vn-cur'), tx = pon('vn-tx'), pd = b.parentNode; cv.className = 'vn-cv'; cv.setAttribute('aria-hidden', 'true');
    pd.insertBefore(luz, pd.firstChild); pd.appendChild(cur); pd.appendChild(cv); pd.appendChild(tx);

    var W, H, ox, oy, cx, cy, ha, hb, re, LP, gw, gh, gx0, gy0, gW, gH, HT, by, esc, listo = false, vis = true, raf = 0, t0 = 0, acum = 0, tk = 0;
    var PX = -9999, PY = -9999, mr = { x: -999, y: -999 }, m = { x: -999, y: -999 }, J = { x: 0, y: 0, vx: 0, vy: 0 }, aM = { x: 0, y: 0 }, preso = false, fza = 0, ang = 0, quieta = 0, arr = 0, hin = 0, ac = 0, vuel = 0, prox = 0, prim = 0, lazo = 0, angF = 0, bulto = 0, flujo = 1, emp = 0, empA = -1;

    /* ---- la primera vez se le pasa: el negro entra por donde lo tocó, corre en venitas y lo empapa entero ---- */
    cur.width = cur.height = 64; var c2 = cur.getContext('2d', { willReadFrequently: true }), base = null, lleg = null, piso = null, img = new Image();
    function ruido(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); function h(a, c) { var v = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return v - Math.floor(v); } return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; }
    img.onload = function () {
      c2.drawImage(img, 0, 0, 64, 64); base = c2.getImageData(0, 0, 64, 64); lleg = new Float32Array(4096); piso = new Float32Array(4096); var x, y, i, j, q, d, a = base.data;
      function hay(x, y) { return x >= 0 && y >= 0 && x < 64 && y < 64 && a[(y * 64 + x) * 4 + 3] > 150; }
      for (y = 0; y < 64; y++) for (x = 0; x < 64; x++) {
        q = y * 64 + x; d = 9; for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) if (hay(x + i, y + j)) d = Math.min(d, Math.hypot(i, j)); lleg[q] = 9; if (d > 2.4) continue;
        var v1 = 1 - Math.abs(ruido(x * .17, y * .17) * 2 - 1), v2 = 1 - Math.abs(ruido(x * .34 + 7, y * .34) * 2 - 1); lleg[q] = Math.hypot(x - 15, y - 17) / 38 * .62 + (1 - Math.pow(Math.max(v1, v2 * .92), 3)) * .36;
        /* filo mojado: brilla arriba a la izquierda, por donde entra la luz */
        var n = (hay(x - 3, y - 3) ? 0 : 1) - (hay(x + 3, y + 3) ? 0 : .55); piso[q] = Math.max(0, n) * (d < 1.5 ? 1 : .45) + (hay(x + 3, y) ? 0 : .18);
      }
      empA = -1;
    };
    img.src = aq + 'venom-cursor-2x.png';
    function empapa() {
      if (!base || Math.abs(emp - empA) < .004) return; empA = emp; var o = c2.createImageData(64, 64), a = base.data, d = o.data, q, k, w = emp * 1.12;
      for (q = 0; q < 4096; q++) { var i = q * 4, z = Math.max(0, Math.min(1, (w - lleg[q]) / .07)), fr = z * (1 - Math.min(1, Math.max(0, (w - lleg[q] - .05) / .12))), l = .10 + piso[q] * .72 + fr * .30; for (k = 0; k < 3; k++) d[i + k] = a[i + k] * (1 - z) + [105, 150, 156][k] * l * z; d[i + 3] = a[i + 3] * (1 - z) + 255 * z; }
      c2.putImageData(o, 0, 0);
    }

    /* ---- borde del botón, medido por su largo ---- */
    function borde(a) {
      a = (a % LP + LP) % LP; var t = 2 * re, s = Math.PI * hb, z;
      if (a < t) return [cx - re + a, cy - hb, 0, -1]; if ((a -= t) < s) { z = a / hb; return [cx + re + Math.sin(z) * hb, cy - Math.cos(z) * hb, Math.sin(z), -Math.cos(z)]; }
      if ((a -= s) < t) return [cx + re - a, cy + hb, 0, 1]; z = (a - t) / hb; return [cx - re - Math.sin(z) * hb, cy + Math.cos(z) * hb, -Math.sin(z), Math.cos(z)];
    }
    function cercano(x, y) {
      var q = Math.max(-re, Math.min(re, x - cx)), dx = x - cx - q, dy = y - cy, s = Math.PI * hb;
      if (dx > 0) return 2 * re + Math.atan2(dx, -dy) * hb; if (dx < 0) return 4 * re + s + Math.atan2(-dx, dy) * hb; return dy < 0 ? re + q : 2 * re + s + re - q;
    }
    function dif(a, c) { return ((a - c + LP * 1.5) % LP + LP) % LP - LP / 2; }
    function fuera(x, y) { return Math.hypot(Math.max(0, Math.abs(x - cx) - re), y - cy) - hb; }

    /* ---- tendones ---- */
    var N = 26, SG = 18, T = [], i, k;
    for (i = 0; i < N; i++) {
      var o = { of: (az() + az() + az() - 1.5) * 24, w: i < 5 ? .95 + .55 * az() : i < 13 ? .55 + .35 * az() : .26 + .22 * az(), e: 0, esp: 0, a: 0, lag: .05 + .13 * az(), f: az() * 6.283, bow: (az() < .5 ? -1 : 1) * (.35 + az() * .65), lr: 0, max: 205 + 105 * az(), suel: az() < .16, gx: 0, gy: 0, tx: 0, ty: 0, t: 0, dur: 1, car: az() * 5, cv: .6 + az() * 1.1, P: [], x0: 0, y0: 0, vx: 0, vy: 0, id: az() * 90, pel: [] };
      var g = az(); o.gx = 1.2 + g * 5.6 + (az() - .5) * 2.4; o.gy = 2.5 + g * 11;
      for (k = 0; k <= SG; k++) o.P.push({ x: 0, y: 0, vx: 0, vy: 0 });
      for (k = 0; k < (i < 13 ? 9 : 5); k++) o.pel.push({ s: .06 + .84 * az(), l: 2 + 7 * az() * az(), d: az() < .5 ? -1 : 1, c: (az() - .5) * 1.4, w: .10 + .10 * az() });
      T.push(o);
    }
    T.sort(function (p, q) { return Math.abs(p.of) - Math.abs(q.of); });
    T[0].w = 1.2; T[0].suel = false; T[0].max = 300;      // el primero es el que trae la carga
    /* pelos del borde: siempre hay unos pocos dormidos; se erizan donde está el cursor */
    var PE = []; for (i = 0; i < 260; i++) PE.push({ u: az(), l: 4 + 15 * az() * az() * az() + 5 * az(), w: az() < .2 ? .34 + .3 * az() : .13 + .15 * az(), c: (az() - .5) * 1.5, f: az() * 6.283, v: 0, g: .6 + az() * .8, ix: 0, iy: 0 });
    /* hilitos que cruzan de un tendón a otro */
    var RE = []; for (i = 0; i < 13; i++) RE.push({ a: az() * 13 | 0, b: az() * 20 | 0, s: .12 + .7 * az(), d: (az() - .5) * .3, v: 0 });

    function medir() {
      if (!b.offsetWidth) return; var pa = (b.closest('.panel') || pd).getBoundingClientRect(), ba = pd.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight;
      W = Math.min(2200, pa.width); H = Math.min(1400, pa.height); ox = pa.left - ba.left; oy = pa.top - ba.top; cx = b.offsetLeft + bw / 2 - ox; cy = b.offsetTop + bh / 2 - oy; ha = bw / 2 + 2.5; hb = bh / 2 + 2.5; re = ha - hb; LP = 4 * re + 6.28318 * hb;
      gx0 = cx - ha - 40; gy0 = cy - hb - 40; gW = 2 * ha + 80; gH = 2 * hb + 80; gw = Math.ceil(gW / C); gh = Math.ceil(gH / C); gW = gw * C; gH = gh * C; HT = new Float32Array(gw * gh); by = new Uint8Array(gw * gh);
      esc = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * esc); cv.height = Math.round(H * esc); cv.style.cssText = 'left:' + ox + 'px;top:' + oy + 'px;width:' + W + 'px;height:' + H + 'px';
      luz.style.cssText = 'left:' + (cx + ox - 330) + 'px;top:' + (cy + oy - 230) + 'px;width:660px;height:460px';
      var cs = getComputedStyle(b); tx.textContent = b.textContent; tx.style.cssText = 'left:' + b.offsetLeft + 'px;top:' + b.offsetTop + 'px;width:' + bw + 'px;height:' + bh + 'px;line-height:' + bh + 'px;font:' + cs.fontWeight + ' ' + cs.fontSize + '/' + bh + 'px ' + cs.fontFamily + ';letter-spacing:' + cs.letterSpacing + ';text-transform:' + cs.textTransform;
      listo = true; for (var n = 0; n < N; n++) T[n].e = 0; tension(); dibuja(performance.now());
    }

    /* punta del cursor en pantalla, con su giro */
    function enCursor(x, y) { var c = Math.cos(ang), s = Math.sin(ang), dx = x - 4.2, dy = y - 8.6; return [m.x + 4.2 + dx * c - dy * s, m.y + 8.6 + dx * s + dy * c]; }

    function tension() { }
    function simula() {
      tk++; var i, k, o, n = 0, d, p, q, r;
      var mx = mr.x - aM.x, my = mr.y - aM.y, mano = Math.hypot(mx, my); aM.x = mr.x; aM.y = mr.y; quieta = mano < .5 ? quieta + 1 : 0;
      var lej = fuera(mr.x, mr.y), va = cercano(mr.x, mr.y), quiere = lej > 9 && lej < (fza > .1 ? 330 : 165);
      if (!hin) ac = va; ac += dif(va, ac) * .13; prox += ((lej < 250 && lej > -99 ? Math.min(1, (250 - lej) / 150) : 0) - prox) * .07;
      for (i = 0; i < N; i++) if (T[i].e === 2) n++;
      if (quiere) prim++; else prim = 0;
      for (i = 0; i < N; i++) {
        o = T[i]; p = o.P;
        if (o.e === 0) {
          /* el primero sale a buscar; cuando toca, los demás se lanzan uno tras otro */
          if (o.esp > 0) o.esp--; else if (quiere && lej < o.max - 25 && (n ? lazo > .42 && i <= n * 1.6 + 2 && az() < .11 : i === 0 && prim > 16)) { o.e = 1; o.t = 0; o.a = ac + o.of; o.dur = (n ? 15 + 13 * az() : 34) + lej * .10; o.bow = (az() < .5 ? -1 : 1) * (.35 + az() * .65); r = borde(o.a); for (k = 0; k <= SG; k++) { p[k].x = r[0]; p[k].y = r[1]; p[k].vx = p[k].vy = 0; } o.tx = r[0]; o.ty = r[1]; }
          continue;
        }
        if (o.e < 3) { d = dif(ac + o.of * (1 - .35 * fza), o.a); if (Math.abs(d) > 78 && o.e === 2) { suelta(o); } else o.a += d * o.lag * .55; }      /* la raíz resbala por el borde siguiendo al cursor */
        r = borde(o.a); var rb = bulto * Math.exp(-Math.pow(dif(o.a, ac), 2) / 380) - 4, rx = r[0] + r[2] * rb, ry = r[1] + r[3] * rb, g = enCursor(o.gx, o.gy), dx, dy, ds;
        if (o.e === 1) {
          o.t += 1 / o.dur; var e = o.t < 1 ? 1 - Math.pow(1 - o.t, 2.4) : 1, bu = Math.sin(o.t * 3.1416) * Math.hypot(g[0] - rx, g[1] - ry) * .30 * o.bow, l = Math.hypot(g[0] - rx, g[1] - ry) || 1;
          o.tx = rx + (g[0] - rx) * e - (g[1] - ry) / l * bu; o.ty = ry + (g[1] - ry) * e + (g[0] - rx) / l * bu;
          if (!quiere) suelta(o); else if (o.t >= 1) { o.e = 2; o.lr = l * (1.16 + .22 * az()); J.vx -= (g[0] - rx) / l * .5 * o.w; J.vy -= (g[1] - ry) / l * .5 * o.w; }
        } else if (o.e === 2) {
          o.tx = g[0]; o.ty = g[1]; if (!quiere || Math.hypot(g[0] - rx, g[1] - ry) > o.max) suelta(o);
        } else {      /* latigazo de vuelta */
          o.vx = (o.vx + (rx - o.tx) * .045) * .80; o.vy = (o.vy + (ry - o.ty) * .045 + .10) * .80; o.tx += o.vx; o.ty += o.vy; o.t++; if (Math.hypot(rx - o.tx, ry - o.ty) < 7 || o.t > 60) { o.e = 0; o.esp = 10 + az() * 34; continue; }
        }
        dx = o.tx - rx; dy = o.ty - ry; ds = Math.hypot(dx, dy) || 1; var ux = dx / ds, uy = dy / ds;
        /* largo natural: cede si se estira y se recoge solo; si le sobra, cuelga en curva */
        if (o.e === 2) { if (ds > o.lr) o.lr = ds; else o.lr += (ds * 1.002 - o.lr) * (o.suel ? .014 + .03 * arr : .055); }
        var fl = o.e === 2 ? Math.min(.55, Math.sqrt(Math.max(0, o.lr * o.lr / (ds * ds) - 1)) * .62) : o.e === 1 ? .30 * (1 - o.t * .5) : .12, tn = 1 - Math.min(1, fl * 2.4), am = Math.min(1, ds / 60);
        for (k = 0; k <= SG; k++) {
          var s = k / SG, c = 1 - s, h1 = ds * (.10 + .24 * (1 - tn)), h2 = ds * .26, x1 = rx + r[2] * h1 + ux * h1 * .8, y1 = ry + r[3] * h1 + uy * h1 * .8, x2 = o.tx - ux * h2, y2 = o.ty - uy * h2;
          var X = c * c * c * rx + 3 * c * c * s * x1 + 3 * c * s * s * x2 + s * s * s * o.tx, Y = c * c * c * ry + 3 * c * c * s * y1 + 3 * c * s * s * y2 + s * s * s * o.ty, si = Math.sin(s * 3.1416);
          /* trenza: cada tendón va por un carril y se pasa a otro; donde coinciden se juntan y entre ellos quedan huecos */
          var ca = o.car + s * o.cv * 2.3 + Math.sin(s * 3.4 + o.f) * .4, ce = Math.floor(ca), fr = ca - ce; fr = fr < .12 ? 0 : fr > .88 ? 1 : (fr - .12) / .76; fr = fr * fr * (3 - 2 * fr); ca = ce + fr;
          var lat = Math.sin(ca * 1.571) * (3.0 + 3.6 * (1 - fza * .55)) * Math.pow(si, .8) * am * (o.e === 2 ? .35 + .65 * tn : .22) + o.bow * fl * ds * .62 * si; if (o.suel && o.e === 2) lat += o.bow * 7 * si * am;
          X += -uy * lat; Y += ux * lat + fl * ds * .16 * si; var pk = p[k];
          if (k === 0) { pk.x = rx; pk.y = ry; } else if (k === SG) { pk.x = o.tx; pk.y = o.ty; }
          else { var rg = .13 + .20 * tn; pk.vx = (pk.vx + (X - pk.x) * rg) * .66; pk.vy = (pk.vy + (Y - pk.y) * rg) * .66; pk.x += pk.vx; pk.y += pk.vy; }
        }
        o.fi = o.e === 2 ? 1 : .8;
      }
      n = 0; var gr = 0; for (i = 0; i < N; i++) if (T[i].e === 2) { n++; gr += T[i].w; }
      fza += (Math.min(1, gr / 9) - fza) * .08; if (!n && fza < .004) fza = 0; hin += ((prox * .35 + fza * .75) - hin) * .10;
      lazo = n ? Math.min(1, lazo + .0068) : Math.max(0, lazo - .05); q = Math.max(0, Math.min(1, (lazo - .12) / .62)); q = q * q * (3 - 2 * q); emp += (q - emp) * (n ? .12 : .06); if (emp < .003) emp = 0;
      flujo += ((n && lazo >= 1 && quieta > 40 ? 0 : 1) - flujo) * .03; bulto = 8.5 * hin;
      vuel += ((n > 3 && lazo > .7 ? Math.min(1, n / 15) : 0) - vuel) * (n > 3 ? .018 : .16);
      /* el jalón: la mano siempre manda (se mueve 1 a 1); encima, el haz tira del cursor hacia su raíz, y más si te quedas quieto */
      arr = n && quieta > 16 && fza > .45 ? Math.min(1, arr + .0062) : Math.max(0, arr - (n ? Math.min(.05, mano * .006) : .05)); var ea = arr * arr * (3 - 2 * arr);
      r = borde(ac); var jx = r[0] + r[2] * (11 + bulto) - 4.2 - mr.x, jy = r[1] + r[3] * (11 + bulto) - 8.6 - mr.y; d = Math.hypot(jx, jy) || 1; q = n ? Math.min(d * .22, 30) * fza * (1 - ea) + d * ea : 0;
      k = n ? .075 : .20; J.vx = (J.vx + (jx / d * q - J.x) * k) * (.74 - .14 * ea); J.vy = (J.vy + (jy / d * q - J.y) * k) * (.74 - .14 * ea); J.x += J.vx; J.y += J.vy;
      var suelto = !n && Math.hypot(J.x, J.y) < 1.2 && Math.abs(ang) < .05 && emp < .05; if (n) preso = true; else if (suelto) preso = false;
      if (!preso) J.x = J.y = J.vx = J.vy = ang = 0; m.x = mr.x + J.x; m.y = mr.y + J.y;
      /* la flecha apunta al botón, tirada por el haz */
      var an = Math.atan2(r[1] - (m.y + 8.6), r[0] - (m.x + 4.2)) - Math.atan2(-8.6, -4.2); an = Math.atan2(Math.sin(an), Math.cos(an)); if (ea > .75) an = angF; else angF = an; ang += Math.atan2(Math.sin(an * Math.min(1, fza * 1.15) - ang), Math.cos(an * Math.min(1, fza * 1.15) - ang)) * (n ? .085 : .22);
    }
    function suelta(o) { o.e = 3; o.t = 0; var l = o.P[SG - 2]; o.vx = (l.x - o.tx) * .10 + (az() - .5) * 3; o.vy = (l.y - o.ty) * .10 + (az() - .5) * 3; }

    /* ---- cintas ---- */
    var MV = 26000, vt = new Float32Array(MV * 8), ix = new Uint16Array(MV * 3), nv = 0, ni = 0;
    function pt(x, y, gx, gy, w, a, p, sg) { if (nv + 2 > MV) return; var e = w + .7, o = nv * 8, l = Math.hypot(gx, gy) || 1; gx /= l; gy /= l; for (var s = -1; s <= 1; s += 2) { vt[o++] = x - gy * e * s; vt[o++] = y + gx * e * s; vt[o++] = s; vt[o++] = w; vt[o++] = a; vt[o++] = p; vt[o++] = gx; vt[o++] = gy; } if (sg) { ix[ni++] = nv - 2; ix[ni++] = nv - 1; ix[ni++] = nv; ix[ni++] = nv - 1; ix[ni++] = nv + 1; ix[ni++] = nv; } nv += 2; }
    function pelo(x, y, nx, ny, l, c, w, a, id, co) { for (var j = 0; j <= 5; j++) { var s = j / 5, b = c * l * s * s * .5; pt(x + nx * l * s - ny * b, y + ny * l * s + nx * b, nx - ny * c * s, ny + nx * c * s, w * (1 - .80 * s) + (co || .45) * Math.pow(1 - s, co ? 5 : 7), co ? 2 - Math.min(1, s * 1.5) : a * (1 - .15 * s), id + s, j); } }
    function sitio(o, s) { var f = Math.max(0, Math.min(.9999, s)) * SG, k = f | 0, p = o.P[k], q = o.P[k + 1]; f -= k; return [p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, q.x - p.x, q.y - p.y]; }
    function cintas(t) {
      nv = ni = 0; var i, j, k, o, r, q;
      for (i = 0; i < PE.length; i++) {      /* erizo del borde */
        o = PE[i]; var a = o.u * LP, d = dif(a, ac), ce = Math.exp(-d * d / 1500), me = Math.min(1, .10 + ce * (prox * .75 + fza * .5) * o.g); o.v += (me - o.v) * .09; if (o.v < .03) continue; r = borde(a + Math.sin(t * .0007 * o.g + o.f) * .5);
        var ix1 = m.x + 4 - r[0], iy1 = m.y + 8 - r[1], il = Math.hypot(ix1, iy1) || 1, li = ce * prox * .75, nx = r[2] + ix1 / il * li + -r[3] * o.c * .35, ny = r[3] + iy1 / il * li + r[2] * o.c * .35; il = Math.hypot(nx, ny) || 1;
        var hun = 3, rb = bulto * Math.exp(-d * d / 380) - hun; pelo(r[0] + r[2] * rb, r[1] + r[3] * rb, nx / il, ny / il, (o.l * o.v + 1.5) * (1 + ce * prox * .5) + hun, o.c + Math.sin(t * .0016 * o.g + o.f) * .18 * flujo, o.w * (.6 + .5 * o.v), 1, i, 1.05);
      }
      for (i = N - 1; i >= 0; i--) {
        o = T[i]; if (!o.e) continue; var P = o.P, x, y, ds = Math.hypot(P[SG].x - P[0].x, P[SG].y - P[0].y), es = o.e === 2 ? Math.min(1.12, Math.max(.86, Math.sqrt(150 / Math.max(50, ds)))) : 1;
        for (k = 0; k < SG; k++) {
          var A = P[k - 1] || P[k], B = P[k], D = P[k + 1], E = P[k + 2] || D;
          for (j = 0; j < (k === SG - 1 ? 4 : 3); j++) {
            var u = j / 3, u2 = u * u, u3 = u2 * u, s = (k + u) / SG;
            x = .5 * (2 * B.x + (D.x - A.x) * u + (2 * A.x - 5 * B.x + 4 * D.x - E.x) * u2 + (3 * B.x - A.x - 3 * D.x + E.x) * u3); y = .5 * (2 * B.y + (D.y - A.y) * u + (2 * A.y - 5 * B.y + 4 * D.y - E.y) * u2 + (3 * B.y - A.y - 3 * D.y + E.y) * u3);
            var w = o.w * es * (1 + 2.1 * Math.exp(-s * Math.max(ds, 20) / 6.5) + (o.e === 2 ? .55 * Math.exp(-(1 - s) * ds / 7) : 0)) * (1 + .16 * Math.sin(s * 9 + o.f) + .10 * Math.sin(s * 23 + o.f * 2)); if (o.e !== 2) w *= 1 - .72 * s;
            else if (o.w > .5) { var ca = (i === 0 ? 1.9 * Math.min(1, lazo * 8) * (1 - .8 * Math.max(0, (lazo - .6) / .4)) : .42) * flujo, pl = 0, v; for (v = 0; v < 3; v++) { var pz = s - ((tk * .0105 + v / 3 + o.f) % 1.0); pl += Math.exp(-pz * pz * ds * ds / 46); } w *= 1 + ca * pl; }      /* el negro baja en bultos hacia el cursor */
            pt(x, y, (D.x - A.x) + (E.x - B.x - D.x + A.x) * u, (D.y - A.y) + (E.y - B.y - D.y + A.y) * u, Math.max(.16, w), 1, o.id + s * ds * .11, k || j);
          }
        }
        for (j = 0; j < o.pel.length; j++) { var h = o.pel[j]; q = sitio(o, h.s); var l = Math.hypot(q[2], q[3]) || 1, hx = -q[3] / l * h.d + q[2] / l * .5, hy = q[2] / l * h.d + q[3] / l * .5; l = Math.hypot(hx, hy); pelo(q[0], q[1], hx / l, hy / l, h.l * Math.min(1, ds / 50) * (o.e === 2 ? 1 : .5), h.c, h.w, 1, o.id + j); }
      }
      for (i = 0; i < RE.length; i++) {      /* membranitas entre tendones */
        o = RE[i]; var a1 = T[o.a], b1 = T[o.b]; o.v += ((a1 !== b1 && a1.e === 2 && b1.e === 2 ? 1 : 0) - o.v) * .06; if (o.v < .1 || a1.e !== 2 || b1.e !== 2) continue; var q1 = sitio(a1, o.s), q2 = sitio(b1, Math.min(.95, o.s + o.d)); for (j = 0; j <= 6; j++) { s = j / 6; pt(q1[0] + (q2[0] - q1[0]) * s, q1[1] + (q2[1] - q1[1]) * s + Math.sin(s * 3.1416) * 1.2, q2[0] - q1[0], q2[1] - q1[1], (.15 + .5 * Math.pow(Math.abs(s - .5) * 2, 3)) * o.v, .9, i + s, j); }
      }
      if (vuel > .02) for (i = 0; i < 11; i++) {      /* vueltas alrededor del cursor, y raicitas que se le riegan encima */
        var ap = Math.max(0, Math.min(1, vuel * 13 - i)); if (!ap) continue; var f = i / 10, yy = 2.6 + f * 11.5, an = (yy < 12 ? yy * .74 : 6.5) + 1.6, x0 = yy < 12 ? -1.4 : 2, sl = ((i * 37) % 11 - 5) * .28;
        for (j = 0; j <= 9; j++) { s = j / 9 * ap; q = enCursor(x0 + an * s, yy + sl * (s - .5) * 2 + Math.sin(s * 3.1416) * 1.5); r = enCursor(x0 + an * s + 1, yy + sl * (s - .5) * 2 + Math.sin(s * 3.1416) * 1.5 + Math.cos(s * 3.1416) * .5); pt(q[0], q[1], r[0] - q[0], r[1] - q[1], (.42 + .40 * ((i * 13) % 5) / 4) * (.6 + .4 * ap), 1, i * 3 + s * 2, j); }
      }
    }

    /* ---- piel del botón: píldora mojada que se hincha hacia el cursor ---- */
    function piel() {
      var x, y, q = 0, r = borde(ac), bx = r[0] - r[2] * 6 - gx0, by1 = r[1] - r[3] * 6 - gy0, ccx = cx - gx0, ccy = cy - gy0, hi = bulto;
      for (y = 0; y < gh; y++) for (x = 0; x < gw; x++, q++) {
        var px = (x + .5) * C, py = (y + .5) * C, o = Math.hypot(Math.max(0, Math.abs(px - ccx) - re), py - ccy) - hb, dx = px - bx, dy = py - by1, g = Math.exp(-(dx * dx + dy * dy) / 380); o -= hi * g;
        if (o > 3) { HT[q] = 0; continue; } var z = o > 0 ? 0 : Math.min(1, -o / (hb * .62)); HT[q] = o > 0 ? 0 : Math.sqrt(1 - (1 - z) * (1 - z)) * 9 + hi * .55 * g * Math.min(1, z * 3);
      }
      if (lineal) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.FLOAT, HT); else { for (q = 0; q < HT.length; q++) by[q] = Math.min(255, HT[q] * 12.75); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, by); }
    }
    function pinta(so) {
      gl.useProgram(pp); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.enableVertexAttribArray(pA); gl.vertexAttribPointer(pA, 2, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(pB); gl.vertexAttribPointer(pB, 4, gl.FLOAT, false, 32, 8); gl.enableVertexAttribArray(pT); gl.vertexAttribPointer(pT, 2, gl.FLOAT, false, 32, 24);
      gl.uniform1f(uS, so); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(pA); gl.disableVertexAttribArray(pB); gl.disableVertexAttribArray(pT);
    }
    function dibuja(t) {
      cintas(t); piel(); empapa(); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pp); gl.uniform2f(uW2, W, H); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, vt.subarray(0, nv * 8), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix.subarray(0, ni), gl.DYNAMIC_DRAW);
      /* primero las sombras, luego la piel, y encima tendones y pelos: salen de ella, no de atrás */
      pinta(1);
      /* el relieve vive en su propio cuadrito: el visor se corre hasta el botón */
      gl.viewport(Math.round(gx0 * esc), Math.round((H - gy0 - gH) * esc), Math.round(gW * esc), Math.round(gH * esc)); gl.useProgram(pr); gl.uniform2f(U.W, gW, gH); gl.uniform2f(U.G, gw, gh); gl.uniform1f(U.E, lineal ? 1 : 20); gl.uniform1i(U.X, 0); gl.uniform1f(U.T, t / 9000 % 500);
      gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, gW, 0, 0, gH, gW, gH]), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(la);
      gl.viewport(0, 0, cv.width, cv.height); pinta(0);
      R0.classList.toggle('vn-preso', preso); cur.style.opacity = preso ? 1 : 0; cur.style.transform = 'translate(' + (m.x + ox - 4) + 'px,' + (m.y + oy - 4) + 'px) rotate(' + ang + 'rad)'; luz.style.opacity = (.35 + .65 * Math.max(prox, fza)).toFixed(3);
    }
    function vivo() { if (prox > .01 || preso || hin > .01) return true; for (var i = 0; i < N; i++) if (T[i].e) return true; return false; }
    function paso(t) {
      raf = 0; if (!vis || !listo) return; var rc = cv.getBoundingClientRect(); mr.x = PX - rc.left; mr.y = PY - rc.top;
      acum = Math.min(50, acum + (t0 ? t - t0 : 16.7)); t0 = t; for (var v = 0, h = 0; acum >= 15.5 && v < 3; v++) { simula(); acum -= 16.7; h = 1; } if (h) dibuja(t);
      if (vivo()) raf = requestAnimationFrame(paso); else t0 = 0;
    }
    function despierta() { if (!raf && vis && listo) raf = requestAnimationFrame(paso); }
    function deja() { PX = PY = -9999; for (var i = 0; i < N; i++) if (T[i].e === 1 || T[i].e === 2) suelta(T[i]); preso = false; J.x = J.y = lazo = emp = 0; R0.classList.remove('vn-preso'); cur.style.opacity = 0; despierta(); }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !listo) return; PX = e.clientX; PY = e.clientY; if (raf) return; var r = b.getBoundingClientRect(); if (Math.hypot(Math.max(r.left - PX, 0, PX - r.right), Math.max(r.top - PY, 0, PY - r.bottom)) < 250) { aM.x = PX - cv.getBoundingClientRect().left; aM.y = PY - cv.getBoundingClientRect().top; despierta(); } }, { passive: true });
    document.addEventListener('mouseleave', deja); addEventListener('blur', deja); ['pointercancel', 'dragstart', 'contextmenu'].forEach(function (k) { addEventListener(k, deja); }); addEventListener('scroll', despierta, { passive: true });
    /* si lo tiene pegado al botón, el clic vale para el botón */
    document.addEventListener('click', function (e) { if (e.isTrusted && preso && fuera(m.x, m.y) < 26 && fuera(mr.x, mr.y) > 0 && !(e.target.closest && e.target.closest('a,button'))) { e.preventDefault(); e.stopPropagation(); b.click(); } }, true);
    addEventListener('resize', function () { deja(); medir(); }); medir(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir); setTimeout(medir, 1800);
    if (window.MutationObserver) new MutationObserver(medir).observe(b, { childList: true, characterData: true, subtree: true });
    if (window.IntersectionObserver) new IntersectionObserver(function (s) { vis = s[0].isIntersecting; if (vis) despierta(); else { preso = false; R0.classList.remove('vn-preso'); } }).observe(b);
    cv.addEventListener('webglcontextlost', function () { listo = false; R0.classList.remove('venom', 'vn-preso'); [cv, tx, cur, luz].forEach(function (e) { e.remove(); }); });
  }
  var b = document.querySelector('.btns .btn.main'); if (b) venom(b);
})();
