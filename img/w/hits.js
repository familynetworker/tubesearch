/* counts for the command center: which page, which button. No cookies, nothing about who. */
(function(){if(!/(^|\.)tubesearch\.app$|^127\.0\.0\.1$/.test(location.hostname)||navigator.webdriver&&!window.tsHitTest)return;
var p=(location.pathname.replace(/^\/|\/(index\.html)?$/g,'')||'home').replace(/\.html$/,'').replace(/^niche\/.*/,'niche'),once={};
function hit(a,one){if(one){if(once[a])return;once[a]=1}try{navigator.sendBeacon('/look/hit',JSON.stringify({p:p,a:a}))}catch(e){}}window.tsHit=hit;
setTimeout(function(){var n;try{n=!sessionStorage.tsV;sessionStorage.tsV=1}catch(e){n=0}if(n)hit('visit');hit('view',1)},2000);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;if(a.hasAttribute('data-pay')||/buy\.stripe\.com/.test(a.href))hit('plan');else if(/\/fly(\?|\/|$)/.test(a.href))hit('game');else if(/\/weekly/.test(a.href))hit('news')},true)})();
