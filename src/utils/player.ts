import { GameEntry, bestKey } from "../data/games";

export function hasGL(level = 1): boolean {
  try {
    const c = document.createElement("canvas");
    if (level === 2) return !!c.getContext("webgl2");
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext("webgl") || c.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function noGlCard(name: string): string {
  return (
    "<!doctype html><html><head><meta charset='utf-8'><style>" +
    "html,body{height:100%;margin:0}" +
    "body{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;" +
    "background:radial-gradient(circle at 50% 30%,#241832,#07080f 70%);color:#eef1ff;" +
    "font:15px/1.6 ui-sans-serif,system-ui,Arial;text-align:center;padding:34px}" +
    "h1{font-size:19px;letter-spacing:.16em;margin:0;color:#ff5c8a}" +
    "p{max-width:440px;margin:0;color:#9fb0d8;font-size:13px}" +
    "code{background:#151c2c;padding:2px 6px;border-radius:4px;color:#ffd34d}</style></head><body>" +
    `<h1>${name} NEEDS 3D GRAPHICS</h1>` +
    "<p>This cabinet renders with WebGL, and this browser says WebGL is unavailable.</p>" +
    "<p>Usually that is hardware acceleration being off, or a device policy. Try " +
    "<code>chrome://settings/system</code> &rarr; enable &ldquo;Use graphics acceleration when available&rdquo;, " +
    "or open the lobby in another browser. Every 2D cabinet still works.</p>" +
    "<p style='opacity:.6;font-size:11px'>ESC or &larr; BACK TO LOBBY to pick something else.</p>" +
    "</body></html>"
  );
}

export function buildScoreShim(game: GameEntry): string {
  const id = String(bestKey(game)).replace(/[^a-z0-9_-]/gi, "");
  const pre = `__lobby:${id}:`;
  const js = [
    "(function(){",
    `var ID=${JSON.stringify(id)},P=${JSON.stringify(pre)};`,
    "function post(v){v=Number(v);if(!isFinite(v)||v<=0||v>1e9)return;",
    "try{parent.postMessage({type:'lobby:score',game:ID,value:v},'*')}catch(e){}}",
    "function numOf(x,d){if(typeof x==='number')return isFinite(x)?x:null;",
    "if(typeof x!=='string')return null;var s=x.trim();",
    "if(/^-?\\d+(\\.\\d+)?$/.test(s))return Number(s);",
    "if(s.charAt(0)==='{'||s.charAt(0)==='['){try{return deep(JSON.parse(s),d)}catch(e){return null}}",
    "return null}",
    "function deep(o,d){if(!o||typeof o!=='object'||d>3)return null;var best=null;",
    "for(var k in o){if(!Object.prototype.hasOwnProperty.call(o,k))continue;var v=o[k];",
    "if(v&&typeof v==='object'){var n2=deep(v,d+1);if(n2!==null&&(best===null||n2>best))best=n2;continue}",
    "if(/score|best|high|record|top|points|pts|max/i.test(k)){var n=numOf(v,d+1);",
    "if(n!==null&&(best===null||n>best))best=n}}return best}",
    "window.lobbyScore=post;window.LOBBY=window.LOBBY||{submitScore:post};",
    "try{var sp=window.Storage.prototype,gi=sp.getItem,si=sp.setItem,ri=sp.removeItem;",
    "sp.getItem=function(k){var v=gi.call(this,P+k);return v===null?gi.call(this,k):v};",
    "sp.setItem=function(k,v){try{if(/score|best|high|record|top/i.test(String(k))){var n=numOf(v,0);if(n!==null)post(n)}}catch(e){}return si.call(this,P+k,v)};",
    "sp.removeItem=function(k){return ri.call(this,P+k)};",
    "sp.clear=function(){var d=[];for(var i=0;i<this.length;i++){var k=this.key(i);if(k&&k.indexOf(P)===0)d.push(k)}for(var j=0;j<d.length;j++)ri.call(this,d[j])};}catch(e){}",
    "})();",
  ].join("");
  return `<script>${js}<\/script>`;
}

export function buildInjectedMarkup(game: GameEntry, rawHtml: string): string {
  const shim =
    "<script>(function(){try{window.localStorage.getItem('_t');return;}catch(e){}" +
    "var m={};try{Object.defineProperty(window,'localStorage',{configurable:true,value:{" +
    "getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)}," +
    "removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null}," +
    "get length(){return Object.keys(m).length}}})}catch(e2){}})();<\/script>";

  const hint =
    "<div id='lobbyhint' style='position:fixed;left:50%;bottom:12px;transform:translateX(-50%);" +
    "z-index:2147483646;background:rgba(8,10,20,.86);color:#dbe6ff;font:700 11px/1.5 ui-sans-serif,system-ui,Arial;" +
    "letter-spacing:.12em;padding:8px 15px;border-radius:999px;border:1px solid rgba(150,190,255,.28);" +
    "pointer-events:none;transition:opacity .45s;text-transform:uppercase'>Click or press a key to play</div>" +
    "<script>(function(){var h=document.getElementById('lobbyhint');" +
    "function go(){if(h){h.style.opacity=0;}}setTimeout(go,3600);" +
    "window.addEventListener('keydown',go,{once:true});window.addEventListener('mousedown',go,{once:true});" +
    "window.addEventListener('touchstart',go,{once:true});})();<\/script>";

  const guard =
    shim +
    hint +
    "<script>document.addEventListener('keydown',function(e){" +
    "if(e.key==='Escape'){e.preventDefault();e.stopPropagation();" +
    "try{parent.postMessage('lobby:close','*');}catch(err){}}},true);<\/script>";

  const sc = buildScoreShim(game);
  let markup = /<head[^>]*>/i.test(rawHtml)
    ? rawHtml.replace(/<head[^>]*>/i, (m) => m + sc)
    : sc + rawHtml;

  markup = /<\/body>/i.test(markup)
    ? markup.replace(/<\/body>/i, guard + "</body>")
    : markup + guard;

  return markup;
}

export function harvestFrameScore(
  frame: HTMLIFrameElement | null,
  game: GameEntry | null
): number {
  if (!frame || !game) return 0;
  try {
    const id = String(bestKey(game)).replace(/[^a-z0-9_-]/gi, "");
    const ls = frame.contentWindow?.localStorage;
    if (!ls) return 0;
    const pre = `__lobby:${id}:`;
    let best = 0;
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (!k || k.indexOf(pre) !== 0) continue;
      if (!/score|best|high|record|top/i.test(k.slice(pre.length))) continue;
      const raw = ls.getItem(k);
      if (raw === null) continue;
      let n = raw === "" ? NaN : Number(raw);
      if (!Number.isFinite(n) || n <= 0 || n > 1e9) {
        n = NaN;
        if (raw.charAt(0) === "{") {
          try {
            const o = JSON.parse(raw) as Record<string, unknown>;
            Object.keys(o).forEach((kk) => {
              if (!/score|best|high|record|top/i.test(kk)) return;
              const v = Number(o[kk]);
              if (Number.isFinite(v) && v > 0 && v < 1e9 && !(v <= (n || 0))) {
                n = v;
              }
            });
          } catch {
            // ignore bad json
          }
        }
      }
      if (Number.isFinite(n) && n > best) best = n;
    }
    return best;
  } catch {
    return 0;
  }
}
