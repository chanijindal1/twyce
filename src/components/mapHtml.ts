import { Store } from '../data/types';
import { typeOf } from '../theme';
import { LEAFLET_CSS, LEAFLET_JS } from './leafletAssets';

// Leaflet + standard OpenStreetMap tiles (free, no API key; attribution required).
// Every pin has a name tag; tags that would overlap are hidden (the pin stays), so dense areas stay readable.
// Messages out: {select:id} on pin/tag tap, {visible:[ids]} after the map moves.
// Messages in: window.selectStore(id, pan) highlights a pin and shows its tag.
export function mapHtml(stores: Store[], center: [number, number], zoom: number, initial?: string | null, bottomPad = 30) {
  const pts = stores.map((s) => ({ id: s.id, n: s.name, c: typeOf(s.type).color, a: s.lat, o: s.lng, r: s.why ? 1 : 0 }));
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${LEAFLET_CSS}</style>
<script>${LEAFLET_JS.replace(/<\/script>/gi, '<\\/script>')}</script>
<style>html,body,#m{margin:0;height:100%;font-family:-apple-system,system-ui,sans-serif;background:#EDEBE4}
.leaflet-tile-pane{filter:saturate(.55) brightness(1.04)}
.tag{background:#fff;border:0;border-radius:999px;padding:2px 8px;font-size:11.5px;font-weight:600;color:#2F3A2E;box-shadow:0 1px 3px rgba(0,0,0,.25);white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis;cursor:pointer;pointer-events:auto}
.tag:before{display:none}.tag.off{visibility:hidden}.tag.on{background:#2F3A2E;color:#fff;z-index:1000}</style></head>
<body><div id="m"></div><script>
var pts=${JSON.stringify(pts)};
var map=L.map('m',{zoomControl:false}).setView(${JSON.stringify(center)},${zoom});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
function send(o){var m=JSON.stringify(o);if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(m)}else{window.parent.postMessage(m,'*')}}
var marks={},cur=null,b=[];
function style(p,on){return {radius:on?11:7,color:on?'#2F3A2E':'#fff',weight:on?3:2,fillColor:p.c,fillOpacity:1}}
function tap(id){selectStore(id,false);send({select:id})}
pts.forEach(function(p){var mk=L.circleMarker([p.a,p.o],style(p,false)).addTo(map);
mk.bindTooltip(p.n.replace(/&/g,'&amp;').replace(/</g,'&lt;'),{permanent:true,direction:'right',offset:[8,0],className:'tag',interactive:true});
mk.on('click',function(){tap(p.id)});marks[p.id]={m:mk,p:p};b.push([p.a,p.o]);});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tag');if(!t)return;for(var id in marks){var tt=marks[id].m.getTooltip();if(tt&&tt.getElement()===t){tap(id);break}}});
// Hide overlapping tags: selected first, then shops with a write-up, then the rest.
function declutter(){var placed=[],order=pts.slice().sort(function(x,y){return (y.id===cur)-(x.id===cur)||y.r-x.r});
order.forEach(function(p){var el=marks[p.id].m.getTooltip().getElement();if(!el)return;el.classList.remove('off');
var r=el.getBoundingClientRect();if(r.right<0||r.left>innerWidth||r.bottom<0||r.top>innerHeight)return;
var hit=placed.some(function(q){return !(r.right+2<q.left||r.left-2>q.right||r.bottom+1<q.top||r.top-1>q.bottom)});
if(hit&&p.id!==cur){el.classList.add('off')}else{placed.push(r)}});}
function visible(){var bb=map.getBounds();send({visible:pts.filter(function(p){return bb.contains([p.a,p.o])}).map(function(p){return p.id})})}
map.on('zoomend moveend',function(){declutter();visible()});
window.selectStore=function(id,pan){if(cur&&marks[cur]){marks[cur].m.setStyle(style(marks[cur].p,false));var o=marks[cur].m.getTooltip().getElement();o&&o.classList.remove('on')}
cur=id;var k=marks[id];if(!k)return;k.m.setStyle(style(k.p,true));k.m.bringToFront();var el=k.m.getTooltip().getElement();el&&el.classList.add('on');
if(pan!==false){map.setView([k.p.a,k.p.o],Math.max(map.getZoom(),15),{animate:true})}else{declutter()}};
window.addEventListener('message',function(e){try{var d=JSON.parse(e.data);if(d.select)selectStore(d.select,true)}catch(x){}});
if(b.length>1){map.fitBounds(b,{paddingTopLeft:[20,20],paddingBottomRight:[20,${bottomPad}],maxZoom:15})}else if(b.length===1){map.setView(b[0],16)}
${initial ? `selectStore(${JSON.stringify(initial)},false);` : ''}
setTimeout(function(){declutter();visible()},50);
</script></body></html>`;
}
