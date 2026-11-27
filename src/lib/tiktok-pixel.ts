// TikTok Pixel base code. Shared by the raw store pages (static-page.ts) and the React pages
// (__root.tsx), mirroring x-pixel.ts.
export const TIKTOK_PIXEL_ID = "DC4A2N3C77U205ON7TA0";

export const TIKTOK_PIXEL_SCRIPT = `!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('${TIKTOK_PIXEL_ID}');
  ttq.page();
  try { var clickId = new URLSearchParams(w.location.search).get('ttclid'); if(clickId) w.sessionStorage.setItem('ps-tiktok-ttclid', clickId.slice(0,200)); } catch(e) {}
}(window, document, 'ttq');`;

const HEAD_TAG = `<!-- TikTok Pixel Code Start --><script>${TIKTOK_PIXEL_SCRIPT}</script><!-- TikTok Pixel Code End -->`;

export function injectTikTokPixel(html: string): string {
  if (html.includes(`ttq.load('${TIKTOK_PIXEL_ID}')`)) return html;
  const i = html.search(/<\/head>/i);
  return i === -1 ? html : html.slice(0, i) + HEAD_TAG + html.slice(i);
}
