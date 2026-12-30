import{c as i,r as c,j as e,X as u}from"./index-B7ry4JOQ.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]],f=i("RotateCcw",x);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]],p=i("Search",m);function b({open:t,onClose:r,title:a,subtitle:s,maxWidth:n="max-w-lg",children:d}){return c.useEffect(()=>{if(!t)return;const o=l=>{l.key==="Escape"&&r()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[t,r]),t?e.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-xs",onClick:r,role:"dialog","aria-modal":"true",children:e.jsxs("div",{className:`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] ${n}`,onClick:o=>o.stopPropagation(),children:[e.jsx("div",{className:"h-1.5 w-full bg-gradient-to-r from-primary via-[#b3002d] to-accent"}),e.jsxs("div",{className:"flex items-center justify-between border-b border-line/80 px-6 py-4",children:[e.jsxs("div",{children:[e.jsx("h3",{className:"text-lg font-bold text-neutral-900",children:a}),s&&e.jsx("p",{className:"text-xs text-muted",children:s})]}),e.jsx("button",{type:"button","aria-label":"Close modal",onClick:r,className:"cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-neutral-100 hover:text-neutral-900",children:e.jsx(u,{size:20})})]}),e.jsx("div",{className:"overflow-y-auto p-4 sm:p-6",children:d})]})}):null}const w=(t,r=300)=>{const[a,s]=c.useState(t);return c.useEffect(()=>{const n=setTimeout(()=>{s(t)},r);return()=>clearTimeout(n)},[t,r]),a};export{b as M,f as R,p as S,w as u};
