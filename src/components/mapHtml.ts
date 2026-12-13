import { Store } from '../data/types';
import { typeOf } from '../theme';
import { LEAFLET_CSS, LEAFLET_JS } from './leafletAssets';

// Leaflet + standard OpenStreetMap tiles (free, no API key; attribution required).
export function mapHtml(stores: Store[], center: [number, number], zoom: number) {
  const pts = stores.map((s) => ({ id: s.id, n: s.name, t: typeOf(s.type).label, c: typeOf(s.type).color, a: s.lat, o: s.lng }));
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${LEAFLET_CSS}</style>
<script>${LEAFLET_JS.replace(/<\/script>/gi, '<\\/script>')}</script>
<style>html,body,#m{margin:0;height:100%;font-family:-apple-system,system-ui,sans-serif}
.leaflet-popup-content{margin:10px 12px}.pn{font-weight:600;font-size:14px;color:#2F3A2E}.pt{font-size:12px;color:#6B7468;margin:2px 0 6px}
.leaflet-tile-pane{filter:saturate(.55) brightness(1.04)}
.pb{background:#7E9C78;color:#fff;border:0;border-radius:8px;padding:6px 10px;font-weight:600;font-size:13px}</style></head>
<body><div id="m"></div><script>
var pts=${JSON.stringify(pts)};
var map=L.map('m',{zoomControl:false}).setView(${JSON.stringify(center)},${zoom});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
function send(id){var m=JSON.stringify({open:id});if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(m)}else{window.parent.postMessage(m,'*')}}
var b=[];
pts.forEach(function(p){var mk=L.circleMarker([p.a,p.o],{radius:8,color:'#fff',weight:2,fillColor:p.c,fillOpacity:1}).addTo(map);
mk.bindPopup('<div class="pn">'+p.n.replace(/</g,'&lt;')+'</div><div class="pt">'+p.t+'</div><button class="pb" onclick="send(\\''+p.id+'\\')">View details</button>');b.push([p.a,p.o]);});
if(b.length>1){map.fitBounds(b,{padding:[30,30],maxZoom:15})}
</script></body></html>`;
}
