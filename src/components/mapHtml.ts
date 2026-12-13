import { Store } from '../data/types';
import { typeOf } from '../theme';
import { LEAFLET_CSS, LEAFLET_JS } from './leafletAssets';

// Leaflet + standard OpenStreetMap tiles (free, no API key; attribution required).
// Messages out: {select:id} when a pin is tapped. Messages in: window.selectStore(id) highlights + pans.
export function mapHtml(stores: Store[], center: [number, number], zoom: number, initial?: string | null) {
  const pts = stores.map((s) => ({ id: s.id, c: typeOf(s.type).color, a: s.lat, o: s.lng }));
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${LEAFLET_CSS}</style>
<script>${LEAFLET_JS.replace(/<\/script>/gi, '<\\/script>')}</script>
<style>html,body,#m{margin:0;height:100%;font-family:-apple-system,system-ui,sans-serif;background:#EDEBE4}
.leaflet-tile-pane{filter:saturate(.55) brightness(1.04)}</style></head>
<body><div id="m"></div><script>
var pts=${JSON.stringify(pts)};
var map=L.map('m',{zoomControl:false}).setView(${JSON.stringify(center)},${zoom});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
function send(o){var m=JSON.stringify(o);if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(m)}else{window.parent.postMessage(m,'*')}}
var marks={},cur=null,b=[];
function style(p,on){return {radius:on?13:8,color:on?'#2F3A2E':'#fff',weight:on?3:2,fillColor:p.c,fillOpacity:1}}
pts.forEach(function(p){var mk=L.circleMarker([p.a,p.o],style(p,false)).addTo(map);marks[p.id]={m:mk,p:p};
mk.on('click',function(){selectStore(p.id,false);send({select:p.id})});b.push([p.a,p.o]);});
window.selectStore=function(id,pan){if(cur&&marks[cur]){marks[cur].m.setStyle(style(marks[cur].p,false))}
cur=id;var k=marks[id];if(!k)return;k.m.setStyle(style(k.p,true));k.m.bringToFront();if(pan!==false){map.panTo([k.p.a,k.p.o],{animate:true})}};
window.addEventListener('message',function(e){try{var d=JSON.parse(e.data);if(d.select)selectStore(d.select,true)}catch(x){}});
if(b.length>1){map.fitBounds(b,{paddingTopLeft:[30,30],paddingBottomRight:[30,130],maxZoom:15})}
${initial ? `selectStore(${JSON.stringify(initial)},false);` : ''}
</script></body></html>`;
}
