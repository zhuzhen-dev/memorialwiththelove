(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))n(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const c of s.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&n(c)}).observe(document,{childList:!0,subtree:!0});function e(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(r){if(r.ep)return;r.ep=!0;const s=e(r);fetch(r.href,s)}})();const ro=(i,t)=>t.some(e=>i instanceof e);let ra,sa;function Jl(){return ra||(ra=[IDBIndex,IDBObjectStore,IDBCursor,IDBDatabase,IDBTransaction])}function Ql(){return sa||(sa=["advance","continue","continuePrimaryKey"].map(i=>IDBCursor.prototype[i]))}const so=new WeakMap,Ss=new WeakMap,rs=new WeakMap;function tu(i){const t=new Promise((e,n)=>{const r=()=>{i.removeEventListener("success",s),i.removeEventListener("error",c)},s=()=>{e(hi(i.result)),r()},c=()=>{n(i.error),r()};i.addEventListener("success",s),i.addEventListener("error",c)});return rs.set(t,i),t}function eu(i){if(so.has(i))return;const t=new Promise((e,n)=>{const r=()=>{i.removeEventListener("complete",s),i.removeEventListener("error",c),i.removeEventListener("abort",c)},s=()=>{e(),r()},c=()=>{n(i.error||new DOMException("AbortError","AbortError")),r()};i.addEventListener("complete",s),i.addEventListener("error",c),i.addEventListener("abort",c)});so.set(i,t)}let oo={get(i,t,e){if(i instanceof IDBTransaction){if(t==="done")return so.get(i);if(t==="store")return e.objectStoreNames[1]?void 0:e.objectStore(e.objectStoreNames[0])}return hi(i[t])},set(i,t,e){return i[t]=e,!0},has(i,t){return i instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in i}};function zc(i){oo=i(oo)}function nu(i){return Ql().includes(i)?function(...t){return i.apply(ao(this),t),hi(this.request)}:function(...t){return hi(i.apply(ao(this),t))}}function iu(i){return typeof i=="function"?nu(i):(i instanceof IDBTransaction&&eu(i),ro(i,Jl())?new Proxy(i,oo):i)}function hi(i){if(i instanceof IDBRequest)return tu(i);if(Ss.has(i))return Ss.get(i);const t=iu(i);return Object.is(t,i)||(Ss.set(i,t),rs.set(t,i)),t}const ao=i=>rs.get(i);function ru(i,t,{blocked:e,upgrade:n,blocking:r,terminated:s}={}){const c=indexedDB.open(i,t),a=hi(c);return n&&c.addEventListener("upgradeneeded",u=>{n(hi(c.result),u.oldVersion,u.newVersion,hi(c.transaction),u)}),e&&c.addEventListener("blocked",u=>e(u.oldVersion,u.newVersion,u)),a.then(u=>{s&&u.addEventListener("close",()=>s()),r&&u.addEventListener("versionchange",h=>r(h.oldVersion,h.newVersion,h))}).catch(()=>{}),a}const su=["get","getKey","getAll","getAllKeys","count"],ou=["put","add","delete","clear"],Es={};function oa(i,t){if(!(i instanceof IDBDatabase&&!(t in i)&&typeof t=="string"))return;if(Es[t])return Es[t];const e=t.replace(/FromIndex$/,""),n=t!==e,r=ou.includes(e);if(!(e in(n?IDBIndex:IDBObjectStore).prototype)||!(r||su.includes(e)))return;const s=async function(c,...a){const u=this.transaction(c,r?"readwrite":"readonly");let h=u.store;return n&&(h=h.index(a.shift())),(await Promise.all([h[e](...a),r&&u.done]))[0]};return Es[t]=s}zc(i=>({...i,get:(t,e,n)=>oa(t,e)||i.get(t,e,n),has:(t,e)=>!!oa(t,e)||i.has(t,e)}));const au=["advance","continue","continuePrimaryKey"],aa={},co=new WeakMap,Gc=new WeakMap,cu={get(i,t){if(!au.includes(t))return i[t];let e=aa[t];return e||(e=aa[t]=function(...n){co.set(this,Gc.get(this)[t](...n))}),e}};async function*lu(...i){let t=this;if(t instanceof IDBCursor||(t=await t.openCursor(...i)),!t)return;t=t;const e=new Proxy(t,cu);for(Gc.set(e,t),rs.set(e,ao(t));t;)yield e,t=await(co.get(e)||t.continue()),co.delete(e)}function ca(i,t){return t===Symbol.asyncIterator&&ro(i,[IDBIndex,IDBObjectStore,IDBCursor])||t==="iterate"&&ro(i,[IDBIndex,IDBObjectStore])}zc(i=>({...i,get(t,e,n){return ca(t,e)?lu:i.get(t,e,n)},has(t,e){return ca(t,e)||i.has(t,e)}}));const uu="ChristmasMemoriesDB",hu=1,Gn="photos",lo="scene_state";let mn=null;async function _i(){return mn||(mn=await ru(uu,hu,{upgrade(i){i.objectStoreNames.contains(Gn)||i.createObjectStore(Gn,{keyPath:"id"}).createIndex("createdAt","createdAt"),i.objectStoreNames.contains(lo)||i.createObjectStore(lo,{keyPath:"scene"})}}),mn)}function fu(i){return new Promise((t,e)=>{const n=new FileReader;n.onload=()=>t(n.result),n.onerror=e,n.readAsDataURL(i)})}async function du(i,t={}){await _i();const e=t.id||`photo_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,n=await fu(i),r={id:e,blob:i instanceof Blob?i:new Blob([i]),dataUrl:n,name:t.name||i.name||"photo",type:t.type||i.type||"image/jpeg",createdAt:Date.now(),scenePositions:t.scenePositions||{},rotation:t.rotation||0,scale:t.scale||1,...t};return await mn.put(Gn,r),r}async function To(){return await _i(),(await mn.getAll(Gn)).map(t=>({id:t.id,dataUrl:t.dataUrl,name:t.name,createdAt:t.createdAt,scenePositions:t.scenePositions||{},rotation:t.rotation||0,scale:t.scale||1}))}async function bo(i){return await _i(),await mn.get(Gn,i)}async function pu(i,t,e){await _i();const n=await mn.get(Gn,i);return n?(n.scenePositions=n.scenePositions||{},n.scenePositions[t]=e,await mn.put(Gn,n),!0):!1}async function mu(i){return await _i(),await mn.delete(Gn,i),!0}async function gu(i){localStorage.setItem("activeScene",i)}function _u(){return localStorage.getItem("activeScene")||"starfield"}async function vu(){try{const i=await To();let t=0;i.forEach(n=>{n.dataUrl&&(t+=Math.round(n.dataUrl.length*3/4))});let e=0;for(let n in localStorage)e+=localStorage[n].length;return t+=e,{bytes:t,kb:(t/1024).toFixed(1),mb:(t/1024/1024).toFixed(2)}}catch{return{bytes:0,kb:"0",mb:"0"}}}async function xu(){return await _i(),await mn.clear(Gn),await mn.clear(lo),localStorage.removeItem("activeScene"),!0}var zn=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{},la={};(function(){var i;function t(o){var l=0;return function(){return l<o.length?{done:!1,value:o[l++]}:{done:!0}}}var e=typeof Object.defineProperties=="function"?Object.defineProperty:function(o,l,m){return o==Array.prototype||o==Object.prototype||(o[l]=m.value),o};function n(o){o=[typeof globalThis=="object"&&globalThis,o,typeof window=="object"&&window,typeof self=="object"&&self,typeof zn=="object"&&zn];for(var l=0;l<o.length;++l){var m=o[l];if(m&&m.Math==Math)return m}throw Error("Cannot find global object")}var r=n(this);function s(o,l){if(l)t:{var m=r;o=o.split(".");for(var y=0;y<o.length-1;y++){var C=o[y];if(!(C in m))break t;m=m[C]}o=o[o.length-1],y=m[o],l=l(y),l!=y&&l!=null&&e(m,o,{configurable:!0,writable:!0,value:l})}}s("Symbol",function(o){function l(D){if(this instanceof l)throw new TypeError("Symbol is not a constructor");return new m(y+(D||"")+"_"+C++,D)}function m(D,L){this.h=D,e(this,"description",{configurable:!0,writable:!0,value:L})}if(o)return o;m.prototype.toString=function(){return this.h};var y="jscomp_symbol_"+(1e9*Math.random()>>>0)+"_",C=0;return l}),s("Symbol.iterator",function(o){if(o)return o;o=Symbol("Symbol.iterator");for(var l="Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array".split(" "),m=0;m<l.length;m++){var y=r[l[m]];typeof y=="function"&&typeof y.prototype[o]!="function"&&e(y.prototype,o,{configurable:!0,writable:!0,value:function(){return c(t(this))}})}return o});function c(o){return o={next:o},o[Symbol.iterator]=function(){return this},o}function a(o){var l=typeof Symbol<"u"&&Symbol.iterator&&o[Symbol.iterator];return l?l.call(o):{next:t(o)}}function u(o){if(!(o instanceof Array)){o=a(o);for(var l,m=[];!(l=o.next()).done;)m.push(l.value);o=m}return o}var h=typeof Object.assign=="function"?Object.assign:function(o,l){for(var m=1;m<arguments.length;m++){var y=arguments[m];if(y)for(var C in y)Object.prototype.hasOwnProperty.call(y,C)&&(o[C]=y[C])}return o};s("Object.assign",function(o){return o||h});var p=typeof Object.create=="function"?Object.create:function(o){function l(){}return l.prototype=o,new l},g;if(typeof Object.setPrototypeOf=="function")g=Object.setPrototypeOf;else{var _;t:{var x={a:!0},v={};try{v.__proto__=x,_=v.a;break t}catch{}_=!1}g=_?function(o,l){if(o.__proto__=l,o.__proto__!==l)throw new TypeError(o+" is not extensible");return o}:null}var M=g;function d(o,l){if(o.prototype=p(l.prototype),o.prototype.constructor=o,M)M(o,l);else for(var m in l)if(m!="prototype")if(Object.defineProperties){var y=Object.getOwnPropertyDescriptor(l,m);y&&Object.defineProperty(o,m,y)}else o[m]=l[m];o.ya=l.prototype}function f(){this.m=!1,this.j=null,this.i=void 0,this.h=1,this.v=this.s=0,this.l=null}function P(o){if(o.m)throw new TypeError("Generator is already running");o.m=!0}f.prototype.u=function(o){this.i=o};function b(o,l){o.l={ma:l,na:!0},o.h=o.s||o.v}f.prototype.return=function(o){this.l={return:o},this.h=this.v};function w(o,l,m){return o.h=m,{value:l}}function G(o){this.h=new f,this.i=o}function F(o,l){P(o.h);var m=o.h.j;return m?I(o,"return"in m?m.return:function(y){return{value:y,done:!0}},l,o.h.return):(o.h.return(l),nt(o))}function I(o,l,m,y){try{var C=l.call(o.h.j,m);if(!(C instanceof Object))throw new TypeError("Iterator result "+C+" is not an object");if(!C.done)return o.h.m=!1,C;var D=C.value}catch(L){return o.h.j=null,b(o.h,L),nt(o)}return o.h.j=null,y.call(o.h,D),nt(o)}function nt(o){for(;o.h.h;)try{var l=o.i(o.h);if(l)return o.h.m=!1,{value:l.value,done:!1}}catch(m){o.h.i=void 0,b(o.h,m)}if(o.h.m=!1,o.h.l){if(l=o.h.l,o.h.l=null,l.na)throw l.ma;return{value:l.return,done:!0}}return{value:void 0,done:!0}}function A(o){this.next=function(l){return P(o.h),o.h.j?l=I(o,o.h.j.next,l,o.h.u):(o.h.u(l),l=nt(o)),l},this.throw=function(l){return P(o.h),o.h.j?l=I(o,o.h.j.throw,l,o.h.u):(b(o.h,l),l=nt(o)),l},this.return=function(l){return F(o,l)},this[Symbol.iterator]=function(){return this}}function S(o){function l(y){return o.next(y)}function m(y){return o.throw(y)}return new Promise(function(y,C){function D(L){L.done?y(L.value):Promise.resolve(L.value).then(l,m).then(D,C)}D(o.next())})}function U(o){return S(new A(new G(o)))}s("Promise",function(o){function l(L){this.i=0,this.j=void 0,this.h=[],this.u=!1;var z=this.l();try{L(z.resolve,z.reject)}catch(j){z.reject(j)}}function m(){this.h=null}function y(L){return L instanceof l?L:new l(function(z){z(L)})}if(o)return o;m.prototype.i=function(L){if(this.h==null){this.h=[];var z=this;this.j(function(){z.m()})}this.h.push(L)};var C=r.setTimeout;m.prototype.j=function(L){C(L,0)},m.prototype.m=function(){for(;this.h&&this.h.length;){var L=this.h;this.h=[];for(var z=0;z<L.length;++z){var j=L[z];L[z]=null;try{j()}catch(ot){this.l(ot)}}}this.h=null},m.prototype.l=function(L){this.j(function(){throw L})},l.prototype.l=function(){function L(ot){return function(dt){j||(j=!0,ot.call(z,dt))}}var z=this,j=!1;return{resolve:L(this.I),reject:L(this.m)}},l.prototype.I=function(L){if(L===this)this.m(new TypeError("A Promise cannot resolve to itself"));else if(L instanceof l)this.L(L);else{t:switch(typeof L){case"object":var z=L!=null;break t;case"function":z=!0;break t;default:z=!1}z?this.F(L):this.s(L)}},l.prototype.F=function(L){var z=void 0;try{z=L.then}catch(j){this.m(j);return}typeof z=="function"?this.M(z,L):this.s(L)},l.prototype.m=function(L){this.v(2,L)},l.prototype.s=function(L){this.v(1,L)},l.prototype.v=function(L,z){if(this.i!=0)throw Error("Cannot settle("+L+", "+z+"): Promise already settled in state"+this.i);this.i=L,this.j=z,this.i===2&&this.K(),this.H()},l.prototype.K=function(){var L=this;C(function(){if(L.D()){var z=r.console;typeof z<"u"&&z.error(L.j)}},1)},l.prototype.D=function(){if(this.u)return!1;var L=r.CustomEvent,z=r.Event,j=r.dispatchEvent;return typeof j>"u"?!0:(typeof L=="function"?L=new L("unhandledrejection",{cancelable:!0}):typeof z=="function"?L=new z("unhandledrejection",{cancelable:!0}):(L=r.document.createEvent("CustomEvent"),L.initCustomEvent("unhandledrejection",!1,!0,L)),L.promise=this,L.reason=this.j,j(L))},l.prototype.H=function(){if(this.h!=null){for(var L=0;L<this.h.length;++L)D.i(this.h[L]);this.h=null}};var D=new m;return l.prototype.L=function(L){var z=this.l();L.T(z.resolve,z.reject)},l.prototype.M=function(L,z){var j=this.l();try{L.call(z,j.resolve,j.reject)}catch(ot){j.reject(ot)}},l.prototype.then=function(L,z){function j(Rt,Mt){return typeof Rt=="function"?function(zt){try{ot(Rt(zt))}catch(te){dt(te)}}:Mt}var ot,dt,Bt=new l(function(Rt,Mt){ot=Rt,dt=Mt});return this.T(j(L,ot),j(z,dt)),Bt},l.prototype.catch=function(L){return this.then(void 0,L)},l.prototype.T=function(L,z){function j(){switch(ot.i){case 1:L(ot.j);break;case 2:z(ot.j);break;default:throw Error("Unexpected state: "+ot.i)}}var ot=this;this.h==null?D.i(j):this.h.push(j),this.u=!0},l.resolve=y,l.reject=function(L){return new l(function(z,j){j(L)})},l.race=function(L){return new l(function(z,j){for(var ot=a(L),dt=ot.next();!dt.done;dt=ot.next())y(dt.value).T(z,j)})},l.all=function(L){var z=a(L),j=z.next();return j.done?y([]):new l(function(ot,dt){function Bt(zt){return function(te){Rt[zt]=te,Mt--,Mt==0&&ot(Rt)}}var Rt=[],Mt=0;do Rt.push(void 0),Mt++,y(j.value).T(Bt(Rt.length-1),dt),j=z.next();while(!j.done)})},l});function V(o,l){o instanceof String&&(o+="");var m=0,y=!1,C={next:function(){if(!y&&m<o.length){var D=m++;return{value:l(D,o[D]),done:!1}}return y=!0,{done:!0,value:void 0}}};return C[Symbol.iterator]=function(){return C},C}s("Array.prototype.keys",function(o){return o||function(){return V(this,function(l){return l})}}),s("Array.prototype.fill",function(o){return o||function(l,m,y){var C=this.length||0;for(0>m&&(m=Math.max(0,C+m)),(y==null||y>C)&&(y=C),y=Number(y),0>y&&(y=Math.max(0,C+y)),m=Number(m||0);m<y;m++)this[m]=l;return this}});function $(o){return o||Array.prototype.fill}s("Int8Array.prototype.fill",$),s("Uint8Array.prototype.fill",$),s("Uint8ClampedArray.prototype.fill",$),s("Int16Array.prototype.fill",$),s("Uint16Array.prototype.fill",$),s("Int32Array.prototype.fill",$),s("Uint32Array.prototype.fill",$),s("Float32Array.prototype.fill",$),s("Float64Array.prototype.fill",$),s("Object.is",function(o){return o||function(l,m){return l===m?l!==0||1/l===1/m:l!==l&&m!==m}}),s("Array.prototype.includes",function(o){return o||function(l,m){var y=this;y instanceof String&&(y=String(y));var C=y.length;for(m=m||0,0>m&&(m=Math.max(m+C,0));m<C;m++){var D=y[m];if(D===l||Object.is(D,l))return!0}return!1}}),s("String.prototype.includes",function(o){return o||function(l,m){if(this==null)throw new TypeError("The 'this' value for String.prototype.includes must not be null or undefined");if(l instanceof RegExp)throw new TypeError("First argument to String.prototype.includes must not be a regular expression");return this.indexOf(l,m||0)!==-1}});var N=this||self;function W(o,l){o=o.split(".");var m=N;o[0]in m||typeof m.execScript>"u"||m.execScript("var "+o[0]);for(var y;o.length&&(y=o.shift());)o.length||l===void 0?m[y]&&m[y]!==Object.prototype[y]?m=m[y]:m=m[y]={}:m[y]=l}function O(o){var l;t:{if((l=N.navigator)&&(l=l.userAgent))break t;l=""}return l.indexOf(o)!=-1}var X=Array.prototype.map?function(o,l){return Array.prototype.map.call(o,l,void 0)}:function(o,l){for(var m=o.length,y=Array(m),C=typeof o=="string"?o.split(""):o,D=0;D<m;D++)D in C&&(y[D]=l.call(void 0,C[D],D,o));return y},J={},et=null;function it(o){var l=o.length,m=3*l/4;m%3?m=Math.floor(m):"=.".indexOf(o[l-1])!=-1&&(m="=.".indexOf(o[l-2])!=-1?m-2:m-1);var y=new Uint8Array(m),C=0;return ht(o,function(D){y[C++]=D}),C!==m?y.subarray(0,C):y}function ht(o,l){function m(j){for(;y<o.length;){var ot=o.charAt(y++),dt=et[ot];if(dt!=null)return dt;if(!/^[\s\xa0]*$/.test(ot))throw Error("Unknown base64 encoding at char: "+ot)}return j}ut();for(var y=0;;){var C=m(-1),D=m(0),L=m(64),z=m(64);if(z===64&&C===-1)break;l(C<<2|D>>4),L!=64&&(l(D<<4&240|L>>2),z!=64&&l(L<<6&192|z))}}function ut(){if(!et){et={};for(var o="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),l=["+/=","+/","-_=","-_.","-_"],m=0;5>m;m++){var y=o.concat(l[m].split(""));J[m]=y;for(var C=0;C<y.length;C++){var D=y[C];et[D]===void 0&&(et[D]=C)}}}}var tt=typeof Uint8Array<"u",rt=!(O("Trident")||O("MSIE"))&&typeof N.btoa=="function";function xt(o){if(!rt){var l;l===void 0&&(l=0),ut(),l=J[l];for(var m=Array(Math.floor(o.length/3)),y=l[64]||"",C=0,D=0;C<o.length-2;C+=3){var L=o[C],z=o[C+1],j=o[C+2],ot=l[L>>2];L=l[(L&3)<<4|z>>4],z=l[(z&15)<<2|j>>6],j=l[j&63],m[D++]=ot+L+z+j}switch(ot=0,j=y,o.length-C){case 2:ot=o[C+1],j=l[(ot&15)<<2]||y;case 1:o=o[C],m[D]=l[o>>2]+l[(o&3)<<4|ot>>4]+j+y}return m.join("")}for(l="";10240<o.length;)l+=String.fromCharCode.apply(null,o.subarray(0,10240)),o=o.subarray(10240);return l+=String.fromCharCode.apply(null,o),btoa(l)}var Ct=RegExp("[-_.]","g");function Pt(o){switch(o){case"-":return"+";case"_":return"/";case".":return"=";default:return""}}function Wt(o){if(!rt)return it(o);Ct.test(o)&&(o=o.replace(Ct,Pt)),o=atob(o);for(var l=new Uint8Array(o.length),m=0;m<o.length;m++)l[m]=o.charCodeAt(m);return l}var Xt;function Ut(){return Xt||(Xt=new Uint8Array(0))}var Qt={},Y=typeof Uint8Array.prototype.slice=="function",re=0,St=0;function Vt(o){var l=0>o;o=Math.abs(o);var m=o>>>0;o=Math.floor((o-m)/4294967296),l&&(m=a(ge(m,o)),l=m.next().value,o=m.next().value,m=l),re=m>>>0,St=o>>>0}var bt=typeof BigInt=="function";function ge(o,l){return l=~l,o?o=~o+1:l+=1,[o,l]}function qt(o,l){this.i=o>>>0,this.h=l>>>0}function R(o){if(!o)return E||(E=new qt(0,0));if(!/^-?\d+$/.test(o))return null;if(16>o.length)Vt(Number(o));else if(bt)o=BigInt(o),re=Number(o&BigInt(4294967295))>>>0,St=Number(o>>BigInt(32)&BigInt(4294967295));else{var l=+(o[0]==="-");St=re=0;for(var m=o.length,y=l,C=(m-l)%6+l;C<=m;y=C,C+=6)y=Number(o.slice(y,C)),St*=1e6,re=1e6*re+y,4294967296<=re&&(St+=re/4294967296|0,re%=4294967296);l&&(l=a(ge(re,St)),o=l.next().value,l=l.next().value,re=o,St=l)}return new qt(re,St)}var E;function K(o,l){return Error("Invalid wire type: "+o+" (at position "+l+")")}function lt(){return Error("Failed to read varint, encoding is invalid.")}function at(o,l){return Error("Tried to read past the end of the data "+l+" > "+o)}function st(){throw Error("Invalid UTF8")}function At(o,l){return l=String.fromCharCode.apply(null,l),o==null?l:o+l}var _t=void 0,Et,It=typeof TextDecoder<"u",Yt,ct=typeof TextEncoder<"u",le;function Zt(o){if(o!==Qt)throw Error("illegal external caller")}function Nt(o,l){if(Zt(l),this.V=o,o!=null&&o.length===0)throw Error("ByteString should be constructed with non-empty values")}function Lt(){return le||(le=new Nt(null,Qt))}function Tt(o){Zt(Qt);var l=o.V;return l=l==null||tt&&l!=null&&l instanceof Uint8Array?l:typeof l=="string"?Wt(l):null,l==null?l:o.V=l}function Kt(o){if(typeof o=="string")return{buffer:Wt(o),C:!1};if(Array.isArray(o))return{buffer:new Uint8Array(o),C:!1};if(o.constructor===Uint8Array)return{buffer:o,C:!1};if(o.constructor===ArrayBuffer)return{buffer:new Uint8Array(o),C:!1};if(o.constructor===Nt)return{buffer:Tt(o)||Ut(),C:!0};if(o instanceof Uint8Array)return{buffer:new Uint8Array(o.buffer,o.byteOffset,o.byteLength),C:!1};throw Error("Type not convertible to a Uint8Array, expected a Uint8Array, an ArrayBuffer, a base64 encoded string, a ByteString or an Array of numbers")}function oe(o,l){this.i=null,this.m=!1,this.h=this.j=this.l=0,_e(this,o,l)}function _e(o,l,m){m=m===void 0?{}:m,o.S=m.S===void 0?!1:m.S,l&&(l=Kt(l),o.i=l.buffer,o.m=l.C,o.l=0,o.j=o.i.length,o.h=o.l)}oe.prototype.reset=function(){this.h=this.l};function Gt(o,l){if(o.h=l,l>o.j)throw at(o.j,l)}function ft(o){var l=o.i,m=o.h,y=l[m++],C=y&127;if(y&128&&(y=l[m++],C|=(y&127)<<7,y&128&&(y=l[m++],C|=(y&127)<<14,y&128&&(y=l[m++],C|=(y&127)<<21,y&128&&(y=l[m++],C|=y<<28,y&128&&l[m++]&128&&l[m++]&128&&l[m++]&128&&l[m++]&128&&l[m++]&128)))))throw lt();return Gt(o,m),C}function B(o,l){if(0>l)throw Error("Tried to read a negative byte length: "+l);var m=o.h,y=m+l;if(y>o.j)throw at(l,o.j-m);return o.h=y,m}var vt=[];function gt(){this.h=[]}gt.prototype.length=function(){return this.h.length},gt.prototype.end=function(){var o=this.h;return this.h=[],o};function Ft(o,l,m){for(;0<m||127<l;)o.h.push(l&127|128),l=(l>>>7|m<<25)>>>0,m>>>=7;o.h.push(l)}function wt(o,l){for(;127<l;)o.h.push(l&127|128),l>>>=7;o.h.push(l)}function he(o,l){if(vt.length){var m=vt.pop();_e(m,o,l),o=m}else o=new oe(o,l);this.h=o,this.j=this.h.h,this.i=this.l=-1,this.setOptions(l)}he.prototype.setOptions=function(o){o=o===void 0?{}:o,this.ca=o.ca===void 0?!1:o.ca},he.prototype.reset=function(){this.h.reset(),this.j=this.h.h,this.i=this.l=-1};function fe(o){var l=o.h;if(l.h==l.j)return!1;o.j=o.h.h;var m=ft(o.h)>>>0;if(l=m>>>3,m&=7,!(0<=m&&5>=m))throw K(m,o.j);if(1>l)throw Error("Invalid field number: "+l+" (at position "+o.j+")");return o.l=l,o.i=m,!0}function Te(o){switch(o.i){case 0:if(o.i!=0)Te(o);else t:{o=o.h;for(var l=o.h,m=l+10,y=o.i;l<m;)if(!(y[l++]&128)){Gt(o,l);break t}throw lt()}break;case 1:o=o.h,Gt(o,o.h+8);break;case 2:o.i!=2?Te(o):(l=ft(o.h)>>>0,o=o.h,Gt(o,o.h+l));break;case 5:o=o.h,Gt(o,o.h+4);break;case 3:l=o.l;do{if(!fe(o))throw Error("Unmatched start-group tag: stream EOF");if(o.i==4){if(o.l!=l)throw Error("Unmatched end-group tag");break}Te(o)}while(!0);break;default:throw K(o.i,o.j)}}var Ce=[];function de(){this.j=[],this.i=0,this.h=new gt}function we(o,l){l.length!==0&&(o.j.push(l),o.i+=l.length)}function cn(o,l){if(l=l.R){we(o,o.h.end());for(var m=0;m<l.length;m++)we(o,Tt(l[m])||Ut())}}var ln=typeof Symbol=="function"&&typeof Symbol()=="symbol"?Symbol():void 0;function Rn(o,l){return ln?o[ln]|=l:o.A!==void 0?o.A|=l:(Object.defineProperties(o,{A:{value:l,configurable:!0,writable:!0,enumerable:!1}}),l)}function ii(o,l){ln?o[ln]&&(o[ln]&=~l):o.A!==void 0&&(o.A&=~l)}function Se(o){var l;return ln?l=o[ln]:l=o.A,l??0}function qe(o,l){ln?o[ln]=l:o.A!==void 0?o.A=l:Object.defineProperties(o,{A:{value:l,configurable:!0,writable:!0,enumerable:!1}})}function vi(o){return Rn(o,1),o}function Mr(o,l){qe(l,(o|0)&-51)}function xi(o,l){qe(l,(o|18)&-41)}var er={};function Mi(o){return o!==null&&typeof o=="object"&&!Array.isArray(o)&&o.constructor===Object}var T,k=[];qe(k,23),T=Object.freeze(k);function Z(o){if(Se(o.o)&2)throw Error("Cannot mutate an immutable Message")}function Q(o){var l=o.length;(l=l?o[l-1]:void 0)&&Mi(l)?l.g=1:(l={},o.push((l.g=1,l)))}function q(o){var l=o.i+o.G;return o.B||(o.B=o.o[l]={})}function pt(o,l){return l===-1?null:l>=o.i?o.B?o.B[l]:void 0:o.o[l+o.G]}function yt(o,l,m,y){Z(o),Dt(o,l,m,y)}function Dt(o,l,m,y){o.j&&(o.j=void 0),l>=o.i||y?q(o)[l]=m:(o.o[l+o.G]=m,(o=o.B)&&l in o&&delete o[l])}function Ot(o,l,m,y){var C=pt(o,l);Array.isArray(C)||(C=T);var D=Se(C);if(D&1||vi(C),y)D&2||Rn(C,2),m&1||Object.freeze(C);else{y=!(m&2);var L=D&2;m&1||!L?y&&D&16&&!L&&ii(C,16):(C=vi(Array.prototype.slice.call(C)),Dt(o,l,C))}return C}function jt(o,l){var m=pt(o,l),y=m==null?m:typeof m=="number"||m==="NaN"||m==="Infinity"||m==="-Infinity"?Number(m):void 0;return y!=null&&y!==m&&Dt(o,l,y),y}function kt(o,l,m,y,C){o.h||(o.h={});var D=o.h[m],L=Ot(o,m,3,C);if(!D){var z=L;D=[];var j=!!(Se(o.o)&16);L=!!(Se(z)&2);var ot=z;!C&&L&&(z=Array.prototype.slice.call(z));for(var dt=L,Bt=0;Bt<z.length;Bt++){var Rt=z[Bt],Mt=l,zt=!1;if(zt=zt===void 0?!1:zt,Rt=Array.isArray(Rt)?new Mt(Rt):zt?new Mt:void 0,Rt!==void 0){Mt=Rt.o;var te=zt=Se(Mt);L&&(te|=2),j&&(te|=16),te!=zt&&qe(Mt,te),Mt=te,dt=dt||!!(2&Mt),D.push(Rt)}}return o.h[m]=D,j=Se(z),l=j|33,l=dt?l&-9:l|8,j!=l&&(dt=z,Object.isFrozen(dt)&&(dt=Array.prototype.slice.call(dt)),qe(dt,l),z=dt),ot!==z&&Dt(o,m,z),(C||y&&L)&&Rn(D,2),y&&Object.freeze(D),D}return C||(C=Object.isFrozen(D),y&&!C?Object.freeze(D):!y&&C&&(D=Array.prototype.slice.call(D),o.h[m]=D)),D}function Ht(o,l,m){var y=!!(Se(o.o)&2);if(l=kt(o,l,m,y,y),o=Ot(o,m,3,y),!(y||Se(o)&8)){for(y=0;y<l.length;y++){if(m=l[y],Se(m.o)&2){var C=Tn(m,!1);C.j=m}else C=m;m!==C&&(l[y]=C,o[y]=C.o)}Rn(o,8)}return l}function ae(o,l,m){if(m!=null&&typeof m!="number")throw Error("Value of float/double field must be a number|null|undefined, found "+typeof m+": "+m);yt(o,l,m)}function Ve(o,l,m,y,C){Z(o);var D=kt(o,m,l,!1,!1);return m=y??new m,o=Ot(o,l,2,!1),C!=null?(D.splice(C,0,m),o.splice(C,0,m.o)):(D.push(m),o.push(m.o)),m.C()&&ii(o,8),m}function be(o,l){return o??l}function Pe(o,l,m){return m=m===void 0?0:m,be(jt(o,l),m)}var pe;function $t(o){switch(typeof o){case"number":return isFinite(o)?o:String(o);case"object":if(o)if(Array.isArray(o)){if(Se(o)&128)return o=Array.prototype.slice.call(o),Q(o),o}else{if(tt&&o!=null&&o instanceof Uint8Array)return xt(o);if(o instanceof Nt){var l=o.V;return l==null?"":typeof l=="string"?l:o.V=xt(l)}}}return o}function yi(o,l,m,y){if(o!=null){if(Array.isArray(o))o=ve(o,l,m,y!==void 0);else if(Mi(o)){var C={},D;for(D in o)C[D]=yi(o[D],l,m,y);o=C}else o=l(o,y);return o}}function ve(o,l,m,y){var C=Se(o);y=y?!!(C&16):void 0,o=Array.prototype.slice.call(o);for(var D=0;D<o.length;D++)o[D]=yi(o[D],l,m,y);return m(C,o),o}function Cn(o){return o.ja===er?o.toJSON():$t(o)}function yr(o,l){o&128&&Q(l)}function Vn(o,l,m){if(m=m===void 0?xi:m,o!=null){if(tt&&o instanceof Uint8Array)return o.length?new Nt(new Uint8Array(o),Qt):Lt();if(Array.isArray(o)){var y=Se(o);return y&2?o:l&&!(y&32)&&(y&16||y===0)?(qe(o,y|2),o):(o=ve(o,Vn,y&4?xi:m,!0),l=Se(o),l&4&&l&2&&Object.freeze(o),o)}return o.ja===er?De(o):o}}function Si(o,l,m,y,C,D,L){if(o=o.h&&o.h[m]){if(y=Se(o),y&2?y=o:(D=X(o,De),xi(y,D),Object.freeze(D),y=D),Z(l),L=y==null?T:vi([]),y!=null){for(D=!!y.length,o=0;o<y.length;o++){var z=y[o];D=D&&!(Se(z.o)&2),L[o]=z.o}D=(D?8:0)|1,o=Se(L),(o&D)!==D&&(Object.isFrozen(L)&&(L=Array.prototype.slice.call(L)),qe(L,o|D)),l.h||(l.h={}),l.h[m]=y}else l.h&&(l.h[m]=void 0);Dt(l,m,L,C)}else yt(l,m,Vn(y,D,L),C)}function De(o){return Se(o.o)&2||(o=Tn(o,!0),Rn(o.o,2)),o}function Tn(o,l){var m=o.o,y=[];Rn(y,16);var C=o.constructor.h;if(C&&y.push(C),C=o.B,C){y.length=m.length,y.fill(void 0,y.length,m.length);var D={};y[y.length-1]=D}Se(m)&128&&Q(y),l=l||o.C()?xi:Mr,D=o.constructor,pe=y,y=new D(y),pe=void 0,o.R&&(y.R=o.R.slice()),D=!!(Se(m)&16);for(var L=C?m.length-1:m.length,z=0;z<L;z++)Si(o,y,z-o.G,m[z],!1,D,l);if(C)for(var j in C)Si(o,y,+j,C[j],!0,D,l);return y}function Ne(o,l,m){o==null&&(o=pe),pe=void 0;var y=this.constructor.i||0,C=0<y,D=this.constructor.h,L=!1;if(o==null){o=D?[D]:[];var z=48,j=!0;C&&(y=0,z|=128),qe(o,z)}else{if(!Array.isArray(o)||D&&D!==o[0])throw Error();var ot=z=Rn(o,0);if((j=(16&ot)!==0)&&((L=(32&ot)!==0)||(ot|=32)),C){if(128&ot)y=0;else if(0<o.length){var dt=o[o.length-1];if(Mi(dt)&&"g"in dt){y=0,ot|=128,delete dt.g;var Bt=!0,Rt;for(Rt in dt){Bt=!1;break}Bt&&o.pop()}}}else if(128&ot)throw Error();z!==ot&&qe(o,ot)}this.G=(D?0:-1)-y,this.h=void 0,this.o=o;t:{if(D=this.o.length,y=D-1,D&&(D=this.o[y],Mi(D))){this.B=D,this.i=y-this.G;break t}l!==void 0&&-1<l?(this.i=Math.max(l,y+1-this.G),this.B=void 0):this.i=Number.MAX_VALUE}if(!C&&this.B&&"g"in this.B)throw Error('Unexpected "g" flag in sparse object of message that is not a group type.');if(m){l=j&&!L&&!0,C=this.i;var Mt;for(j=0;j<m.length;j++)L=m[j],L<C?(L+=this.G,(y=o[L])?Ye(y,l):o[L]=T):(Mt||(Mt=q(this)),(y=Mt[L])?Ye(y,l):Mt[L]=T)}}Ne.prototype.toJSON=function(){return ve(this.o,Cn,yr)},Ne.prototype.C=function(){return!!(Se(this.o)&2)};function Ye(o,l){if(Array.isArray(o)){var m=Se(o),y=1;!l||m&2||(y|=16),(m&y)!==y&&qe(o,m|y)}}Ne.prototype.ja=er,Ne.prototype.toString=function(){return this.o.toString()};function Ei(o,l,m){if(m){var y={},C;for(C in m){var D=m[C],L=D.qa;L||(y.J=D.wa||D.oa.W,D.ia?(y.aa=Bo(D.ia),L=function(z){return function(j,ot,dt){return z.J(j,ot,dt,z.aa)}}(y)):D.ka?(y.Z=zo(D.da.P,D.ka),L=function(z){return function(j,ot,dt){return z.J(j,ot,dt,z.Z)}}(y)):L=y.J,D.qa=L),L(l,o,D.da),y={J:y.J,aa:y.aa,Z:y.Z}}}cn(l,o)}var Ti=Symbol();function nr(o,l,m){return o[Ti]||(o[Ti]=function(y,C){return l(y,C,m)})}function No(o){var l=o[Ti];if(!l){var m=gs(o);l=function(y,C){return Go(y,C,m)},o[Ti]=l}return l}function Ml(o){var l=o.ia;if(l)return No(l);if(l=o.va)return nr(o.da.P,l,o.ka)}function yl(o){var l=Ml(o),m=o.da,y=o.oa.U;return l?function(C,D){return y(C,D,m,l)}:function(C,D){return y(C,D,m)}}function Fo(o,l){var m=o[l];return typeof m=="function"&&m.length===0&&(m=m(),o[l]=m),Array.isArray(m)&&(rr in m||ir in m||0<m.length&&typeof m[0]=="function")?m:void 0}function Oo(o,l,m,y,C,D){l.P=o[0];var L=1;if(o.length>L&&typeof o[L]!="number"){var z=o[L++];m(l,z)}for(;L<o.length;){m=o[L++];for(var j=L+1;j<o.length&&typeof o[j]!="number";)j++;switch(z=o[L++],j-=L,j){case 0:y(l,m,z);break;case 1:(j=Fo(o,L))?(L++,C(l,m,z,j)):y(l,m,z,o[L++]);break;case 2:j=L++,j=Fo(o,j),C(l,m,z,j,o[L++]);break;case 3:D(l,m,z,o[L++],o[L++],o[L++]);break;case 4:D(l,m,z,o[L++],o[L++],o[L++],o[L++]);break;default:throw Error("unexpected number of binary field arguments: "+j)}}return l}var Sr=Symbol();function Bo(o){var l=o[Sr];if(!l){var m=ms(o);l=function(y,C){return Ho(y,C,m)},o[Sr]=l}return l}function zo(o,l){var m=o[Sr];return m||(m=function(y,C){return Ei(y,C,l)},o[Sr]=m),m}var ir=Symbol();function Sl(o,l){o.push(l)}function El(o,l,m){o.push(l,m.W)}function Tl(o,l,m,y){var C=Bo(y),D=ms(y).P,L=m.W;o.push(l,function(z,j,ot){return L(z,j,ot,D,C)})}function bl(o,l,m,y,C,D){var L=zo(y,D),z=m.W;o.push(l,function(j,ot,dt){return z(j,ot,dt,y,L)})}function ms(o){var l=o[ir];return l||(l=Oo(o,o[ir]=[],Sl,El,Tl,bl),rr in o&&ir in o&&(o.length=0),l)}var rr=Symbol();function Al(o,l){o[0]=l}function wl(o,l,m,y){var C=m.U;o[l]=y?function(D,L,z){return C(D,L,z,y)}:C}function Rl(o,l,m,y,C){var D=m.U,L=No(y),z=gs(y).P;o[l]=function(j,ot,dt){return D(j,ot,dt,z,L,C)}}function Cl(o,l,m,y,C,D,L){var z=m.U,j=nr(y,C,D);o[l]=function(ot,dt,Bt){return z(ot,dt,Bt,y,j,L)}}function gs(o){var l=o[rr];return l||(l=Oo(o,o[rr]={},Al,wl,Rl,Cl),rr in o&&ir in o&&(o.length=0),l)}function Go(o,l,m){for(;fe(l)&&l.i!=4;){var y=l.l,C=m[y];if(!C){var D=m[0];D&&(D=D[y])&&(C=m[y]=yl(D))}if(!C||!C(l,o,y)){C=l,y=o,D=C.j,Te(C);var L=C;if(!L.ca){if(C=L.h.h-D,L.h.h=D,L=L.h,C==0)C=Lt();else{if(D=B(L,C),L.S&&L.m)C=L.i.subarray(D,D+C);else{L=L.i;var z=D;C=D+C,C=z===C?Ut():Y?L.slice(z,C):new Uint8Array(L.subarray(z,C))}C=C.length==0?Lt():new Nt(C,Qt)}(D=y.R)?D.push(C):y.R=[C]}}}return o}function Ho(o,l,m){for(var y=m.length,C=y%2==1,D=C?1:0;D<y;D+=2)(0,m[D+1])(l,o,m[D]);Ei(o,l,C?m[0]:void 0)}function sr(o,l){return{U:o,W:l}}var gn=sr(function(o,l,m){if(o.i!==5)return!1;o=o.h;var y=o.i,C=o.h,D=y[C],L=y[C+1],z=y[C+2];return y=y[C+3],Gt(o,o.h+4),L=(D<<0|L<<8|z<<16|y<<24)>>>0,o=2*(L>>31)+1,D=L>>>23&255,L&=8388607,yt(l,m,D==255?L?NaN:1/0*o:D==0?o*Math.pow(2,-149)*L:o*Math.pow(2,D-150)*(L+Math.pow(2,23))),!0},function(o,l,m){if(l=jt(l,m),l!=null){wt(o.h,8*m+5),o=o.h;var y=+l;y===0?0<1/y?re=St=0:(St=0,re=2147483648):isNaN(y)?(St=0,re=2147483647):(y=(m=0>y?-2147483648:0)?-y:y,34028234663852886e22<y?(St=0,re=(m|2139095040)>>>0):11754943508222875e-54>y?(y=Math.round(y/Math.pow(2,-149)),St=0,re=(m|y)>>>0):(l=Math.floor(Math.log(y)/Math.LN2),y*=Math.pow(2,-l),y=Math.round(8388608*y),16777216<=y&&++l,St=0,re=(m|l+127<<23|y&8388607)>>>0)),m=re,o.h.push(m>>>0&255),o.h.push(m>>>8&255),o.h.push(m>>>16&255),o.h.push(m>>>24&255)}}),Pl=sr(function(o,l,m){if(o.i!==0)return!1;var y=o.h,C=0,D=o=0,L=y.i,z=y.h;do{var j=L[z++];C|=(j&127)<<D,D+=7}while(32>D&&j&128);for(32<D&&(o|=(j&127)>>4),D=3;32>D&&j&128;D+=7)j=L[z++],o|=(j&127)<<D;if(Gt(y,z),128>j)y=C>>>0,j=o>>>0,(o=j&2147483648)&&(y=~y+1>>>0,j=~j>>>0,y==0&&(j=j+1>>>0)),y=4294967296*j+(y>>>0);else throw lt();return yt(l,m,o?-y:y),!0},function(o,l,m){l=pt(l,m),l!=null&&(typeof l=="string"&&R(l),l!=null&&(wt(o.h,8*m),typeof l=="number"?(o=o.h,Vt(l),Ft(o,re,St)):(m=R(l),Ft(o.h,m.i,m.h))))}),Ll=sr(function(o,l,m){return o.i!==0?!1:(yt(l,m,ft(o.h)),!0)},function(o,l,m){if(l=pt(l,m),l!=null&&l!=null)if(wt(o.h,8*m),o=o.h,m=l,0<=m)wt(o,m);else{for(l=0;9>l;l++)o.h.push(m&127|128),m>>=7;o.h.push(1)}}),Vo=sr(function(o,l,m){if(o.i!==2)return!1;var y=ft(o.h)>>>0;o=o.h;var C=B(o,y);if(o=o.i,It){var D=o,L;(L=Et)||(L=Et=new TextDecoder("utf-8",{fatal:!0})),o=C+y,D=C===0&&o===D.length?D:D.subarray(C,o);try{var z=L.decode(D)}catch(Bt){if(_t===void 0){try{L.decode(new Uint8Array([128]))}catch{}try{L.decode(new Uint8Array([97])),_t=!0}catch{_t=!1}}throw!_t&&(Et=void 0),Bt}}else{z=C,y=z+y,C=[];for(var j=null,ot,dt;z<y;)ot=o[z++],128>ot?C.push(ot):224>ot?z>=y?st():(dt=o[z++],194>ot||(dt&192)!==128?(z--,st()):C.push((ot&31)<<6|dt&63)):240>ot?z>=y-1?st():(dt=o[z++],(dt&192)!==128||ot===224&&160>dt||ot===237&&160<=dt||((D=o[z++])&192)!==128?(z--,st()):C.push((ot&15)<<12|(dt&63)<<6|D&63)):244>=ot?z>=y-2?st():(dt=o[z++],(dt&192)!==128||(ot<<28)+(dt-144)>>30||((D=o[z++])&192)!==128||((L=o[z++])&192)!==128?(z--,st()):(ot=(ot&7)<<18|(dt&63)<<12|(D&63)<<6|L&63,ot-=65536,C.push((ot>>10&1023)+55296,(ot&1023)+56320))):st(),8192<=C.length&&(j=At(j,C),C.length=0);z=At(j,C)}return yt(l,m,z),!0},function(o,l,m){if(l=pt(l,m),l!=null){var y=!1;if(y=y===void 0?!1:y,ct){if(y&&/(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(l))throw Error("Found an unpaired surrogate");l=(Yt||(Yt=new TextEncoder)).encode(l)}else{for(var C=0,D=new Uint8Array(3*l.length),L=0;L<l.length;L++){var z=l.charCodeAt(L);if(128>z)D[C++]=z;else{if(2048>z)D[C++]=z>>6|192;else{if(55296<=z&&57343>=z){if(56319>=z&&L<l.length){var j=l.charCodeAt(++L);if(56320<=j&&57343>=j){z=1024*(z-55296)+j-56320+65536,D[C++]=z>>18|240,D[C++]=z>>12&63|128,D[C++]=z>>6&63|128,D[C++]=z&63|128;continue}else L--}if(y)throw Error("Found an unpaired surrogate");z=65533}D[C++]=z>>12|224,D[C++]=z>>6&63|128}D[C++]=z&63|128}}l=C===D.length?D:D.subarray(0,C)}wt(o.h,8*m+2),wt(o.h,l.length),we(o,o.h.end()),we(o,l)}}),ko=sr(function(o,l,m,y,C){if(o.i!==2)return!1;l=Ve(l,m,y),m=o.h.j,y=ft(o.h)>>>0;var D=o.h.h+y,L=D-m;if(0>=L&&(o.h.j=D,C(l,o,void 0,void 0,void 0),L=D-o.h.h),L)throw Error("Message parsing ended unexpectedly. Expected to read "+(y+" bytes, instead read "+(y-L)+" bytes, either the data ended unexpectedly or the message misreported its own length"));return o.h.h=D,o.h.j=m,!0},function(o,l,m,y,C){if(l=Ht(l,y,m),l!=null)for(y=0;y<l.length;y++){var D=o;wt(D.h,8*m+2);var L=D.h.end();we(D,L),L.push(D.i),D=L,C(l[y],o),L=o;var z=D.pop();for(z=L.i+L.h.length()-z;127<z;)D.push(z&127|128),z>>>=7,L.i++;D.push(z),L.i++}});function _s(o){return function(l,m){t:{if(Ce.length){var y=Ce.pop();y.setOptions(m),_e(y.h,l,m),l=y}else l=new he(l,m);try{var C=gs(o),D=Go(new C.P,l,C);break t}finally{C=l.h,C.i=null,C.m=!1,C.l=0,C.j=0,C.h=0,C.S=!1,l.l=-1,l.i=-1,100>Ce.length&&Ce.push(l)}D=void 0}return D}}function vs(o){return function(){var l=new de;Ho(this,l,ms(o)),we(l,l.h.end());for(var m=new Uint8Array(l.i),y=l.j,C=y.length,D=0,L=0;L<C;L++){var z=y[L];m.set(z,D),D+=z.length}return l.j=[m],m}}function bi(o){Ne.call(this,o)}d(bi,Ne);var Wo=[bi,1,Ll,2,gn,3,Vo,4,Vo];bi.prototype.l=vs(Wo);function xs(o){Ne.call(this,o,-1,Dl)}d(xs,Ne),xs.prototype.addClassification=function(o,l){return Ve(this,1,bi,o,l),this};var Dl=[1],Xo=_s([xs,1,ko,Wo]);function Ai(o){Ne.call(this,o)}d(Ai,Ne);var jo=[Ai,1,gn,2,gn,3,gn,4,gn,5,gn];Ai.prototype.l=vs(jo);function qo(o){Ne.call(this,o,-1,Ul)}d(qo,Ne);var Ul=[1],Yo=_s([qo,1,ko,jo]);function Er(o){Ne.call(this,o)}d(Er,Ne);var Ko=[Er,1,gn,2,gn,3,gn,4,gn,5,gn,6,Pl],Il=_s(Ko);Er.prototype.l=vs(Ko);function Zo(o,l,m){if(m=o.createShader(m===0?o.VERTEX_SHADER:o.FRAGMENT_SHADER),o.shaderSource(m,l),o.compileShader(m),!o.getShaderParameter(m,o.COMPILE_STATUS))throw Error(`Could not compile WebGL shader.

`+o.getShaderInfoLog(m));return m}function $o(o){return Ht(o,bi,1).map(function(l){var m=pt(l,1);return{index:m??0,score:Pe(l,2),label:pt(l,3)!=null?be(pt(l,3),""):void 0,displayName:pt(l,4)!=null?be(pt(l,4),""):void 0}})}function Jo(o){return{x:Pe(o,1),y:Pe(o,2),z:Pe(o,3),visibility:jt(o,4)!=null?Pe(o,4):void 0}}function Qo(o){return o.map(function(l){return Ht(Yo(l),Ai,1).map(Jo)})}function Ms(o,l){this.i=o,this.h=l,this.m=0}function ta(o,l,m){return Nl(o,l),typeof o.h.canvas.transferToImageBitmap=="function"?Promise.resolve(o.h.canvas.transferToImageBitmap()):m?Promise.resolve(o.h.canvas):typeof createImageBitmap=="function"?createImageBitmap(o.h.canvas):(o.j===void 0&&(o.j=document.createElement("canvas")),new Promise(function(y){o.j.height=o.h.canvas.height,o.j.width=o.h.canvas.width,o.j.getContext("2d",{}).drawImage(o.h.canvas,0,0,o.h.canvas.width,o.h.canvas.height),y(o.j)}))}function Nl(o,l){var m=o.h;if(o.s===void 0){var y=Zo(m,`
  attribute vec2 aVertex;
  attribute vec2 aTex;
  varying vec2 vTex;
  void main(void) {
    gl_Position = vec4(aVertex, 0.0, 1.0);
    vTex = aTex;
  }`,0),C=Zo(m,`
  precision mediump float;
  varying vec2 vTex;
  uniform sampler2D sampler0;
  void main(){
    gl_FragColor = texture2D(sampler0, vTex);
  }`,1),D=m.createProgram();if(m.attachShader(D,y),m.attachShader(D,C),m.linkProgram(D),!m.getProgramParameter(D,m.LINK_STATUS))throw Error(`Could not compile WebGL program.

`+m.getProgramInfoLog(D));y=o.s=D,m.useProgram(y),C=m.getUniformLocation(y,"sampler0"),o.l={O:m.getAttribLocation(y,"aVertex"),N:m.getAttribLocation(y,"aTex"),xa:C},o.v=m.createBuffer(),m.bindBuffer(m.ARRAY_BUFFER,o.v),m.enableVertexAttribArray(o.l.O),m.vertexAttribPointer(o.l.O,2,m.FLOAT,!1,0,0),m.bufferData(m.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),m.STATIC_DRAW),m.bindBuffer(m.ARRAY_BUFFER,null),o.u=m.createBuffer(),m.bindBuffer(m.ARRAY_BUFFER,o.u),m.enableVertexAttribArray(o.l.N),m.vertexAttribPointer(o.l.N,2,m.FLOAT,!1,0,0),m.bufferData(m.ARRAY_BUFFER,new Float32Array([0,1,0,0,1,0,1,1]),m.STATIC_DRAW),m.bindBuffer(m.ARRAY_BUFFER,null),m.uniform1i(C,0)}y=o.l,m.useProgram(o.s),m.canvas.width=l.width,m.canvas.height=l.height,m.viewport(0,0,l.width,l.height),m.activeTexture(m.TEXTURE0),o.i.bindTexture2d(l.glName),m.enableVertexAttribArray(y.O),m.bindBuffer(m.ARRAY_BUFFER,o.v),m.vertexAttribPointer(y.O,2,m.FLOAT,!1,0,0),m.enableVertexAttribArray(y.N),m.bindBuffer(m.ARRAY_BUFFER,o.u),m.vertexAttribPointer(y.N,2,m.FLOAT,!1,0,0),m.bindFramebuffer(m.DRAW_FRAMEBUFFER?m.DRAW_FRAMEBUFFER:m.FRAMEBUFFER,null),m.clearColor(0,0,0,0),m.clear(m.COLOR_BUFFER_BIT),m.colorMask(!0,!0,!0,!0),m.drawArrays(m.TRIANGLE_FAN,0,4),m.disableVertexAttribArray(y.O),m.disableVertexAttribArray(y.N),m.bindBuffer(m.ARRAY_BUFFER,null),o.i.bindTexture2d(0)}function Fl(o){this.h=o}var Ol=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11]);function Bl(o,l){return l+o}function ea(o,l){window[o]=l}function zl(o){var l=document.createElement("script");return l.setAttribute("src",o),l.setAttribute("crossorigin","anonymous"),new Promise(function(m){l.addEventListener("load",function(){m()},!1),l.addEventListener("error",function(){m()},!1),document.body.appendChild(l)})}function Gl(){return U(function(o){switch(o.h){case 1:return o.s=2,w(o,WebAssembly.instantiate(Ol),4);case 4:o.h=3,o.s=0;break;case 2:return o.s=0,o.l=null,o.return(!1);case 3:return o.return(!0)}})}function ys(o){if(this.h=o,this.listeners={},this.l={},this.L={},this.s={},this.v={},this.M=this.u=this.ga=!0,this.I=Promise.resolve(),this.fa="",this.D={},this.locateFile=o&&o.locateFile||Bl,typeof window=="object")var l=window.location.pathname.toString().substring(0,window.location.pathname.toString().lastIndexOf("/"))+"/";else if(typeof location<"u")l=location.pathname.toString().substring(0,location.pathname.toString().lastIndexOf("/"))+"/";else throw Error("solutions can only be loaded on a web page or in a web worker");if(this.ha=l,o.options){l=a(Object.keys(o.options));for(var m=l.next();!m.done;m=l.next()){m=m.value;var y=o.options[m].default;y!==void 0&&(this.l[m]=typeof y=="function"?y():y)}}}i=ys.prototype,i.close=function(){return this.j&&this.j.delete(),Promise.resolve()};function Hl(o){var l,m,y,C,D,L,z,j,ot,dt,Bt;return U(function(Rt){switch(Rt.h){case 1:return o.ga?(l=o.h.files===void 0?[]:typeof o.h.files=="function"?o.h.files(o.l):o.h.files,w(Rt,Gl(),2)):Rt.return();case 2:if(m=Rt.i,typeof window=="object")return ea("createMediapipeSolutionsWasm",{locateFile:o.locateFile}),ea("createMediapipeSolutionsPackedAssets",{locateFile:o.locateFile}),L=l.filter(function(Mt){return Mt.data!==void 0}),z=l.filter(function(Mt){return Mt.data===void 0}),j=Promise.all(L.map(function(Mt){var zt=Tr(o,Mt.url);if(Mt.path!==void 0){var te=Mt.path;zt=zt.then(function(Me){return o.overrideFile(te,Me),Promise.resolve(Me)})}return zt})),ot=Promise.all(z.map(function(Mt){return Mt.simd===void 0||Mt.simd&&m||!Mt.simd&&!m?zl(o.locateFile(Mt.url,o.ha)):Promise.resolve()})).then(function(){var Mt,zt,te;return U(function(Me){if(Me.h==1)return Mt=window.createMediapipeSolutionsWasm,zt=window.createMediapipeSolutionsPackedAssets,te=o,w(Me,Mt(zt),2);te.i=Me.i,Me.h=0})}),dt=function(){return U(function(Mt){return o.h.graph&&o.h.graph.url?Mt=w(Mt,Tr(o,o.h.graph.url),0):(Mt.h=0,Mt=void 0),Mt})}(),w(Rt,Promise.all([ot,j,dt]),7);if(typeof importScripts!="function")throw Error("solutions can only be loaded on a web page or in a web worker");return y=l.filter(function(Mt){return Mt.simd===void 0||Mt.simd&&m||!Mt.simd&&!m}).map(function(Mt){return o.locateFile(Mt.url,o.ha)}),importScripts.apply(null,u(y)),C=o,w(Rt,createMediapipeSolutionsWasm(Module),6);case 6:C.i=Rt.i,o.m=new OffscreenCanvas(1,1),o.i.canvas=o.m,D=o.i.GL.createContext(o.m,{antialias:!1,alpha:!1,ua:typeof WebGL2RenderingContext<"u"?2:1}),o.i.GL.makeContextCurrent(D),Rt.h=4;break;case 7:if(o.m=document.createElement("canvas"),Bt=o.m.getContext("webgl2",{}),!Bt&&(Bt=o.m.getContext("webgl",{}),!Bt))return alert("Failed to create WebGL canvas context when passing video frame."),Rt.return();o.K=Bt,o.i.canvas=o.m,o.i.createContext(o.m,!0,!0,{});case 4:o.j=new o.i.SolutionWasm,o.ga=!1,Rt.h=0}})}function Vl(o){var l,m,y,C,D,L,z,j;return U(function(ot){if(ot.h==1){if(o.h.graph&&o.h.graph.url&&o.fa===o.h.graph.url)return ot.return();if(o.u=!0,!o.h.graph||!o.h.graph.url){ot.h=2;return}return o.fa=o.h.graph.url,w(ot,Tr(o,o.h.graph.url),3)}for(ot.h!=2&&(l=ot.i,o.j.loadGraph(l)),m=a(Object.keys(o.D)),y=m.next();!y.done;y=m.next())C=y.value,o.j.overrideFile(C,o.D[C]);if(o.D={},o.h.listeners)for(D=a(o.h.listeners),L=D.next();!L.done;L=D.next())z=L.value,jl(o,z);j=o.l,o.l={},o.setOptions(j),ot.h=0})}i.reset=function(){var o=this;return U(function(l){o.j&&(o.j.reset(),o.s={},o.v={}),l.h=0})},i.setOptions=function(o,l){var m=this;if(l=l||this.h.options){for(var y=[],C=[],D={},L=a(Object.keys(o)),z=L.next();!z.done;D={X:D.X,Y:D.Y},z=L.next())if(z=z.value,!(z in this.l&&this.l[z]===o[z])){this.l[z]=o[z];var j=l[z];j!==void 0&&(j.onChange&&(D.X=j.onChange,D.Y=o[z],y.push(function(ot){return function(){var dt;return U(function(Bt){if(Bt.h==1)return w(Bt,ot.X(ot.Y),2);dt=Bt.i,dt===!0&&(m.u=!0),Bt.h=0})}}(D))),j.graphOptionXref&&(z=Object.assign({},{calculatorName:"",calculatorIndex:0},j.graphOptionXref,{valueNumber:j.type===1?o[z]:0,valueBoolean:j.type===0?o[z]:!1,valueString:j.type===2?o[z]:""}),C.push(z)))}(y.length!==0||C.length!==0)&&(this.u=!0,this.H=(this.H===void 0?[]:this.H).concat(C),this.F=(this.F===void 0?[]:this.F).concat(y))}};function kl(o){var l,m,y,C,D,L,z;return U(function(j){switch(j.h){case 1:if(!o.u)return j.return();if(!o.F){j.h=2;break}l=a(o.F),m=l.next();case 3:if(m.done){j.h=5;break}return y=m.value,w(j,y(),4);case 4:m=l.next(),j.h=3;break;case 5:o.F=void 0;case 2:if(o.H){for(C=new o.i.GraphOptionChangeRequestList,D=a(o.H),L=D.next();!L.done;L=D.next())z=L.value,C.push_back(z);o.j.changeOptions(C),C.delete(),o.H=void 0}o.u=!1,j.h=0}})}i.initialize=function(){var o=this;return U(function(l){return l.h==1?w(l,Hl(o),2):l.h!=3?w(l,Vl(o),3):w(l,kl(o),0)})};function Tr(o,l){var m,y;return U(function(C){return l in o.L?C.return(o.L[l]):(m=o.locateFile(l,""),y=fetch(m).then(function(D){return D.arrayBuffer()}),o.L[l]=y,C.return(y))})}i.overrideFile=function(o,l){this.j?this.j.overrideFile(o,l):this.D[o]=l},i.clearOverriddenFiles=function(){this.D={},this.j&&this.j.clearOverriddenFiles()},i.send=function(o,l){var m=this,y,C,D,L,z,j,ot,dt,Bt;return U(function(Rt){switch(Rt.h){case 1:return m.h.inputs?(y=1e3*(l??performance.now()),w(Rt,m.I,2)):Rt.return();case 2:return w(Rt,m.initialize(),3);case 3:for(C=new m.i.PacketDataList,D=a(Object.keys(o)),L=D.next();!L.done;L=D.next())if(z=L.value,j=m.h.inputs[z]){t:{var Mt=o[z];switch(j.type){case"video":var zt=m.s[j.stream];if(zt||(zt=new Ms(m.i,m.K),m.s[j.stream]=zt),zt.m===0&&(zt.m=zt.i.createTexture()),typeof HTMLVideoElement<"u"&&Mt instanceof HTMLVideoElement)var te=Mt.videoWidth,Me=Mt.videoHeight;else typeof HTMLImageElement<"u"&&Mt instanceof HTMLImageElement?(te=Mt.naturalWidth,Me=Mt.naturalHeight):(te=Mt.width,Me=Mt.height);Me={glName:zt.m,width:te,height:Me},te=zt.h,te.canvas.width=Me.width,te.canvas.height=Me.height,te.activeTexture(te.TEXTURE0),zt.i.bindTexture2d(zt.m),te.texImage2D(te.TEXTURE_2D,0,te.RGBA,te.RGBA,te.UNSIGNED_BYTE,Mt),zt.i.bindTexture2d(0),zt=Me;break t;case"detections":for(zt=m.s[j.stream],zt||(zt=new Fl(m.i),m.s[j.stream]=zt),zt.data||(zt.data=new zt.h.DetectionListData),zt.data.reset(Mt.length),Me=0;Me<Mt.length;++Me){te=Mt[Me];var xe=zt.data,Oe=xe.setBoundingBox,un=Me,Qe=te.la,ce=new Er;if(ae(ce,1,Qe.ra),ae(ce,2,Qe.sa),ae(ce,3,Qe.height),ae(ce,4,Qe.width),ae(ce,5,Qe.rotation),yt(ce,6,Qe.pa),Qe=ce.l(),Oe.call(xe,un,Qe),te.ea)for(xe=0;xe<te.ea.length;++xe){ce=te.ea[xe],Oe=zt.data,un=Oe.addNormalizedLandmark,Qe=Me,ce=Object.assign({},ce,{visibility:ce.visibility?ce.visibility:0});var Be=new Ai;ae(Be,1,ce.x),ae(Be,2,ce.y),ae(Be,3,ce.z),ce.visibility&&ae(Be,4,ce.visibility),ce=Be.l(),un.call(Oe,Qe,ce)}if(te.ba)for(xe=0;xe<te.ba.length;++xe)Oe=zt.data,un=Oe.addClassification,Qe=Me,ce=te.ba[xe],Be=new bi,ae(Be,2,ce.score),ce.index&&yt(Be,1,ce.index),ce.label&&yt(Be,3,ce.label),ce.displayName&&yt(Be,4,ce.displayName),ce=Be.l(),un.call(Oe,Qe,ce)}zt=zt.data;break t;default:zt={}}}switch(ot=zt,dt=j.stream,j.type){case"video":C.pushTexture2d(Object.assign({},ot,{stream:dt,timestamp:y}));break;case"detections":Bt=ot,Bt.stream=dt,Bt.timestamp=y,C.pushDetectionList(Bt);break;default:throw Error("Unknown input config type: '"+j.type+"'")}}return m.j.send(C),w(Rt,m.I,4);case 4:C.delete(),Rt.h=0}})};function Wl(o,l,m){var y,C,D,L,z,j,ot,dt,Bt,Rt,Mt,zt,te,Me;return U(function(xe){switch(xe.h){case 1:if(!m)return xe.return(l);for(y={},C=0,D=a(Object.keys(m)),L=D.next();!L.done;L=D.next())z=L.value,j=m[z],typeof j!="string"&&j.type==="texture"&&l[j.stream]!==void 0&&++C;1<C&&(o.M=!1),ot=a(Object.keys(m)),L=ot.next();case 2:if(L.done){xe.h=4;break}if(dt=L.value,Bt=m[dt],typeof Bt=="string")return te=y,Me=dt,w(xe,Xl(o,dt,l[Bt]),14);if(Rt=l[Bt.stream],Bt.type==="detection_list"){if(Rt){for(var Oe=Rt.getRectList(),un=Rt.getLandmarksList(),Qe=Rt.getClassificationsList(),ce=[],Be=0;Be<Oe.size();++Be){var kn=Il(Oe.get(Be)),ql=Pe(kn,1),Yl=Pe(kn,2),Kl=Pe(kn,3),Zl=Pe(kn,4),$l=Pe(kn,5,0),br=void 0;br=br===void 0?0:br,kn={la:{ra:ql,sa:Yl,height:Kl,width:Zl,rotation:$l,pa:be(pt(kn,6),br)},ea:Ht(Yo(un.get(Be)),Ai,1).map(Jo),ba:$o(Xo(Qe.get(Be)))},ce.push(kn)}Oe=ce}else Oe=[];y[dt]=Oe,xe.h=7;break}if(Bt.type==="proto_list"){if(Rt){for(Oe=Array(Rt.size()),un=0;un<Rt.size();un++)Oe[un]=Rt.get(un);Rt.delete()}else Oe=[];y[dt]=Oe,xe.h=7;break}if(Rt===void 0){xe.h=3;break}if(Bt.type==="float_list"){y[dt]=Rt,xe.h=7;break}if(Bt.type==="proto"){y[dt]=Rt,xe.h=7;break}if(Bt.type!=="texture")throw Error("Unknown output config type: '"+Bt.type+"'");return Mt=o.v[dt],Mt||(Mt=new Ms(o.i,o.K),o.v[dt]=Mt),w(xe,ta(Mt,Rt,o.M),13);case 13:zt=xe.i,y[dt]=zt;case 7:Bt.transform&&y[dt]&&(y[dt]=Bt.transform(y[dt])),xe.h=3;break;case 14:te[Me]=xe.i;case 3:L=ot.next(),xe.h=2;break;case 4:return xe.return(y)}})}function Xl(o,l,m){var y;return U(function(C){return typeof m=="number"||m instanceof Uint8Array||m instanceof o.i.Uint8BlobList?C.return(m):m instanceof o.i.Texture2dDataOut?(y=o.v[l],y||(y=new Ms(o.i,o.K),o.v[l]=y),C.return(ta(y,m,o.M))):C.return(void 0)})}function jl(o,l){for(var m=l.name||"$",y=[].concat(u(l.wants)),C=new o.i.StringList,D=a(l.wants),L=D.next();!L.done;L=D.next())C.push_back(L.value);D=o.i.PacketListener.implement({onResults:function(z){for(var j={},ot=0;ot<l.wants.length;++ot)j[y[ot]]=z.get(ot);var dt=o.listeners[m];dt&&(o.I=Wl(o,j,l.outs).then(function(Bt){Bt=dt(Bt);for(var Rt=0;Rt<l.wants.length;++Rt){var Mt=j[y[Rt]];typeof Mt=="object"&&Mt.hasOwnProperty&&Mt.hasOwnProperty("delete")&&Mt.delete()}Bt&&(o.I=Bt)}))}}),o.j.attachMultiListener(C,D),C.delete()}i.onResults=function(o,l){this.listeners[l||"$"]=o},W("Solution",ys),W("OptionType",{BOOL:0,NUMBER:1,ta:2,0:"BOOL",1:"NUMBER",2:"STRING"});function na(o){return o===void 0&&(o=0),o===1?"hand_landmark_full.tflite":"hand_landmark_lite.tflite"}function ia(o){var l=this;o=o||{},this.h=new ys({locateFile:o.locateFile,files:function(m){return[{url:"hands_solution_packed_assets_loader.js"},{simd:!1,url:"hands_solution_wasm_bin.js"},{simd:!0,url:"hands_solution_simd_wasm_bin.js"},{data:!0,url:na(m.modelComplexity)}]},graph:{url:"hands.binarypb"},inputs:{image:{type:"video",stream:"input_frames_gpu"}},listeners:[{wants:["multi_hand_landmarks","multi_hand_world_landmarks","image_transformed","multi_handedness"],outs:{image:"image_transformed",multiHandLandmarks:{type:"proto_list",stream:"multi_hand_landmarks",transform:Qo},multiHandWorldLandmarks:{type:"proto_list",stream:"multi_hand_world_landmarks",transform:Qo},multiHandedness:{type:"proto_list",stream:"multi_handedness",transform:function(m){return m.map(function(y){return $o(Xo(y))[0]})}}}}],options:{useCpuInference:{type:0,graphOptionXref:{calculatorType:"InferenceCalculator",fieldName:"use_cpu_inference"},default:typeof window!="object"||window.navigator===void 0?!1:"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"ontouchend"in document},selfieMode:{type:0,graphOptionXref:{calculatorType:"GlScalerCalculator",calculatorIndex:1,fieldName:"flip_horizontal"}},maxNumHands:{type:1,graphOptionXref:{calculatorType:"ConstantSidePacketCalculator",calculatorName:"ConstantSidePacketCalculator",fieldName:"int_value"}},modelComplexity:{type:1,graphOptionXref:{calculatorType:"ConstantSidePacketCalculator",calculatorName:"ConstantSidePacketCalculatorModelComplexity",fieldName:"int_value"},onChange:function(m){var y,C,D;return U(function(L){return L.h==1?(y=na(m),C="third_party/mediapipe/modules/hand_landmark/"+y,w(L,Tr(l.h,y),2)):(D=L.i,l.h.overrideFile(C,D),L.return(!0))})}},minDetectionConfidence:{type:1,graphOptionXref:{calculatorType:"TensorsToDetectionsCalculator",calculatorName:"handlandmarktrackinggpu__palmdetectiongpu__TensorsToDetectionsCalculator",fieldName:"min_score_thresh"}},minTrackingConfidence:{type:1,graphOptionXref:{calculatorType:"ThresholdingCalculator",calculatorName:"handlandmarktrackinggpu__handlandmarkgpu__ThresholdingCalculator",fieldName:"threshold"}}}})}i=ia.prototype,i.close=function(){return this.h.close(),Promise.resolve()},i.onResults=function(o){this.h.onResults(o)},i.initialize=function(){var o=this;return U(function(l){return w(l,o.h.initialize(),0)})},i.reset=function(){this.h.reset()},i.send=function(o){var l=this;return U(function(m){return w(m,l.h.send(o),0)})},i.setOptions=function(o){this.h.setOptions(o)},W("Hands",ia),W("HAND_CONNECTIONS",[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]]),W("VERSION","0.4.1675469240")}).call(zn);var Mu={};(function(){function i(S){var U=0;return function(){return U<S.length?{done:!1,value:S[U++]}:{done:!0}}}var t=typeof Object.defineProperties=="function"?Object.defineProperty:function(S,U,V){return S==Array.prototype||S==Object.prototype||(S[U]=V.value),S};function e(S){S=[typeof globalThis=="object"&&globalThis,S,typeof window=="object"&&window,typeof self=="object"&&self,typeof zn=="object"&&zn];for(var U=0;U<S.length;++U){var V=S[U];if(V&&V.Math==Math)return V}throw Error("Cannot find global object")}var n=e(this);function r(S,U){if(U)t:{var V=n;S=S.split(".");for(var $=0;$<S.length-1;$++){var N=S[$];if(!(N in V))break t;V=V[N]}S=S[S.length-1],$=V[S],U=U($),U!=$&&U!=null&&t(V,S,{configurable:!0,writable:!0,value:U})}}r("Symbol",function(S){function U(W){if(this instanceof U)throw new TypeError("Symbol is not a constructor");return new V($+(W||"")+"_"+N++,W)}function V(W,O){this.g=W,t(this,"description",{configurable:!0,writable:!0,value:O})}if(S)return S;V.prototype.toString=function(){return this.g};var $="jscomp_symbol_"+(1e9*Math.random()>>>0)+"_",N=0;return U}),r("Symbol.iterator",function(S){if(S)return S;S=Symbol("Symbol.iterator");for(var U="Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array".split(" "),V=0;V<U.length;V++){var $=n[U[V]];typeof $=="function"&&typeof $.prototype[S]!="function"&&t($.prototype,S,{configurable:!0,writable:!0,value:function(){return s(i(this))}})}return S});function s(S){return S={next:S},S[Symbol.iterator]=function(){return this},S}function c(S){var U=typeof Symbol<"u"&&Symbol.iterator&&S[Symbol.iterator];return U?U.call(S):{next:i(S)}}function a(){this.i=!1,this.g=null,this.o=void 0,this.j=1,this.m=0,this.h=null}function u(S){if(S.i)throw new TypeError("Generator is already running");S.i=!0}a.prototype.l=function(S){this.o=S};function h(S,U){S.h={F:U,G:!0},S.j=S.m}a.prototype.return=function(S){this.h={return:S},this.j=this.m};function p(S){this.g=new a,this.h=S}function g(S,U){u(S.g);var V=S.g.g;return V?_(S,"return"in V?V.return:function($){return{value:$,done:!0}},U,S.g.return):(S.g.return(U),x(S))}function _(S,U,V,$){try{var N=U.call(S.g.g,V);if(!(N instanceof Object))throw new TypeError("Iterator result "+N+" is not an object");if(!N.done)return S.g.i=!1,N;var W=N.value}catch(O){return S.g.g=null,h(S.g,O),x(S)}return S.g.g=null,$.call(S.g,W),x(S)}function x(S){for(;S.g.j;)try{var U=S.h(S.g);if(U)return S.g.i=!1,{value:U.value,done:!1}}catch(V){S.g.o=void 0,h(S.g,V)}if(S.g.i=!1,S.g.h){if(U=S.g.h,S.g.h=null,U.G)throw U.F;return{value:U.return,done:!0}}return{value:void 0,done:!0}}function v(S){this.next=function(U){return u(S.g),S.g.g?U=_(S,S.g.g.next,U,S.g.l):(S.g.l(U),U=x(S)),U},this.throw=function(U){return u(S.g),S.g.g?U=_(S,S.g.g.throw,U,S.g.l):(h(S.g,U),U=x(S)),U},this.return=function(U){return g(S,U)},this[Symbol.iterator]=function(){return this}}function M(S){function U($){return S.next($)}function V($){return S.throw($)}return new Promise(function($,N){function W(O){O.done?$(O.value):Promise.resolve(O.value).then(U,V).then(W,N)}W(S.next())})}r("Promise",function(S){function U(O){this.h=0,this.i=void 0,this.g=[],this.o=!1;var X=this.j();try{O(X.resolve,X.reject)}catch(J){X.reject(J)}}function V(){this.g=null}function $(O){return O instanceof U?O:new U(function(X){X(O)})}if(S)return S;V.prototype.h=function(O){if(this.g==null){this.g=[];var X=this;this.i(function(){X.l()})}this.g.push(O)};var N=n.setTimeout;V.prototype.i=function(O){N(O,0)},V.prototype.l=function(){for(;this.g&&this.g.length;){var O=this.g;this.g=[];for(var X=0;X<O.length;++X){var J=O[X];O[X]=null;try{J()}catch(et){this.j(et)}}}this.g=null},V.prototype.j=function(O){this.i(function(){throw O})},U.prototype.j=function(){function O(et){return function(it){J||(J=!0,et.call(X,it))}}var X=this,J=!1;return{resolve:O(this.A),reject:O(this.l)}},U.prototype.A=function(O){if(O===this)this.l(new TypeError("A Promise cannot resolve to itself"));else if(O instanceof U)this.C(O);else{t:switch(typeof O){case"object":var X=O!=null;break t;case"function":X=!0;break t;default:X=!1}X?this.v(O):this.m(O)}},U.prototype.v=function(O){var X=void 0;try{X=O.then}catch(J){this.l(J);return}typeof X=="function"?this.D(X,O):this.m(O)},U.prototype.l=function(O){this.u(2,O)},U.prototype.m=function(O){this.u(1,O)},U.prototype.u=function(O,X){if(this.h!=0)throw Error("Cannot settle("+O+", "+X+"): Promise already settled in state"+this.h);this.h=O,this.i=X,this.h===2&&this.B(),this.H()},U.prototype.B=function(){var O=this;N(function(){if(O.I()){var X=n.console;typeof X<"u"&&X.error(O.i)}},1)},U.prototype.I=function(){if(this.o)return!1;var O=n.CustomEvent,X=n.Event,J=n.dispatchEvent;return typeof J>"u"?!0:(typeof O=="function"?O=new O("unhandledrejection",{cancelable:!0}):typeof X=="function"?O=new X("unhandledrejection",{cancelable:!0}):(O=n.document.createEvent("CustomEvent"),O.initCustomEvent("unhandledrejection",!1,!0,O)),O.promise=this,O.reason=this.i,J(O))},U.prototype.H=function(){if(this.g!=null){for(var O=0;O<this.g.length;++O)W.h(this.g[O]);this.g=null}};var W=new V;return U.prototype.C=function(O){var X=this.j();O.s(X.resolve,X.reject)},U.prototype.D=function(O,X){var J=this.j();try{O.call(X,J.resolve,J.reject)}catch(et){J.reject(et)}},U.prototype.then=function(O,X){function J(ut,tt){return typeof ut=="function"?function(rt){try{et(ut(rt))}catch(xt){it(xt)}}:tt}var et,it,ht=new U(function(ut,tt){et=ut,it=tt});return this.s(J(O,et),J(X,it)),ht},U.prototype.catch=function(O){return this.then(void 0,O)},U.prototype.s=function(O,X){function J(){switch(et.h){case 1:O(et.i);break;case 2:X(et.i);break;default:throw Error("Unexpected state: "+et.h)}}var et=this;this.g==null?W.h(J):this.g.push(J),this.o=!0},U.resolve=$,U.reject=function(O){return new U(function(X,J){J(O)})},U.race=function(O){return new U(function(X,J){for(var et=c(O),it=et.next();!it.done;it=et.next())$(it.value).s(X,J)})},U.all=function(O){var X=c(O),J=X.next();return J.done?$([]):new U(function(et,it){function ht(rt){return function(xt){ut[rt]=xt,tt--,tt==0&&et(ut)}}var ut=[],tt=0;do ut.push(void 0),tt++,$(J.value).s(ht(ut.length-1),it),J=X.next();while(!J.done)})},U});var d=typeof Object.assign=="function"?Object.assign:function(S,U){for(var V=1;V<arguments.length;V++){var $=arguments[V];if($)for(var N in $)Object.prototype.hasOwnProperty.call($,N)&&(S[N]=$[N])}return S};r("Object.assign",function(S){return S||d});var f=this||self,P={facingMode:"user",width:640,height:480};function b(S,U){this.video=S,this.i=0,this.h=Object.assign(Object.assign({},P),U)}b.prototype.stop=function(){var S=this,U,V,$,N;return M(new v(new p(function(W){if(S.g){for(U=S.g.getTracks(),V=c(U),$=V.next();!$.done;$=V.next())N=$.value,N.stop();S.g=void 0}W.j=0})))},b.prototype.start=function(){var S=this,U;return M(new v(new p(function(V){return navigator.mediaDevices&&navigator.mediaDevices.getUserMedia||alert("No navigator.mediaDevices.getUserMedia exists."),U=S.h,V.return(navigator.mediaDevices.getUserMedia({video:{facingMode:U.facingMode,width:U.width,height:U.height}}).then(function($){G(S,$)}).catch(function($){var N="Failed to acquire camera feed: "+$;throw console.error(N),alert(N),$}))})))};function w(S){window.requestAnimationFrame(function(){F(S)})}function G(S,U){S.g=U,S.video.srcObject=U,S.video.onloadedmetadata=function(){S.video.play(),w(S)}}function F(S){var U=null;S.video.paused||S.video.currentTime===S.i||(S.i=S.video.currentTime,U=S.h.onFrame()),U?U.then(function(){w(S)}):w(S)}var I=["Camera"],nt=f;I[0]in nt||typeof nt.execScript>"u"||nt.execScript("var "+I[0]);for(var A;I.length&&(A=I.shift());)I.length||b===void 0?nt[A]&&nt[A]!==Object.prototype[A]?nt=nt[A]:nt=nt[A]={}:nt[A]=b}).call(zn);var ua={};(function(){function i(v){var M=0;return function(){return M<v.length?{done:!1,value:v[M++]}:{done:!0}}}var t=typeof Object.defineProperties=="function"?Object.defineProperty:function(v,M,d){return v==Array.prototype||v==Object.prototype||(v[M]=d.value),v};function e(v){v=[typeof globalThis=="object"&&globalThis,v,typeof window=="object"&&window,typeof self=="object"&&self,typeof zn=="object"&&zn];for(var M=0;M<v.length;++M){var d=v[M];if(d&&d.Math==Math)return d}throw Error("Cannot find global object")}var n=e(this);function r(v,M){if(M)t:{var d=n;v=v.split(".");for(var f=0;f<v.length-1;f++){var P=v[f];if(!(P in d))break t;d=d[P]}v=v[v.length-1],f=d[v],M=M(f),M!=f&&M!=null&&t(d,v,{configurable:!0,writable:!0,value:M})}}function s(v){var M=typeof Symbol<"u"&&Symbol.iterator&&v[Symbol.iterator];return M?M.call(v):{next:i(v)}}var c=typeof Object.assign=="function"?Object.assign:function(v,M){for(var d=1;d<arguments.length;d++){var f=arguments[d];if(f)for(var P in f)Object.prototype.hasOwnProperty.call(f,P)&&(v[P]=f[P])}return v};r("Object.assign",function(v){return v||c}),r("Array.prototype.fill",function(v){return v||function(M,d,f){var P=this.length||0;for(0>d&&(d=Math.max(0,P+d)),(f==null||f>P)&&(f=P),f=Number(f),0>f&&(f=Math.max(0,P+f)),d=Number(d||0);d<f;d++)this[d]=M;return this}});function a(v){return v||Array.prototype.fill}r("Int8Array.prototype.fill",a),r("Uint8Array.prototype.fill",a),r("Uint8ClampedArray.prototype.fill",a),r("Int16Array.prototype.fill",a),r("Uint16Array.prototype.fill",a),r("Int32Array.prototype.fill",a),r("Uint32Array.prototype.fill",a),r("Float32Array.prototype.fill",a),r("Float64Array.prototype.fill",a);var u=this||self;function h(v,M){v=v.split(".");var d=u;v[0]in d||typeof d.execScript>"u"||d.execScript("var "+v[0]);for(var f;v.length&&(f=v.shift());)v.length||M===void 0?d[f]&&d[f]!==Object.prototype[f]?d=d[f]:d=d[f]={}:d[f]=M}var p={color:"white",lineWidth:4,radius:6,visibilityMin:.5};function g(v){return v=v||{},Object.assign({},p,{fillColor:v.color},v)}function _(v,M){return v instanceof Function?v(M):v}function x(v,M,d){return Math.max(Math.min(M,d),Math.min(Math.max(M,d),v))}h("clamp",x),h("drawLandmarks",function(v,M,d){if(M){d=g(d),v.save();var f=v.canvas,P=0;M=s(M);for(var b=M.next();!b.done;b=M.next())if(b=b.value,b!==void 0&&(b.visibility===void 0||b.visibility>d.visibilityMin)){v.fillStyle=_(d.fillColor,{index:P,from:b}),v.strokeStyle=_(d.color,{index:P,from:b}),v.lineWidth=_(d.lineWidth,{index:P,from:b});var w=new Path2D;w.arc(b.x*f.width,b.y*f.height,_(d.radius,{index:P,from:b}),0,2*Math.PI),v.fill(w),v.stroke(w),++P}v.restore()}}),h("drawConnectors",function(v,M,d,f){if(M&&d){f=g(f),v.save();var P=v.canvas,b=0;d=s(d);for(var w=d.next();!w.done;w=d.next()){var G=w.value;v.beginPath(),w=M[G[0]],G=M[G[1]],w&&G&&(w.visibility===void 0||w.visibility>f.visibilityMin)&&(G.visibility===void 0||G.visibility>f.visibilityMin)&&(v.strokeStyle=_(f.color,{index:b,from:w,to:G}),v.lineWidth=_(f.lineWidth,{index:b,from:w,to:G}),v.moveTo(w.x*P.width,w.y*P.height),v.lineTo(G.x*P.width,G.y*P.height)),++b,v.stroke()}v.restore()}}),h("drawRectangle",function(v,M,d){d=g(d),v.save();var f=v.canvas;v.beginPath(),v.lineWidth=_(d.lineWidth,{}),v.strokeStyle=_(d.color,{}),v.fillStyle=_(d.fillColor,{}),v.translate(M.xCenter*f.width,M.yCenter*f.height),v.rotate(M.rotation*Math.PI/180),v.rect(-M.width/2*f.width,-M.height/2*f.height,M.width*f.width,M.height*f.height),v.translate(-M.xCenter*f.width,-M.yCenter*f.height),v.stroke(),v.fill(),v.restore()}),h("lerp",function(v,M,d,f,P){return x(f*(1-(v-M)/(d-M))+P*(1-(d-v)/(d-M)),f,P)})}).call(zn);class yu{constructor(){this.mode="mouse",this.callbacks={onPointerMove:null,onPointerDown:null,onPointerUp:null,onGestureChange:null,onStatusChange:null},this.pointer={x:0,y:0,isPressed:!1,isInside:!1},this.currentGesture="none",this.hands=null,this.camera=null,this.videoElement=null,this.canvasElement=null,this.canvasCtx=null,this.isHandTracking=!1,this.smoothX=0,this.smoothY=0,this.smoothing=.5,this.initMouseListeners()}on(t,e){this.callbacks.hasOwnProperty(t)&&(this.callbacks[t]=e)}initMouseListeners(){const t=document.getElementById("three-canvas");t.addEventListener("mousemove",e=>{if(this.mode!=="mouse")return;const n=t.getBoundingClientRect();this.pointer.x=e.clientX-n.left,this.pointer.y=e.clientY-n.top,this.pointer.isInside=!0,this.emitMove()}),t.addEventListener("mouseleave",()=>{this.pointer.isInside=!1,this.emitMove()}),t.addEventListener("mousedown",e=>{this.mode==="mouse"&&(this.pointer.isPressed=!0,this.currentGesture="pinch",this.emitPress(),this.emitGesture())}),t.addEventListener("mouseup",e=>{this.mode==="mouse"&&(this.pointer.isPressed=!1,this.currentGesture="open_palm",this.emitPress(),this.emitGesture())}),t.addEventListener("touchstart",e=>{if(this.mode==="mouse"&&(e.preventDefault(),e.touches.length>0)){const n=e.touches[0],r=t.getBoundingClientRect();this.pointer.x=n.clientX-r.left,this.pointer.y=n.clientY-r.top,this.pointer.isPressed=!0,this.pointer.isInside=!0,this.currentGesture="pinch",this.emitMove(),this.emitPress(),this.emitGesture()}},{passive:!1}),t.addEventListener("touchmove",e=>{if(this.mode==="mouse"&&(e.preventDefault(),e.touches.length>0)){const n=e.touches[0],r=t.getBoundingClientRect();this.pointer.x=n.clientX-r.left,this.pointer.y=n.clientY-r.top,this.pointer.isInside=!0,this.emitMove()}},{passive:!1}),t.addEventListener("touchend",e=>{this.mode==="mouse"&&(this.pointer.isPressed=!1,this.currentGesture="open_palm",this.emitPress(),this.emitGesture())})}async enableHandTracking(){try{this.emitStatus("loading","正在初始化手部追踪..."),this.videoElement=document.getElementById("camera-video"),this.canvasElement=document.getElementById("hand-overlay"),this.canvasCtx=this.canvasElement.getContext("2d"),document.getElementById("camera-preview").classList.remove("hidden"),this.hands=new la.Hands({locateFile:e=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${e}`}),this.hands.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.5}),this.hands.onResults(e=>this.onHandResults(e)),this.camera=new Mu.Camera(this.videoElement,{onFrame:async()=>{this.hands&&await this.hands.send({image:this.videoElement})},width:320,height:240}),await this.camera.start(),this.isHandTracking=!0,this.mode="hand";const t=document.getElementById("cursor-target");return t&&t.classList.remove("hidden"),this.emitStatus("active","手部追踪已启动"),!0}catch(t){return console.error("手势追踪初始化失败:",t),this.emitStatus("error","摄像头访问失败: "+t.message),this.disableHandTracking(),!1}}disableHandTracking(){this.camera&&(this.camera.stop(),this.camera=null),this.hands&&(this.hands.close(),this.hands=null),this.isHandTracking=!1,this.mode="mouse";const t=document.getElementById("camera-preview");t&&t.classList.add("hidden"),this.emitStatus("inactive","已切换到鼠标/触摸模式")}onHandResults(t){if(this.canvasElement&&this.canvasCtx){if(this.canvasElement.width=this.videoElement.videoWidth||320,this.canvasElement.height=this.videoElement.videoHeight||240,this.canvasCtx.save(),this.canvasCtx.clearRect(0,0,this.canvasElement.width,this.canvasElement.height),this.canvasCtx.drawImage(t.image,0,0,this.canvasElement.width,this.canvasElement.height),t.multiHandLandmarks)for(const e of t.multiHandLandmarks)ua.drawConnectors(this.canvasCtx,e,la.HAND_CONNECTIONS,{color:"#ffd700",lineWidth:2}),ua.drawLandmarks(this.canvasCtx,e,{color:"#ff6b6b",lineWidth:1,radius:3});this.canvasCtx.restore()}if(t.multiHandLandmarks&&t.multiHandLandmarks.length>0){const e=t.multiHandLandmarks[0];this.processHandLandmarks(e)}else this.pointer.isInside&&(this.pointer.isInside=!1,this.emitMove())}processHandLandmarks(t){const e=t[8];t[6];const r=document.getElementById("three-canvas").getBoundingClientRect(),s=(1-e.x)*r.width,c=e.y*r.height;this.smoothX=this.smoothX*this.smoothing+s*(1-this.smoothing),this.smoothY=this.smoothY*this.smoothing+c*(1-this.smoothing),this.pointer.x=this.smoothX,this.pointer.y=this.smoothY,this.pointer.isInside=!0;const a=this.detectGesture(t);a!==this.currentGesture&&(a==="pinch"&&this.currentGesture!=="pinch"?(this.pointer.isPressed=!0,this.emitPress()):a!=="pinch"&&this.currentGesture==="pinch"&&(this.pointer.isPressed=!1,this.emitPress()),this.currentGesture=a,this.emitGesture()),this.emitMove()}detectGesture(t){const e=[];e.push(t[8].y<t[6].y),e.push(t[12].y<t[10].y),e.push(t[16].y<t[14].y),e.push(t[20].y<t[18].y);const n=e.filter(h=>h).length,r=t[4],s=t[5];Math.hypot(r.x-s.x,r.y-s.y)>.05;const c=Math.hypot(t[4].x-t[8].x,t[4].y-t[8].y),a=Math.hypot(t[0].x-t[9].x,t[0].y-t[9].y);return c/a<.3&&n<=2?"pinch":n===0?"fist":n>=3?"open_palm":"none"}emitMove(){this.callbacks.onPointerMove&&this.callbacks.onPointerMove({...this.pointer,mode:this.mode})}emitPress(){this.pointer.isPressed?this.callbacks.onPointerDown&&this.callbacks.onPointerDown({...this.pointer,mode:this.mode}):this.callbacks.onPointerUp&&this.callbacks.onPointerUp({...this.pointer,mode:this.mode})}emitGesture(){this.callbacks.onGestureChange&&this.callbacks.onGestureChange(this.currentGesture)}emitStatus(t,e){this.callbacks.onStatusChange&&this.callbacks.onStatusChange(t,e)}getPointer(){return{...this.pointer}}dispose(){this.disableHandTracking(),this.callbacks={}}}/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ao="160",Su=0,ha=1,Eu=2,Hc=1,Tu=2,Nn=3,ni=0,rn=1,$e=2,Jn=0,ji=1,wn=2,fa=3,da=4,bu=5,li=100,Au=101,wu=102,pa=103,ma=104,Ru=200,Cu=201,Pu=202,Lu=203,uo=204,ho=205,Du=206,Uu=207,Iu=208,Nu=209,Fu=210,Ou=211,Bu=212,zu=213,Gu=214,Hu=0,Vu=1,ku=2,$r=3,Wu=4,Xu=5,ju=6,qu=7,Vc=0,Yu=1,Ku=2,Qn=0,Zu=1,$u=2,Ju=3,Qu=4,th=5,eh=6,kc=300,Yi=301,Ki=302,fo=303,po=304,ss=306,mo=1e3,yn=1001,go=1002,Ze=1003,ga=1004,Ts=1005,en=1006,nh=1007,dr=1008,ti=1009,ih=1010,rh=1011,wo=1012,Wc=1013,Zn=1014,$n=1015,pr=1016,Xc=1017,jc=1018,fi=1020,sh=1021,Sn=1023,oh=1024,ah=1025,di=1026,Zi=1027,ch=1028,qc=1029,lh=1030,Yc=1031,Kc=1033,bs=33776,As=33777,ws=33778,Rs=33779,_a=35840,va=35841,xa=35842,Ma=35843,Zc=36196,ya=37492,Sa=37496,Ea=37808,Ta=37809,ba=37810,Aa=37811,wa=37812,Ra=37813,Ca=37814,Pa=37815,La=37816,Da=37817,Ua=37818,Ia=37819,Na=37820,Fa=37821,Cs=36492,Oa=36494,Ba=36495,uh=36283,za=36284,Ga=36285,Ha=36286,$c=3e3,pi=3001,hh=3200,fh=3201,Jc=0,dh=1,dn="",ze="srgb",Hn="srgb-linear",Ro="display-p3",os="display-p3-linear",Jr="linear",ye="srgb",Qr="rec709",ts="p3",wi=7680,Va=519,ph=512,mh=513,gh=514,Qc=515,_h=516,vh=517,xh=518,Mh=519,ka=35044,Wa="300 es",_o=1035,On=2e3,es=2001;class Ji{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const r=n.slice(0);for(let s=0,c=r.length;s<c;s++)r[s].call(this,t);t.target=null}}}const ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ps=Math.PI/180,vo=180/Math.PI;function _r(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]).toLowerCase()}function nn(i,t,e){return Math.max(t,Math.min(e,i))}function yh(i,t){return(i%t+t)%t}function Ls(i,t,e){return(1-e)*i+e*t}function Xa(i){return(i&i-1)===0&&i!==0}function xo(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function or(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function tn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class ee{constructor(t=0,e=0){ee.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6],this.y=r[1]*e+r[4]*n+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(nn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),r=Math.sin(e),s=this.x-t.x,c=this.y-t.y;return this.x=s*n-c*r+t.x,this.y=s*r+c*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ie{constructor(t,e,n,r,s,c,a,u,h){ie.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,c,a,u,h)}set(t,e,n,r,s,c,a,u,h){const p=this.elements;return p[0]=t,p[1]=r,p[2]=a,p[3]=e,p[4]=s,p[5]=u,p[6]=n,p[7]=c,p[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,c=n[0],a=n[3],u=n[6],h=n[1],p=n[4],g=n[7],_=n[2],x=n[5],v=n[8],M=r[0],d=r[3],f=r[6],P=r[1],b=r[4],w=r[7],G=r[2],F=r[5],I=r[8];return s[0]=c*M+a*P+u*G,s[3]=c*d+a*b+u*F,s[6]=c*f+a*w+u*I,s[1]=h*M+p*P+g*G,s[4]=h*d+p*b+g*F,s[7]=h*f+p*w+g*I,s[2]=_*M+x*P+v*G,s[5]=_*d+x*b+v*F,s[8]=_*f+x*w+v*I,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],c=t[4],a=t[5],u=t[6],h=t[7],p=t[8];return e*c*p-e*a*h-n*s*p+n*a*u+r*s*h-r*c*u}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],c=t[4],a=t[5],u=t[6],h=t[7],p=t[8],g=p*c-a*h,_=a*u-p*s,x=h*s-c*u,v=e*g+n*_+r*x;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/v;return t[0]=g*M,t[1]=(r*h-p*n)*M,t[2]=(a*n-r*c)*M,t[3]=_*M,t[4]=(p*e-r*u)*M,t[5]=(r*s-a*e)*M,t[6]=x*M,t[7]=(n*u-h*e)*M,t[8]=(c*e-n*s)*M,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,r,s,c,a){const u=Math.cos(s),h=Math.sin(s);return this.set(n*u,n*h,-n*(u*c+h*a)+c+t,-r*h,r*u,-r*(-h*c+u*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ds.makeScale(t,e)),this}rotate(t){return this.premultiply(Ds.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ds.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<9;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ds=new ie;function tl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ns(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Sh(){const i=ns("canvas");return i.style.display="block",i}const ja={};function fr(i){i in ja||(ja[i]=!0,console.warn(i))}const qa=new ie().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Ya=new ie().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ar={[Hn]:{transfer:Jr,primaries:Qr,toReference:i=>i,fromReference:i=>i},[ze]:{transfer:ye,primaries:Qr,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[os]:{transfer:Jr,primaries:ts,toReference:i=>i.applyMatrix3(Ya),fromReference:i=>i.applyMatrix3(qa)},[Ro]:{transfer:ye,primaries:ts,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Ya),fromReference:i=>i.applyMatrix3(qa).convertLinearToSRGB()}},Eh=new Set([Hn,os]),me={enabled:!0,_workingColorSpace:Hn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!Eh.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;const n=Ar[t].toReference,r=Ar[e].fromReference;return r(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return Ar[i].primaries},getTransfer:function(i){return i===dn?Jr:Ar[i].transfer}};function qi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Us(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ri;class el{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ri===void 0&&(Ri=ns("canvas")),Ri.width=t.width,Ri.height=t.height;const n=Ri.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ri}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ns("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const r=n.getImageData(0,0,t.width,t.height),s=r.data;for(let c=0;c<s.length;c++)s[c]=qi(s[c]/255)*255;return n.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(qi(e[n]/255)*255):e[n]=qi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Th=0;class nl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Th++}),this.uuid=_r(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let c=0,a=r.length;c<a;c++)r[c].isDataTexture?s.push(Is(r[c].image)):s.push(Is(r[c]))}else s=Is(r);n.url=s}return e||(t.images[this.uuid]=n),n}}function Is(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?el.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let bh=0;class He extends Ji{constructor(t=He.DEFAULT_IMAGE,e=He.DEFAULT_MAPPING,n=yn,r=yn,s=en,c=dr,a=Sn,u=ti,h=He.DEFAULT_ANISOTROPY,p=dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bh++}),this.uuid=_r(),this.name="",this.source=new nl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=c,this.anisotropy=h,this.format=a,this.internalFormat=null,this.type=u,this.offset=new ee(0,0),this.repeat=new ee(1,1),this.center=new ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ie,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof p=="string"?this.colorSpace=p:(fr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=p===pi?ze:dn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==kc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case mo:t.x=t.x-Math.floor(t.x);break;case yn:t.x=t.x<0?0:1;break;case go:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case mo:t.y=t.y-Math.floor(t.y);break;case yn:t.y=t.y<0?0:1;break;case go:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return fr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===ze?pi:$c}set encoding(t){fr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===pi?ze:dn}}He.DEFAULT_IMAGE=null;He.DEFAULT_MAPPING=kc;He.DEFAULT_ANISOTROPY=1;class Ee{constructor(t=0,e=0,n=0,r=1){Ee.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,r){return this.x=t,this.y=e,this.z=n,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=this.w,c=t.elements;return this.x=c[0]*e+c[4]*n+c[8]*r+c[12]*s,this.y=c[1]*e+c[5]*n+c[9]*r+c[13]*s,this.z=c[2]*e+c[6]*n+c[10]*r+c[14]*s,this.w=c[3]*e+c[7]*n+c[11]*r+c[15]*s,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,r,s;const u=t.elements,h=u[0],p=u[4],g=u[8],_=u[1],x=u[5],v=u[9],M=u[2],d=u[6],f=u[10];if(Math.abs(p-_)<.01&&Math.abs(g-M)<.01&&Math.abs(v-d)<.01){if(Math.abs(p+_)<.1&&Math.abs(g+M)<.1&&Math.abs(v+d)<.1&&Math.abs(h+x+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(h+1)/2,w=(x+1)/2,G=(f+1)/2,F=(p+_)/4,I=(g+M)/4,nt=(v+d)/4;return b>w&&b>G?b<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(b),r=F/n,s=I/n):w>G?w<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(w),n=F/r,s=nt/r):G<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(G),n=I/s,r=nt/s),this.set(n,r,s,e),this}let P=Math.sqrt((d-v)*(d-v)+(g-M)*(g-M)+(_-p)*(_-p));return Math.abs(P)<.001&&(P=1),this.x=(d-v)/P,this.y=(g-M)/P,this.z=(_-p)/P,this.w=Math.acos((h+x+f-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Ah extends Ji{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e);const r={width:t,height:e,depth:1};n.encoding!==void 0&&(fr("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===pi?ze:dn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new He(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new nl(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class mi extends Ah{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class il extends He{constructor(t=null,e=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class wh extends He{constructor(t=null,e=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vr{constructor(t=0,e=0,n=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=r}static slerpFlat(t,e,n,r,s,c,a){let u=n[r+0],h=n[r+1],p=n[r+2],g=n[r+3];const _=s[c+0],x=s[c+1],v=s[c+2],M=s[c+3];if(a===0){t[e+0]=u,t[e+1]=h,t[e+2]=p,t[e+3]=g;return}if(a===1){t[e+0]=_,t[e+1]=x,t[e+2]=v,t[e+3]=M;return}if(g!==M||u!==_||h!==x||p!==v){let d=1-a;const f=u*_+h*x+p*v+g*M,P=f>=0?1:-1,b=1-f*f;if(b>Number.EPSILON){const G=Math.sqrt(b),F=Math.atan2(G,f*P);d=Math.sin(d*F)/G,a=Math.sin(a*F)/G}const w=a*P;if(u=u*d+_*w,h=h*d+x*w,p=p*d+v*w,g=g*d+M*w,d===1-a){const G=1/Math.sqrt(u*u+h*h+p*p+g*g);u*=G,h*=G,p*=G,g*=G}}t[e]=u,t[e+1]=h,t[e+2]=p,t[e+3]=g}static multiplyQuaternionsFlat(t,e,n,r,s,c){const a=n[r],u=n[r+1],h=n[r+2],p=n[r+3],g=s[c],_=s[c+1],x=s[c+2],v=s[c+3];return t[e]=a*v+p*g+u*x-h*_,t[e+1]=u*v+p*_+h*g-a*x,t[e+2]=h*v+p*x+a*_-u*g,t[e+3]=p*v-a*g-u*_-h*x,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,r){return this._x=t,this._y=e,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,r=t._y,s=t._z,c=t._order,a=Math.cos,u=Math.sin,h=a(n/2),p=a(r/2),g=a(s/2),_=u(n/2),x=u(r/2),v=u(s/2);switch(c){case"XYZ":this._x=_*p*g+h*x*v,this._y=h*x*g-_*p*v,this._z=h*p*v+_*x*g,this._w=h*p*g-_*x*v;break;case"YXZ":this._x=_*p*g+h*x*v,this._y=h*x*g-_*p*v,this._z=h*p*v-_*x*g,this._w=h*p*g+_*x*v;break;case"ZXY":this._x=_*p*g-h*x*v,this._y=h*x*g+_*p*v,this._z=h*p*v+_*x*g,this._w=h*p*g-_*x*v;break;case"ZYX":this._x=_*p*g-h*x*v,this._y=h*x*g+_*p*v,this._z=h*p*v-_*x*g,this._w=h*p*g+_*x*v;break;case"YZX":this._x=_*p*g+h*x*v,this._y=h*x*g+_*p*v,this._z=h*p*v-_*x*g,this._w=h*p*g-_*x*v;break;case"XZY":this._x=_*p*g-h*x*v,this._y=h*x*g-_*p*v,this._z=h*p*v+_*x*g,this._w=h*p*g+_*x*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+c)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,r=Math.sin(n);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],r=e[4],s=e[8],c=e[1],a=e[5],u=e[9],h=e[2],p=e[6],g=e[10],_=n+a+g;if(_>0){const x=.5/Math.sqrt(_+1);this._w=.25/x,this._x=(p-u)*x,this._y=(s-h)*x,this._z=(c-r)*x}else if(n>a&&n>g){const x=2*Math.sqrt(1+n-a-g);this._w=(p-u)/x,this._x=.25*x,this._y=(r+c)/x,this._z=(s+h)/x}else if(a>g){const x=2*Math.sqrt(1+a-n-g);this._w=(s-h)/x,this._x=(r+c)/x,this._y=.25*x,this._z=(u+p)/x}else{const x=2*Math.sqrt(1+g-n-a);this._w=(c-r)/x,this._x=(s+h)/x,this._y=(u+p)/x,this._z=.25*x}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(nn(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const r=Math.min(1,e/n);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,r=t._y,s=t._z,c=t._w,a=e._x,u=e._y,h=e._z,p=e._w;return this._x=n*p+c*a+r*h-s*u,this._y=r*p+c*u+s*a-n*h,this._z=s*p+c*h+n*u-r*a,this._w=c*p-n*a-r*u-s*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,r=this._y,s=this._z,c=this._w;let a=c*t._w+n*t._x+r*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=c,this._x=n,this._y=r,this._z=s,this;const u=1-a*a;if(u<=Number.EPSILON){const x=1-e;return this._w=x*c+e*this._w,this._x=x*n+e*this._x,this._y=x*r+e*this._y,this._z=x*s+e*this._z,this.normalize(),this}const h=Math.sqrt(u),p=Math.atan2(h,a),g=Math.sin((1-e)*p)/h,_=Math.sin(e*p)/h;return this._w=c*g+this._w*_,this._x=n*g+this._x*_,this._y=r*g+this._y*_,this._z=s*g+this._z*_,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),r=2*Math.PI*Math.random(),s=2*Math.PI*Math.random();return this.set(e*Math.cos(r),n*Math.sin(s),n*Math.cos(s),e*Math.sin(r))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class H{constructor(t=0,e=0,n=0){H.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ka.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ka.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*r,this.y=s[1]*e+s[4]*n+s[7]*r,this.z=s[2]*e+s[5]*n+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=t.elements,c=1/(s[3]*e+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*r+s[12])*c,this.y=(s[1]*e+s[5]*n+s[9]*r+s[13])*c,this.z=(s[2]*e+s[6]*n+s[10]*r+s[14])*c,this}applyQuaternion(t){const e=this.x,n=this.y,r=this.z,s=t.x,c=t.y,a=t.z,u=t.w,h=2*(c*r-a*n),p=2*(a*e-s*r),g=2*(s*n-c*e);return this.x=e+u*h+c*g-a*p,this.y=n+u*p+a*h-s*g,this.z=r+u*g+s*p-c*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*r,this.y=s[1]*e+s[5]*n+s[9]*r,this.z=s[2]*e+s[6]*n+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,r=t.y,s=t.z,c=e.x,a=e.y,u=e.z;return this.x=r*u-s*a,this.y=s*c-n*u,this.z=n*a-r*c,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ns.copy(this).projectOnVector(t),this.sub(Ns)}reflect(t){return this.sub(Ns.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(nn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,r=this.z-t.z;return e*e+n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const r=Math.sin(e)*t;return this.x=r*Math.sin(n),this.y=Math.cos(e)*t,this.z=r*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ns=new H,Ka=new vr;class xr{constructor(t=new H(1/0,1/0,1/0),e=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(_n.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(_n.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=_n.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let c=0,a=s.count;c<a;c++)t.isMesh===!0?t.getVertexPosition(c,_n):_n.fromBufferAttribute(s,c),_n.applyMatrix4(t.matrixWorld),this.expandByPoint(_n);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),wr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wr.copy(n.boundingBox)),wr.applyMatrix4(t.matrixWorld),this.union(wr)}const r=t.children;for(let s=0,c=r.length;s<c;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,_n),_n.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ar),Rr.subVectors(this.max,ar),Ci.subVectors(t.a,ar),Pi.subVectors(t.b,ar),Li.subVectors(t.c,ar),Wn.subVectors(Pi,Ci),Xn.subVectors(Li,Pi),ri.subVectors(Ci,Li);let e=[0,-Wn.z,Wn.y,0,-Xn.z,Xn.y,0,-ri.z,ri.y,Wn.z,0,-Wn.x,Xn.z,0,-Xn.x,ri.z,0,-ri.x,-Wn.y,Wn.x,0,-Xn.y,Xn.x,0,-ri.y,ri.x,0];return!Fs(e,Ci,Pi,Li,Rr)||(e=[1,0,0,0,1,0,0,0,1],!Fs(e,Ci,Pi,Li,Rr))?!1:(Cr.crossVectors(Wn,Xn),e=[Cr.x,Cr.y,Cr.z],Fs(e,Ci,Pi,Li,Rr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,_n).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(_n).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Pn=[new H,new H,new H,new H,new H,new H,new H,new H],_n=new H,wr=new xr,Ci=new H,Pi=new H,Li=new H,Wn=new H,Xn=new H,ri=new H,ar=new H,Rr=new H,Cr=new H,si=new H;function Fs(i,t,e,n,r){for(let s=0,c=i.length-3;s<=c;s+=3){si.fromArray(i,s);const a=r.x*Math.abs(si.x)+r.y*Math.abs(si.y)+r.z*Math.abs(si.z),u=t.dot(si),h=e.dot(si),p=n.dot(si);if(Math.max(-Math.max(u,h,p),Math.min(u,h,p))>a)return!1}return!0}const Rh=new xr,cr=new H,Os=new H;class as{constructor(t=new H,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Rh.setFromPoints(t).getCenter(n);let r=0;for(let s=0,c=t.length;s<c;s++)r=Math.max(r,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;cr.subVectors(t,this.center);const e=cr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),r=(n-this.radius)*.5;this.center.addScaledVector(cr,r/n),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Os.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(cr.copy(t.center).add(Os)),this.expandByPoint(cr.copy(t.center).sub(Os))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ln=new H,Bs=new H,Pr=new H,jn=new H,zs=new H,Lr=new H,Gs=new H;class Co{constructor(t=new H,e=new H(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ln.copy(this.origin).addScaledVector(this.direction,e),Ln.distanceToSquared(t))}distanceSqToSegment(t,e,n,r){Bs.copy(t).add(e).multiplyScalar(.5),Pr.copy(e).sub(t).normalize(),jn.copy(this.origin).sub(Bs);const s=t.distanceTo(e)*.5,c=-this.direction.dot(Pr),a=jn.dot(this.direction),u=-jn.dot(Pr),h=jn.lengthSq(),p=Math.abs(1-c*c);let g,_,x,v;if(p>0)if(g=c*u-a,_=c*a-u,v=s*p,g>=0)if(_>=-v)if(_<=v){const M=1/p;g*=M,_*=M,x=g*(g+c*_+2*a)+_*(c*g+_+2*u)+h}else _=s,g=Math.max(0,-(c*_+a)),x=-g*g+_*(_+2*u)+h;else _=-s,g=Math.max(0,-(c*_+a)),x=-g*g+_*(_+2*u)+h;else _<=-v?(g=Math.max(0,-(-c*s+a)),_=g>0?-s:Math.min(Math.max(-s,-u),s),x=-g*g+_*(_+2*u)+h):_<=v?(g=0,_=Math.min(Math.max(-s,-u),s),x=_*(_+2*u)+h):(g=Math.max(0,-(c*s+a)),_=g>0?s:Math.min(Math.max(-s,-u),s),x=-g*g+_*(_+2*u)+h);else _=c>0?-s:s,g=Math.max(0,-(c*_+a)),x=-g*g+_*(_+2*u)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,g),r&&r.copy(Bs).addScaledVector(Pr,_),x}intersectSphere(t,e){Ln.subVectors(t.center,this.origin);const n=Ln.dot(this.direction),r=Ln.dot(Ln)-n*n,s=t.radius*t.radius;if(r>s)return null;const c=Math.sqrt(s-r),a=n-c,u=n+c;return u<0?null:a<0?this.at(u,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,r,s,c,a,u;const h=1/this.direction.x,p=1/this.direction.y,g=1/this.direction.z,_=this.origin;return h>=0?(n=(t.min.x-_.x)*h,r=(t.max.x-_.x)*h):(n=(t.max.x-_.x)*h,r=(t.min.x-_.x)*h),p>=0?(s=(t.min.y-_.y)*p,c=(t.max.y-_.y)*p):(s=(t.max.y-_.y)*p,c=(t.min.y-_.y)*p),n>c||s>r||((s>n||isNaN(n))&&(n=s),(c<r||isNaN(r))&&(r=c),g>=0?(a=(t.min.z-_.z)*g,u=(t.max.z-_.z)*g):(a=(t.max.z-_.z)*g,u=(t.min.z-_.z)*g),n>u||a>r)||((a>n||n!==n)&&(n=a),(u<r||r!==r)&&(r=u),r<0)?null:this.at(n>=0?n:r,e)}intersectsBox(t){return this.intersectBox(t,Ln)!==null}intersectTriangle(t,e,n,r,s){zs.subVectors(e,t),Lr.subVectors(n,t),Gs.crossVectors(zs,Lr);let c=this.direction.dot(Gs),a;if(c>0){if(r)return null;a=1}else if(c<0)a=-1,c=-c;else return null;jn.subVectors(this.origin,t);const u=a*this.direction.dot(Lr.crossVectors(jn,Lr));if(u<0)return null;const h=a*this.direction.dot(zs.cross(jn));if(h<0||u+h>c)return null;const p=-a*jn.dot(Gs);return p<0?null:this.at(p/c,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Re{constructor(t,e,n,r,s,c,a,u,h,p,g,_,x,v,M,d){Re.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,c,a,u,h,p,g,_,x,v,M,d)}set(t,e,n,r,s,c,a,u,h,p,g,_,x,v,M,d){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=r,f[1]=s,f[5]=c,f[9]=a,f[13]=u,f[2]=h,f[6]=p,f[10]=g,f[14]=_,f[3]=x,f[7]=v,f[11]=M,f[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Re().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,r=1/Di.setFromMatrixColumn(t,0).length(),s=1/Di.setFromMatrixColumn(t,1).length(),c=1/Di.setFromMatrixColumn(t,2).length();return e[0]=n[0]*r,e[1]=n[1]*r,e[2]=n[2]*r,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*c,e[9]=n[9]*c,e[10]=n[10]*c,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,r=t.y,s=t.z,c=Math.cos(n),a=Math.sin(n),u=Math.cos(r),h=Math.sin(r),p=Math.cos(s),g=Math.sin(s);if(t.order==="XYZ"){const _=c*p,x=c*g,v=a*p,M=a*g;e[0]=u*p,e[4]=-u*g,e[8]=h,e[1]=x+v*h,e[5]=_-M*h,e[9]=-a*u,e[2]=M-_*h,e[6]=v+x*h,e[10]=c*u}else if(t.order==="YXZ"){const _=u*p,x=u*g,v=h*p,M=h*g;e[0]=_+M*a,e[4]=v*a-x,e[8]=c*h,e[1]=c*g,e[5]=c*p,e[9]=-a,e[2]=x*a-v,e[6]=M+_*a,e[10]=c*u}else if(t.order==="ZXY"){const _=u*p,x=u*g,v=h*p,M=h*g;e[0]=_-M*a,e[4]=-c*g,e[8]=v+x*a,e[1]=x+v*a,e[5]=c*p,e[9]=M-_*a,e[2]=-c*h,e[6]=a,e[10]=c*u}else if(t.order==="ZYX"){const _=c*p,x=c*g,v=a*p,M=a*g;e[0]=u*p,e[4]=v*h-x,e[8]=_*h+M,e[1]=u*g,e[5]=M*h+_,e[9]=x*h-v,e[2]=-h,e[6]=a*u,e[10]=c*u}else if(t.order==="YZX"){const _=c*u,x=c*h,v=a*u,M=a*h;e[0]=u*p,e[4]=M-_*g,e[8]=v*g+x,e[1]=g,e[5]=c*p,e[9]=-a*p,e[2]=-h*p,e[6]=x*g+v,e[10]=_-M*g}else if(t.order==="XZY"){const _=c*u,x=c*h,v=a*u,M=a*h;e[0]=u*p,e[4]=-g,e[8]=h*p,e[1]=_*g+M,e[5]=c*p,e[9]=x*g-v,e[2]=v*g-x,e[6]=a*p,e[10]=M*g+_}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ch,t,Ph)}lookAt(t,e,n){const r=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),qn.crossVectors(n,sn),qn.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),qn.crossVectors(n,sn)),qn.normalize(),Dr.crossVectors(sn,qn),r[0]=qn.x,r[4]=Dr.x,r[8]=sn.x,r[1]=qn.y,r[5]=Dr.y,r[9]=sn.y,r[2]=qn.z,r[6]=Dr.z,r[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,c=n[0],a=n[4],u=n[8],h=n[12],p=n[1],g=n[5],_=n[9],x=n[13],v=n[2],M=n[6],d=n[10],f=n[14],P=n[3],b=n[7],w=n[11],G=n[15],F=r[0],I=r[4],nt=r[8],A=r[12],S=r[1],U=r[5],V=r[9],$=r[13],N=r[2],W=r[6],O=r[10],X=r[14],J=r[3],et=r[7],it=r[11],ht=r[15];return s[0]=c*F+a*S+u*N+h*J,s[4]=c*I+a*U+u*W+h*et,s[8]=c*nt+a*V+u*O+h*it,s[12]=c*A+a*$+u*X+h*ht,s[1]=p*F+g*S+_*N+x*J,s[5]=p*I+g*U+_*W+x*et,s[9]=p*nt+g*V+_*O+x*it,s[13]=p*A+g*$+_*X+x*ht,s[2]=v*F+M*S+d*N+f*J,s[6]=v*I+M*U+d*W+f*et,s[10]=v*nt+M*V+d*O+f*it,s[14]=v*A+M*$+d*X+f*ht,s[3]=P*F+b*S+w*N+G*J,s[7]=P*I+b*U+w*W+G*et,s[11]=P*nt+b*V+w*O+G*it,s[15]=P*A+b*$+w*X+G*ht,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],r=t[8],s=t[12],c=t[1],a=t[5],u=t[9],h=t[13],p=t[2],g=t[6],_=t[10],x=t[14],v=t[3],M=t[7],d=t[11],f=t[15];return v*(+s*u*g-r*h*g-s*a*_+n*h*_+r*a*x-n*u*x)+M*(+e*u*x-e*h*_+s*c*_-r*c*x+r*h*p-s*u*p)+d*(+e*h*g-e*a*x-s*c*g+n*c*x+s*a*p-n*h*p)+f*(-r*a*p-e*u*g+e*a*_+r*c*g-n*c*_+n*u*p)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],c=t[4],a=t[5],u=t[6],h=t[7],p=t[8],g=t[9],_=t[10],x=t[11],v=t[12],M=t[13],d=t[14],f=t[15],P=g*d*h-M*_*h+M*u*x-a*d*x-g*u*f+a*_*f,b=v*_*h-p*d*h-v*u*x+c*d*x+p*u*f-c*_*f,w=p*M*h-v*g*h+v*a*x-c*M*x-p*a*f+c*g*f,G=v*g*u-p*M*u-v*a*_+c*M*_+p*a*d-c*g*d,F=e*P+n*b+r*w+s*G;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const I=1/F;return t[0]=P*I,t[1]=(M*_*s-g*d*s-M*r*x+n*d*x+g*r*f-n*_*f)*I,t[2]=(a*d*s-M*u*s+M*r*h-n*d*h-a*r*f+n*u*f)*I,t[3]=(g*u*s-a*_*s-g*r*h+n*_*h+a*r*x-n*u*x)*I,t[4]=b*I,t[5]=(p*d*s-v*_*s+v*r*x-e*d*x-p*r*f+e*_*f)*I,t[6]=(v*u*s-c*d*s-v*r*h+e*d*h+c*r*f-e*u*f)*I,t[7]=(c*_*s-p*u*s+p*r*h-e*_*h-c*r*x+e*u*x)*I,t[8]=w*I,t[9]=(v*g*s-p*M*s-v*n*x+e*M*x+p*n*f-e*g*f)*I,t[10]=(c*M*s-v*a*s+v*n*h-e*M*h-c*n*f+e*a*f)*I,t[11]=(p*a*s-c*g*s-p*n*h+e*g*h+c*n*x-e*a*x)*I,t[12]=G*I,t[13]=(p*M*r-v*g*r+v*n*_-e*M*_-p*n*d+e*g*d)*I,t[14]=(v*a*r-c*M*r-v*n*u+e*M*u+c*n*d-e*a*d)*I,t[15]=(c*g*r-p*a*r+p*n*u-e*g*u-c*n*_+e*a*_)*I,this}scale(t){const e=this.elements,n=t.x,r=t.y,s=t.z;return e[0]*=n,e[4]*=r,e[8]*=s,e[1]*=n,e[5]*=r,e[9]*=s,e[2]*=n,e[6]*=r,e[10]*=s,e[3]*=n,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,r))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),r=Math.sin(e),s=1-n,c=t.x,a=t.y,u=t.z,h=s*c,p=s*a;return this.set(h*c+n,h*a-r*u,h*u+r*a,0,h*a+r*u,p*a+n,p*u-r*c,0,h*u-r*a,p*u+r*c,s*u*u+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,r,s,c){return this.set(1,n,s,0,t,1,c,0,e,r,1,0,0,0,0,1),this}compose(t,e,n){const r=this.elements,s=e._x,c=e._y,a=e._z,u=e._w,h=s+s,p=c+c,g=a+a,_=s*h,x=s*p,v=s*g,M=c*p,d=c*g,f=a*g,P=u*h,b=u*p,w=u*g,G=n.x,F=n.y,I=n.z;return r[0]=(1-(M+f))*G,r[1]=(x+w)*G,r[2]=(v-b)*G,r[3]=0,r[4]=(x-w)*F,r[5]=(1-(_+f))*F,r[6]=(d+P)*F,r[7]=0,r[8]=(v+b)*I,r[9]=(d-P)*I,r[10]=(1-(_+M))*I,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,n){const r=this.elements;let s=Di.set(r[0],r[1],r[2]).length();const c=Di.set(r[4],r[5],r[6]).length(),a=Di.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],vn.copy(this);const h=1/s,p=1/c,g=1/a;return vn.elements[0]*=h,vn.elements[1]*=h,vn.elements[2]*=h,vn.elements[4]*=p,vn.elements[5]*=p,vn.elements[6]*=p,vn.elements[8]*=g,vn.elements[9]*=g,vn.elements[10]*=g,e.setFromRotationMatrix(vn),n.x=s,n.y=c,n.z=a,this}makePerspective(t,e,n,r,s,c,a=On){const u=this.elements,h=2*s/(e-t),p=2*s/(n-r),g=(e+t)/(e-t),_=(n+r)/(n-r);let x,v;if(a===On)x=-(c+s)/(c-s),v=-2*c*s/(c-s);else if(a===es)x=-c/(c-s),v=-c*s/(c-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return u[0]=h,u[4]=0,u[8]=g,u[12]=0,u[1]=0,u[5]=p,u[9]=_,u[13]=0,u[2]=0,u[6]=0,u[10]=x,u[14]=v,u[3]=0,u[7]=0,u[11]=-1,u[15]=0,this}makeOrthographic(t,e,n,r,s,c,a=On){const u=this.elements,h=1/(e-t),p=1/(n-r),g=1/(c-s),_=(e+t)*h,x=(n+r)*p;let v,M;if(a===On)v=(c+s)*g,M=-2*g;else if(a===es)v=s*g,M=-1*g;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return u[0]=2*h,u[4]=0,u[8]=0,u[12]=-_,u[1]=0,u[5]=2*p,u[9]=0,u[13]=-x,u[2]=0,u[6]=0,u[10]=M,u[14]=-v,u[3]=0,u[7]=0,u[11]=0,u[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<16;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Di=new H,vn=new Re,Ch=new H(0,0,0),Ph=new H(1,1,1),qn=new H,Dr=new H,sn=new H,Za=new Re,$a=new vr;class cs{constructor(t=0,e=0,n=0,r=cs.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,r=this._order){return this._x=t,this._y=e,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const r=t.elements,s=r[0],c=r[4],a=r[8],u=r[1],h=r[5],p=r[9],g=r[2],_=r[6],x=r[10];switch(e){case"XYZ":this._y=Math.asin(nn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-p,x),this._z=Math.atan2(-c,s)):(this._x=Math.atan2(_,h),this._z=0);break;case"YXZ":this._x=Math.asin(-nn(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(a,x),this._z=Math.atan2(u,h)):(this._y=Math.atan2(-g,s),this._z=0);break;case"ZXY":this._x=Math.asin(nn(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(-g,x),this._z=Math.atan2(-c,h)):(this._y=0,this._z=Math.atan2(u,s));break;case"ZYX":this._y=Math.asin(-nn(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(_,x),this._z=Math.atan2(u,s)):(this._x=0,this._z=Math.atan2(-c,h));break;case"YZX":this._z=Math.asin(nn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-p,h),this._y=Math.atan2(-g,s)):(this._x=0,this._y=Math.atan2(a,x));break;case"XZY":this._z=Math.asin(-nn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(_,h),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-p,x),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Za.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Za,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $a.setFromEuler(this),this.setFromQuaternion($a,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}cs.DEFAULT_ORDER="XYZ";class Po{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Lh=0;const Ja=new H,Ui=new vr,Dn=new Re,Ur=new H,lr=new H,Dh=new H,Uh=new vr,Qa=new H(1,0,0),tc=new H(0,1,0),ec=new H(0,0,1),Ih={type:"added"},Nh={type:"removed"};class Je extends Ji{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lh++}),this.uuid=_r(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Je.DEFAULT_UP.clone();const t=new H,e=new cs,n=new vr,r=new H(1,1,1);function s(){n.setFromEuler(e,!1)}function c(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(c),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Re},normalMatrix:{value:new ie}}),this.matrix=new Re,this.matrixWorld=new Re,this.matrixAutoUpdate=Je.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Po,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.multiply(Ui),this}rotateOnWorldAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.premultiply(Ui),this}rotateX(t){return this.rotateOnAxis(Qa,t)}rotateY(t){return this.rotateOnAxis(tc,t)}rotateZ(t){return this.rotateOnAxis(ec,t)}translateOnAxis(t,e){return Ja.copy(t).applyQuaternion(this.quaternion),this.position.add(Ja.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Qa,t)}translateY(t){return this.translateOnAxis(tc,t)}translateZ(t){return this.translateOnAxis(ec,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ur.copy(t):Ur.set(t,e,n);const r=this.parent;this.updateWorldMatrix(!0,!1),lr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(lr,Ur,this.up):Dn.lookAt(Ur,lr,this.up),this.quaternion.setFromRotationMatrix(Dn),r&&(Dn.extractRotation(r.matrixWorld),Ui.setFromRotationMatrix(Dn),this.quaternion.premultiply(Ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Ih)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Nh)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Dn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,r=this.children.length;n<r;n++){const c=this.children[n].getObjectByProperty(t,e);if(c!==void 0)return c}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const r=this.children;for(let s=0,c=r.length;s<c;s++)r[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(lr,t,Dh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(lr,Uh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,r=e.length;n<r;n++){const s=e[n];(s.matrixWorldAutoUpdate===!0||t===!0)&&s.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const r=this.children;for(let s=0,c=r.length;s<c;s++){const a=r[s];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),r.maxGeometryCount=this._maxGeometryCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(a,u){return a[u.uuid]===void 0&&(a[u.uuid]=u.toJSON(t)),u.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const u=a.shapes;if(Array.isArray(u))for(let h=0,p=u.length;h<p;h++){const g=u[h];s(t.shapes,g)}else s(t.shapes,u)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let u=0,h=this.material.length;u<h;u++)a.push(s(t.materials,this.material[u]));r.material=a}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){const u=this.animations[a];r.animations.push(s(t.animations,u))}}if(e){const a=c(t.geometries),u=c(t.materials),h=c(t.textures),p=c(t.images),g=c(t.shapes),_=c(t.skeletons),x=c(t.animations),v=c(t.nodes);a.length>0&&(n.geometries=a),u.length>0&&(n.materials=u),h.length>0&&(n.textures=h),p.length>0&&(n.images=p),g.length>0&&(n.shapes=g),_.length>0&&(n.skeletons=_),x.length>0&&(n.animations=x),v.length>0&&(n.nodes=v)}return n.object=r,n;function c(a){const u=[];for(const h in a){const p=a[h];delete p.metadata,u.push(p)}return u}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const r=t.children[n];this.add(r.clone())}return this}}Je.DEFAULT_UP=new H(0,1,0);Je.DEFAULT_MATRIX_AUTO_UPDATE=!0;Je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const xn=new H,Un=new H,Hs=new H,In=new H,Ii=new H,Ni=new H,nc=new H,Vs=new H,ks=new H,Ws=new H;let Ir=!1;class Mn{constructor(t=new H,e=new H,n=new H){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,r){r.subVectors(n,e),xn.subVectors(t,e),r.cross(xn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,n,r,s){xn.subVectors(r,e),Un.subVectors(n,e),Hs.subVectors(t,e);const c=xn.dot(xn),a=xn.dot(Un),u=xn.dot(Hs),h=Un.dot(Un),p=Un.dot(Hs),g=c*h-a*a;if(g===0)return s.set(0,0,0),null;const _=1/g,x=(h*u-a*p)*_,v=(c*p-a*u)*_;return s.set(1-x-v,v,x)}static containsPoint(t,e,n,r){return this.getBarycoord(t,e,n,r,In)===null?!1:In.x>=0&&In.y>=0&&In.x+In.y<=1}static getUV(t,e,n,r,s,c,a,u){return Ir===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ir=!0),this.getInterpolation(t,e,n,r,s,c,a,u)}static getInterpolation(t,e,n,r,s,c,a,u){return this.getBarycoord(t,e,n,r,In)===null?(u.x=0,u.y=0,"z"in u&&(u.z=0),"w"in u&&(u.w=0),null):(u.setScalar(0),u.addScaledVector(s,In.x),u.addScaledVector(c,In.y),u.addScaledVector(a,In.z),u)}static isFrontFacing(t,e,n,r){return xn.subVectors(n,e),Un.subVectors(t,e),xn.cross(Un).dot(r)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,r){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,n,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return xn.subVectors(this.c,this.b),Un.subVectors(this.a,this.b),xn.cross(Un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Mn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Mn.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,r,s){return Ir===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ir=!0),Mn.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}getInterpolation(t,e,n,r,s){return Mn.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}containsPoint(t){return Mn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Mn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,r=this.b,s=this.c;let c,a;Ii.subVectors(r,n),Ni.subVectors(s,n),Vs.subVectors(t,n);const u=Ii.dot(Vs),h=Ni.dot(Vs);if(u<=0&&h<=0)return e.copy(n);ks.subVectors(t,r);const p=Ii.dot(ks),g=Ni.dot(ks);if(p>=0&&g<=p)return e.copy(r);const _=u*g-p*h;if(_<=0&&u>=0&&p<=0)return c=u/(u-p),e.copy(n).addScaledVector(Ii,c);Ws.subVectors(t,s);const x=Ii.dot(Ws),v=Ni.dot(Ws);if(v>=0&&x<=v)return e.copy(s);const M=x*h-u*v;if(M<=0&&h>=0&&v<=0)return a=h/(h-v),e.copy(n).addScaledVector(Ni,a);const d=p*v-x*g;if(d<=0&&g-p>=0&&x-v>=0)return nc.subVectors(s,r),a=(g-p)/(g-p+(x-v)),e.copy(r).addScaledVector(nc,a);const f=1/(d+M+_);return c=M*f,a=_*f,e.copy(n).addScaledVector(Ii,c).addScaledVector(Ni,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const rl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yn={h:0,s:0,l:0},Nr={h:0,s:0,l:0};function Xs(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class se{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ze){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,me.toWorkingColorSpace(this,e),this}setRGB(t,e,n,r=me.workingColorSpace){return this.r=t,this.g=e,this.b=n,me.toWorkingColorSpace(this,r),this}setHSL(t,e,n,r=me.workingColorSpace){if(t=yh(t,1),e=nn(e,0,1),n=nn(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,c=2*n-s;this.r=Xs(c,s,t+1/3),this.g=Xs(c,s,t),this.b=Xs(c,s,t-1/3)}return me.toWorkingColorSpace(this,r),this}setStyle(t,e=ze){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const c=r[1],a=r[2];switch(c){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],c=s.length;if(c===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(c===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ze){const n=rl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=qi(t.r),this.g=qi(t.g),this.b=qi(t.b),this}copyLinearToSRGB(t){return this.r=Us(t.r),this.g=Us(t.g),this.b=Us(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ze){return me.fromWorkingColorSpace(We.copy(this),t),Math.round(nn(We.r*255,0,255))*65536+Math.round(nn(We.g*255,0,255))*256+Math.round(nn(We.b*255,0,255))}getHexString(t=ze){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=me.workingColorSpace){me.fromWorkingColorSpace(We.copy(this),e);const n=We.r,r=We.g,s=We.b,c=Math.max(n,r,s),a=Math.min(n,r,s);let u,h;const p=(a+c)/2;if(a===c)u=0,h=0;else{const g=c-a;switch(h=p<=.5?g/(c+a):g/(2-c-a),c){case n:u=(r-s)/g+(r<s?6:0);break;case r:u=(s-n)/g+2;break;case s:u=(n-r)/g+4;break}u/=6}return t.h=u,t.s=h,t.l=p,t}getRGB(t,e=me.workingColorSpace){return me.fromWorkingColorSpace(We.copy(this),e),t.r=We.r,t.g=We.g,t.b=We.b,t}getStyle(t=ze){me.fromWorkingColorSpace(We.copy(this),t);const e=We.r,n=We.g,r=We.b;return t!==ze?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(t,e,n){return this.getHSL(Yn),this.setHSL(Yn.h+t,Yn.s+e,Yn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Yn),t.getHSL(Nr);const n=Ls(Yn.h,Nr.h,e),r=Ls(Yn.s,Nr.s,e),s=Ls(Yn.l,Nr.l,e);return this.setHSL(n,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*r,this.g=s[1]*e+s[4]*n+s[7]*r,this.b=s[2]*e+s[5]*n+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const We=new se;se.NAMES=rl;let Fh=0;class Qi extends Ji{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Fh++}),this.uuid=_r(),this.name="",this.type="Material",this.blending=ji,this.side=ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=uo,this.blendDst=ho,this.blendEquation=li,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new se(0,0,0),this.blendAlpha=0,this.depthFunc=$r,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Va,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wi,this.stencilZFail=wi,this.stencilZPass=wi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ji&&(n.blending=this.blending),this.side!==ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==uo&&(n.blendSrc=this.blendSrc),this.blendDst!==ho&&(n.blendDst=this.blendDst),this.blendEquation!==li&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==$r&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Va&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==wi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==wi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==wi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const c=[];for(const a in s){const u=s[a];delete u.metadata,c.push(u)}return c}if(e){const s=r(t.textures),c=r(t.images);s.length>0&&(n.textures=s),c.length>0&&(n.images=c)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const r=e.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class pn extends Qi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Vc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Le=new H,Fr=new ee;class Xe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ka,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=$n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[n+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Fr.fromBufferAttribute(this,e),Fr.applyMatrix3(t),this.setXY(e,Fr.x,Fr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=or(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=tn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=or(e,this.array)),e}setX(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=or(e,this.array)),e}setY(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=or(e,this.array)),e}setZ(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=or(e,this.array)),e}setW(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),n=tn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,r){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),n=tn(n,this.array),r=tn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),n=tn(n,this.array),r=tn(r,this.array),s=tn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ka&&(t.usage=this.usage),t}}class sl extends Xe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class ol extends Xe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Ae extends Xe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Oh=0;const hn=new Re,js=new Je,Fi=new H,on=new xr,ur=new xr,Fe=new H;class je extends Ji{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Oh++}),this.uuid=_r(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tl(t)?ol:sl)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new ie().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return hn.makeRotationFromQuaternion(t),this.applyMatrix4(hn),this}rotateX(t){return hn.makeRotationX(t),this.applyMatrix4(hn),this}rotateY(t){return hn.makeRotationY(t),this.applyMatrix4(hn),this}rotateZ(t){return hn.makeRotationZ(t),this.applyMatrix4(hn),this}translate(t,e,n){return hn.makeTranslation(t,e,n),this.applyMatrix4(hn),this}scale(t,e,n){return hn.makeScale(t,e,n),this.applyMatrix4(hn),this}lookAt(t){return js.lookAt(t),js.updateMatrix(),this.applyMatrix4(js.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fi).negate(),this.translate(Fi.x,Fi.y,Fi.z),this}setFromPoints(t){const e=[];for(let n=0,r=t.length;n<r;n++){const s=t[n];e.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new Ae(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){const s=e[n];on.setFromBufferAttribute(s),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,on.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new as);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new H,1/0);return}if(t){const n=this.boundingSphere.center;if(on.setFromBufferAttribute(t),e)for(let s=0,c=e.length;s<c;s++){const a=e[s];ur.setFromBufferAttribute(a),this.morphTargetsRelative?(Fe.addVectors(on.min,ur.min),on.expandByPoint(Fe),Fe.addVectors(on.max,ur.max),on.expandByPoint(Fe)):(on.expandByPoint(ur.min),on.expandByPoint(ur.max))}on.getCenter(n);let r=0;for(let s=0,c=t.count;s<c;s++)Fe.fromBufferAttribute(t,s),r=Math.max(r,n.distanceToSquared(Fe));if(e)for(let s=0,c=e.length;s<c;s++){const a=e[s],u=this.morphTargetsRelative;for(let h=0,p=a.count;h<p;h++)Fe.fromBufferAttribute(a,h),u&&(Fi.fromBufferAttribute(t,h),Fe.add(Fi)),r=Math.max(r,n.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.array,r=e.position.array,s=e.normal.array,c=e.uv.array,a=r.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Xe(new Float32Array(4*a),4));const u=this.getAttribute("tangent").array,h=[],p=[];for(let S=0;S<a;S++)h[S]=new H,p[S]=new H;const g=new H,_=new H,x=new H,v=new ee,M=new ee,d=new ee,f=new H,P=new H;function b(S,U,V){g.fromArray(r,S*3),_.fromArray(r,U*3),x.fromArray(r,V*3),v.fromArray(c,S*2),M.fromArray(c,U*2),d.fromArray(c,V*2),_.sub(g),x.sub(g),M.sub(v),d.sub(v);const $=1/(M.x*d.y-d.x*M.y);isFinite($)&&(f.copy(_).multiplyScalar(d.y).addScaledVector(x,-M.y).multiplyScalar($),P.copy(x).multiplyScalar(M.x).addScaledVector(_,-d.x).multiplyScalar($),h[S].add(f),h[U].add(f),h[V].add(f),p[S].add(P),p[U].add(P),p[V].add(P))}let w=this.groups;w.length===0&&(w=[{start:0,count:n.length}]);for(let S=0,U=w.length;S<U;++S){const V=w[S],$=V.start,N=V.count;for(let W=$,O=$+N;W<O;W+=3)b(n[W+0],n[W+1],n[W+2])}const G=new H,F=new H,I=new H,nt=new H;function A(S){I.fromArray(s,S*3),nt.copy(I);const U=h[S];G.copy(U),G.sub(I.multiplyScalar(I.dot(U))).normalize(),F.crossVectors(nt,U);const $=F.dot(p[S])<0?-1:1;u[S*4]=G.x,u[S*4+1]=G.y,u[S*4+2]=G.z,u[S*4+3]=$}for(let S=0,U=w.length;S<U;++S){const V=w[S],$=V.start,N=V.count;for(let W=$,O=$+N;W<O;W+=3)A(n[W+0]),A(n[W+1]),A(n[W+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Xe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let _=0,x=n.count;_<x;_++)n.setXYZ(_,0,0,0);const r=new H,s=new H,c=new H,a=new H,u=new H,h=new H,p=new H,g=new H;if(t)for(let _=0,x=t.count;_<x;_+=3){const v=t.getX(_+0),M=t.getX(_+1),d=t.getX(_+2);r.fromBufferAttribute(e,v),s.fromBufferAttribute(e,M),c.fromBufferAttribute(e,d),p.subVectors(c,s),g.subVectors(r,s),p.cross(g),a.fromBufferAttribute(n,v),u.fromBufferAttribute(n,M),h.fromBufferAttribute(n,d),a.add(p),u.add(p),h.add(p),n.setXYZ(v,a.x,a.y,a.z),n.setXYZ(M,u.x,u.y,u.z),n.setXYZ(d,h.x,h.y,h.z)}else for(let _=0,x=e.count;_<x;_+=3)r.fromBufferAttribute(e,_+0),s.fromBufferAttribute(e,_+1),c.fromBufferAttribute(e,_+2),p.subVectors(c,s),g.subVectors(r,s),p.cross(g),n.setXYZ(_+0,p.x,p.y,p.z),n.setXYZ(_+1,p.x,p.y,p.z),n.setXYZ(_+2,p.x,p.y,p.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Fe.fromBufferAttribute(t,e),Fe.normalize(),t.setXYZ(e,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function t(a,u){const h=a.array,p=a.itemSize,g=a.normalized,_=new h.constructor(u.length*p);let x=0,v=0;for(let M=0,d=u.length;M<d;M++){a.isInterleavedBufferAttribute?x=u[M]*a.data.stride+a.offset:x=u[M]*p;for(let f=0;f<p;f++)_[v++]=h[x++]}return new Xe(_,p,g)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new je,n=this.index.array,r=this.attributes;for(const a in r){const u=r[a],h=t(u,n);e.setAttribute(a,h)}const s=this.morphAttributes;for(const a in s){const u=[],h=s[a];for(let p=0,g=h.length;p<g;p++){const _=h[p],x=t(_,n);u.push(x)}e.morphAttributes[a]=u}e.morphTargetsRelative=this.morphTargetsRelative;const c=this.groups;for(let a=0,u=c.length;a<u;a++){const h=c[a];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const u=this.parameters;for(const h in u)u[h]!==void 0&&(t[h]=u[h]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const u in n){const h=n[u];t.data.attributes[u]=h.toJSON(t.data)}const r={};let s=!1;for(const u in this.morphAttributes){const h=this.morphAttributes[u],p=[];for(let g=0,_=h.length;g<_;g++){const x=h[g];p.push(x.toJSON(t.data))}p.length>0&&(r[u]=p,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const c=this.groups;c.length>0&&(t.data.groups=JSON.parse(JSON.stringify(c)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const r=t.attributes;for(const h in r){const p=r[h];this.setAttribute(h,p.clone(e))}const s=t.morphAttributes;for(const h in s){const p=[],g=s[h];for(let _=0,x=g.length;_<x;_++)p.push(g[_].clone(e));this.morphAttributes[h]=p}this.morphTargetsRelative=t.morphTargetsRelative;const c=t.groups;for(let h=0,p=c.length;h<p;h++){const g=c[h];this.addGroup(g.start,g.count,g.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const u=t.boundingSphere;return u!==null&&(this.boundingSphere=u.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ic=new Re,oi=new Co,Or=new as,rc=new H,Oi=new H,Bi=new H,zi=new H,qs=new H,Br=new H,zr=new ee,Gr=new ee,Hr=new ee,sc=new H,oc=new H,ac=new H,Vr=new H,kr=new H;class ue extends Je{constructor(t=new je,e=new pn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,c=r.length;s<c;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,c=n.morphTargetsRelative;e.fromBufferAttribute(r,t);const a=this.morphTargetInfluences;if(s&&a){Br.set(0,0,0);for(let u=0,h=s.length;u<h;u++){const p=a[u],g=s[u];p!==0&&(qs.fromBufferAttribute(g,t),c?Br.addScaledVector(qs,p):Br.addScaledVector(qs.sub(e),p))}e.add(Br)}return e}raycast(t,e){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Or.copy(n.boundingSphere),Or.applyMatrix4(s),oi.copy(t.ray).recast(t.near),!(Or.containsPoint(oi.origin)===!1&&(oi.intersectSphere(Or,rc)===null||oi.origin.distanceToSquared(rc)>(t.far-t.near)**2))&&(ic.copy(s).invert(),oi.copy(t.ray).applyMatrix4(ic),!(n.boundingBox!==null&&oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,oi)))}_computeIntersections(t,e,n){let r;const s=this.geometry,c=this.material,a=s.index,u=s.attributes.position,h=s.attributes.uv,p=s.attributes.uv1,g=s.attributes.normal,_=s.groups,x=s.drawRange;if(a!==null)if(Array.isArray(c))for(let v=0,M=_.length;v<M;v++){const d=_[v],f=c[d.materialIndex],P=Math.max(d.start,x.start),b=Math.min(a.count,Math.min(d.start+d.count,x.start+x.count));for(let w=P,G=b;w<G;w+=3){const F=a.getX(w),I=a.getX(w+1),nt=a.getX(w+2);r=Wr(this,f,t,n,h,p,g,F,I,nt),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=d.materialIndex,e.push(r))}}else{const v=Math.max(0,x.start),M=Math.min(a.count,x.start+x.count);for(let d=v,f=M;d<f;d+=3){const P=a.getX(d),b=a.getX(d+1),w=a.getX(d+2);r=Wr(this,c,t,n,h,p,g,P,b,w),r&&(r.faceIndex=Math.floor(d/3),e.push(r))}}else if(u!==void 0)if(Array.isArray(c))for(let v=0,M=_.length;v<M;v++){const d=_[v],f=c[d.materialIndex],P=Math.max(d.start,x.start),b=Math.min(u.count,Math.min(d.start+d.count,x.start+x.count));for(let w=P,G=b;w<G;w+=3){const F=w,I=w+1,nt=w+2;r=Wr(this,f,t,n,h,p,g,F,I,nt),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=d.materialIndex,e.push(r))}}else{const v=Math.max(0,x.start),M=Math.min(u.count,x.start+x.count);for(let d=v,f=M;d<f;d+=3){const P=d,b=d+1,w=d+2;r=Wr(this,c,t,n,h,p,g,P,b,w),r&&(r.faceIndex=Math.floor(d/3),e.push(r))}}}}function Bh(i,t,e,n,r,s,c,a){let u;if(t.side===rn?u=n.intersectTriangle(c,s,r,!0,a):u=n.intersectTriangle(r,s,c,t.side===ni,a),u===null)return null;kr.copy(a),kr.applyMatrix4(i.matrixWorld);const h=e.ray.origin.distanceTo(kr);return h<e.near||h>e.far?null:{distance:h,point:kr.clone(),object:i}}function Wr(i,t,e,n,r,s,c,a,u,h){i.getVertexPosition(a,Oi),i.getVertexPosition(u,Bi),i.getVertexPosition(h,zi);const p=Bh(i,t,e,n,Oi,Bi,zi,Vr);if(p){r&&(zr.fromBufferAttribute(r,a),Gr.fromBufferAttribute(r,u),Hr.fromBufferAttribute(r,h),p.uv=Mn.getInterpolation(Vr,Oi,Bi,zi,zr,Gr,Hr,new ee)),s&&(zr.fromBufferAttribute(s,a),Gr.fromBufferAttribute(s,u),Hr.fromBufferAttribute(s,h),p.uv1=Mn.getInterpolation(Vr,Oi,Bi,zi,zr,Gr,Hr,new ee),p.uv2=p.uv1),c&&(sc.fromBufferAttribute(c,a),oc.fromBufferAttribute(c,u),ac.fromBufferAttribute(c,h),p.normal=Mn.getInterpolation(Vr,Oi,Bi,zi,sc,oc,ac,new H),p.normal.dot(n.direction)>0&&p.normal.multiplyScalar(-1));const g={a,b:u,c:h,normal:new H,materialIndex:0};Mn.getNormal(Oi,Bi,zi,g.normal),p.face=g}return p}class Bn extends je{constructor(t=1,e=1,n=1,r=1,s=1,c=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:r,heightSegments:s,depthSegments:c};const a=this;r=Math.floor(r),s=Math.floor(s),c=Math.floor(c);const u=[],h=[],p=[],g=[];let _=0,x=0;v("z","y","x",-1,-1,n,e,t,c,s,0),v("z","y","x",1,-1,n,e,-t,c,s,1),v("x","z","y",1,1,t,n,e,r,c,2),v("x","z","y",1,-1,t,n,-e,r,c,3),v("x","y","z",1,-1,t,e,n,r,s,4),v("x","y","z",-1,-1,t,e,-n,r,s,5),this.setIndex(u),this.setAttribute("position",new Ae(h,3)),this.setAttribute("normal",new Ae(p,3)),this.setAttribute("uv",new Ae(g,2));function v(M,d,f,P,b,w,G,F,I,nt,A){const S=w/I,U=G/nt,V=w/2,$=G/2,N=F/2,W=I+1,O=nt+1;let X=0,J=0;const et=new H;for(let it=0;it<O;it++){const ht=it*U-$;for(let ut=0;ut<W;ut++){const tt=ut*S-V;et[M]=tt*P,et[d]=ht*b,et[f]=N,h.push(et.x,et.y,et.z),et[M]=0,et[d]=0,et[f]=F>0?1:-1,p.push(et.x,et.y,et.z),g.push(ut/I),g.push(1-it/nt),X+=1}}for(let it=0;it<nt;it++)for(let ht=0;ht<I;ht++){const ut=_+ht+W*it,tt=_+ht+W*(it+1),rt=_+(ht+1)+W*(it+1),xt=_+(ht+1)+W*it;u.push(ut,tt,xt),u.push(tt,rt,xt),J+=6}a.addGroup(x,J,A),x+=J,_+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function $i(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const r=i[e][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=r.clone():Array.isArray(r)?t[e][n]=r.slice():t[e][n]=r}}return t}function Ke(i){const t={};for(let e=0;e<i.length;e++){const n=$i(i[e]);for(const r in n)t[r]=n[r]}return t}function zh(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function al(i){return i.getRenderTarget()===null?i.outputColorSpace:me.workingColorSpace}const Gh={clone:$i,merge:Ke};var Hh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class gi extends Qi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hh,this.fragmentShader=Vh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=$i(t.uniforms),this.uniformsGroups=zh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const c=this.uniforms[r].value;c&&c.isTexture?e.uniforms[r]={type:"t",value:c.toJSON(t).uuid}:c&&c.isColor?e.uniforms[r]={type:"c",value:c.getHex()}:c&&c.isVector2?e.uniforms[r]={type:"v2",value:c.toArray()}:c&&c.isVector3?e.uniforms[r]={type:"v3",value:c.toArray()}:c&&c.isVector4?e.uniforms[r]={type:"v4",value:c.toArray()}:c&&c.isMatrix3?e.uniforms[r]={type:"m3",value:c.toArray()}:c&&c.isMatrix4?e.uniforms[r]={type:"m4",value:c.toArray()}:e.uniforms[r]={value:c}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class cl extends Je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Re,this.projectionMatrix=new Re,this.projectionMatrixInverse=new Re,this.coordinateSystem=On}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class an extends cl{constructor(t=50,e=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=vo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ps*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return vo*2*Math.atan(Math.tan(Ps*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,r,s,c){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=c,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ps*.5*this.fov)/this.zoom,n=2*e,r=this.aspect*n,s=-.5*r;const c=this.view;if(this.view!==null&&this.view.enabled){const u=c.fullWidth,h=c.fullHeight;s+=c.offsetX*r/u,e-=c.offsetY*n/h,r*=c.width/u,n*=c.height/h}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Gi=-90,Hi=1;class kh extends Je{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new an(Gi,Hi,t,e);r.layers=this.layers,this.add(r);const s=new an(Gi,Hi,t,e);s.layers=this.layers,this.add(s);const c=new an(Gi,Hi,t,e);c.layers=this.layers,this.add(c);const a=new an(Gi,Hi,t,e);a.layers=this.layers,this.add(a);const u=new an(Gi,Hi,t,e);u.layers=this.layers,this.add(u);const h=new an(Gi,Hi,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,r,s,c,a,u]=e;for(const h of e)this.remove(h);if(t===On)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),c.up.set(0,0,1),c.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),u.up.set(0,1,0),u.lookAt(0,0,-1);else if(t===es)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),c.up.set(0,0,-1),c.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),u.up.set(0,-1,0),u.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,c,a,u,h,p]=this.children,g=t.getRenderTarget(),_=t.getActiveCubeFace(),x=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;const M=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,r),t.render(e,s),t.setRenderTarget(n,1,r),t.render(e,c),t.setRenderTarget(n,2,r),t.render(e,a),t.setRenderTarget(n,3,r),t.render(e,u),t.setRenderTarget(n,4,r),t.render(e,h),n.texture.generateMipmaps=M,t.setRenderTarget(n,5,r),t.render(e,p),t.setRenderTarget(g,_,x),t.xr.enabled=v,n.texture.needsPMREMUpdate=!0}}class ll extends He{constructor(t,e,n,r,s,c,a,u,h,p){t=t!==void 0?t:[],e=e!==void 0?e:Yi,super(t,e,n,r,s,c,a,u,h,p),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Wh extends mi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},r=[n,n,n,n,n,n];e.encoding!==void 0&&(fr("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===pi?ze:dn),this.texture=new ll(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:en}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Bn(5,5,5),s=new gi({name:"CubemapFromEquirect",uniforms:$i(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:rn,blending:Jn});s.uniforms.tEquirect.value=e;const c=new ue(r,s),a=e.minFilter;return e.minFilter===dr&&(e.minFilter=en),new kh(1,10,this).update(t,c),e.minFilter=a,c.geometry.dispose(),c.material.dispose(),this}clear(t,e,n,r){const s=t.getRenderTarget();for(let c=0;c<6;c++)t.setRenderTarget(this,c),t.clear(e,n,r);t.setRenderTarget(s)}}const Ys=new H,Xh=new H,jh=new ie;class Fn{constructor(t=new H(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,r){return this.normal.set(t,e,n),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const r=Ys.subVectors(n,e).cross(Xh.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Ys),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||jh.getNormalMatrix(t),r=this.coplanarPoint(Ys).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ai=new as,Xr=new H;class Lo{constructor(t=new Fn,e=new Fn,n=new Fn,r=new Fn,s=new Fn,c=new Fn){this.planes=[t,e,n,r,s,c]}set(t,e,n,r,s,c){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(c),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=On){const n=this.planes,r=t.elements,s=r[0],c=r[1],a=r[2],u=r[3],h=r[4],p=r[5],g=r[6],_=r[7],x=r[8],v=r[9],M=r[10],d=r[11],f=r[12],P=r[13],b=r[14],w=r[15];if(n[0].setComponents(u-s,_-h,d-x,w-f).normalize(),n[1].setComponents(u+s,_+h,d+x,w+f).normalize(),n[2].setComponents(u+c,_+p,d+v,w+P).normalize(),n[3].setComponents(u-c,_-p,d-v,w-P).normalize(),n[4].setComponents(u-a,_-g,d-M,w-b).normalize(),e===On)n[5].setComponents(u+a,_+g,d+M,w+b).normalize();else if(e===es)n[5].setComponents(a,g,M,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ai.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ai.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ai)}intersectsSprite(t){return ai.center.set(0,0,0),ai.radius=.7071067811865476,ai.applyMatrix4(t.matrixWorld),this.intersectsSphere(ai)}intersectsSphere(t){const e=this.planes,n=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const r=e[n];if(Xr.x=r.normal.x>0?t.max.x:t.min.x,Xr.y=r.normal.y>0?t.max.y:t.min.y,Xr.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(Xr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function ul(){let i=null,t=!1,e=null,n=null;function r(s,c){e(s,c),n=i.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(r),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function qh(i,t){const e=t.isWebGL2,n=new WeakMap;function r(h,p){const g=h.array,_=h.usage,x=g.byteLength,v=i.createBuffer();i.bindBuffer(p,v),i.bufferData(p,g,_),h.onUploadCallback();let M;if(g instanceof Float32Array)M=i.FLOAT;else if(g instanceof Uint16Array)if(h.isFloat16BufferAttribute)if(e)M=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else M=i.UNSIGNED_SHORT;else if(g instanceof Int16Array)M=i.SHORT;else if(g instanceof Uint32Array)M=i.UNSIGNED_INT;else if(g instanceof Int32Array)M=i.INT;else if(g instanceof Int8Array)M=i.BYTE;else if(g instanceof Uint8Array)M=i.UNSIGNED_BYTE;else if(g instanceof Uint8ClampedArray)M=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+g);return{buffer:v,type:M,bytesPerElement:g.BYTES_PER_ELEMENT,version:h.version,size:x}}function s(h,p,g){const _=p.array,x=p._updateRange,v=p.updateRanges;if(i.bindBuffer(g,h),x.count===-1&&v.length===0&&i.bufferSubData(g,0,_),v.length!==0){for(let M=0,d=v.length;M<d;M++){const f=v[M];e?i.bufferSubData(g,f.start*_.BYTES_PER_ELEMENT,_,f.start,f.count):i.bufferSubData(g,f.start*_.BYTES_PER_ELEMENT,_.subarray(f.start,f.start+f.count))}p.clearUpdateRanges()}x.count!==-1&&(e?i.bufferSubData(g,x.offset*_.BYTES_PER_ELEMENT,_,x.offset,x.count):i.bufferSubData(g,x.offset*_.BYTES_PER_ELEMENT,_.subarray(x.offset,x.offset+x.count)),x.count=-1),p.onUploadCallback()}function c(h){return h.isInterleavedBufferAttribute&&(h=h.data),n.get(h)}function a(h){h.isInterleavedBufferAttribute&&(h=h.data);const p=n.get(h);p&&(i.deleteBuffer(p.buffer),n.delete(h))}function u(h,p){if(h.isGLBufferAttribute){const _=n.get(h);(!_||_.version<h.version)&&n.set(h,{buffer:h.buffer,type:h.type,bytesPerElement:h.elementSize,version:h.version});return}h.isInterleavedBufferAttribute&&(h=h.data);const g=n.get(h);if(g===void 0)n.set(h,r(h,p));else if(g.version<h.version){if(g.size!==h.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(g.buffer,h,p),g.version=h.version}}return{get:c,remove:a,update:u}}class ls extends je{constructor(t=1,e=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:r};const s=t/2,c=e/2,a=Math.floor(n),u=Math.floor(r),h=a+1,p=u+1,g=t/a,_=e/u,x=[],v=[],M=[],d=[];for(let f=0;f<p;f++){const P=f*_-c;for(let b=0;b<h;b++){const w=b*g-s;v.push(w,-P,0),M.push(0,0,1),d.push(b/a),d.push(1-f/u)}}for(let f=0;f<u;f++)for(let P=0;P<a;P++){const b=P+h*f,w=P+h*(f+1),G=P+1+h*(f+1),F=P+1+h*f;x.push(b,w,F),x.push(w,G,F)}this.setIndex(x),this.setAttribute("position",new Ae(v,3)),this.setAttribute("normal",new Ae(M,3)),this.setAttribute("uv",new Ae(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ls(t.width,t.height,t.widthSegments,t.heightSegments)}}var Yh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Kh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Zh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$h=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jh=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Qh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,tf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ef=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nf=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,rf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,sf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,of=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,af=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,cf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,lf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,uf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ff=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,gf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,_f=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,vf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,xf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Mf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,yf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Sf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ef=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Af=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,wf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Rf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Cf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Pf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Df=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Uf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,If=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ff=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Of=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Bf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Vf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,kf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,qf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Yf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Kf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Zf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,$f=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jf=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qf=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,td=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,ed=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,nd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,id=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,rd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,sd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,od=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ad=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,cd=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ld=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,ud=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,hd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,fd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,dd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,pd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,md=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,_d=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,vd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Md=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,yd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Sd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ed=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Td=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ad=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,wd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Cd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Pd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,Ld=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Dd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ud=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Id=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Nd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Fd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Od=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Bd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Gd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Hd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Vd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,kd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Wd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Xd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,qd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Yd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Kd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$d=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ep=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,np=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ip=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,rp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,op=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ap=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,lp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,up=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,dp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,mp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,gp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_p=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ep=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ap=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jt={alphahash_fragment:Yh,alphahash_pars_fragment:Kh,alphamap_fragment:Zh,alphamap_pars_fragment:$h,alphatest_fragment:Jh,alphatest_pars_fragment:Qh,aomap_fragment:tf,aomap_pars_fragment:ef,batching_pars_vertex:nf,batching_vertex:rf,begin_vertex:sf,beginnormal_vertex:of,bsdfs:af,iridescence_fragment:cf,bumpmap_pars_fragment:lf,clipping_planes_fragment:uf,clipping_planes_pars_fragment:hf,clipping_planes_pars_vertex:ff,clipping_planes_vertex:df,color_fragment:pf,color_pars_fragment:mf,color_pars_vertex:gf,color_vertex:_f,common:vf,cube_uv_reflection_fragment:xf,defaultnormal_vertex:Mf,displacementmap_pars_vertex:yf,displacementmap_vertex:Sf,emissivemap_fragment:Ef,emissivemap_pars_fragment:Tf,colorspace_fragment:bf,colorspace_pars_fragment:Af,envmap_fragment:wf,envmap_common_pars_fragment:Rf,envmap_pars_fragment:Cf,envmap_pars_vertex:Pf,envmap_physical_pars_fragment:Vf,envmap_vertex:Lf,fog_vertex:Df,fog_pars_vertex:Uf,fog_fragment:If,fog_pars_fragment:Nf,gradientmap_pars_fragment:Ff,lightmap_fragment:Of,lightmap_pars_fragment:Bf,lights_lambert_fragment:zf,lights_lambert_pars_fragment:Gf,lights_pars_begin:Hf,lights_toon_fragment:kf,lights_toon_pars_fragment:Wf,lights_phong_fragment:Xf,lights_phong_pars_fragment:jf,lights_physical_fragment:qf,lights_physical_pars_fragment:Yf,lights_fragment_begin:Kf,lights_fragment_maps:Zf,lights_fragment_end:$f,logdepthbuf_fragment:Jf,logdepthbuf_pars_fragment:Qf,logdepthbuf_pars_vertex:td,logdepthbuf_vertex:ed,map_fragment:nd,map_pars_fragment:id,map_particle_fragment:rd,map_particle_pars_fragment:sd,metalnessmap_fragment:od,metalnessmap_pars_fragment:ad,morphcolor_vertex:cd,morphnormal_vertex:ld,morphtarget_pars_vertex:ud,morphtarget_vertex:hd,normal_fragment_begin:fd,normal_fragment_maps:dd,normal_pars_fragment:pd,normal_pars_vertex:md,normal_vertex:gd,normalmap_pars_fragment:_d,clearcoat_normal_fragment_begin:vd,clearcoat_normal_fragment_maps:xd,clearcoat_pars_fragment:Md,iridescence_pars_fragment:yd,opaque_fragment:Sd,packing:Ed,premultiplied_alpha_fragment:Td,project_vertex:bd,dithering_fragment:Ad,dithering_pars_fragment:wd,roughnessmap_fragment:Rd,roughnessmap_pars_fragment:Cd,shadowmap_pars_fragment:Pd,shadowmap_pars_vertex:Ld,shadowmap_vertex:Dd,shadowmask_pars_fragment:Ud,skinbase_vertex:Id,skinning_pars_vertex:Nd,skinning_vertex:Fd,skinnormal_vertex:Od,specularmap_fragment:Bd,specularmap_pars_fragment:zd,tonemapping_fragment:Gd,tonemapping_pars_fragment:Hd,transmission_fragment:Vd,transmission_pars_fragment:kd,uv_pars_fragment:Wd,uv_pars_vertex:Xd,uv_vertex:jd,worldpos_vertex:qd,background_vert:Yd,background_frag:Kd,backgroundCube_vert:Zd,backgroundCube_frag:$d,cube_vert:Jd,cube_frag:Qd,depth_vert:tp,depth_frag:ep,distanceRGBA_vert:np,distanceRGBA_frag:ip,equirect_vert:rp,equirect_frag:sp,linedashed_vert:op,linedashed_frag:ap,meshbasic_vert:cp,meshbasic_frag:lp,meshlambert_vert:up,meshlambert_frag:hp,meshmatcap_vert:fp,meshmatcap_frag:dp,meshnormal_vert:pp,meshnormal_frag:mp,meshphong_vert:gp,meshphong_frag:_p,meshphysical_vert:vp,meshphysical_frag:xp,meshtoon_vert:Mp,meshtoon_frag:yp,points_vert:Sp,points_frag:Ep,shadow_vert:Tp,shadow_frag:bp,sprite_vert:Ap,sprite_frag:wp},mt={common:{diffuse:{value:new se(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ie}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ie},normalScale:{value:new ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new se(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new se(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0},uvTransform:{value:new ie}},sprite:{diffuse:{value:new se(16777215)},opacity:{value:1},center:{value:new ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}}},bn={basic:{uniforms:Ke([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:Ke([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new se(0)}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:Ke([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new se(0)},specular:{value:new se(1118481)},shininess:{value:30}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:Ke([mt.common,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.roughnessmap,mt.metalnessmap,mt.fog,mt.lights,{emissive:{value:new se(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:Ke([mt.common,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.gradientmap,mt.fog,mt.lights,{emissive:{value:new se(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:Ke([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:Ke([mt.points,mt.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:Ke([mt.common,mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:Ke([mt.common,mt.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:Ke([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:Ke([mt.sprite,mt.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distanceRGBA:{uniforms:Ke([mt.common,mt.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distanceRGBA_vert,fragmentShader:Jt.distanceRGBA_frag},shadow:{uniforms:Ke([mt.lights,mt.fog,{color:{value:new se(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};bn.physical={uniforms:Ke([bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ie},clearcoatNormalScale:{value:new ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ie},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ie},sheen:{value:0},sheenColor:{value:new se(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ie},transmissionSamplerSize:{value:new ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ie},attenuationDistance:{value:0},attenuationColor:{value:new se(0)},specularColor:{value:new se(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ie},anisotropyVector:{value:new ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ie}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};const jr={r:0,b:0,g:0};function Rp(i,t,e,n,r,s,c){const a=new se(0);let u=s===!0?0:1,h,p,g=null,_=0,x=null;function v(d,f){let P=!1,b=f.isScene===!0?f.background:null;b&&b.isTexture&&(b=(f.backgroundBlurriness>0?e:t).get(b)),b===null?M(a,u):b&&b.isColor&&(M(b,1),P=!0);const w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,c):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,c),(i.autoClear||P)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),b&&(b.isCubeTexture||b.mapping===ss)?(p===void 0&&(p=new ue(new Bn(1,1,1),new gi({name:"BackgroundCubeMaterial",uniforms:$i(bn.backgroundCube.uniforms),vertexShader:bn.backgroundCube.vertexShader,fragmentShader:bn.backgroundCube.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(G,F,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(p)),p.material.uniforms.envMap.value=b,p.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,p.material.uniforms.backgroundBlurriness.value=f.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,p.material.toneMapped=me.getTransfer(b.colorSpace)!==ye,(g!==b||_!==b.version||x!==i.toneMapping)&&(p.material.needsUpdate=!0,g=b,_=b.version,x=i.toneMapping),p.layers.enableAll(),d.unshift(p,p.geometry,p.material,0,0,null)):b&&b.isTexture&&(h===void 0&&(h=new ue(new ls(2,2),new gi({name:"BackgroundMaterial",uniforms:$i(bn.background.uniforms),vertexShader:bn.background.vertexShader,fragmentShader:bn.background.fragmentShader,side:ni,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(h)),h.material.uniforms.t2D.value=b,h.material.uniforms.backgroundIntensity.value=f.backgroundIntensity,h.material.toneMapped=me.getTransfer(b.colorSpace)!==ye,b.matrixAutoUpdate===!0&&b.updateMatrix(),h.material.uniforms.uvTransform.value.copy(b.matrix),(g!==b||_!==b.version||x!==i.toneMapping)&&(h.material.needsUpdate=!0,g=b,_=b.version,x=i.toneMapping),h.layers.enableAll(),d.unshift(h,h.geometry,h.material,0,0,null))}function M(d,f){d.getRGB(jr,al(i)),n.buffers.color.setClear(jr.r,jr.g,jr.b,f,c)}return{getClearColor:function(){return a},setClearColor:function(d,f=1){a.set(d),u=f,M(a,u)},getClearAlpha:function(){return u},setClearAlpha:function(d){u=d,M(a,u)},render:v}}function Cp(i,t,e,n){const r=i.getParameter(i.MAX_VERTEX_ATTRIBS),s=n.isWebGL2?null:t.get("OES_vertex_array_object"),c=n.isWebGL2||s!==null,a={},u=d(null);let h=u,p=!1;function g(N,W,O,X,J){let et=!1;if(c){const it=M(X,O,W);h!==it&&(h=it,x(h.object)),et=f(N,X,O,J),et&&P(N,X,O,J)}else{const it=W.wireframe===!0;(h.geometry!==X.id||h.program!==O.id||h.wireframe!==it)&&(h.geometry=X.id,h.program=O.id,h.wireframe=it,et=!0)}J!==null&&e.update(J,i.ELEMENT_ARRAY_BUFFER),(et||p)&&(p=!1,nt(N,W,O,X),J!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(J).buffer))}function _(){return n.isWebGL2?i.createVertexArray():s.createVertexArrayOES()}function x(N){return n.isWebGL2?i.bindVertexArray(N):s.bindVertexArrayOES(N)}function v(N){return n.isWebGL2?i.deleteVertexArray(N):s.deleteVertexArrayOES(N)}function M(N,W,O){const X=O.wireframe===!0;let J=a[N.id];J===void 0&&(J={},a[N.id]=J);let et=J[W.id];et===void 0&&(et={},J[W.id]=et);let it=et[X];return it===void 0&&(it=d(_()),et[X]=it),it}function d(N){const W=[],O=[],X=[];for(let J=0;J<r;J++)W[J]=0,O[J]=0,X[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:W,enabledAttributes:O,attributeDivisors:X,object:N,attributes:{},index:null}}function f(N,W,O,X){const J=h.attributes,et=W.attributes;let it=0;const ht=O.getAttributes();for(const ut in ht)if(ht[ut].location>=0){const rt=J[ut];let xt=et[ut];if(xt===void 0&&(ut==="instanceMatrix"&&N.instanceMatrix&&(xt=N.instanceMatrix),ut==="instanceColor"&&N.instanceColor&&(xt=N.instanceColor)),rt===void 0||rt.attribute!==xt||xt&&rt.data!==xt.data)return!0;it++}return h.attributesNum!==it||h.index!==X}function P(N,W,O,X){const J={},et=W.attributes;let it=0;const ht=O.getAttributes();for(const ut in ht)if(ht[ut].location>=0){let rt=et[ut];rt===void 0&&(ut==="instanceMatrix"&&N.instanceMatrix&&(rt=N.instanceMatrix),ut==="instanceColor"&&N.instanceColor&&(rt=N.instanceColor));const xt={};xt.attribute=rt,rt&&rt.data&&(xt.data=rt.data),J[ut]=xt,it++}h.attributes=J,h.attributesNum=it,h.index=X}function b(){const N=h.newAttributes;for(let W=0,O=N.length;W<O;W++)N[W]=0}function w(N){G(N,0)}function G(N,W){const O=h.newAttributes,X=h.enabledAttributes,J=h.attributeDivisors;O[N]=1,X[N]===0&&(i.enableVertexAttribArray(N),X[N]=1),J[N]!==W&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](N,W),J[N]=W)}function F(){const N=h.newAttributes,W=h.enabledAttributes;for(let O=0,X=W.length;O<X;O++)W[O]!==N[O]&&(i.disableVertexAttribArray(O),W[O]=0)}function I(N,W,O,X,J,et,it){it===!0?i.vertexAttribIPointer(N,W,O,J,et):i.vertexAttribPointer(N,W,O,X,J,et)}function nt(N,W,O,X){if(n.isWebGL2===!1&&(N.isInstancedMesh||X.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;b();const J=X.attributes,et=O.getAttributes(),it=W.defaultAttributeValues;for(const ht in et){const ut=et[ht];if(ut.location>=0){let tt=J[ht];if(tt===void 0&&(ht==="instanceMatrix"&&N.instanceMatrix&&(tt=N.instanceMatrix),ht==="instanceColor"&&N.instanceColor&&(tt=N.instanceColor)),tt!==void 0){const rt=tt.normalized,xt=tt.itemSize,Ct=e.get(tt);if(Ct===void 0)continue;const Pt=Ct.buffer,Wt=Ct.type,Xt=Ct.bytesPerElement,Ut=n.isWebGL2===!0&&(Wt===i.INT||Wt===i.UNSIGNED_INT||tt.gpuType===Wc);if(tt.isInterleavedBufferAttribute){const Qt=tt.data,Y=Qt.stride,re=tt.offset;if(Qt.isInstancedInterleavedBuffer){for(let St=0;St<ut.locationSize;St++)G(ut.location+St,Qt.meshPerAttribute);N.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=Qt.meshPerAttribute*Qt.count)}else for(let St=0;St<ut.locationSize;St++)w(ut.location+St);i.bindBuffer(i.ARRAY_BUFFER,Pt);for(let St=0;St<ut.locationSize;St++)I(ut.location+St,xt/ut.locationSize,Wt,rt,Y*Xt,(re+xt/ut.locationSize*St)*Xt,Ut)}else{if(tt.isInstancedBufferAttribute){for(let Qt=0;Qt<ut.locationSize;Qt++)G(ut.location+Qt,tt.meshPerAttribute);N.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let Qt=0;Qt<ut.locationSize;Qt++)w(ut.location+Qt);i.bindBuffer(i.ARRAY_BUFFER,Pt);for(let Qt=0;Qt<ut.locationSize;Qt++)I(ut.location+Qt,xt/ut.locationSize,Wt,rt,xt*Xt,xt/ut.locationSize*Qt*Xt,Ut)}}else if(it!==void 0){const rt=it[ht];if(rt!==void 0)switch(rt.length){case 2:i.vertexAttrib2fv(ut.location,rt);break;case 3:i.vertexAttrib3fv(ut.location,rt);break;case 4:i.vertexAttrib4fv(ut.location,rt);break;default:i.vertexAttrib1fv(ut.location,rt)}}}}F()}function A(){V();for(const N in a){const W=a[N];for(const O in W){const X=W[O];for(const J in X)v(X[J].object),delete X[J];delete W[O]}delete a[N]}}function S(N){if(a[N.id]===void 0)return;const W=a[N.id];for(const O in W){const X=W[O];for(const J in X)v(X[J].object),delete X[J];delete W[O]}delete a[N.id]}function U(N){for(const W in a){const O=a[W];if(O[N.id]===void 0)continue;const X=O[N.id];for(const J in X)v(X[J].object),delete X[J];delete O[N.id]}}function V(){$(),p=!0,h!==u&&(h=u,x(h.object))}function $(){u.geometry=null,u.program=null,u.wireframe=!1}return{setup:g,reset:V,resetDefaultState:$,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfProgram:U,initAttributes:b,enableAttribute:w,disableUnusedAttributes:F}}function Pp(i,t,e,n){const r=n.isWebGL2;let s;function c(p){s=p}function a(p,g){i.drawArrays(s,p,g),e.update(g,s,1)}function u(p,g,_){if(_===0)return;let x,v;if(r)x=i,v="drawArraysInstanced";else if(x=t.get("ANGLE_instanced_arrays"),v="drawArraysInstancedANGLE",x===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}x[v](s,p,g,_),e.update(g,s,_)}function h(p,g,_){if(_===0)return;const x=t.get("WEBGL_multi_draw");if(x===null)for(let v=0;v<_;v++)this.render(p[v],g[v]);else{x.multiDrawArraysWEBGL(s,p,0,g,0,_);let v=0;for(let M=0;M<_;M++)v+=g[M];e.update(v,s,1)}}this.setMode=c,this.render=a,this.renderInstances=u,this.renderMultiDraw=h}function Lp(i,t,e){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const I=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function s(I){if(I==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const c=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const u=s(a);u!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",u,"instead."),a=u);const h=c||t.has("WEBGL_draw_buffers"),p=e.logarithmicDepthBuffer===!0,g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),M=i.getParameter(i.MAX_VERTEX_ATTRIBS),d=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),f=i.getParameter(i.MAX_VARYING_VECTORS),P=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=_>0,w=c||t.has("OES_texture_float"),G=b&&w,F=c?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:c,drawBuffers:h,getMaxAnisotropy:r,getMaxPrecision:s,precision:a,logarithmicDepthBuffer:p,maxTextures:g,maxVertexTextures:_,maxTextureSize:x,maxCubemapSize:v,maxAttributes:M,maxVertexUniforms:d,maxVaryings:f,maxFragmentUniforms:P,vertexTextures:b,floatFragmentTextures:w,floatVertexTextures:G,maxSamples:F}}function Dp(i){const t=this;let e=null,n=0,r=!1,s=!1;const c=new Fn,a=new ie,u={value:null,needsUpdate:!1};this.uniform=u,this.numPlanes=0,this.numIntersection=0,this.init=function(g,_){const x=g.length!==0||_||n!==0||r;return r=_,n=g.length,x},this.beginShadows=function(){s=!0,p(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(g,_){e=p(g,_,0)},this.setState=function(g,_,x){const v=g.clippingPlanes,M=g.clipIntersection,d=g.clipShadows,f=i.get(g);if(!r||v===null||v.length===0||s&&!d)s?p(null):h();else{const P=s?0:n,b=P*4;let w=f.clippingState||null;u.value=w,w=p(v,_,b,x);for(let G=0;G!==b;++G)w[G]=e[G];f.clippingState=w,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=P}};function h(){u.value!==e&&(u.value=e,u.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function p(g,_,x,v){const M=g!==null?g.length:0;let d=null;if(M!==0){if(d=u.value,v!==!0||d===null){const f=x+M*4,P=_.matrixWorldInverse;a.getNormalMatrix(P),(d===null||d.length<f)&&(d=new Float32Array(f));for(let b=0,w=x;b!==M;++b,w+=4)c.copy(g[b]).applyMatrix4(P,a),c.normal.toArray(d,w),d[w+3]=c.constant}u.value=d,u.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,d}}function Up(i){let t=new WeakMap;function e(c,a){return a===fo?c.mapping=Yi:a===po&&(c.mapping=Ki),c}function n(c){if(c&&c.isTexture){const a=c.mapping;if(a===fo||a===po)if(t.has(c)){const u=t.get(c).texture;return e(u,c.mapping)}else{const u=c.image;if(u&&u.height>0){const h=new Wh(u.height/2);return h.fromEquirectangularTexture(i,c),t.set(c,h),c.addEventListener("dispose",r),e(h.texture,c.mapping)}else return null}}return c}function r(c){const a=c.target;a.removeEventListener("dispose",r);const u=t.get(a);u!==void 0&&(t.delete(a),u.dispose())}function s(){t=new WeakMap}return{get:n,dispose:s}}class Ip extends cl{constructor(t=-1,e=1,n=1,r=-1,s=.1,c=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=r,this.near=s,this.far=c,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,r,s,c){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=c,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-t,c=n+t,a=r+e,u=r-e;if(this.view!==null&&this.view.enabled){const h=(this.right-this.left)/this.view.fullWidth/this.zoom,p=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=h*this.view.offsetX,c=s+h*this.view.width,a-=p*this.view.offsetY,u=a-p*this.view.height}this.projectionMatrix.makeOrthographic(s,c,a,u,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Wi=4,cc=[.125,.215,.35,.446,.526,.582],ui=20,Ks=new Ip,lc=new se;let Zs=null,$s=0,Js=0;const ci=(1+Math.sqrt(5))/2,Vi=1/ci,uc=[new H(1,1,1),new H(-1,1,1),new H(1,1,-1),new H(-1,1,-1),new H(0,ci,Vi),new H(0,ci,-Vi),new H(Vi,0,ci),new H(-Vi,0,ci),new H(ci,Vi,0),new H(-ci,Vi,0)];class hc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,r=100){Zs=this._renderer.getRenderTarget(),$s=this._renderer.getActiveCubeFace(),Js=this._renderer.getActiveMipmapLevel(),this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,n,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=dc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Zs,$s,Js),t.scissorTest=!1,qr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Yi||t.mapping===Ki?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Zs=this._renderer.getRenderTarget(),$s=this._renderer.getActiveCubeFace(),Js=this._renderer.getActiveMipmapLevel();const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:en,minFilter:en,generateMipmaps:!1,type:pr,format:Sn,colorSpace:Hn,depthBuffer:!1},r=fc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=fc(t,e,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Np(s)),this._blurMaterial=Fp(s,t,e)}return r}_compileMaterial(t){const e=new ue(this._lodPlanes[0],t);this._renderer.compile(e,Ks)}_sceneToCubeUV(t,e,n,r){const a=new an(90,1,e,n),u=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],p=this._renderer,g=p.autoClear,_=p.toneMapping;p.getClearColor(lc),p.toneMapping=Qn,p.autoClear=!1;const x=new pn({name:"PMREM.Background",side:rn,depthWrite:!1,depthTest:!1}),v=new ue(new Bn,x);let M=!1;const d=t.background;d?d.isColor&&(x.color.copy(d),t.background=null,M=!0):(x.color.copy(lc),M=!0);for(let f=0;f<6;f++){const P=f%3;P===0?(a.up.set(0,u[f],0),a.lookAt(h[f],0,0)):P===1?(a.up.set(0,0,u[f]),a.lookAt(0,h[f],0)):(a.up.set(0,u[f],0),a.lookAt(0,0,h[f]));const b=this._cubeSize;qr(r,P*b,f>2?b:0,b,b),p.setRenderTarget(r),M&&p.render(v,a),p.render(t,a)}v.geometry.dispose(),v.material.dispose(),p.toneMapping=_,p.autoClear=g,t.background=d}_textureToCubeUV(t,e){const n=this._renderer,r=t.mapping===Yi||t.mapping===Ki;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=pc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=dc());const s=r?this._cubemapMaterial:this._equirectMaterial,c=new ue(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;const u=this._cubeSize;qr(e,0,0,3*u,2*u),n.setRenderTarget(e),n.render(c,Ks)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let r=1;r<this._lodPlanes.length;r++){const s=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),c=uc[(r-1)%uc.length];this._blur(t,r-1,r,s,c)}e.autoClear=n}_blur(t,e,n,r,s){const c=this._pingPongRenderTarget;this._halfBlur(t,c,e,n,r,"latitudinal",s),this._halfBlur(c,t,n,n,r,"longitudinal",s)}_halfBlur(t,e,n,r,s,c,a){const u=this._renderer,h=this._blurMaterial;c!=="latitudinal"&&c!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const p=3,g=new ue(this._lodPlanes[r],h),_=h.uniforms,x=this._sizeLods[n]-1,v=isFinite(s)?Math.PI/(2*x):2*Math.PI/(2*ui-1),M=s/v,d=isFinite(s)?1+Math.floor(p*M):ui;d>ui&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${ui}`);const f=[];let P=0;for(let I=0;I<ui;++I){const nt=I/M,A=Math.exp(-nt*nt/2);f.push(A),I===0?P+=A:I<d&&(P+=2*A)}for(let I=0;I<f.length;I++)f[I]=f[I]/P;_.envMap.value=t.texture,_.samples.value=d,_.weights.value=f,_.latitudinal.value=c==="latitudinal",a&&(_.poleAxis.value=a);const{_lodMax:b}=this;_.dTheta.value=v,_.mipInt.value=b-n;const w=this._sizeLods[r],G=3*w*(r>b-Wi?r-b+Wi:0),F=4*(this._cubeSize-w);qr(e,G,F,3*w,2*w),u.setRenderTarget(e),u.render(g,Ks)}}function Np(i){const t=[],e=[],n=[];let r=i;const s=i-Wi+1+cc.length;for(let c=0;c<s;c++){const a=Math.pow(2,r);e.push(a);let u=1/a;c>i-Wi?u=cc[c-i+Wi-1]:c===0&&(u=0),n.push(u);const h=1/(a-2),p=-h,g=1+h,_=[p,p,g,p,g,g,p,p,g,g,p,g],x=6,v=6,M=3,d=2,f=1,P=new Float32Array(M*v*x),b=new Float32Array(d*v*x),w=new Float32Array(f*v*x);for(let F=0;F<x;F++){const I=F%3*2/3-1,nt=F>2?0:-1,A=[I,nt,0,I+2/3,nt,0,I+2/3,nt+1,0,I,nt,0,I+2/3,nt+1,0,I,nt+1,0];P.set(A,M*v*F),b.set(_,d*v*F);const S=[F,F,F,F,F,F];w.set(S,f*v*F)}const G=new je;G.setAttribute("position",new Xe(P,M)),G.setAttribute("uv",new Xe(b,d)),G.setAttribute("faceIndex",new Xe(w,f)),t.push(G),r>Wi&&r--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function fc(i,t,e){const n=new mi(i,t,e);return n.texture.mapping=ss,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function qr(i,t,e,n,r){i.viewport.set(t,e,n,r),i.scissor.set(t,e,n,r)}function Fp(i,t,e){const n=new Float32Array(ui),r=new H(0,1,0);return new gi({name:"SphericalGaussianBlur",defines:{n:ui,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Do(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function dc(){return new gi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Do(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function pc(){return new gi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Do(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Do(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Op(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const u=a.mapping,h=u===fo||u===po,p=u===Yi||u===Ki;if(h||p)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let g=t.get(a);return e===null&&(e=new hc(i)),g=h?e.fromEquirectangular(a,g):e.fromCubemap(a,g),t.set(a,g),g.texture}else{if(t.has(a))return t.get(a).texture;{const g=a.image;if(h&&g&&g.height>0||p&&g&&r(g)){e===null&&(e=new hc(i));const _=h?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,_),a.addEventListener("dispose",s),_.texture}else return null}}}return a}function r(a){let u=0;const h=6;for(let p=0;p<h;p++)a[p]!==void 0&&u++;return u===h}function s(a){const u=a.target;u.removeEventListener("dispose",s);const h=t.get(u);h!==void 0&&(t.delete(u),h.dispose())}function c(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:c}}function Bp(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return t[n]=r,r}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){const r=e(n);return r===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function zp(i,t,e,n){const r={},s=new WeakMap;function c(g){const _=g.target;_.index!==null&&t.remove(_.index);for(const v in _.attributes)t.remove(_.attributes[v]);for(const v in _.morphAttributes){const M=_.morphAttributes[v];for(let d=0,f=M.length;d<f;d++)t.remove(M[d])}_.removeEventListener("dispose",c),delete r[_.id];const x=s.get(_);x&&(t.remove(x),s.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,e.memory.geometries--}function a(g,_){return r[_.id]===!0||(_.addEventListener("dispose",c),r[_.id]=!0,e.memory.geometries++),_}function u(g){const _=g.attributes;for(const v in _)t.update(_[v],i.ARRAY_BUFFER);const x=g.morphAttributes;for(const v in x){const M=x[v];for(let d=0,f=M.length;d<f;d++)t.update(M[d],i.ARRAY_BUFFER)}}function h(g){const _=[],x=g.index,v=g.attributes.position;let M=0;if(x!==null){const P=x.array;M=x.version;for(let b=0,w=P.length;b<w;b+=3){const G=P[b+0],F=P[b+1],I=P[b+2];_.push(G,F,F,I,I,G)}}else if(v!==void 0){const P=v.array;M=v.version;for(let b=0,w=P.length/3-1;b<w;b+=3){const G=b+0,F=b+1,I=b+2;_.push(G,F,F,I,I,G)}}else return;const d=new(tl(_)?ol:sl)(_,1);d.version=M;const f=s.get(g);f&&t.remove(f),s.set(g,d)}function p(g){const _=s.get(g);if(_){const x=g.index;x!==null&&_.version<x.version&&h(g)}else h(g);return s.get(g)}return{get:a,update:u,getWireframeAttribute:p}}function Gp(i,t,e,n){const r=n.isWebGL2;let s;function c(x){s=x}let a,u;function h(x){a=x.type,u=x.bytesPerElement}function p(x,v){i.drawElements(s,v,a,x*u),e.update(v,s,1)}function g(x,v,M){if(M===0)return;let d,f;if(r)d=i,f="drawElementsInstanced";else if(d=t.get("ANGLE_instanced_arrays"),f="drawElementsInstancedANGLE",d===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}d[f](s,v,a,x*u,M),e.update(v,s,M)}function _(x,v,M){if(M===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let f=0;f<M;f++)this.render(x[f]/u,v[f]);else{d.multiDrawElementsWEBGL(s,v,0,a,x,0,M);let f=0;for(let P=0;P<M;P++)f+=v[P];e.update(f,s,1)}}this.setMode=c,this.setIndex=h,this.render=p,this.renderInstances=g,this.renderMultiDraw=_}function Hp(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,c,a){switch(e.calls++,c){case i.TRIANGLES:e.triangles+=a*(s/3);break;case i.LINES:e.lines+=a*(s/2);break;case i.LINE_STRIP:e.lines+=a*(s-1);break;case i.LINE_LOOP:e.lines+=a*s;break;case i.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",c);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:n}}function Vp(i,t){return i[0]-t[0]}function kp(i,t){return Math.abs(t[1])-Math.abs(i[1])}function Wp(i,t,e){const n={},r=new Float32Array(8),s=new WeakMap,c=new Ee,a=[];for(let h=0;h<8;h++)a[h]=[h,0];function u(h,p,g){const _=h.morphTargetInfluences;if(t.isWebGL2===!0){const v=p.morphAttributes.position||p.morphAttributes.normal||p.morphAttributes.color,M=v!==void 0?v.length:0;let d=s.get(p);if(d===void 0||d.count!==M){let W=function(){$.dispose(),s.delete(p),p.removeEventListener("dispose",W)};var x=W;d!==void 0&&d.texture.dispose();const b=p.morphAttributes.position!==void 0,w=p.morphAttributes.normal!==void 0,G=p.morphAttributes.color!==void 0,F=p.morphAttributes.position||[],I=p.morphAttributes.normal||[],nt=p.morphAttributes.color||[];let A=0;b===!0&&(A=1),w===!0&&(A=2),G===!0&&(A=3);let S=p.attributes.position.count*A,U=1;S>t.maxTextureSize&&(U=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const V=new Float32Array(S*U*4*M),$=new il(V,S,U,M);$.type=$n,$.needsUpdate=!0;const N=A*4;for(let O=0;O<M;O++){const X=F[O],J=I[O],et=nt[O],it=S*U*4*O;for(let ht=0;ht<X.count;ht++){const ut=ht*N;b===!0&&(c.fromBufferAttribute(X,ht),V[it+ut+0]=c.x,V[it+ut+1]=c.y,V[it+ut+2]=c.z,V[it+ut+3]=0),w===!0&&(c.fromBufferAttribute(J,ht),V[it+ut+4]=c.x,V[it+ut+5]=c.y,V[it+ut+6]=c.z,V[it+ut+7]=0),G===!0&&(c.fromBufferAttribute(et,ht),V[it+ut+8]=c.x,V[it+ut+9]=c.y,V[it+ut+10]=c.z,V[it+ut+11]=et.itemSize===4?c.w:1)}}d={count:M,texture:$,size:new ee(S,U)},s.set(p,d),p.addEventListener("dispose",W)}let f=0;for(let b=0;b<_.length;b++)f+=_[b];const P=p.morphTargetsRelative?1:1-f;g.getUniforms().setValue(i,"morphTargetBaseInfluence",P),g.getUniforms().setValue(i,"morphTargetInfluences",_),g.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),g.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}else{const v=_===void 0?0:_.length;let M=n[p.id];if(M===void 0||M.length!==v){M=[];for(let w=0;w<v;w++)M[w]=[w,0];n[p.id]=M}for(let w=0;w<v;w++){const G=M[w];G[0]=w,G[1]=_[w]}M.sort(kp);for(let w=0;w<8;w++)w<v&&M[w][1]?(a[w][0]=M[w][0],a[w][1]=M[w][1]):(a[w][0]=Number.MAX_SAFE_INTEGER,a[w][1]=0);a.sort(Vp);const d=p.morphAttributes.position,f=p.morphAttributes.normal;let P=0;for(let w=0;w<8;w++){const G=a[w],F=G[0],I=G[1];F!==Number.MAX_SAFE_INTEGER&&I?(d&&p.getAttribute("morphTarget"+w)!==d[F]&&p.setAttribute("morphTarget"+w,d[F]),f&&p.getAttribute("morphNormal"+w)!==f[F]&&p.setAttribute("morphNormal"+w,f[F]),r[w]=I,P+=I):(d&&p.hasAttribute("morphTarget"+w)===!0&&p.deleteAttribute("morphTarget"+w),f&&p.hasAttribute("morphNormal"+w)===!0&&p.deleteAttribute("morphNormal"+w),r[w]=0)}const b=p.morphTargetsRelative?1:1-P;g.getUniforms().setValue(i,"morphTargetBaseInfluence",b),g.getUniforms().setValue(i,"morphTargetInfluences",r)}}return{update:u}}function Xp(i,t,e,n){let r=new WeakMap;function s(u){const h=n.render.frame,p=u.geometry,g=t.get(u,p);if(r.get(g)!==h&&(t.update(g),r.set(g,h)),u.isInstancedMesh&&(u.hasEventListener("dispose",a)===!1&&u.addEventListener("dispose",a),r.get(u)!==h&&(e.update(u.instanceMatrix,i.ARRAY_BUFFER),u.instanceColor!==null&&e.update(u.instanceColor,i.ARRAY_BUFFER),r.set(u,h))),u.isSkinnedMesh){const _=u.skeleton;r.get(_)!==h&&(_.update(),r.set(_,h))}return g}function c(){r=new WeakMap}function a(u){const h=u.target;h.removeEventListener("dispose",a),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:s,dispose:c}}class hl extends He{constructor(t,e,n,r,s,c,a,u,h,p){if(p=p!==void 0?p:di,p!==di&&p!==Zi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&p===di&&(n=Zn),n===void 0&&p===Zi&&(n=fi),super(null,r,s,c,a,u,p,n,h),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Ze,this.minFilter=u!==void 0?u:Ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const fl=new He,dl=new hl(1,1);dl.compareFunction=Qc;const pl=new il,ml=new wh,gl=new ll,mc=[],gc=[],_c=new Float32Array(16),vc=new Float32Array(9),xc=new Float32Array(4);function tr(i,t,e){const n=i[0];if(n<=0||n>0)return i;const r=t*e;let s=mc[r];if(s===void 0&&(s=new Float32Array(r),mc[r]=s),t!==0){n.toArray(s,0);for(let c=1,a=0;c!==t;++c)a+=e,i[c].toArray(s,a)}return s}function Ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ie(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function us(i,t){let e=gc[t];e===void 0&&(e=new Int32Array(t),gc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function jp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function qp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2fv(this.addr,t),Ie(e,t)}}function Yp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ue(e,t))return;i.uniform3fv(this.addr,t),Ie(e,t)}}function Kp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4fv(this.addr,t),Ie(e,t)}}function Zp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ie(e,t)}else{if(Ue(e,n))return;xc.set(n),i.uniformMatrix2fv(this.addr,!1,xc),Ie(e,n)}}function $p(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ie(e,t)}else{if(Ue(e,n))return;vc.set(n),i.uniformMatrix3fv(this.addr,!1,vc),Ie(e,n)}}function Jp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ie(e,t)}else{if(Ue(e,n))return;_c.set(n),i.uniformMatrix4fv(this.addr,!1,_c),Ie(e,n)}}function Qp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function tm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2iv(this.addr,t),Ie(e,t)}}function em(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3iv(this.addr,t),Ie(e,t)}}function nm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4iv(this.addr,t),Ie(e,t)}}function im(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function rm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;i.uniform2uiv(this.addr,t),Ie(e,t)}}function sm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;i.uniform3uiv(this.addr,t),Ie(e,t)}}function om(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;i.uniform4uiv(this.addr,t),Ie(e,t)}}function am(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);const s=this.type===i.SAMPLER_2D_SHADOW?dl:fl;e.setTexture2D(t||s,r)}function cm(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture3D(t||ml,r)}function lm(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTextureCube(t||gl,r)}function um(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture2DArray(t||pl,r)}function hm(i){switch(i){case 5126:return jp;case 35664:return qp;case 35665:return Yp;case 35666:return Kp;case 35674:return Zp;case 35675:return $p;case 35676:return Jp;case 5124:case 35670:return Qp;case 35667:case 35671:return tm;case 35668:case 35672:return em;case 35669:case 35673:return nm;case 5125:return im;case 36294:return rm;case 36295:return sm;case 36296:return om;case 35678:case 36198:case 36298:case 36306:case 35682:return am;case 35679:case 36299:case 36307:return cm;case 35680:case 36300:case 36308:case 36293:return lm;case 36289:case 36303:case 36311:case 36292:return um}}function fm(i,t){i.uniform1fv(this.addr,t)}function dm(i,t){const e=tr(t,this.size,2);i.uniform2fv(this.addr,e)}function pm(i,t){const e=tr(t,this.size,3);i.uniform3fv(this.addr,e)}function mm(i,t){const e=tr(t,this.size,4);i.uniform4fv(this.addr,e)}function gm(i,t){const e=tr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function _m(i,t){const e=tr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function vm(i,t){const e=tr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function xm(i,t){i.uniform1iv(this.addr,t)}function Mm(i,t){i.uniform2iv(this.addr,t)}function ym(i,t){i.uniform3iv(this.addr,t)}function Sm(i,t){i.uniform4iv(this.addr,t)}function Em(i,t){i.uniform1uiv(this.addr,t)}function Tm(i,t){i.uniform2uiv(this.addr,t)}function bm(i,t){i.uniform3uiv(this.addr,t)}function Am(i,t){i.uniform4uiv(this.addr,t)}function wm(i,t,e){const n=this.cache,r=t.length,s=us(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Ie(n,s));for(let c=0;c!==r;++c)e.setTexture2D(t[c]||fl,s[c])}function Rm(i,t,e){const n=this.cache,r=t.length,s=us(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Ie(n,s));for(let c=0;c!==r;++c)e.setTexture3D(t[c]||ml,s[c])}function Cm(i,t,e){const n=this.cache,r=t.length,s=us(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Ie(n,s));for(let c=0;c!==r;++c)e.setTextureCube(t[c]||gl,s[c])}function Pm(i,t,e){const n=this.cache,r=t.length,s=us(e,r);Ue(n,s)||(i.uniform1iv(this.addr,s),Ie(n,s));for(let c=0;c!==r;++c)e.setTexture2DArray(t[c]||pl,s[c])}function Lm(i){switch(i){case 5126:return fm;case 35664:return dm;case 35665:return pm;case 35666:return mm;case 35674:return gm;case 35675:return _m;case 35676:return vm;case 5124:case 35670:return xm;case 35667:case 35671:return Mm;case 35668:case 35672:return ym;case 35669:case 35673:return Sm;case 5125:return Em;case 36294:return Tm;case 36295:return bm;case 36296:return Am;case 35678:case 36198:case 36298:case 36306:case 35682:return wm;case 35679:case 36299:case 36307:return Rm;case 35680:case 36300:case 36308:case 36293:return Cm;case 36289:case 36303:case 36311:case 36292:return Pm}}class Dm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=hm(e.type)}}class Um{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Lm(e.type)}}class Im{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const r=this.seq;for(let s=0,c=r.length;s!==c;++s){const a=r[s];a.setValue(t,e[a.id],n)}}}const Qs=/(\w+)(\])?(\[|\.)?/g;function Mc(i,t){i.seq.push(t),i.map[t.id]=t}function Nm(i,t,e){const n=i.name,r=n.length;for(Qs.lastIndex=0;;){const s=Qs.exec(n),c=Qs.lastIndex;let a=s[1];const u=s[2]==="]",h=s[3];if(u&&(a=a|0),h===void 0||h==="["&&c+2===r){Mc(e,h===void 0?new Dm(a,i,t):new Um(a,i,t));break}else{let g=e.map[a];g===void 0&&(g=new Im(a),Mc(e,g)),e=g}}}class Zr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const s=t.getActiveUniform(e,r),c=t.getUniformLocation(e,s.name);Nm(s,c,this)}}setValue(t,e,n,r){const s=this.map[e];s!==void 0&&s.setValue(t,n,r)}setOptional(t,e,n){const r=e[n];r!==void 0&&this.setValue(t,n,r)}static upload(t,e,n,r){for(let s=0,c=e.length;s!==c;++s){const a=e[s],u=n[a.id];u.needsUpdate!==!1&&a.setValue(t,u.value,r)}}static seqWithValue(t,e){const n=[];for(let r=0,s=t.length;r!==s;++r){const c=t[r];c.id in e&&n.push(c)}return n}}function yc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Fm=37297;let Om=0;function Bm(i,t){const e=i.split(`
`),n=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let c=r;c<s;c++){const a=c+1;n.push(`${a===t?">":" "} ${a}: ${e[c]}`)}return n.join(`
`)}function zm(i){const t=me.getPrimaries(me.workingColorSpace),e=me.getPrimaries(i);let n;switch(t===e?n="":t===ts&&e===Qr?n="LinearDisplayP3ToLinearSRGB":t===Qr&&e===ts&&(n="LinearSRGBToLinearDisplayP3"),i){case Hn:case os:return[n,"LinearTransferOETF"];case ze:case Ro:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Sc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=i.getShaderInfoLog(t).trim();if(n&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const c=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+Bm(i.getShaderSource(t),c)}else return r}function Gm(i,t){const e=zm(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Hm(i,t){let e;switch(t){case Zu:e="Linear";break;case $u:e="Reinhard";break;case Ju:e="OptimizedCineon";break;case Qu:e="ACESFilmic";break;case eh:e="AgX";break;case th:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function Vm(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Xi).join(`
`)}function km(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Xi).join(`
`)}function Wm(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Xm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(t,r),c=s.name;let a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),e[c]={type:s.type,location:i.getAttribLocation(t,c),locationSize:a}}return e}function Xi(i){return i!==""}function Ec(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Tc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const jm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mo(i){return i.replace(jm,Ym)}const qm=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Ym(i,t){let e=Jt[t];if(e===void 0){const n=qm.get(t);if(n!==void 0)e=Jt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Mo(e)}const Km=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bc(i){return i.replace(Km,Zm)}function Zm(i,t,e,n){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Ac(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function $m(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Hc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Tu?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Nn&&(t="SHADOWMAP_TYPE_VSM"),t}function Jm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Yi:case Ki:t="ENVMAP_TYPE_CUBE";break;case ss:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Qm(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ki:t="ENVMAP_MODE_REFRACTION";break}return t}function tg(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Vc:t="ENVMAP_BLENDING_MULTIPLY";break;case Yu:t="ENVMAP_BLENDING_MIX";break;case Ku:t="ENVMAP_BLENDING_ADD";break}return t}function eg(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function ng(i,t,e,n){const r=i.getContext(),s=e.defines;let c=e.vertexShader,a=e.fragmentShader;const u=$m(e),h=Jm(e),p=Qm(e),g=tg(e),_=eg(e),x=e.isWebGL2?"":Vm(e),v=km(e),M=Wm(s),d=r.createProgram();let f,P,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,M].filter(Xi).join(`
`),f.length>0&&(f+=`
`),P=[x,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,M].filter(Xi).join(`
`),P.length>0&&(P+=`
`)):(f=[Ac(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,M,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+p:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+u:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Xi).join(`
`),P=[x,Ac(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,M,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+p:"",e.envMap?"#define "+g:"",_?"#define CUBEUV_TEXEL_WIDTH "+_.texelWidth:"",_?"#define CUBEUV_TEXEL_HEIGHT "+_.texelHeight:"",_?"#define CUBEUV_MAX_MIP "+_.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+u:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Qn?"#define TONE_MAPPING":"",e.toneMapping!==Qn?Jt.tonemapping_pars_fragment:"",e.toneMapping!==Qn?Hm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,Gm("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Xi).join(`
`)),c=Mo(c),c=Ec(c,e),c=Tc(c,e),a=Mo(a),a=Ec(a,e),a=Tc(a,e),c=bc(c),a=bc(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,f=[v,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,P=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===Wa?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Wa?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+P);const w=b+f+c,G=b+P+a,F=yc(r,r.VERTEX_SHADER,w),I=yc(r,r.FRAGMENT_SHADER,G);r.attachShader(d,F),r.attachShader(d,I),e.index0AttributeName!==void 0?r.bindAttribLocation(d,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(d,0,"position"),r.linkProgram(d);function nt(V){if(i.debug.checkShaderErrors){const $=r.getProgramInfoLog(d).trim(),N=r.getShaderInfoLog(F).trim(),W=r.getShaderInfoLog(I).trim();let O=!0,X=!0;if(r.getProgramParameter(d,r.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,d,F,I);else{const J=Sc(r,F,"vertex"),et=Sc(r,I,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(d,r.VALIDATE_STATUS)+`

Program Info Log: `+$+`
`+J+`
`+et)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(N===""||W==="")&&(X=!1);X&&(V.diagnostics={runnable:O,programLog:$,vertexShader:{log:N,prefix:f},fragmentShader:{log:W,prefix:P}})}r.deleteShader(F),r.deleteShader(I),A=new Zr(r,d),S=Xm(r,d)}let A;this.getUniforms=function(){return A===void 0&&nt(this),A};let S;this.getAttributes=function(){return S===void 0&&nt(this),S};let U=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=r.getProgramParameter(d,Fm)),U},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(d),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Om++,this.cacheKey=t,this.usedTimes=1,this.program=d,this.vertexShader=F,this.fragmentShader=I,this}let ig=0;class rg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(n),c=this._getShaderCacheForMaterial(t);return c.has(r)===!1&&(c.add(r),r.usedTimes++),c.has(s)===!1&&(c.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new sg(t),e.set(t,n)),n}}class sg{constructor(t){this.id=ig++,this.code=t,this.usedTimes=0}}function og(i,t,e,n,r,s,c){const a=new Po,u=new rg,h=[],p=r.isWebGL2,g=r.logarithmicDepthBuffer,_=r.vertexTextures;let x=r.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(A){return A===0?"uv":`uv${A}`}function d(A,S,U,V,$){const N=V.fog,W=$.geometry,O=A.isMeshStandardMaterial?V.environment:null,X=(A.isMeshStandardMaterial?e:t).get(A.envMap||O),J=X&&X.mapping===ss?X.image.height:null,et=v[A.type];A.precision!==null&&(x=r.getMaxPrecision(A.precision),x!==A.precision&&console.warn("THREE.WebGLProgram.getParameters:",A.precision,"not supported, using",x,"instead."));const it=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ht=it!==void 0?it.length:0;let ut=0;W.morphAttributes.position!==void 0&&(ut=1),W.morphAttributes.normal!==void 0&&(ut=2),W.morphAttributes.color!==void 0&&(ut=3);let tt,rt,xt,Ct;if(et){const Ce=bn[et];tt=Ce.vertexShader,rt=Ce.fragmentShader}else tt=A.vertexShader,rt=A.fragmentShader,u.update(A),xt=u.getVertexShaderID(A),Ct=u.getFragmentShaderID(A);const Pt=i.getRenderTarget(),Wt=$.isInstancedMesh===!0,Xt=$.isBatchedMesh===!0,Ut=!!A.map,Qt=!!A.matcap,Y=!!X,re=!!A.aoMap,St=!!A.lightMap,Vt=!!A.bumpMap,bt=!!A.normalMap,ge=!!A.displacementMap,qt=!!A.emissiveMap,R=!!A.metalnessMap,E=!!A.roughnessMap,K=A.anisotropy>0,lt=A.clearcoat>0,at=A.iridescence>0,st=A.sheen>0,At=A.transmission>0,_t=K&&!!A.anisotropyMap,Et=lt&&!!A.clearcoatMap,It=lt&&!!A.clearcoatNormalMap,Yt=lt&&!!A.clearcoatRoughnessMap,ct=at&&!!A.iridescenceMap,le=at&&!!A.iridescenceThicknessMap,Zt=st&&!!A.sheenColorMap,Nt=st&&!!A.sheenRoughnessMap,Lt=!!A.specularMap,Tt=!!A.specularColorMap,Kt=!!A.specularIntensityMap,oe=At&&!!A.transmissionMap,_e=At&&!!A.thicknessMap,Gt=!!A.gradientMap,ft=!!A.alphaMap,B=A.alphaTest>0,vt=!!A.alphaHash,gt=!!A.extensions,Ft=!!W.attributes.uv1,wt=!!W.attributes.uv2,he=!!W.attributes.uv3;let fe=Qn;return A.toneMapped&&(Pt===null||Pt.isXRRenderTarget===!0)&&(fe=i.toneMapping),{isWebGL2:p,shaderID:et,shaderType:A.type,shaderName:A.name,vertexShader:tt,fragmentShader:rt,defines:A.defines,customVertexShaderID:xt,customFragmentShaderID:Ct,isRawShaderMaterial:A.isRawShaderMaterial===!0,glslVersion:A.glslVersion,precision:x,batching:Xt,instancing:Wt,instancingColor:Wt&&$.instanceColor!==null,supportsVertexTextures:_,outputColorSpace:Pt===null?i.outputColorSpace:Pt.isXRRenderTarget===!0?Pt.texture.colorSpace:Hn,map:Ut,matcap:Qt,envMap:Y,envMapMode:Y&&X.mapping,envMapCubeUVHeight:J,aoMap:re,lightMap:St,bumpMap:Vt,normalMap:bt,displacementMap:_&&ge,emissiveMap:qt,normalMapObjectSpace:bt&&A.normalMapType===dh,normalMapTangentSpace:bt&&A.normalMapType===Jc,metalnessMap:R,roughnessMap:E,anisotropy:K,anisotropyMap:_t,clearcoat:lt,clearcoatMap:Et,clearcoatNormalMap:It,clearcoatRoughnessMap:Yt,iridescence:at,iridescenceMap:ct,iridescenceThicknessMap:le,sheen:st,sheenColorMap:Zt,sheenRoughnessMap:Nt,specularMap:Lt,specularColorMap:Tt,specularIntensityMap:Kt,transmission:At,transmissionMap:oe,thicknessMap:_e,gradientMap:Gt,opaque:A.transparent===!1&&A.blending===ji,alphaMap:ft,alphaTest:B,alphaHash:vt,combine:A.combine,mapUv:Ut&&M(A.map.channel),aoMapUv:re&&M(A.aoMap.channel),lightMapUv:St&&M(A.lightMap.channel),bumpMapUv:Vt&&M(A.bumpMap.channel),normalMapUv:bt&&M(A.normalMap.channel),displacementMapUv:ge&&M(A.displacementMap.channel),emissiveMapUv:qt&&M(A.emissiveMap.channel),metalnessMapUv:R&&M(A.metalnessMap.channel),roughnessMapUv:E&&M(A.roughnessMap.channel),anisotropyMapUv:_t&&M(A.anisotropyMap.channel),clearcoatMapUv:Et&&M(A.clearcoatMap.channel),clearcoatNormalMapUv:It&&M(A.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Yt&&M(A.clearcoatRoughnessMap.channel),iridescenceMapUv:ct&&M(A.iridescenceMap.channel),iridescenceThicknessMapUv:le&&M(A.iridescenceThicknessMap.channel),sheenColorMapUv:Zt&&M(A.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&M(A.sheenRoughnessMap.channel),specularMapUv:Lt&&M(A.specularMap.channel),specularColorMapUv:Tt&&M(A.specularColorMap.channel),specularIntensityMapUv:Kt&&M(A.specularIntensityMap.channel),transmissionMapUv:oe&&M(A.transmissionMap.channel),thicknessMapUv:_e&&M(A.thicknessMap.channel),alphaMapUv:ft&&M(A.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(bt||K),vertexColors:A.vertexColors,vertexAlphas:A.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,vertexUv1s:Ft,vertexUv2s:wt,vertexUv3s:he,pointsUvs:$.isPoints===!0&&!!W.attributes.uv&&(Ut||ft),fog:!!N,useFog:A.fog===!0,fogExp2:N&&N.isFogExp2,flatShading:A.flatShading===!0,sizeAttenuation:A.sizeAttenuation===!0,logarithmicDepthBuffer:g,skinning:$.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:ht,morphTextureStride:ut,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:A.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:fe,useLegacyLights:i._useLegacyLights,decodeVideoTexture:Ut&&A.map.isVideoTexture===!0&&me.getTransfer(A.map.colorSpace)===ye,premultipliedAlpha:A.premultipliedAlpha,doubleSided:A.side===$e,flipSided:A.side===rn,useDepthPacking:A.depthPacking>=0,depthPacking:A.depthPacking||0,index0AttributeName:A.index0AttributeName,extensionDerivatives:gt&&A.extensions.derivatives===!0,extensionFragDepth:gt&&A.extensions.fragDepth===!0,extensionDrawBuffers:gt&&A.extensions.drawBuffers===!0,extensionShaderTextureLOD:gt&&A.extensions.shaderTextureLOD===!0,extensionClipCullDistance:gt&&A.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:p||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:p||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:p||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:A.customProgramCacheKey()}}function f(A){const S=[];if(A.shaderID?S.push(A.shaderID):(S.push(A.customVertexShaderID),S.push(A.customFragmentShaderID)),A.defines!==void 0)for(const U in A.defines)S.push(U),S.push(A.defines[U]);return A.isRawShaderMaterial===!1&&(P(S,A),b(S,A),S.push(i.outputColorSpace)),S.push(A.customProgramCacheKey),S.join()}function P(A,S){A.push(S.precision),A.push(S.outputColorSpace),A.push(S.envMapMode),A.push(S.envMapCubeUVHeight),A.push(S.mapUv),A.push(S.alphaMapUv),A.push(S.lightMapUv),A.push(S.aoMapUv),A.push(S.bumpMapUv),A.push(S.normalMapUv),A.push(S.displacementMapUv),A.push(S.emissiveMapUv),A.push(S.metalnessMapUv),A.push(S.roughnessMapUv),A.push(S.anisotropyMapUv),A.push(S.clearcoatMapUv),A.push(S.clearcoatNormalMapUv),A.push(S.clearcoatRoughnessMapUv),A.push(S.iridescenceMapUv),A.push(S.iridescenceThicknessMapUv),A.push(S.sheenColorMapUv),A.push(S.sheenRoughnessMapUv),A.push(S.specularMapUv),A.push(S.specularColorMapUv),A.push(S.specularIntensityMapUv),A.push(S.transmissionMapUv),A.push(S.thicknessMapUv),A.push(S.combine),A.push(S.fogExp2),A.push(S.sizeAttenuation),A.push(S.morphTargetsCount),A.push(S.morphAttributeCount),A.push(S.numDirLights),A.push(S.numPointLights),A.push(S.numSpotLights),A.push(S.numSpotLightMaps),A.push(S.numHemiLights),A.push(S.numRectAreaLights),A.push(S.numDirLightShadows),A.push(S.numPointLightShadows),A.push(S.numSpotLightShadows),A.push(S.numSpotLightShadowsWithMaps),A.push(S.numLightProbes),A.push(S.shadowMapType),A.push(S.toneMapping),A.push(S.numClippingPlanes),A.push(S.numClipIntersection),A.push(S.depthPacking)}function b(A,S){a.disableAll(),S.isWebGL2&&a.enable(0),S.supportsVertexTextures&&a.enable(1),S.instancing&&a.enable(2),S.instancingColor&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),A.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.skinning&&a.enable(4),S.morphTargets&&a.enable(5),S.morphNormals&&a.enable(6),S.morphColors&&a.enable(7),S.premultipliedAlpha&&a.enable(8),S.shadowMapEnabled&&a.enable(9),S.useLegacyLights&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),A.push(a.mask)}function w(A){const S=v[A.type];let U;if(S){const V=bn[S];U=Gh.clone(V.uniforms)}else U=A.uniforms;return U}function G(A,S){let U;for(let V=0,$=h.length;V<$;V++){const N=h[V];if(N.cacheKey===S){U=N,++U.usedTimes;break}}return U===void 0&&(U=new ng(i,S,A,s),h.push(U)),U}function F(A){if(--A.usedTimes===0){const S=h.indexOf(A);h[S]=h[h.length-1],h.pop(),A.destroy()}}function I(A){u.remove(A)}function nt(){u.dispose()}return{getParameters:d,getProgramCacheKey:f,getUniforms:w,acquireProgram:G,releaseProgram:F,releaseShaderCache:I,programs:h,dispose:nt}}function ag(){let i=new WeakMap;function t(s){let c=i.get(s);return c===void 0&&(c={},i.set(s,c)),c}function e(s){i.delete(s)}function n(s,c,a){i.get(s)[c]=a}function r(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:r}}function cg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function wc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Rc(){const i=[];let t=0;const e=[],n=[],r=[];function s(){t=0,e.length=0,n.length=0,r.length=0}function c(g,_,x,v,M,d){let f=i[t];return f===void 0?(f={id:g.id,object:g,geometry:_,material:x,groupOrder:v,renderOrder:g.renderOrder,z:M,group:d},i[t]=f):(f.id=g.id,f.object=g,f.geometry=_,f.material=x,f.groupOrder=v,f.renderOrder=g.renderOrder,f.z=M,f.group=d),t++,f}function a(g,_,x,v,M,d){const f=c(g,_,x,v,M,d);x.transmission>0?n.push(f):x.transparent===!0?r.push(f):e.push(f)}function u(g,_,x,v,M,d){const f=c(g,_,x,v,M,d);x.transmission>0?n.unshift(f):x.transparent===!0?r.unshift(f):e.unshift(f)}function h(g,_){e.length>1&&e.sort(g||cg),n.length>1&&n.sort(_||wc),r.length>1&&r.sort(_||wc)}function p(){for(let g=t,_=i.length;g<_;g++){const x=i[g];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:e,transmissive:n,transparent:r,init:s,push:a,unshift:u,finish:p,sort:h}}function lg(){let i=new WeakMap;function t(n,r){const s=i.get(n);let c;return s===void 0?(c=new Rc,i.set(n,[c])):r>=s.length?(c=new Rc,s.push(c)):c=s[r],c}function e(){i=new WeakMap}return{get:t,dispose:e}}function ug(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new H,color:new se};break;case"SpotLight":e={position:new H,direction:new H,color:new se,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new H,color:new se,distance:0,decay:0};break;case"HemisphereLight":e={direction:new H,skyColor:new se,groundColor:new se};break;case"RectAreaLight":e={color:new se,position:new H,halfWidth:new H,halfHeight:new H};break}return i[t.id]=e,e}}}function hg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ee};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ee};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ee,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let fg=0;function dg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function pg(i,t){const e=new ug,n=hg(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)r.probe.push(new H);const s=new H,c=new Re,a=new Re;function u(p,g){let _=0,x=0,v=0;for(let V=0;V<9;V++)r.probe[V].set(0,0,0);let M=0,d=0,f=0,P=0,b=0,w=0,G=0,F=0,I=0,nt=0,A=0;p.sort(dg);const S=g===!0?Math.PI:1;for(let V=0,$=p.length;V<$;V++){const N=p[V],W=N.color,O=N.intensity,X=N.distance,J=N.shadow&&N.shadow.map?N.shadow.map.texture:null;if(N.isAmbientLight)_+=W.r*O*S,x+=W.g*O*S,v+=W.b*O*S;else if(N.isLightProbe){for(let et=0;et<9;et++)r.probe[et].addScaledVector(N.sh.coefficients[et],O);A++}else if(N.isDirectionalLight){const et=e.get(N);if(et.color.copy(N.color).multiplyScalar(N.intensity*S),N.castShadow){const it=N.shadow,ht=n.get(N);ht.shadowBias=it.bias,ht.shadowNormalBias=it.normalBias,ht.shadowRadius=it.radius,ht.shadowMapSize=it.mapSize,r.directionalShadow[M]=ht,r.directionalShadowMap[M]=J,r.directionalShadowMatrix[M]=N.shadow.matrix,w++}r.directional[M]=et,M++}else if(N.isSpotLight){const et=e.get(N);et.position.setFromMatrixPosition(N.matrixWorld),et.color.copy(W).multiplyScalar(O*S),et.distance=X,et.coneCos=Math.cos(N.angle),et.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),et.decay=N.decay,r.spot[f]=et;const it=N.shadow;if(N.map&&(r.spotLightMap[I]=N.map,I++,it.updateMatrices(N),N.castShadow&&nt++),r.spotLightMatrix[f]=it.matrix,N.castShadow){const ht=n.get(N);ht.shadowBias=it.bias,ht.shadowNormalBias=it.normalBias,ht.shadowRadius=it.radius,ht.shadowMapSize=it.mapSize,r.spotShadow[f]=ht,r.spotShadowMap[f]=J,F++}f++}else if(N.isRectAreaLight){const et=e.get(N);et.color.copy(W).multiplyScalar(O),et.halfWidth.set(N.width*.5,0,0),et.halfHeight.set(0,N.height*.5,0),r.rectArea[P]=et,P++}else if(N.isPointLight){const et=e.get(N);if(et.color.copy(N.color).multiplyScalar(N.intensity*S),et.distance=N.distance,et.decay=N.decay,N.castShadow){const it=N.shadow,ht=n.get(N);ht.shadowBias=it.bias,ht.shadowNormalBias=it.normalBias,ht.shadowRadius=it.radius,ht.shadowMapSize=it.mapSize,ht.shadowCameraNear=it.camera.near,ht.shadowCameraFar=it.camera.far,r.pointShadow[d]=ht,r.pointShadowMap[d]=J,r.pointShadowMatrix[d]=N.shadow.matrix,G++}r.point[d]=et,d++}else if(N.isHemisphereLight){const et=e.get(N);et.skyColor.copy(N.color).multiplyScalar(O*S),et.groundColor.copy(N.groundColor).multiplyScalar(O*S),r.hemi[b]=et,b++}}P>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=mt.LTC_FLOAT_1,r.rectAreaLTC2=mt.LTC_FLOAT_2):(r.rectAreaLTC1=mt.LTC_HALF_1,r.rectAreaLTC2=mt.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=mt.LTC_FLOAT_1,r.rectAreaLTC2=mt.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(r.rectAreaLTC1=mt.LTC_HALF_1,r.rectAreaLTC2=mt.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),r.ambient[0]=_,r.ambient[1]=x,r.ambient[2]=v;const U=r.hash;(U.directionalLength!==M||U.pointLength!==d||U.spotLength!==f||U.rectAreaLength!==P||U.hemiLength!==b||U.numDirectionalShadows!==w||U.numPointShadows!==G||U.numSpotShadows!==F||U.numSpotMaps!==I||U.numLightProbes!==A)&&(r.directional.length=M,r.spot.length=f,r.rectArea.length=P,r.point.length=d,r.hemi.length=b,r.directionalShadow.length=w,r.directionalShadowMap.length=w,r.pointShadow.length=G,r.pointShadowMap.length=G,r.spotShadow.length=F,r.spotShadowMap.length=F,r.directionalShadowMatrix.length=w,r.pointShadowMatrix.length=G,r.spotLightMatrix.length=F+I-nt,r.spotLightMap.length=I,r.numSpotLightShadowsWithMaps=nt,r.numLightProbes=A,U.directionalLength=M,U.pointLength=d,U.spotLength=f,U.rectAreaLength=P,U.hemiLength=b,U.numDirectionalShadows=w,U.numPointShadows=G,U.numSpotShadows=F,U.numSpotMaps=I,U.numLightProbes=A,r.version=fg++)}function h(p,g){let _=0,x=0,v=0,M=0,d=0;const f=g.matrixWorldInverse;for(let P=0,b=p.length;P<b;P++){const w=p[P];if(w.isDirectionalLight){const G=r.directional[_];G.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),G.direction.sub(s),G.direction.transformDirection(f),_++}else if(w.isSpotLight){const G=r.spot[v];G.position.setFromMatrixPosition(w.matrixWorld),G.position.applyMatrix4(f),G.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),G.direction.sub(s),G.direction.transformDirection(f),v++}else if(w.isRectAreaLight){const G=r.rectArea[M];G.position.setFromMatrixPosition(w.matrixWorld),G.position.applyMatrix4(f),a.identity(),c.copy(w.matrixWorld),c.premultiply(f),a.extractRotation(c),G.halfWidth.set(w.width*.5,0,0),G.halfHeight.set(0,w.height*.5,0),G.halfWidth.applyMatrix4(a),G.halfHeight.applyMatrix4(a),M++}else if(w.isPointLight){const G=r.point[x];G.position.setFromMatrixPosition(w.matrixWorld),G.position.applyMatrix4(f),x++}else if(w.isHemisphereLight){const G=r.hemi[d];G.direction.setFromMatrixPosition(w.matrixWorld),G.direction.transformDirection(f),d++}}}return{setup:u,setupView:h,state:r}}function Cc(i,t){const e=new pg(i,t),n=[],r=[];function s(){n.length=0,r.length=0}function c(g){n.push(g)}function a(g){r.push(g)}function u(g){e.setup(n,g)}function h(g){e.setupView(n,g)}return{init:s,state:{lightsArray:n,shadowsArray:r,lights:e},setupLights:u,setupLightsView:h,pushLight:c,pushShadow:a}}function mg(i,t){let e=new WeakMap;function n(s,c=0){const a=e.get(s);let u;return a===void 0?(u=new Cc(i,t),e.set(s,[u])):c>=a.length?(u=new Cc(i,t),a.push(u)):u=a[c],u}function r(){e=new WeakMap}return{get:n,dispose:r}}class gg extends Qi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _g extends Qi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const vg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Mg(i,t,e){let n=new Lo;const r=new ee,s=new ee,c=new Ee,a=new gg({depthPacking:fh}),u=new _g,h={},p=e.maxTextureSize,g={[ni]:rn,[rn]:ni,[$e]:$e},_=new gi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ee},radius:{value:4}},vertexShader:vg,fragmentShader:xg}),x=_.clone();x.defines.HORIZONTAL_PASS=1;const v=new je;v.setAttribute("position",new Xe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new ue(v,_),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hc;let f=this.type;this.render=function(F,I,nt){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||F.length===0)return;const A=i.getRenderTarget(),S=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),V=i.state;V.setBlending(Jn),V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);const $=f!==Nn&&this.type===Nn,N=f===Nn&&this.type!==Nn;for(let W=0,O=F.length;W<O;W++){const X=F[W],J=X.shadow;if(J===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(J.autoUpdate===!1&&J.needsUpdate===!1)continue;r.copy(J.mapSize);const et=J.getFrameExtents();if(r.multiply(et),s.copy(J.mapSize),(r.x>p||r.y>p)&&(r.x>p&&(s.x=Math.floor(p/et.x),r.x=s.x*et.x,J.mapSize.x=s.x),r.y>p&&(s.y=Math.floor(p/et.y),r.y=s.y*et.y,J.mapSize.y=s.y)),J.map===null||$===!0||N===!0){const ht=this.type!==Nn?{minFilter:Ze,magFilter:Ze}:{};J.map!==null&&J.map.dispose(),J.map=new mi(r.x,r.y,ht),J.map.texture.name=X.name+".shadowMap",J.camera.updateProjectionMatrix()}i.setRenderTarget(J.map),i.clear();const it=J.getViewportCount();for(let ht=0;ht<it;ht++){const ut=J.getViewport(ht);c.set(s.x*ut.x,s.y*ut.y,s.x*ut.z,s.y*ut.w),V.viewport(c),J.updateMatrices(X,ht),n=J.getFrustum(),w(I,nt,J.camera,X,this.type)}J.isPointLightShadow!==!0&&this.type===Nn&&P(J,nt),J.needsUpdate=!1}f=this.type,d.needsUpdate=!1,i.setRenderTarget(A,S,U)};function P(F,I){const nt=t.update(M);_.defines.VSM_SAMPLES!==F.blurSamples&&(_.defines.VSM_SAMPLES=F.blurSamples,x.defines.VSM_SAMPLES=F.blurSamples,_.needsUpdate=!0,x.needsUpdate=!0),F.mapPass===null&&(F.mapPass=new mi(r.x,r.y)),_.uniforms.shadow_pass.value=F.map.texture,_.uniforms.resolution.value=F.mapSize,_.uniforms.radius.value=F.radius,i.setRenderTarget(F.mapPass),i.clear(),i.renderBufferDirect(I,null,nt,_,M,null),x.uniforms.shadow_pass.value=F.mapPass.texture,x.uniforms.resolution.value=F.mapSize,x.uniforms.radius.value=F.radius,i.setRenderTarget(F.map),i.clear(),i.renderBufferDirect(I,null,nt,x,M,null)}function b(F,I,nt,A){let S=null;const U=nt.isPointLight===!0?F.customDistanceMaterial:F.customDepthMaterial;if(U!==void 0)S=U;else if(S=nt.isPointLight===!0?u:a,i.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0){const V=S.uuid,$=I.uuid;let N=h[V];N===void 0&&(N={},h[V]=N);let W=N[$];W===void 0&&(W=S.clone(),N[$]=W,I.addEventListener("dispose",G)),S=W}if(S.visible=I.visible,S.wireframe=I.wireframe,A===Nn?S.side=I.shadowSide!==null?I.shadowSide:I.side:S.side=I.shadowSide!==null?I.shadowSide:g[I.side],S.alphaMap=I.alphaMap,S.alphaTest=I.alphaTest,S.map=I.map,S.clipShadows=I.clipShadows,S.clippingPlanes=I.clippingPlanes,S.clipIntersection=I.clipIntersection,S.displacementMap=I.displacementMap,S.displacementScale=I.displacementScale,S.displacementBias=I.displacementBias,S.wireframeLinewidth=I.wireframeLinewidth,S.linewidth=I.linewidth,nt.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const V=i.properties.get(S);V.light=nt}return S}function w(F,I,nt,A,S){if(F.visible===!1)return;if(F.layers.test(I.layers)&&(F.isMesh||F.isLine||F.isPoints)&&(F.castShadow||F.receiveShadow&&S===Nn)&&(!F.frustumCulled||n.intersectsObject(F))){F.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,F.matrixWorld);const $=t.update(F),N=F.material;if(Array.isArray(N)){const W=$.groups;for(let O=0,X=W.length;O<X;O++){const J=W[O],et=N[J.materialIndex];if(et&&et.visible){const it=b(F,et,A,S);F.onBeforeShadow(i,F,I,nt,$,it,J),i.renderBufferDirect(nt,null,$,it,F,J),F.onAfterShadow(i,F,I,nt,$,it,J)}}}else if(N.visible){const W=b(F,N,A,S);F.onBeforeShadow(i,F,I,nt,$,W,null),i.renderBufferDirect(nt,null,$,W,F,null),F.onAfterShadow(i,F,I,nt,$,W,null)}}const V=F.children;for(let $=0,N=V.length;$<N;$++)w(V[$],I,nt,A,S)}function G(F){F.target.removeEventListener("dispose",G);for(const nt in h){const A=h[nt],S=F.target.uuid;S in A&&(A[S].dispose(),delete A[S])}}}function yg(i,t,e){const n=e.isWebGL2;function r(){let B=!1;const vt=new Ee;let gt=null;const Ft=new Ee(0,0,0,0);return{setMask:function(wt){gt!==wt&&!B&&(i.colorMask(wt,wt,wt,wt),gt=wt)},setLocked:function(wt){B=wt},setClear:function(wt,he,fe,Te,Ce){Ce===!0&&(wt*=Te,he*=Te,fe*=Te),vt.set(wt,he,fe,Te),Ft.equals(vt)===!1&&(i.clearColor(wt,he,fe,Te),Ft.copy(vt))},reset:function(){B=!1,gt=null,Ft.set(-1,0,0,0)}}}function s(){let B=!1,vt=null,gt=null,Ft=null;return{setTest:function(wt){wt?Xt(i.DEPTH_TEST):Ut(i.DEPTH_TEST)},setMask:function(wt){vt!==wt&&!B&&(i.depthMask(wt),vt=wt)},setFunc:function(wt){if(gt!==wt){switch(wt){case Hu:i.depthFunc(i.NEVER);break;case Vu:i.depthFunc(i.ALWAYS);break;case ku:i.depthFunc(i.LESS);break;case $r:i.depthFunc(i.LEQUAL);break;case Wu:i.depthFunc(i.EQUAL);break;case Xu:i.depthFunc(i.GEQUAL);break;case ju:i.depthFunc(i.GREATER);break;case qu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}gt=wt}},setLocked:function(wt){B=wt},setClear:function(wt){Ft!==wt&&(i.clearDepth(wt),Ft=wt)},reset:function(){B=!1,vt=null,gt=null,Ft=null}}}function c(){let B=!1,vt=null,gt=null,Ft=null,wt=null,he=null,fe=null,Te=null,Ce=null;return{setTest:function(de){B||(de?Xt(i.STENCIL_TEST):Ut(i.STENCIL_TEST))},setMask:function(de){vt!==de&&!B&&(i.stencilMask(de),vt=de)},setFunc:function(de,we,cn){(gt!==de||Ft!==we||wt!==cn)&&(i.stencilFunc(de,we,cn),gt=de,Ft=we,wt=cn)},setOp:function(de,we,cn){(he!==de||fe!==we||Te!==cn)&&(i.stencilOp(de,we,cn),he=de,fe=we,Te=cn)},setLocked:function(de){B=de},setClear:function(de){Ce!==de&&(i.clearStencil(de),Ce=de)},reset:function(){B=!1,vt=null,gt=null,Ft=null,wt=null,he=null,fe=null,Te=null,Ce=null}}}const a=new r,u=new s,h=new c,p=new WeakMap,g=new WeakMap;let _={},x={},v=new WeakMap,M=[],d=null,f=!1,P=null,b=null,w=null,G=null,F=null,I=null,nt=null,A=new se(0,0,0),S=0,U=!1,V=null,$=null,N=null,W=null,O=null;const X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let J=!1,et=0;const it=i.getParameter(i.VERSION);it.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(it)[1]),J=et>=1):it.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(it)[1]),J=et>=2);let ht=null,ut={};const tt=i.getParameter(i.SCISSOR_BOX),rt=i.getParameter(i.VIEWPORT),xt=new Ee().fromArray(tt),Ct=new Ee().fromArray(rt);function Pt(B,vt,gt,Ft){const wt=new Uint8Array(4),he=i.createTexture();i.bindTexture(B,he),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let fe=0;fe<gt;fe++)n&&(B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY)?i.texImage3D(vt,0,i.RGBA,1,1,Ft,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(vt+fe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return he}const Wt={};Wt[i.TEXTURE_2D]=Pt(i.TEXTURE_2D,i.TEXTURE_2D,1),Wt[i.TEXTURE_CUBE_MAP]=Pt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Wt[i.TEXTURE_2D_ARRAY]=Pt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Wt[i.TEXTURE_3D]=Pt(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),u.setClear(1),h.setClear(0),Xt(i.DEPTH_TEST),u.setFunc($r),qt(!1),R(ha),Xt(i.CULL_FACE),bt(Jn);function Xt(B){_[B]!==!0&&(i.enable(B),_[B]=!0)}function Ut(B){_[B]!==!1&&(i.disable(B),_[B]=!1)}function Qt(B,vt){return x[B]!==vt?(i.bindFramebuffer(B,vt),x[B]=vt,n&&(B===i.DRAW_FRAMEBUFFER&&(x[i.FRAMEBUFFER]=vt),B===i.FRAMEBUFFER&&(x[i.DRAW_FRAMEBUFFER]=vt)),!0):!1}function Y(B,vt){let gt=M,Ft=!1;if(B)if(gt=v.get(vt),gt===void 0&&(gt=[],v.set(vt,gt)),B.isWebGLMultipleRenderTargets){const wt=B.texture;if(gt.length!==wt.length||gt[0]!==i.COLOR_ATTACHMENT0){for(let he=0,fe=wt.length;he<fe;he++)gt[he]=i.COLOR_ATTACHMENT0+he;gt.length=wt.length,Ft=!0}}else gt[0]!==i.COLOR_ATTACHMENT0&&(gt[0]=i.COLOR_ATTACHMENT0,Ft=!0);else gt[0]!==i.BACK&&(gt[0]=i.BACK,Ft=!0);Ft&&(e.isWebGL2?i.drawBuffers(gt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(gt))}function re(B){return d!==B?(i.useProgram(B),d=B,!0):!1}const St={[li]:i.FUNC_ADD,[Au]:i.FUNC_SUBTRACT,[wu]:i.FUNC_REVERSE_SUBTRACT};if(n)St[pa]=i.MIN,St[ma]=i.MAX;else{const B=t.get("EXT_blend_minmax");B!==null&&(St[pa]=B.MIN_EXT,St[ma]=B.MAX_EXT)}const Vt={[Ru]:i.ZERO,[Cu]:i.ONE,[Pu]:i.SRC_COLOR,[uo]:i.SRC_ALPHA,[Fu]:i.SRC_ALPHA_SATURATE,[Iu]:i.DST_COLOR,[Du]:i.DST_ALPHA,[Lu]:i.ONE_MINUS_SRC_COLOR,[ho]:i.ONE_MINUS_SRC_ALPHA,[Nu]:i.ONE_MINUS_DST_COLOR,[Uu]:i.ONE_MINUS_DST_ALPHA,[Ou]:i.CONSTANT_COLOR,[Bu]:i.ONE_MINUS_CONSTANT_COLOR,[zu]:i.CONSTANT_ALPHA,[Gu]:i.ONE_MINUS_CONSTANT_ALPHA};function bt(B,vt,gt,Ft,wt,he,fe,Te,Ce,de){if(B===Jn){f===!0&&(Ut(i.BLEND),f=!1);return}if(f===!1&&(Xt(i.BLEND),f=!0),B!==bu){if(B!==P||de!==U){if((b!==li||F!==li)&&(i.blendEquation(i.FUNC_ADD),b=li,F=li),de)switch(B){case ji:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case wn:i.blendFunc(i.ONE,i.ONE);break;case fa:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case da:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case ji:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case wn:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case fa:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case da:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}w=null,G=null,I=null,nt=null,A.set(0,0,0),S=0,P=B,U=de}return}wt=wt||vt,he=he||gt,fe=fe||Ft,(vt!==b||wt!==F)&&(i.blendEquationSeparate(St[vt],St[wt]),b=vt,F=wt),(gt!==w||Ft!==G||he!==I||fe!==nt)&&(i.blendFuncSeparate(Vt[gt],Vt[Ft],Vt[he],Vt[fe]),w=gt,G=Ft,I=he,nt=fe),(Te.equals(A)===!1||Ce!==S)&&(i.blendColor(Te.r,Te.g,Te.b,Ce),A.copy(Te),S=Ce),P=B,U=!1}function ge(B,vt){B.side===$e?Ut(i.CULL_FACE):Xt(i.CULL_FACE);let gt=B.side===rn;vt&&(gt=!gt),qt(gt),B.blending===ji&&B.transparent===!1?bt(Jn):bt(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),u.setFunc(B.depthFunc),u.setTest(B.depthTest),u.setMask(B.depthWrite),a.setMask(B.colorWrite);const Ft=B.stencilWrite;h.setTest(Ft),Ft&&(h.setMask(B.stencilWriteMask),h.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),h.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),K(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?Xt(i.SAMPLE_ALPHA_TO_COVERAGE):Ut(i.SAMPLE_ALPHA_TO_COVERAGE)}function qt(B){V!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),V=B)}function R(B){B!==Su?(Xt(i.CULL_FACE),B!==$&&(B===ha?i.cullFace(i.BACK):B===Eu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ut(i.CULL_FACE),$=B}function E(B){B!==N&&(J&&i.lineWidth(B),N=B)}function K(B,vt,gt){B?(Xt(i.POLYGON_OFFSET_FILL),(W!==vt||O!==gt)&&(i.polygonOffset(vt,gt),W=vt,O=gt)):Ut(i.POLYGON_OFFSET_FILL)}function lt(B){B?Xt(i.SCISSOR_TEST):Ut(i.SCISSOR_TEST)}function at(B){B===void 0&&(B=i.TEXTURE0+X-1),ht!==B&&(i.activeTexture(B),ht=B)}function st(B,vt,gt){gt===void 0&&(ht===null?gt=i.TEXTURE0+X-1:gt=ht);let Ft=ut[gt];Ft===void 0&&(Ft={type:void 0,texture:void 0},ut[gt]=Ft),(Ft.type!==B||Ft.texture!==vt)&&(ht!==gt&&(i.activeTexture(gt),ht=gt),i.bindTexture(B,vt||Wt[B]),Ft.type=B,Ft.texture=vt)}function At(){const B=ut[ht];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function _t(){try{i.compressedTexImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Et(){try{i.compressedTexImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function It(){try{i.texSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Yt(){try{i.texSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ct(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function le(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Zt(){try{i.texStorage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Nt(){try{i.texStorage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Lt(){try{i.texImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Tt(){try{i.texImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Kt(B){xt.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),xt.copy(B))}function oe(B){Ct.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),Ct.copy(B))}function _e(B,vt){let gt=g.get(vt);gt===void 0&&(gt=new WeakMap,g.set(vt,gt));let Ft=gt.get(B);Ft===void 0&&(Ft=i.getUniformBlockIndex(vt,B.name),gt.set(B,Ft))}function Gt(B,vt){const Ft=g.get(vt).get(B);p.get(vt)!==Ft&&(i.uniformBlockBinding(vt,Ft,B.__bindingPointIndex),p.set(vt,Ft))}function ft(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),_={},ht=null,ut={},x={},v=new WeakMap,M=[],d=null,f=!1,P=null,b=null,w=null,G=null,F=null,I=null,nt=null,A=new se(0,0,0),S=0,U=!1,V=null,$=null,N=null,W=null,O=null,xt.set(0,0,i.canvas.width,i.canvas.height),Ct.set(0,0,i.canvas.width,i.canvas.height),a.reset(),u.reset(),h.reset()}return{buffers:{color:a,depth:u,stencil:h},enable:Xt,disable:Ut,bindFramebuffer:Qt,drawBuffers:Y,useProgram:re,setBlending:bt,setMaterial:ge,setFlipSided:qt,setCullFace:R,setLineWidth:E,setPolygonOffset:K,setScissorTest:lt,activeTexture:at,bindTexture:st,unbindTexture:At,compressedTexImage2D:_t,compressedTexImage3D:Et,texImage2D:Lt,texImage3D:Tt,updateUBOMapping:_e,uniformBlockBinding:Gt,texStorage2D:Zt,texStorage3D:Nt,texSubImage2D:It,texSubImage3D:Yt,compressedTexSubImage2D:ct,compressedTexSubImage3D:le,scissor:Kt,viewport:oe,reset:ft}}function Sg(i,t,e,n,r,s,c){const a=r.isWebGL2,u=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new WeakMap;let g;const _=new WeakMap;let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(R,E){return x?new OffscreenCanvas(R,E):ns("canvas")}function M(R,E,K,lt){let at=1;if((R.width>lt||R.height>lt)&&(at=lt/Math.max(R.width,R.height)),at<1||E===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const st=E?xo:Math.floor,At=st(at*R.width),_t=st(at*R.height);g===void 0&&(g=v(At,_t));const Et=K?v(At,_t):g;return Et.width=At,Et.height=_t,Et.getContext("2d").drawImage(R,0,0,At,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+At+"x"+_t+")."),Et}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function d(R){return Xa(R.width)&&Xa(R.height)}function f(R){return a?!1:R.wrapS!==yn||R.wrapT!==yn||R.minFilter!==Ze&&R.minFilter!==en}function P(R,E){return R.generateMipmaps&&E&&R.minFilter!==Ze&&R.minFilter!==en}function b(R){i.generateMipmap(R)}function w(R,E,K,lt,at=!1){if(a===!1)return E;if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let st=E;if(E===i.RED&&(K===i.FLOAT&&(st=i.R32F),K===i.HALF_FLOAT&&(st=i.R16F),K===i.UNSIGNED_BYTE&&(st=i.R8)),E===i.RED_INTEGER&&(K===i.UNSIGNED_BYTE&&(st=i.R8UI),K===i.UNSIGNED_SHORT&&(st=i.R16UI),K===i.UNSIGNED_INT&&(st=i.R32UI),K===i.BYTE&&(st=i.R8I),K===i.SHORT&&(st=i.R16I),K===i.INT&&(st=i.R32I)),E===i.RG&&(K===i.FLOAT&&(st=i.RG32F),K===i.HALF_FLOAT&&(st=i.RG16F),K===i.UNSIGNED_BYTE&&(st=i.RG8)),E===i.RGBA){const At=at?Jr:me.getTransfer(lt);K===i.FLOAT&&(st=i.RGBA32F),K===i.HALF_FLOAT&&(st=i.RGBA16F),K===i.UNSIGNED_BYTE&&(st=At===ye?i.SRGB8_ALPHA8:i.RGBA8),K===i.UNSIGNED_SHORT_4_4_4_4&&(st=i.RGBA4),K===i.UNSIGNED_SHORT_5_5_5_1&&(st=i.RGB5_A1)}return(st===i.R16F||st===i.R32F||st===i.RG16F||st===i.RG32F||st===i.RGBA16F||st===i.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function G(R,E,K){return P(R,K)===!0||R.isFramebufferTexture&&R.minFilter!==Ze&&R.minFilter!==en?Math.log2(Math.max(E.width,E.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?E.mipmaps.length:1}function F(R){return R===Ze||R===ga||R===Ts?i.NEAREST:i.LINEAR}function I(R){const E=R.target;E.removeEventListener("dispose",I),A(E),E.isVideoTexture&&p.delete(E)}function nt(R){const E=R.target;E.removeEventListener("dispose",nt),U(E)}function A(R){const E=n.get(R);if(E.__webglInit===void 0)return;const K=R.source,lt=_.get(K);if(lt){const at=lt[E.__cacheKey];at.usedTimes--,at.usedTimes===0&&S(R),Object.keys(lt).length===0&&_.delete(K)}n.remove(R)}function S(R){const E=n.get(R);i.deleteTexture(E.__webglTexture);const K=R.source,lt=_.get(K);delete lt[E.__cacheKey],c.memory.textures--}function U(R){const E=R.texture,K=n.get(R),lt=n.get(E);if(lt.__webglTexture!==void 0&&(i.deleteTexture(lt.__webglTexture),c.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let at=0;at<6;at++){if(Array.isArray(K.__webglFramebuffer[at]))for(let st=0;st<K.__webglFramebuffer[at].length;st++)i.deleteFramebuffer(K.__webglFramebuffer[at][st]);else i.deleteFramebuffer(K.__webglFramebuffer[at]);K.__webglDepthbuffer&&i.deleteRenderbuffer(K.__webglDepthbuffer[at])}else{if(Array.isArray(K.__webglFramebuffer))for(let at=0;at<K.__webglFramebuffer.length;at++)i.deleteFramebuffer(K.__webglFramebuffer[at]);else i.deleteFramebuffer(K.__webglFramebuffer);if(K.__webglDepthbuffer&&i.deleteRenderbuffer(K.__webglDepthbuffer),K.__webglMultisampledFramebuffer&&i.deleteFramebuffer(K.__webglMultisampledFramebuffer),K.__webglColorRenderbuffer)for(let at=0;at<K.__webglColorRenderbuffer.length;at++)K.__webglColorRenderbuffer[at]&&i.deleteRenderbuffer(K.__webglColorRenderbuffer[at]);K.__webglDepthRenderbuffer&&i.deleteRenderbuffer(K.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let at=0,st=E.length;at<st;at++){const At=n.get(E[at]);At.__webglTexture&&(i.deleteTexture(At.__webglTexture),c.memory.textures--),n.remove(E[at])}n.remove(E),n.remove(R)}let V=0;function $(){V=0}function N(){const R=V;return R>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+r.maxTextures),V+=1,R}function W(R){const E=[];return E.push(R.wrapS),E.push(R.wrapT),E.push(R.wrapR||0),E.push(R.magFilter),E.push(R.minFilter),E.push(R.anisotropy),E.push(R.internalFormat),E.push(R.format),E.push(R.type),E.push(R.generateMipmaps),E.push(R.premultiplyAlpha),E.push(R.flipY),E.push(R.unpackAlignment),E.push(R.colorSpace),E.join()}function O(R,E){const K=n.get(R);if(R.isVideoTexture&&ge(R),R.isRenderTargetTexture===!1&&R.version>0&&K.__version!==R.version){const lt=R.image;if(lt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(lt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{xt(K,R,E);return}}e.bindTexture(i.TEXTURE_2D,K.__webglTexture,i.TEXTURE0+E)}function X(R,E){const K=n.get(R);if(R.version>0&&K.__version!==R.version){xt(K,R,E);return}e.bindTexture(i.TEXTURE_2D_ARRAY,K.__webglTexture,i.TEXTURE0+E)}function J(R,E){const K=n.get(R);if(R.version>0&&K.__version!==R.version){xt(K,R,E);return}e.bindTexture(i.TEXTURE_3D,K.__webglTexture,i.TEXTURE0+E)}function et(R,E){const K=n.get(R);if(R.version>0&&K.__version!==R.version){Ct(K,R,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture,i.TEXTURE0+E)}const it={[mo]:i.REPEAT,[yn]:i.CLAMP_TO_EDGE,[go]:i.MIRRORED_REPEAT},ht={[Ze]:i.NEAREST,[ga]:i.NEAREST_MIPMAP_NEAREST,[Ts]:i.NEAREST_MIPMAP_LINEAR,[en]:i.LINEAR,[nh]:i.LINEAR_MIPMAP_NEAREST,[dr]:i.LINEAR_MIPMAP_LINEAR},ut={[ph]:i.NEVER,[Mh]:i.ALWAYS,[mh]:i.LESS,[Qc]:i.LEQUAL,[gh]:i.EQUAL,[xh]:i.GEQUAL,[_h]:i.GREATER,[vh]:i.NOTEQUAL};function tt(R,E,K){if(K?(i.texParameteri(R,i.TEXTURE_WRAP_S,it[E.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,it[E.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,it[E.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ht[E.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ht[E.minFilter])):(i.texParameteri(R,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(R,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(E.wrapS!==yn||E.wrapT!==yn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(R,i.TEXTURE_MAG_FILTER,F(E.magFilter)),i.texParameteri(R,i.TEXTURE_MIN_FILTER,F(E.minFilter)),E.minFilter!==Ze&&E.minFilter!==en&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),E.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,ut[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const lt=t.get("EXT_texture_filter_anisotropic");if(E.magFilter===Ze||E.minFilter!==Ts&&E.minFilter!==dr||E.type===$n&&t.has("OES_texture_float_linear")===!1||a===!1&&E.type===pr&&t.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||n.get(E).__currentAnisotropy)&&(i.texParameterf(R,lt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,r.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy)}}function rt(R,E){let K=!1;R.__webglInit===void 0&&(R.__webglInit=!0,E.addEventListener("dispose",I));const lt=E.source;let at=_.get(lt);at===void 0&&(at={},_.set(lt,at));const st=W(E);if(st!==R.__cacheKey){at[st]===void 0&&(at[st]={texture:i.createTexture(),usedTimes:0},c.memory.textures++,K=!0),at[st].usedTimes++;const At=at[R.__cacheKey];At!==void 0&&(at[R.__cacheKey].usedTimes--,At.usedTimes===0&&S(E)),R.__cacheKey=st,R.__webglTexture=at[st].texture}return K}function xt(R,E,K){let lt=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(lt=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(lt=i.TEXTURE_3D);const at=rt(R,E),st=E.source;e.bindTexture(lt,R.__webglTexture,i.TEXTURE0+K);const At=n.get(st);if(st.version!==At.__version||at===!0){e.activeTexture(i.TEXTURE0+K);const _t=me.getPrimaries(me.workingColorSpace),Et=E.colorSpace===dn?null:me.getPrimaries(E.colorSpace),It=E.colorSpace===dn||_t===Et?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);const Yt=f(E)&&d(E.image)===!1;let ct=M(E.image,Yt,!1,r.maxTextureSize);ct=qt(E,ct);const le=d(ct)||a,Zt=s.convert(E.format,E.colorSpace);let Nt=s.convert(E.type),Lt=w(E.internalFormat,Zt,Nt,E.colorSpace,E.isVideoTexture);tt(lt,E,le);let Tt;const Kt=E.mipmaps,oe=a&&E.isVideoTexture!==!0&&Lt!==Zc,_e=At.__version===void 0||at===!0,Gt=G(E,ct,le);if(E.isDepthTexture)Lt=i.DEPTH_COMPONENT,a?E.type===$n?Lt=i.DEPTH_COMPONENT32F:E.type===Zn?Lt=i.DEPTH_COMPONENT24:E.type===fi?Lt=i.DEPTH24_STENCIL8:Lt=i.DEPTH_COMPONENT16:E.type===$n&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===di&&Lt===i.DEPTH_COMPONENT&&E.type!==wo&&E.type!==Zn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=Zn,Nt=s.convert(E.type)),E.format===Zi&&Lt===i.DEPTH_COMPONENT&&(Lt=i.DEPTH_STENCIL,E.type!==fi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=fi,Nt=s.convert(E.type))),_e&&(oe?e.texStorage2D(i.TEXTURE_2D,1,Lt,ct.width,ct.height):e.texImage2D(i.TEXTURE_2D,0,Lt,ct.width,ct.height,0,Zt,Nt,null));else if(E.isDataTexture)if(Kt.length>0&&le){oe&&_e&&e.texStorage2D(i.TEXTURE_2D,Gt,Lt,Kt[0].width,Kt[0].height);for(let ft=0,B=Kt.length;ft<B;ft++)Tt=Kt[ft],oe?e.texSubImage2D(i.TEXTURE_2D,ft,0,0,Tt.width,Tt.height,Zt,Nt,Tt.data):e.texImage2D(i.TEXTURE_2D,ft,Lt,Tt.width,Tt.height,0,Zt,Nt,Tt.data);E.generateMipmaps=!1}else oe?(_e&&e.texStorage2D(i.TEXTURE_2D,Gt,Lt,ct.width,ct.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,ct.width,ct.height,Zt,Nt,ct.data)):e.texImage2D(i.TEXTURE_2D,0,Lt,ct.width,ct.height,0,Zt,Nt,ct.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){oe&&_e&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Gt,Lt,Kt[0].width,Kt[0].height,ct.depth);for(let ft=0,B=Kt.length;ft<B;ft++)Tt=Kt[ft],E.format!==Sn?Zt!==null?oe?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ft,0,0,0,Tt.width,Tt.height,ct.depth,Zt,Tt.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ft,Lt,Tt.width,Tt.height,ct.depth,0,Tt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?e.texSubImage3D(i.TEXTURE_2D_ARRAY,ft,0,0,0,Tt.width,Tt.height,ct.depth,Zt,Nt,Tt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ft,Lt,Tt.width,Tt.height,ct.depth,0,Zt,Nt,Tt.data)}else{oe&&_e&&e.texStorage2D(i.TEXTURE_2D,Gt,Lt,Kt[0].width,Kt[0].height);for(let ft=0,B=Kt.length;ft<B;ft++)Tt=Kt[ft],E.format!==Sn?Zt!==null?oe?e.compressedTexSubImage2D(i.TEXTURE_2D,ft,0,0,Tt.width,Tt.height,Zt,Tt.data):e.compressedTexImage2D(i.TEXTURE_2D,ft,Lt,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?e.texSubImage2D(i.TEXTURE_2D,ft,0,0,Tt.width,Tt.height,Zt,Nt,Tt.data):e.texImage2D(i.TEXTURE_2D,ft,Lt,Tt.width,Tt.height,0,Zt,Nt,Tt.data)}else if(E.isDataArrayTexture)oe?(_e&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Gt,Lt,ct.width,ct.height,ct.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ct.width,ct.height,ct.depth,Zt,Nt,ct.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,Lt,ct.width,ct.height,ct.depth,0,Zt,Nt,ct.data);else if(E.isData3DTexture)oe?(_e&&e.texStorage3D(i.TEXTURE_3D,Gt,Lt,ct.width,ct.height,ct.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ct.width,ct.height,ct.depth,Zt,Nt,ct.data)):e.texImage3D(i.TEXTURE_3D,0,Lt,ct.width,ct.height,ct.depth,0,Zt,Nt,ct.data);else if(E.isFramebufferTexture){if(_e)if(oe)e.texStorage2D(i.TEXTURE_2D,Gt,Lt,ct.width,ct.height);else{let ft=ct.width,B=ct.height;for(let vt=0;vt<Gt;vt++)e.texImage2D(i.TEXTURE_2D,vt,Lt,ft,B,0,Zt,Nt,null),ft>>=1,B>>=1}}else if(Kt.length>0&&le){oe&&_e&&e.texStorage2D(i.TEXTURE_2D,Gt,Lt,Kt[0].width,Kt[0].height);for(let ft=0,B=Kt.length;ft<B;ft++)Tt=Kt[ft],oe?e.texSubImage2D(i.TEXTURE_2D,ft,0,0,Zt,Nt,Tt):e.texImage2D(i.TEXTURE_2D,ft,Lt,Zt,Nt,Tt);E.generateMipmaps=!1}else oe?(_e&&e.texStorage2D(i.TEXTURE_2D,Gt,Lt,ct.width,ct.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Zt,Nt,ct)):e.texImage2D(i.TEXTURE_2D,0,Lt,Zt,Nt,ct);P(E,le)&&b(lt),At.__version=st.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function Ct(R,E,K){if(E.image.length!==6)return;const lt=rt(R,E),at=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+K);const st=n.get(at);if(at.version!==st.__version||lt===!0){e.activeTexture(i.TEXTURE0+K);const At=me.getPrimaries(me.workingColorSpace),_t=E.colorSpace===dn?null:me.getPrimaries(E.colorSpace),Et=E.colorSpace===dn||At===_t?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et);const It=E.isCompressedTexture||E.image[0].isCompressedTexture,Yt=E.image[0]&&E.image[0].isDataTexture,ct=[];for(let ft=0;ft<6;ft++)!It&&!Yt?ct[ft]=M(E.image[ft],!1,!0,r.maxCubemapSize):ct[ft]=Yt?E.image[ft].image:E.image[ft],ct[ft]=qt(E,ct[ft]);const le=ct[0],Zt=d(le)||a,Nt=s.convert(E.format,E.colorSpace),Lt=s.convert(E.type),Tt=w(E.internalFormat,Nt,Lt,E.colorSpace),Kt=a&&E.isVideoTexture!==!0,oe=st.__version===void 0||lt===!0;let _e=G(E,le,Zt);tt(i.TEXTURE_CUBE_MAP,E,Zt);let Gt;if(It){Kt&&oe&&e.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Tt,le.width,le.height);for(let ft=0;ft<6;ft++){Gt=ct[ft].mipmaps;for(let B=0;B<Gt.length;B++){const vt=Gt[B];E.format!==Sn?Nt!==null?Kt?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B,0,0,vt.width,vt.height,Nt,vt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B,Tt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Kt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B,0,0,vt.width,vt.height,Nt,Lt,vt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B,Tt,vt.width,vt.height,0,Nt,Lt,vt.data)}}}else{Gt=E.mipmaps,Kt&&oe&&(Gt.length>0&&_e++,e.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Tt,ct[0].width,ct[0].height));for(let ft=0;ft<6;ft++)if(Yt){Kt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,ct[ft].width,ct[ft].height,Nt,Lt,ct[ft].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Tt,ct[ft].width,ct[ft].height,0,Nt,Lt,ct[ft].data);for(let B=0;B<Gt.length;B++){const gt=Gt[B].image[ft].image;Kt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B+1,0,0,gt.width,gt.height,Nt,Lt,gt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B+1,Tt,gt.width,gt.height,0,Nt,Lt,gt.data)}}else{Kt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,Nt,Lt,ct[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Tt,Nt,Lt,ct[ft]);for(let B=0;B<Gt.length;B++){const vt=Gt[B];Kt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B+1,0,0,Nt,Lt,vt.image[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,B+1,Tt,Nt,Lt,vt.image[ft])}}}P(E,Zt)&&b(i.TEXTURE_CUBE_MAP),st.__version=at.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function Pt(R,E,K,lt,at,st){const At=s.convert(K.format,K.colorSpace),_t=s.convert(K.type),Et=w(K.internalFormat,At,_t,K.colorSpace);if(!n.get(E).__hasExternalTextures){const Yt=Math.max(1,E.width>>st),ct=Math.max(1,E.height>>st);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,st,Et,Yt,ct,E.depth,0,At,_t,null):e.texImage2D(at,st,Et,Yt,ct,0,At,_t,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),bt(E)?u.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,lt,at,n.get(K).__webglTexture,0,Vt(E)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,lt,at,n.get(K).__webglTexture,st),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Wt(R,E,K){if(i.bindRenderbuffer(i.RENDERBUFFER,R),E.depthBuffer&&!E.stencilBuffer){let lt=a===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(K||bt(E)){const at=E.depthTexture;at&&at.isDepthTexture&&(at.type===$n?lt=i.DEPTH_COMPONENT32F:at.type===Zn&&(lt=i.DEPTH_COMPONENT24));const st=Vt(E);bt(E)?u.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st,lt,E.width,E.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,st,lt,E.width,E.height)}else i.renderbufferStorage(i.RENDERBUFFER,lt,E.width,E.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,R)}else if(E.depthBuffer&&E.stencilBuffer){const lt=Vt(E);K&&bt(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,lt,i.DEPTH24_STENCIL8,E.width,E.height):bt(E)?u.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,lt,i.DEPTH24_STENCIL8,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,R)}else{const lt=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let at=0;at<lt.length;at++){const st=lt[at],At=s.convert(st.format,st.colorSpace),_t=s.convert(st.type),Et=w(st.internalFormat,At,_t,st.colorSpace),It=Vt(E);K&&bt(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,It,Et,E.width,E.height):bt(E)?u.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,It,Et,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Et,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Xt(R,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),O(E.depthTexture,0);const lt=n.get(E.depthTexture).__webglTexture,at=Vt(E);if(E.depthTexture.format===di)bt(E)?u.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,lt,0,at):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,lt,0);else if(E.depthTexture.format===Zi)bt(E)?u.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,lt,0,at):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,lt,0);else throw new Error("Unknown depthTexture format")}function Ut(R){const E=n.get(R),K=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!E.__autoAllocateDepthBuffer){if(K)throw new Error("target.depthTexture not supported in Cube render targets");Xt(E.__webglFramebuffer,R)}else if(K){E.__webglDepthbuffer=[];for(let lt=0;lt<6;lt++)e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[lt]),E.__webglDepthbuffer[lt]=i.createRenderbuffer(),Wt(E.__webglDepthbuffer[lt],R,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=i.createRenderbuffer(),Wt(E.__webglDepthbuffer,R,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Qt(R,E,K){const lt=n.get(R);E!==void 0&&Pt(lt.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),K!==void 0&&Ut(R)}function Y(R){const E=R.texture,K=n.get(R),lt=n.get(E);R.addEventListener("dispose",nt),R.isWebGLMultipleRenderTargets!==!0&&(lt.__webglTexture===void 0&&(lt.__webglTexture=i.createTexture()),lt.__version=E.version,c.memory.textures++);const at=R.isWebGLCubeRenderTarget===!0,st=R.isWebGLMultipleRenderTargets===!0,At=d(R)||a;if(at){K.__webglFramebuffer=[];for(let _t=0;_t<6;_t++)if(a&&E.mipmaps&&E.mipmaps.length>0){K.__webglFramebuffer[_t]=[];for(let Et=0;Et<E.mipmaps.length;Et++)K.__webglFramebuffer[_t][Et]=i.createFramebuffer()}else K.__webglFramebuffer[_t]=i.createFramebuffer()}else{if(a&&E.mipmaps&&E.mipmaps.length>0){K.__webglFramebuffer=[];for(let _t=0;_t<E.mipmaps.length;_t++)K.__webglFramebuffer[_t]=i.createFramebuffer()}else K.__webglFramebuffer=i.createFramebuffer();if(st)if(r.drawBuffers){const _t=R.texture;for(let Et=0,It=_t.length;Et<It;Et++){const Yt=n.get(_t[Et]);Yt.__webglTexture===void 0&&(Yt.__webglTexture=i.createTexture(),c.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&bt(R)===!1){const _t=st?E:[E];K.__webglMultisampledFramebuffer=i.createFramebuffer(),K.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let Et=0;Et<_t.length;Et++){const It=_t[Et];K.__webglColorRenderbuffer[Et]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,K.__webglColorRenderbuffer[Et]);const Yt=s.convert(It.format,It.colorSpace),ct=s.convert(It.type),le=w(It.internalFormat,Yt,ct,It.colorSpace,R.isXRRenderTarget===!0),Zt=Vt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Zt,le,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Et,i.RENDERBUFFER,K.__webglColorRenderbuffer[Et])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(K.__webglDepthRenderbuffer=i.createRenderbuffer(),Wt(K.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(at){e.bindTexture(i.TEXTURE_CUBE_MAP,lt.__webglTexture),tt(i.TEXTURE_CUBE_MAP,E,At);for(let _t=0;_t<6;_t++)if(a&&E.mipmaps&&E.mipmaps.length>0)for(let Et=0;Et<E.mipmaps.length;Et++)Pt(K.__webglFramebuffer[_t][Et],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Et);else Pt(K.__webglFramebuffer[_t],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0);P(E,At)&&b(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(st){const _t=R.texture;for(let Et=0,It=_t.length;Et<It;Et++){const Yt=_t[Et],ct=n.get(Yt);e.bindTexture(i.TEXTURE_2D,ct.__webglTexture),tt(i.TEXTURE_2D,Yt,At),Pt(K.__webglFramebuffer,R,Yt,i.COLOR_ATTACHMENT0+Et,i.TEXTURE_2D,0),P(Yt,At)&&b(i.TEXTURE_2D)}e.unbindTexture()}else{let _t=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?_t=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(_t,lt.__webglTexture),tt(_t,E,At),a&&E.mipmaps&&E.mipmaps.length>0)for(let Et=0;Et<E.mipmaps.length;Et++)Pt(K.__webglFramebuffer[Et],R,E,i.COLOR_ATTACHMENT0,_t,Et);else Pt(K.__webglFramebuffer,R,E,i.COLOR_ATTACHMENT0,_t,0);P(E,At)&&b(_t),e.unbindTexture()}R.depthBuffer&&Ut(R)}function re(R){const E=d(R)||a,K=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let lt=0,at=K.length;lt<at;lt++){const st=K[lt];if(P(st,E)){const At=R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,_t=n.get(st).__webglTexture;e.bindTexture(At,_t),b(At),e.unbindTexture()}}}function St(R){if(a&&R.samples>0&&bt(R)===!1){const E=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],K=R.width,lt=R.height;let at=i.COLOR_BUFFER_BIT;const st=[],At=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(R),Et=R.isWebGLMultipleRenderTargets===!0;if(Et)for(let It=0;It<E.length;It++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let It=0;It<E.length;It++){st.push(i.COLOR_ATTACHMENT0+It),R.depthBuffer&&st.push(At);const Yt=_t.__ignoreDepthValues!==void 0?_t.__ignoreDepthValues:!1;if(Yt===!1&&(R.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),Et&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[It]),Yt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[At]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[At])),Et){const ct=n.get(E[It]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ct,0)}i.blitFramebuffer(0,0,K,lt,0,0,K,lt,at,i.NEAREST),h&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,st)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Et)for(let It=0;It<E.length;It++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.RENDERBUFFER,_t.__webglColorRenderbuffer[It]);const Yt=n.get(E[It]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.TEXTURE_2D,Yt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}}function Vt(R){return Math.min(r.maxSamples,R.samples)}function bt(R){const E=n.get(R);return a&&R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function ge(R){const E=c.render.frame;p.get(R)!==E&&(p.set(R,E),R.update())}function qt(R,E){const K=R.colorSpace,lt=R.format,at=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===_o||K!==Hn&&K!==dn&&(me.getTransfer(K)===ye?a===!1?t.has("EXT_sRGB")===!0&&lt===Sn?(R.format=_o,R.minFilter=en,R.generateMipmaps=!1):E=el.sRGBToLinear(E):(lt!==Sn||at!==ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",K)),E}this.allocateTextureUnit=N,this.resetTextureUnits=$,this.setTexture2D=O,this.setTexture2DArray=X,this.setTexture3D=J,this.setTextureCube=et,this.rebindTextures=Qt,this.setupRenderTarget=Y,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=St,this.setupDepthRenderbuffer=Ut,this.setupFrameBufferTexture=Pt,this.useMultisampledRTT=bt}function Eg(i,t,e){const n=e.isWebGL2;function r(s,c=dn){let a;const u=me.getTransfer(c);if(s===ti)return i.UNSIGNED_BYTE;if(s===Xc)return i.UNSIGNED_SHORT_4_4_4_4;if(s===jc)return i.UNSIGNED_SHORT_5_5_5_1;if(s===ih)return i.BYTE;if(s===rh)return i.SHORT;if(s===wo)return i.UNSIGNED_SHORT;if(s===Wc)return i.INT;if(s===Zn)return i.UNSIGNED_INT;if(s===$n)return i.FLOAT;if(s===pr)return n?i.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(s===sh)return i.ALPHA;if(s===Sn)return i.RGBA;if(s===oh)return i.LUMINANCE;if(s===ah)return i.LUMINANCE_ALPHA;if(s===di)return i.DEPTH_COMPONENT;if(s===Zi)return i.DEPTH_STENCIL;if(s===_o)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(s===ch)return i.RED;if(s===qc)return i.RED_INTEGER;if(s===lh)return i.RG;if(s===Yc)return i.RG_INTEGER;if(s===Kc)return i.RGBA_INTEGER;if(s===bs||s===As||s===ws||s===Rs)if(u===ye)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(s===bs)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===As)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===ws)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===Rs)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(s===bs)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===As)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===ws)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===Rs)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===_a||s===va||s===xa||s===Ma)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(s===_a)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===va)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===xa)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Ma)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Zc)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(s===ya||s===Sa)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(s===ya)return u===ye?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(s===Sa)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(s===Ea||s===Ta||s===ba||s===Aa||s===wa||s===Ra||s===Ca||s===Pa||s===La||s===Da||s===Ua||s===Ia||s===Na||s===Fa)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(s===Ea)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Ta)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===ba)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Aa)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===wa)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Ra)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Ca)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Pa)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===La)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Da)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===Ua)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===Ia)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===Na)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===Fa)return u===ye?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Cs||s===Oa||s===Ba)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(s===Cs)return u===ye?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===Oa)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===Ba)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===uh||s===za||s===Ga||s===Ha)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(s===Cs)return a.COMPRESSED_RED_RGTC1_EXT;if(s===za)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===Ga)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===Ha)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===fi?n?i.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):i[s]!==void 0?i[s]:null}return{convert:r}}class Tg extends an{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class En extends Je{constructor(){super(),this.isGroup=!0,this.type="Group"}}const bg={type:"move"};class to{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new En,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new En,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new En,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let r=null,s=null,c=null;const a=this._targetRay,u=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){c=!0;for(const M of t.hand.values()){const d=e.getJointPose(M,n),f=this._getHandJoint(h,M);d!==null&&(f.matrix.fromArray(d.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=d.radius),f.visible=d!==null}const p=h.joints["index-finger-tip"],g=h.joints["thumb-tip"],_=p.position.distanceTo(g.position),x=.02,v=.005;h.inputState.pinching&&_>x+v?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&_<=x-v&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else u!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(u.matrix.fromArray(s.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,s.linearVelocity?(u.hasLinearVelocity=!0,u.linearVelocity.copy(s.linearVelocity)):u.hasLinearVelocity=!1,s.angularVelocity?(u.hasAngularVelocity=!0,u.angularVelocity.copy(s.angularVelocity)):u.hasAngularVelocity=!1));a!==null&&(r=e.getPose(t.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(bg)))}return a!==null&&(a.visible=r!==null),u!==null&&(u.visible=s!==null),h!==null&&(h.visible=c!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new En;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Ag extends Ji{constructor(t,e){super();const n=this;let r=null,s=1,c=null,a="local-floor",u=1,h=null,p=null,g=null,_=null,x=null,v=null;const M=e.getContextAttributes();let d=null,f=null;const P=[],b=[],w=new ee;let G=null;const F=new an;F.layers.enable(1),F.viewport=new Ee;const I=new an;I.layers.enable(2),I.viewport=new Ee;const nt=[F,I],A=new Tg;A.layers.enable(1),A.layers.enable(2);let S=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(tt){let rt=P[tt];return rt===void 0&&(rt=new to,P[tt]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(tt){let rt=P[tt];return rt===void 0&&(rt=new to,P[tt]=rt),rt.getGripSpace()},this.getHand=function(tt){let rt=P[tt];return rt===void 0&&(rt=new to,P[tt]=rt),rt.getHandSpace()};function V(tt){const rt=b.indexOf(tt.inputSource);if(rt===-1)return;const xt=P[rt];xt!==void 0&&(xt.update(tt.inputSource,tt.frame,h||c),xt.dispatchEvent({type:tt.type,data:tt.inputSource}))}function $(){r.removeEventListener("select",V),r.removeEventListener("selectstart",V),r.removeEventListener("selectend",V),r.removeEventListener("squeeze",V),r.removeEventListener("squeezestart",V),r.removeEventListener("squeezeend",V),r.removeEventListener("end",$),r.removeEventListener("inputsourceschange",N);for(let tt=0;tt<P.length;tt++){const rt=b[tt];rt!==null&&(b[tt]=null,P[tt].disconnect(rt))}S=null,U=null,t.setRenderTarget(d),x=null,_=null,g=null,r=null,f=null,ut.stop(),n.isPresenting=!1,t.setPixelRatio(G),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(tt){s=tt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(tt){a=tt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||c},this.setReferenceSpace=function(tt){h=tt},this.getBaseLayer=function(){return _!==null?_:x},this.getBinding=function(){return g},this.getFrame=function(){return v},this.getSession=function(){return r},this.setSession=async function(tt){if(r=tt,r!==null){if(d=t.getRenderTarget(),r.addEventListener("select",V),r.addEventListener("selectstart",V),r.addEventListener("selectend",V),r.addEventListener("squeeze",V),r.addEventListener("squeezestart",V),r.addEventListener("squeezeend",V),r.addEventListener("end",$),r.addEventListener("inputsourceschange",N),M.xrCompatible!==!0&&await e.makeXRCompatible(),G=t.getPixelRatio(),t.getSize(w),r.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const rt={antialias:r.renderState.layers===void 0?M.antialias:!0,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:s};x=new XRWebGLLayer(r,e,rt),r.updateRenderState({baseLayer:x}),t.setPixelRatio(1),t.setSize(x.framebufferWidth,x.framebufferHeight,!1),f=new mi(x.framebufferWidth,x.framebufferHeight,{format:Sn,type:ti,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil})}else{let rt=null,xt=null,Ct=null;M.depth&&(Ct=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=M.stencil?Zi:di,xt=M.stencil?fi:Zn);const Pt={colorFormat:e.RGBA8,depthFormat:Ct,scaleFactor:s};g=new XRWebGLBinding(r,e),_=g.createProjectionLayer(Pt),r.updateRenderState({layers:[_]}),t.setPixelRatio(1),t.setSize(_.textureWidth,_.textureHeight,!1),f=new mi(_.textureWidth,_.textureHeight,{format:Sn,type:ti,depthTexture:new hl(_.textureWidth,_.textureHeight,xt,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0});const Wt=t.properties.get(f);Wt.__ignoreDepthValues=_.ignoreDepthValues}f.isXRRenderTarget=!0,this.setFoveation(u),h=null,c=await r.requestReferenceSpace(a),ut.setContext(r),ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode};function N(tt){for(let rt=0;rt<tt.removed.length;rt++){const xt=tt.removed[rt],Ct=b.indexOf(xt);Ct>=0&&(b[Ct]=null,P[Ct].disconnect(xt))}for(let rt=0;rt<tt.added.length;rt++){const xt=tt.added[rt];let Ct=b.indexOf(xt);if(Ct===-1){for(let Wt=0;Wt<P.length;Wt++)if(Wt>=b.length){b.push(xt),Ct=Wt;break}else if(b[Wt]===null){b[Wt]=xt,Ct=Wt;break}if(Ct===-1)break}const Pt=P[Ct];Pt&&Pt.connect(xt)}}const W=new H,O=new H;function X(tt,rt,xt){W.setFromMatrixPosition(rt.matrixWorld),O.setFromMatrixPosition(xt.matrixWorld);const Ct=W.distanceTo(O),Pt=rt.projectionMatrix.elements,Wt=xt.projectionMatrix.elements,Xt=Pt[14]/(Pt[10]-1),Ut=Pt[14]/(Pt[10]+1),Qt=(Pt[9]+1)/Pt[5],Y=(Pt[9]-1)/Pt[5],re=(Pt[8]-1)/Pt[0],St=(Wt[8]+1)/Wt[0],Vt=Xt*re,bt=Xt*St,ge=Ct/(-re+St),qt=ge*-re;rt.matrixWorld.decompose(tt.position,tt.quaternion,tt.scale),tt.translateX(qt),tt.translateZ(ge),tt.matrixWorld.compose(tt.position,tt.quaternion,tt.scale),tt.matrixWorldInverse.copy(tt.matrixWorld).invert();const R=Xt+ge,E=Ut+ge,K=Vt-qt,lt=bt+(Ct-qt),at=Qt*Ut/E*R,st=Y*Ut/E*R;tt.projectionMatrix.makePerspective(K,lt,at,st,R,E),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert()}function J(tt,rt){rt===null?tt.matrixWorld.copy(tt.matrix):tt.matrixWorld.multiplyMatrices(rt.matrixWorld,tt.matrix),tt.matrixWorldInverse.copy(tt.matrixWorld).invert()}this.updateCamera=function(tt){if(r===null)return;A.near=I.near=F.near=tt.near,A.far=I.far=F.far=tt.far,(S!==A.near||U!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),S=A.near,U=A.far);const rt=tt.parent,xt=A.cameras;J(A,rt);for(let Ct=0;Ct<xt.length;Ct++)J(xt[Ct],rt);xt.length===2?X(A,F,I):A.projectionMatrix.copy(F.projectionMatrix),et(tt,A,rt)};function et(tt,rt,xt){xt===null?tt.matrix.copy(rt.matrixWorld):(tt.matrix.copy(xt.matrixWorld),tt.matrix.invert(),tt.matrix.multiply(rt.matrixWorld)),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.updateMatrixWorld(!0),tt.projectionMatrix.copy(rt.projectionMatrix),tt.projectionMatrixInverse.copy(rt.projectionMatrixInverse),tt.isPerspectiveCamera&&(tt.fov=vo*2*Math.atan(1/tt.projectionMatrix.elements[5]),tt.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(!(_===null&&x===null))return u},this.setFoveation=function(tt){u=tt,_!==null&&(_.fixedFoveation=tt),x!==null&&x.fixedFoveation!==void 0&&(x.fixedFoveation=tt)};let it=null;function ht(tt,rt){if(p=rt.getViewerPose(h||c),v=rt,p!==null){const xt=p.views;x!==null&&(t.setRenderTargetFramebuffer(f,x.framebuffer),t.setRenderTarget(f));let Ct=!1;xt.length!==A.cameras.length&&(A.cameras.length=0,Ct=!0);for(let Pt=0;Pt<xt.length;Pt++){const Wt=xt[Pt];let Xt=null;if(x!==null)Xt=x.getViewport(Wt);else{const Qt=g.getViewSubImage(_,Wt);Xt=Qt.viewport,Pt===0&&(t.setRenderTargetTextures(f,Qt.colorTexture,_.ignoreDepthValues?void 0:Qt.depthStencilTexture),t.setRenderTarget(f))}let Ut=nt[Pt];Ut===void 0&&(Ut=new an,Ut.layers.enable(Pt),Ut.viewport=new Ee,nt[Pt]=Ut),Ut.matrix.fromArray(Wt.transform.matrix),Ut.matrix.decompose(Ut.position,Ut.quaternion,Ut.scale),Ut.projectionMatrix.fromArray(Wt.projectionMatrix),Ut.projectionMatrixInverse.copy(Ut.projectionMatrix).invert(),Ut.viewport.set(Xt.x,Xt.y,Xt.width,Xt.height),Pt===0&&(A.matrix.copy(Ut.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),Ct===!0&&A.cameras.push(Ut)}}for(let xt=0;xt<P.length;xt++){const Ct=b[xt],Pt=P[xt];Ct!==null&&Pt!==void 0&&Pt.update(Ct,rt,h||c)}it&&it(tt,rt),rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:rt}),v=null}const ut=new ul;ut.setAnimationLoop(ht),this.setAnimationLoop=function(tt){it=tt},this.dispose=function(){}}}function wg(i,t){function e(d,f){d.matrixAutoUpdate===!0&&d.updateMatrix(),f.value.copy(d.matrix)}function n(d,f){f.color.getRGB(d.fogColor.value,al(i)),f.isFog?(d.fogNear.value=f.near,d.fogFar.value=f.far):f.isFogExp2&&(d.fogDensity.value=f.density)}function r(d,f,P,b,w){f.isMeshBasicMaterial||f.isMeshLambertMaterial?s(d,f):f.isMeshToonMaterial?(s(d,f),g(d,f)):f.isMeshPhongMaterial?(s(d,f),p(d,f)):f.isMeshStandardMaterial?(s(d,f),_(d,f),f.isMeshPhysicalMaterial&&x(d,f,w)):f.isMeshMatcapMaterial?(s(d,f),v(d,f)):f.isMeshDepthMaterial?s(d,f):f.isMeshDistanceMaterial?(s(d,f),M(d,f)):f.isMeshNormalMaterial?s(d,f):f.isLineBasicMaterial?(c(d,f),f.isLineDashedMaterial&&a(d,f)):f.isPointsMaterial?u(d,f,P,b):f.isSpriteMaterial?h(d,f):f.isShadowMaterial?(d.color.value.copy(f.color),d.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(d,f){d.opacity.value=f.opacity,f.color&&d.diffuse.value.copy(f.color),f.emissive&&d.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(d.map.value=f.map,e(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,e(f.alphaMap,d.alphaMapTransform)),f.bumpMap&&(d.bumpMap.value=f.bumpMap,e(f.bumpMap,d.bumpMapTransform),d.bumpScale.value=f.bumpScale,f.side===rn&&(d.bumpScale.value*=-1)),f.normalMap&&(d.normalMap.value=f.normalMap,e(f.normalMap,d.normalMapTransform),d.normalScale.value.copy(f.normalScale),f.side===rn&&d.normalScale.value.negate()),f.displacementMap&&(d.displacementMap.value=f.displacementMap,e(f.displacementMap,d.displacementMapTransform),d.displacementScale.value=f.displacementScale,d.displacementBias.value=f.displacementBias),f.emissiveMap&&(d.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,d.emissiveMapTransform)),f.specularMap&&(d.specularMap.value=f.specularMap,e(f.specularMap,d.specularMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest);const P=t.get(f).envMap;if(P&&(d.envMap.value=P,d.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=f.reflectivity,d.ior.value=f.ior,d.refractionRatio.value=f.refractionRatio),f.lightMap){d.lightMap.value=f.lightMap;const b=i._useLegacyLights===!0?Math.PI:1;d.lightMapIntensity.value=f.lightMapIntensity*b,e(f.lightMap,d.lightMapTransform)}f.aoMap&&(d.aoMap.value=f.aoMap,d.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,d.aoMapTransform))}function c(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,f.map&&(d.map.value=f.map,e(f.map,d.mapTransform))}function a(d,f){d.dashSize.value=f.dashSize,d.totalSize.value=f.dashSize+f.gapSize,d.scale.value=f.scale}function u(d,f,P,b){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.size.value=f.size*P,d.scale.value=b*.5,f.map&&(d.map.value=f.map,e(f.map,d.uvTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,e(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function h(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.rotation.value=f.rotation,f.map&&(d.map.value=f.map,e(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,e(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function p(d,f){d.specular.value.copy(f.specular),d.shininess.value=Math.max(f.shininess,1e-4)}function g(d,f){f.gradientMap&&(d.gradientMap.value=f.gradientMap)}function _(d,f){d.metalness.value=f.metalness,f.metalnessMap&&(d.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,d.metalnessMapTransform)),d.roughness.value=f.roughness,f.roughnessMap&&(d.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,d.roughnessMapTransform)),t.get(f).envMap&&(d.envMapIntensity.value=f.envMapIntensity)}function x(d,f,P){d.ior.value=f.ior,f.sheen>0&&(d.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),d.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(d.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,d.sheenColorMapTransform)),f.sheenRoughnessMap&&(d.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,d.sheenRoughnessMapTransform))),f.clearcoat>0&&(d.clearcoat.value=f.clearcoat,d.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(d.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,d.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(d.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===rn&&d.clearcoatNormalScale.value.negate())),f.iridescence>0&&(d.iridescence.value=f.iridescence,d.iridescenceIOR.value=f.iridescenceIOR,d.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(d.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,d.iridescenceMapTransform)),f.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),f.transmission>0&&(d.transmission.value=f.transmission,d.transmissionSamplerMap.value=P.texture,d.transmissionSamplerSize.value.set(P.width,P.height),f.transmissionMap&&(d.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,d.transmissionMapTransform)),d.thickness.value=f.thickness,f.thicknessMap&&(d.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=f.attenuationDistance,d.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(d.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(d.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=f.specularIntensity,d.specularColor.value.copy(f.specularColor),f.specularColorMap&&(d.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,d.specularColorMapTransform)),f.specularIntensityMap&&(d.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,d.specularIntensityMapTransform))}function v(d,f){f.matcap&&(d.matcap.value=f.matcap)}function M(d,f){const P=t.get(f).light;d.referencePosition.value.setFromMatrixPosition(P.matrixWorld),d.nearDistance.value=P.shadow.camera.near,d.farDistance.value=P.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function Rg(i,t,e,n){let r={},s={},c=[];const a=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function u(P,b){const w=b.program;n.uniformBlockBinding(P,w)}function h(P,b){let w=r[P.id];w===void 0&&(v(P),w=p(P),r[P.id]=w,P.addEventListener("dispose",d));const G=b.program;n.updateUBOMapping(P,G);const F=t.render.frame;s[P.id]!==F&&(_(P),s[P.id]=F)}function p(P){const b=g();P.__bindingPointIndex=b;const w=i.createBuffer(),G=P.__size,F=P.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,G,F),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,w),w}function g(){for(let P=0;P<a;P++)if(c.indexOf(P)===-1)return c.push(P),P;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function _(P){const b=r[P.id],w=P.uniforms,G=P.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let F=0,I=w.length;F<I;F++){const nt=Array.isArray(w[F])?w[F]:[w[F]];for(let A=0,S=nt.length;A<S;A++){const U=nt[A];if(x(U,F,A,G)===!0){const V=U.__offset,$=Array.isArray(U.value)?U.value:[U.value];let N=0;for(let W=0;W<$.length;W++){const O=$[W],X=M(O);typeof O=="number"||typeof O=="boolean"?(U.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,V+N,U.__data)):O.isMatrix3?(U.__data[0]=O.elements[0],U.__data[1]=O.elements[1],U.__data[2]=O.elements[2],U.__data[3]=0,U.__data[4]=O.elements[3],U.__data[5]=O.elements[4],U.__data[6]=O.elements[5],U.__data[7]=0,U.__data[8]=O.elements[6],U.__data[9]=O.elements[7],U.__data[10]=O.elements[8],U.__data[11]=0):(O.toArray(U.__data,N),N+=X.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,V,U.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function x(P,b,w,G){const F=P.value,I=b+"_"+w;if(G[I]===void 0)return typeof F=="number"||typeof F=="boolean"?G[I]=F:G[I]=F.clone(),!0;{const nt=G[I];if(typeof F=="number"||typeof F=="boolean"){if(nt!==F)return G[I]=F,!0}else if(nt.equals(F)===!1)return nt.copy(F),!0}return!1}function v(P){const b=P.uniforms;let w=0;const G=16;for(let I=0,nt=b.length;I<nt;I++){const A=Array.isArray(b[I])?b[I]:[b[I]];for(let S=0,U=A.length;S<U;S++){const V=A[S],$=Array.isArray(V.value)?V.value:[V.value];for(let N=0,W=$.length;N<W;N++){const O=$[N],X=M(O),J=w%G;J!==0&&G-J<X.boundary&&(w+=G-J),V.__data=new Float32Array(X.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=w,w+=X.storage}}}const F=w%G;return F>0&&(w+=G-F),P.__size=w,P.__cache={},this}function M(P){const b={boundary:0,storage:0};return typeof P=="number"||typeof P=="boolean"?(b.boundary=4,b.storage=4):P.isVector2?(b.boundary=8,b.storage=8):P.isVector3||P.isColor?(b.boundary=16,b.storage=12):P.isVector4?(b.boundary=16,b.storage=16):P.isMatrix3?(b.boundary=48,b.storage=48):P.isMatrix4?(b.boundary=64,b.storage=64):P.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",P),b}function d(P){const b=P.target;b.removeEventListener("dispose",d);const w=c.indexOf(b.__bindingPointIndex);c.splice(w,1),i.deleteBuffer(r[b.id]),delete r[b.id],delete s[b.id]}function f(){for(const P in r)i.deleteBuffer(r[P]);c=[],r={},s={}}return{bind:u,update:h,dispose:f}}class _l{constructor(t={}){const{canvas:e=Sh(),context:n=null,depth:r=!0,stencil:s=!0,alpha:c=!1,antialias:a=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:h=!1,powerPreference:p="default",failIfMajorPerformanceCaveat:g=!1}=t;this.isWebGLRenderer=!0;let _;n!==null?_=n.getContextAttributes().alpha:_=c;const x=new Uint32Array(4),v=new Int32Array(4);let M=null,d=null;const f=[],P=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ze,this._useLegacyLights=!1,this.toneMapping=Qn,this.toneMappingExposure=1;const b=this;let w=!1,G=0,F=0,I=null,nt=-1,A=null;const S=new Ee,U=new Ee;let V=null;const $=new se(0);let N=0,W=e.width,O=e.height,X=1,J=null,et=null;const it=new Ee(0,0,W,O),ht=new Ee(0,0,W,O);let ut=!1;const tt=new Lo;let rt=!1,xt=!1,Ct=null;const Pt=new Re,Wt=new ee,Xt=new H,Ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Qt(){return I===null?X:1}let Y=n;function re(T,k){for(let Z=0;Z<T.length;Z++){const Q=T[Z],q=e.getContext(Q,k);if(q!==null)return q}return null}try{const T={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:u,preserveDrawingBuffer:h,powerPreference:p,failIfMajorPerformanceCaveat:g};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ao}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",B,!1),e.addEventListener("webglcontextcreationerror",vt,!1),Y===null){const k=["webgl2","webgl","experimental-webgl"];if(b.isWebGL1Renderer===!0&&k.shift(),Y=re(k,T),Y===null)throw re(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&Y instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),Y.getShaderPrecisionFormat===void 0&&(Y.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let St,Vt,bt,ge,qt,R,E,K,lt,at,st,At,_t,Et,It,Yt,ct,le,Zt,Nt,Lt,Tt,Kt,oe;function _e(){St=new Bp(Y),Vt=new Lp(Y,St,t),St.init(Vt),Tt=new Eg(Y,St,Vt),bt=new yg(Y,St,Vt),ge=new Hp(Y),qt=new ag,R=new Sg(Y,St,bt,qt,Vt,Tt,ge),E=new Up(b),K=new Op(b),lt=new qh(Y,Vt),Kt=new Cp(Y,St,lt,Vt),at=new zp(Y,lt,ge,Kt),st=new Xp(Y,at,lt,ge),Zt=new Wp(Y,Vt,R),Yt=new Dp(qt),At=new og(b,E,K,St,Vt,Kt,Yt),_t=new wg(b,qt),Et=new lg,It=new mg(St,Vt),le=new Rp(b,E,K,bt,st,_,u),ct=new Mg(b,st,Vt),oe=new Rg(Y,ge,Vt,bt),Nt=new Pp(Y,St,ge,Vt),Lt=new Gp(Y,St,ge,Vt),ge.programs=At.programs,b.capabilities=Vt,b.extensions=St,b.properties=qt,b.renderLists=Et,b.shadowMap=ct,b.state=bt,b.info=ge}_e();const Gt=new Ag(b,Y);this.xr=Gt,this.getContext=function(){return Y},this.getContextAttributes=function(){return Y.getContextAttributes()},this.forceContextLoss=function(){const T=St.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=St.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(T){T!==void 0&&(X=T,this.setSize(W,O,!1))},this.getSize=function(T){return T.set(W,O)},this.setSize=function(T,k,Z=!0){if(Gt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=T,O=k,e.width=Math.floor(T*X),e.height=Math.floor(k*X),Z===!0&&(e.style.width=T+"px",e.style.height=k+"px"),this.setViewport(0,0,T,k)},this.getDrawingBufferSize=function(T){return T.set(W*X,O*X).floor()},this.setDrawingBufferSize=function(T,k,Z){W=T,O=k,X=Z,e.width=Math.floor(T*Z),e.height=Math.floor(k*Z),this.setViewport(0,0,T,k)},this.getCurrentViewport=function(T){return T.copy(S)},this.getViewport=function(T){return T.copy(it)},this.setViewport=function(T,k,Z,Q){T.isVector4?it.set(T.x,T.y,T.z,T.w):it.set(T,k,Z,Q),bt.viewport(S.copy(it).multiplyScalar(X).floor())},this.getScissor=function(T){return T.copy(ht)},this.setScissor=function(T,k,Z,Q){T.isVector4?ht.set(T.x,T.y,T.z,T.w):ht.set(T,k,Z,Q),bt.scissor(U.copy(ht).multiplyScalar(X).floor())},this.getScissorTest=function(){return ut},this.setScissorTest=function(T){bt.setScissorTest(ut=T)},this.setOpaqueSort=function(T){J=T},this.setTransparentSort=function(T){et=T},this.getClearColor=function(T){return T.copy(le.getClearColor())},this.setClearColor=function(){le.setClearColor.apply(le,arguments)},this.getClearAlpha=function(){return le.getClearAlpha()},this.setClearAlpha=function(){le.setClearAlpha.apply(le,arguments)},this.clear=function(T=!0,k=!0,Z=!0){let Q=0;if(T){let q=!1;if(I!==null){const pt=I.texture.format;q=pt===Kc||pt===Yc||pt===qc}if(q){const pt=I.texture.type,yt=pt===ti||pt===Zn||pt===wo||pt===fi||pt===Xc||pt===jc,Dt=le.getClearColor(),Ot=le.getClearAlpha(),jt=Dt.r,kt=Dt.g,Ht=Dt.b;yt?(x[0]=jt,x[1]=kt,x[2]=Ht,x[3]=Ot,Y.clearBufferuiv(Y.COLOR,0,x)):(v[0]=jt,v[1]=kt,v[2]=Ht,v[3]=Ot,Y.clearBufferiv(Y.COLOR,0,v))}else Q|=Y.COLOR_BUFFER_BIT}k&&(Q|=Y.DEPTH_BUFFER_BIT),Z&&(Q|=Y.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",B,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),Et.dispose(),It.dispose(),qt.dispose(),E.dispose(),K.dispose(),st.dispose(),Kt.dispose(),oe.dispose(),At.dispose(),Gt.dispose(),Gt.removeEventListener("sessionstart",Ce),Gt.removeEventListener("sessionend",de),Ct&&(Ct.dispose(),Ct=null),we.stop()};function ft(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function B(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const T=ge.autoReset,k=ct.enabled,Z=ct.autoUpdate,Q=ct.needsUpdate,q=ct.type;_e(),ge.autoReset=T,ct.enabled=k,ct.autoUpdate=Z,ct.needsUpdate=Q,ct.type=q}function vt(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function gt(T){const k=T.target;k.removeEventListener("dispose",gt),Ft(k)}function Ft(T){wt(T),qt.remove(T)}function wt(T){const k=qt.get(T).programs;k!==void 0&&(k.forEach(function(Z){At.releaseProgram(Z)}),T.isShaderMaterial&&At.releaseShaderCache(T))}this.renderBufferDirect=function(T,k,Z,Q,q,pt){k===null&&(k=Ut);const yt=q.isMesh&&q.matrixWorld.determinant()<0,Dt=xi(T,k,Z,Q,q);bt.setMaterial(Q,yt);let Ot=Z.index,jt=1;if(Q.wireframe===!0){if(Ot=at.getWireframeAttribute(Z),Ot===void 0)return;jt=2}const kt=Z.drawRange,Ht=Z.attributes.position;let ae=kt.start*jt,Ve=(kt.start+kt.count)*jt;pt!==null&&(ae=Math.max(ae,pt.start*jt),Ve=Math.min(Ve,(pt.start+pt.count)*jt)),Ot!==null?(ae=Math.max(ae,0),Ve=Math.min(Ve,Ot.count)):Ht!=null&&(ae=Math.max(ae,0),Ve=Math.min(Ve,Ht.count));const be=Ve-ae;if(be<0||be===1/0)return;Kt.setup(q,Q,Dt,Z,Ot);let Pe,pe=Nt;if(Ot!==null&&(Pe=lt.get(Ot),pe=Lt,pe.setIndex(Pe)),q.isMesh)Q.wireframe===!0?(bt.setLineWidth(Q.wireframeLinewidth*Qt()),pe.setMode(Y.LINES)):pe.setMode(Y.TRIANGLES);else if(q.isLine){let $t=Q.linewidth;$t===void 0&&($t=1),bt.setLineWidth($t*Qt()),q.isLineSegments?pe.setMode(Y.LINES):q.isLineLoop?pe.setMode(Y.LINE_LOOP):pe.setMode(Y.LINE_STRIP)}else q.isPoints?pe.setMode(Y.POINTS):q.isSprite&&pe.setMode(Y.TRIANGLES);if(q.isBatchedMesh)pe.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else if(q.isInstancedMesh)pe.renderInstances(ae,be,q.count);else if(Z.isInstancedBufferGeometry){const $t=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,yi=Math.min(Z.instanceCount,$t);pe.renderInstances(ae,be,yi)}else pe.render(ae,be)};function he(T,k,Z){T.transparent===!0&&T.side===$e&&T.forceSinglePass===!1?(T.side=rn,T.needsUpdate=!0,qe(T,k,Z),T.side=ni,T.needsUpdate=!0,qe(T,k,Z),T.side=$e):qe(T,k,Z)}this.compile=function(T,k,Z=null){Z===null&&(Z=T),d=It.get(Z),d.init(),P.push(d),Z.traverseVisible(function(q){q.isLight&&q.layers.test(k.layers)&&(d.pushLight(q),q.castShadow&&d.pushShadow(q))}),T!==Z&&T.traverseVisible(function(q){q.isLight&&q.layers.test(k.layers)&&(d.pushLight(q),q.castShadow&&d.pushShadow(q))}),d.setupLights(b._useLegacyLights);const Q=new Set;return T.traverse(function(q){const pt=q.material;if(pt)if(Array.isArray(pt))for(let yt=0;yt<pt.length;yt++){const Dt=pt[yt];he(Dt,Z,q),Q.add(Dt)}else he(pt,Z,q),Q.add(pt)}),P.pop(),d=null,Q},this.compileAsync=function(T,k,Z=null){const Q=this.compile(T,k,Z);return new Promise(q=>{function pt(){if(Q.forEach(function(yt){qt.get(yt).currentProgram.isReady()&&Q.delete(yt)}),Q.size===0){q(T);return}setTimeout(pt,10)}St.get("KHR_parallel_shader_compile")!==null?pt():setTimeout(pt,10)})};let fe=null;function Te(T){fe&&fe(T)}function Ce(){we.stop()}function de(){we.start()}const we=new ul;we.setAnimationLoop(Te),typeof self<"u"&&we.setContext(self),this.setAnimationLoop=function(T){fe=T,Gt.setAnimationLoop(T),T===null?we.stop():we.start()},Gt.addEventListener("sessionstart",Ce),Gt.addEventListener("sessionend",de),this.render=function(T,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),Gt.enabled===!0&&Gt.isPresenting===!0&&(Gt.cameraAutoUpdate===!0&&Gt.updateCamera(k),k=Gt.getCamera()),T.isScene===!0&&T.onBeforeRender(b,T,k,I),d=It.get(T,P.length),d.init(),P.push(d),Pt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),tt.setFromProjectionMatrix(Pt),xt=this.localClippingEnabled,rt=Yt.init(this.clippingPlanes,xt),M=Et.get(T,f.length),M.init(),f.push(M),cn(T,k,0,b.sortObjects),M.finish(),b.sortObjects===!0&&M.sort(J,et),this.info.render.frame++,rt===!0&&Yt.beginShadows();const Z=d.state.shadowsArray;if(ct.render(Z,T,k),rt===!0&&Yt.endShadows(),this.info.autoReset===!0&&this.info.reset(),le.render(M,T),d.setupLights(b._useLegacyLights),k.isArrayCamera){const Q=k.cameras;for(let q=0,pt=Q.length;q<pt;q++){const yt=Q[q];ln(M,T,yt,yt.viewport)}}else ln(M,T,k);I!==null&&(R.updateMultisampleRenderTarget(I),R.updateRenderTargetMipmap(I)),T.isScene===!0&&T.onAfterRender(b,T,k),Kt.resetDefaultState(),nt=-1,A=null,P.pop(),P.length>0?d=P[P.length-1]:d=null,f.pop(),f.length>0?M=f[f.length-1]:M=null};function cn(T,k,Z,Q){if(T.visible===!1)return;if(T.layers.test(k.layers)){if(T.isGroup)Z=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(k);else if(T.isLight)d.pushLight(T),T.castShadow&&d.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||tt.intersectsSprite(T)){Q&&Xt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Pt);const yt=st.update(T),Dt=T.material;Dt.visible&&M.push(T,yt,Dt,Z,Xt.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||tt.intersectsObject(T))){const yt=st.update(T),Dt=T.material;if(Q&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Xt.copy(T.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Xt.copy(yt.boundingSphere.center)),Xt.applyMatrix4(T.matrixWorld).applyMatrix4(Pt)),Array.isArray(Dt)){const Ot=yt.groups;for(let jt=0,kt=Ot.length;jt<kt;jt++){const Ht=Ot[jt],ae=Dt[Ht.materialIndex];ae&&ae.visible&&M.push(T,yt,ae,Z,Xt.z,Ht)}}else Dt.visible&&M.push(T,yt,Dt,Z,Xt.z,null)}}const pt=T.children;for(let yt=0,Dt=pt.length;yt<Dt;yt++)cn(pt[yt],k,Z,Q)}function ln(T,k,Z,Q){const q=T.opaque,pt=T.transmissive,yt=T.transparent;d.setupLightsView(Z),rt===!0&&Yt.setGlobalState(b.clippingPlanes,Z),pt.length>0&&Rn(q,pt,k,Z),Q&&bt.viewport(S.copy(Q)),q.length>0&&ii(q,k,Z),pt.length>0&&ii(pt,k,Z),yt.length>0&&ii(yt,k,Z),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function Rn(T,k,Z,Q){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;const pt=Vt.isWebGL2;Ct===null&&(Ct=new mi(1,1,{generateMipmaps:!0,type:St.has("EXT_color_buffer_half_float")?pr:ti,minFilter:dr,samples:pt?4:0})),b.getDrawingBufferSize(Wt),pt?Ct.setSize(Wt.x,Wt.y):Ct.setSize(xo(Wt.x),xo(Wt.y));const yt=b.getRenderTarget();b.setRenderTarget(Ct),b.getClearColor($),N=b.getClearAlpha(),N<1&&b.setClearColor(16777215,.5),b.clear();const Dt=b.toneMapping;b.toneMapping=Qn,ii(T,Z,Q),R.updateMultisampleRenderTarget(Ct),R.updateRenderTargetMipmap(Ct);let Ot=!1;for(let jt=0,kt=k.length;jt<kt;jt++){const Ht=k[jt],ae=Ht.object,Ve=Ht.geometry,be=Ht.material,Pe=Ht.group;if(be.side===$e&&ae.layers.test(Q.layers)){const pe=be.side;be.side=rn,be.needsUpdate=!0,Se(ae,Z,Q,Ve,be,Pe),be.side=pe,be.needsUpdate=!0,Ot=!0}}Ot===!0&&(R.updateMultisampleRenderTarget(Ct),R.updateRenderTargetMipmap(Ct)),b.setRenderTarget(yt),b.setClearColor($,N),b.toneMapping=Dt}function ii(T,k,Z){const Q=k.isScene===!0?k.overrideMaterial:null;for(let q=0,pt=T.length;q<pt;q++){const yt=T[q],Dt=yt.object,Ot=yt.geometry,jt=Q===null?yt.material:Q,kt=yt.group;Dt.layers.test(Z.layers)&&Se(Dt,k,Z,Ot,jt,kt)}}function Se(T,k,Z,Q,q,pt){T.onBeforeRender(b,k,Z,Q,q,pt),T.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(b,k,Z,Q,T,pt),q.transparent===!0&&q.side===$e&&q.forceSinglePass===!1?(q.side=rn,q.needsUpdate=!0,b.renderBufferDirect(Z,k,Q,q,T,pt),q.side=ni,q.needsUpdate=!0,b.renderBufferDirect(Z,k,Q,q,T,pt),q.side=$e):b.renderBufferDirect(Z,k,Q,q,T,pt),T.onAfterRender(b,k,Z,Q,q,pt)}function qe(T,k,Z){k.isScene!==!0&&(k=Ut);const Q=qt.get(T),q=d.state.lights,pt=d.state.shadowsArray,yt=q.state.version,Dt=At.getParameters(T,q.state,pt,k,Z),Ot=At.getProgramCacheKey(Dt);let jt=Q.programs;Q.environment=T.isMeshStandardMaterial?k.environment:null,Q.fog=k.fog,Q.envMap=(T.isMeshStandardMaterial?K:E).get(T.envMap||Q.environment),jt===void 0&&(T.addEventListener("dispose",gt),jt=new Map,Q.programs=jt);let kt=jt.get(Ot);if(kt!==void 0){if(Q.currentProgram===kt&&Q.lightsStateVersion===yt)return Mr(T,Dt),kt}else Dt.uniforms=At.getUniforms(T),T.onBuild(Z,Dt,b),T.onBeforeCompile(Dt,b),kt=At.acquireProgram(Dt,Ot),jt.set(Ot,kt),Q.uniforms=Dt.uniforms;const Ht=Q.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ht.clippingPlanes=Yt.uniform),Mr(T,Dt),Q.needsLights=Mi(T),Q.lightsStateVersion=yt,Q.needsLights&&(Ht.ambientLightColor.value=q.state.ambient,Ht.lightProbe.value=q.state.probe,Ht.directionalLights.value=q.state.directional,Ht.directionalLightShadows.value=q.state.directionalShadow,Ht.spotLights.value=q.state.spot,Ht.spotLightShadows.value=q.state.spotShadow,Ht.rectAreaLights.value=q.state.rectArea,Ht.ltc_1.value=q.state.rectAreaLTC1,Ht.ltc_2.value=q.state.rectAreaLTC2,Ht.pointLights.value=q.state.point,Ht.pointLightShadows.value=q.state.pointShadow,Ht.hemisphereLights.value=q.state.hemi,Ht.directionalShadowMap.value=q.state.directionalShadowMap,Ht.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ht.spotShadowMap.value=q.state.spotShadowMap,Ht.spotLightMatrix.value=q.state.spotLightMatrix,Ht.spotLightMap.value=q.state.spotLightMap,Ht.pointShadowMap.value=q.state.pointShadowMap,Ht.pointShadowMatrix.value=q.state.pointShadowMatrix),Q.currentProgram=kt,Q.uniformsList=null,kt}function vi(T){if(T.uniformsList===null){const k=T.currentProgram.getUniforms();T.uniformsList=Zr.seqWithValue(k.seq,T.uniforms)}return T.uniformsList}function Mr(T,k){const Z=qt.get(T);Z.outputColorSpace=k.outputColorSpace,Z.batching=k.batching,Z.instancing=k.instancing,Z.instancingColor=k.instancingColor,Z.skinning=k.skinning,Z.morphTargets=k.morphTargets,Z.morphNormals=k.morphNormals,Z.morphColors=k.morphColors,Z.morphTargetsCount=k.morphTargetsCount,Z.numClippingPlanes=k.numClippingPlanes,Z.numIntersection=k.numClipIntersection,Z.vertexAlphas=k.vertexAlphas,Z.vertexTangents=k.vertexTangents,Z.toneMapping=k.toneMapping}function xi(T,k,Z,Q,q){k.isScene!==!0&&(k=Ut),R.resetTextureUnits();const pt=k.fog,yt=Q.isMeshStandardMaterial?k.environment:null,Dt=I===null?b.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Hn,Ot=(Q.isMeshStandardMaterial?K:E).get(Q.envMap||yt),jt=Q.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,kt=!!Z.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),Ht=!!Z.morphAttributes.position,ae=!!Z.morphAttributes.normal,Ve=!!Z.morphAttributes.color;let be=Qn;Q.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(be=b.toneMapping);const Pe=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,pe=Pe!==void 0?Pe.length:0,$t=qt.get(Q),yi=d.state.lights;if(rt===!0&&(xt===!0||T!==A)){const Ye=T===A&&Q.id===nt;Yt.setState(Q,T,Ye)}let ve=!1;Q.version===$t.__version?($t.needsLights&&$t.lightsStateVersion!==yi.state.version||$t.outputColorSpace!==Dt||q.isBatchedMesh&&$t.batching===!1||!q.isBatchedMesh&&$t.batching===!0||q.isInstancedMesh&&$t.instancing===!1||!q.isInstancedMesh&&$t.instancing===!0||q.isSkinnedMesh&&$t.skinning===!1||!q.isSkinnedMesh&&$t.skinning===!0||q.isInstancedMesh&&$t.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&$t.instancingColor===!1&&q.instanceColor!==null||$t.envMap!==Ot||Q.fog===!0&&$t.fog!==pt||$t.numClippingPlanes!==void 0&&($t.numClippingPlanes!==Yt.numPlanes||$t.numIntersection!==Yt.numIntersection)||$t.vertexAlphas!==jt||$t.vertexTangents!==kt||$t.morphTargets!==Ht||$t.morphNormals!==ae||$t.morphColors!==Ve||$t.toneMapping!==be||Vt.isWebGL2===!0&&$t.morphTargetsCount!==pe)&&(ve=!0):(ve=!0,$t.__version=Q.version);let Cn=$t.currentProgram;ve===!0&&(Cn=qe(Q,k,q));let yr=!1,Vn=!1,Si=!1;const De=Cn.getUniforms(),Tn=$t.uniforms;if(bt.useProgram(Cn.program)&&(yr=!0,Vn=!0,Si=!0),Q.id!==nt&&(nt=Q.id,Vn=!0),yr||A!==T){De.setValue(Y,"projectionMatrix",T.projectionMatrix),De.setValue(Y,"viewMatrix",T.matrixWorldInverse);const Ye=De.map.cameraPosition;Ye!==void 0&&Ye.setValue(Y,Xt.setFromMatrixPosition(T.matrixWorld)),Vt.logarithmicDepthBuffer&&De.setValue(Y,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&De.setValue(Y,"isOrthographic",T.isOrthographicCamera===!0),A!==T&&(A=T,Vn=!0,Si=!0)}if(q.isSkinnedMesh){De.setOptional(Y,q,"bindMatrix"),De.setOptional(Y,q,"bindMatrixInverse");const Ye=q.skeleton;Ye&&(Vt.floatVertexTextures?(Ye.boneTexture===null&&Ye.computeBoneTexture(),De.setValue(Y,"boneTexture",Ye.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}q.isBatchedMesh&&(De.setOptional(Y,q,"batchingTexture"),De.setValue(Y,"batchingTexture",q._matricesTexture,R));const Ne=Z.morphAttributes;if((Ne.position!==void 0||Ne.normal!==void 0||Ne.color!==void 0&&Vt.isWebGL2===!0)&&Zt.update(q,Z,Cn),(Vn||$t.receiveShadow!==q.receiveShadow)&&($t.receiveShadow=q.receiveShadow,De.setValue(Y,"receiveShadow",q.receiveShadow)),Q.isMeshGouraudMaterial&&Q.envMap!==null&&(Tn.envMap.value=Ot,Tn.flipEnvMap.value=Ot.isCubeTexture&&Ot.isRenderTargetTexture===!1?-1:1),Vn&&(De.setValue(Y,"toneMappingExposure",b.toneMappingExposure),$t.needsLights&&er(Tn,Si),pt&&Q.fog===!0&&_t.refreshFogUniforms(Tn,pt),_t.refreshMaterialUniforms(Tn,Q,X,O,Ct),Zr.upload(Y,vi($t),Tn,R)),Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(Zr.upload(Y,vi($t),Tn,R),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&De.setValue(Y,"center",q.center),De.setValue(Y,"modelViewMatrix",q.modelViewMatrix),De.setValue(Y,"normalMatrix",q.normalMatrix),De.setValue(Y,"modelMatrix",q.matrixWorld),Q.isShaderMaterial||Q.isRawShaderMaterial){const Ye=Q.uniformsGroups;for(let Ei=0,Ti=Ye.length;Ei<Ti;Ei++)if(Vt.isWebGL2){const nr=Ye[Ei];oe.update(nr,Cn),oe.bind(nr,Cn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Cn}function er(T,k){T.ambientLightColor.needsUpdate=k,T.lightProbe.needsUpdate=k,T.directionalLights.needsUpdate=k,T.directionalLightShadows.needsUpdate=k,T.pointLights.needsUpdate=k,T.pointLightShadows.needsUpdate=k,T.spotLights.needsUpdate=k,T.spotLightShadows.needsUpdate=k,T.rectAreaLights.needsUpdate=k,T.hemisphereLights.needsUpdate=k}function Mi(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(T,k,Z){qt.get(T.texture).__webglTexture=k,qt.get(T.depthTexture).__webglTexture=Z;const Q=qt.get(T);Q.__hasExternalTextures=!0,Q.__hasExternalTextures&&(Q.__autoAllocateDepthBuffer=Z===void 0,Q.__autoAllocateDepthBuffer||St.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Q.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(T,k){const Z=qt.get(T);Z.__webglFramebuffer=k,Z.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(T,k=0,Z=0){I=T,G=k,F=Z;let Q=!0,q=null,pt=!1,yt=!1;if(T){const Ot=qt.get(T);Ot.__useDefaultFramebuffer!==void 0?(bt.bindFramebuffer(Y.FRAMEBUFFER,null),Q=!1):Ot.__webglFramebuffer===void 0?R.setupRenderTarget(T):Ot.__hasExternalTextures&&R.rebindTextures(T,qt.get(T.texture).__webglTexture,qt.get(T.depthTexture).__webglTexture);const jt=T.texture;(jt.isData3DTexture||jt.isDataArrayTexture||jt.isCompressedArrayTexture)&&(yt=!0);const kt=qt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(kt[k])?q=kt[k][Z]:q=kt[k],pt=!0):Vt.isWebGL2&&T.samples>0&&R.useMultisampledRTT(T)===!1?q=qt.get(T).__webglMultisampledFramebuffer:Array.isArray(kt)?q=kt[Z]:q=kt,S.copy(T.viewport),U.copy(T.scissor),V=T.scissorTest}else S.copy(it).multiplyScalar(X).floor(),U.copy(ht).multiplyScalar(X).floor(),V=ut;if(bt.bindFramebuffer(Y.FRAMEBUFFER,q)&&Vt.drawBuffers&&Q&&bt.drawBuffers(T,q),bt.viewport(S),bt.scissor(U),bt.setScissorTest(V),pt){const Ot=qt.get(T.texture);Y.framebufferTexture2D(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ot.__webglTexture,Z)}else if(yt){const Ot=qt.get(T.texture),jt=k||0;Y.framebufferTextureLayer(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Ot.__webglTexture,Z||0,jt)}nt=-1},this.readRenderTargetPixels=function(T,k,Z,Q,q,pt,yt){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Dt=qt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&yt!==void 0&&(Dt=Dt[yt]),Dt){bt.bindFramebuffer(Y.FRAMEBUFFER,Dt);try{const Ot=T.texture,jt=Ot.format,kt=Ot.type;if(jt!==Sn&&Tt.convert(jt)!==Y.getParameter(Y.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Ht=kt===pr&&(St.has("EXT_color_buffer_half_float")||Vt.isWebGL2&&St.has("EXT_color_buffer_float"));if(kt!==ti&&Tt.convert(kt)!==Y.getParameter(Y.IMPLEMENTATION_COLOR_READ_TYPE)&&!(kt===$n&&(Vt.isWebGL2||St.has("OES_texture_float")||St.has("WEBGL_color_buffer_float")))&&!Ht){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=T.width-Q&&Z>=0&&Z<=T.height-q&&Y.readPixels(k,Z,Q,q,Tt.convert(jt),Tt.convert(kt),pt)}finally{const Ot=I!==null?qt.get(I).__webglFramebuffer:null;bt.bindFramebuffer(Y.FRAMEBUFFER,Ot)}}},this.copyFramebufferToTexture=function(T,k,Z=0){const Q=Math.pow(2,-Z),q=Math.floor(k.image.width*Q),pt=Math.floor(k.image.height*Q);R.setTexture2D(k,0),Y.copyTexSubImage2D(Y.TEXTURE_2D,Z,0,0,T.x,T.y,q,pt),bt.unbindTexture()},this.copyTextureToTexture=function(T,k,Z,Q=0){const q=k.image.width,pt=k.image.height,yt=Tt.convert(Z.format),Dt=Tt.convert(Z.type);R.setTexture2D(Z,0),Y.pixelStorei(Y.UNPACK_FLIP_Y_WEBGL,Z.flipY),Y.pixelStorei(Y.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Z.premultiplyAlpha),Y.pixelStorei(Y.UNPACK_ALIGNMENT,Z.unpackAlignment),k.isDataTexture?Y.texSubImage2D(Y.TEXTURE_2D,Q,T.x,T.y,q,pt,yt,Dt,k.image.data):k.isCompressedTexture?Y.compressedTexSubImage2D(Y.TEXTURE_2D,Q,T.x,T.y,k.mipmaps[0].width,k.mipmaps[0].height,yt,k.mipmaps[0].data):Y.texSubImage2D(Y.TEXTURE_2D,Q,T.x,T.y,yt,Dt,k.image),Q===0&&Z.generateMipmaps&&Y.generateMipmap(Y.TEXTURE_2D),bt.unbindTexture()},this.copyTextureToTexture3D=function(T,k,Z,Q,q=0){if(b.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const pt=T.max.x-T.min.x+1,yt=T.max.y-T.min.y+1,Dt=T.max.z-T.min.z+1,Ot=Tt.convert(Q.format),jt=Tt.convert(Q.type);let kt;if(Q.isData3DTexture)R.setTexture3D(Q,0),kt=Y.TEXTURE_3D;else if(Q.isDataArrayTexture||Q.isCompressedArrayTexture)R.setTexture2DArray(Q,0),kt=Y.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}Y.pixelStorei(Y.UNPACK_FLIP_Y_WEBGL,Q.flipY),Y.pixelStorei(Y.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Q.premultiplyAlpha),Y.pixelStorei(Y.UNPACK_ALIGNMENT,Q.unpackAlignment);const Ht=Y.getParameter(Y.UNPACK_ROW_LENGTH),ae=Y.getParameter(Y.UNPACK_IMAGE_HEIGHT),Ve=Y.getParameter(Y.UNPACK_SKIP_PIXELS),be=Y.getParameter(Y.UNPACK_SKIP_ROWS),Pe=Y.getParameter(Y.UNPACK_SKIP_IMAGES),pe=Z.isCompressedTexture?Z.mipmaps[q]:Z.image;Y.pixelStorei(Y.UNPACK_ROW_LENGTH,pe.width),Y.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,pe.height),Y.pixelStorei(Y.UNPACK_SKIP_PIXELS,T.min.x),Y.pixelStorei(Y.UNPACK_SKIP_ROWS,T.min.y),Y.pixelStorei(Y.UNPACK_SKIP_IMAGES,T.min.z),Z.isDataTexture||Z.isData3DTexture?Y.texSubImage3D(kt,q,k.x,k.y,k.z,pt,yt,Dt,Ot,jt,pe.data):Z.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),Y.compressedTexSubImage3D(kt,q,k.x,k.y,k.z,pt,yt,Dt,Ot,pe.data)):Y.texSubImage3D(kt,q,k.x,k.y,k.z,pt,yt,Dt,Ot,jt,pe),Y.pixelStorei(Y.UNPACK_ROW_LENGTH,Ht),Y.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,ae),Y.pixelStorei(Y.UNPACK_SKIP_PIXELS,Ve),Y.pixelStorei(Y.UNPACK_SKIP_ROWS,be),Y.pixelStorei(Y.UNPACK_SKIP_IMAGES,Pe),q===0&&Q.generateMipmaps&&Y.generateMipmap(kt),bt.unbindTexture()},this.initTexture=function(T){T.isCubeTexture?R.setTextureCube(T,0):T.isData3DTexture?R.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?R.setTexture2DArray(T,0):R.setTexture2D(T,0),bt.unbindTexture()},this.resetState=function(){G=0,F=0,I=null,bt.reset(),Kt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return On}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===Ro?"display-p3":"srgb",e.unpackColorSpace=me.workingColorSpace===os?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===ze?pi:$c}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===pi?ze:Hn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class Cg extends _l{}Cg.prototype.isWebGL1Renderer=!0;class Uo{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new se(t),this.density=e}clone(){return new Uo(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Pg extends Je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class is extends Qi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new se(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Pc=new Re,yo=new Co,Yr=new as,Kr=new H;class So extends Je{constructor(t=new je,e=new is){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,c=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(r),Yr.radius+=s,t.ray.intersectsSphere(Yr)===!1)return;Pc.copy(r).invert(),yo.copy(t.ray).applyMatrix4(Pc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),u=a*a,h=n.index,g=n.attributes.position;if(h!==null){const _=Math.max(0,c.start),x=Math.min(h.count,c.start+c.count);for(let v=_,M=x;v<M;v++){const d=h.getX(v);Kr.fromBufferAttribute(g,d),Lc(Kr,d,u,r,t,e,this)}}else{const _=Math.max(0,c.start),x=Math.min(g.count,c.start+c.count);for(let v=_,M=x;v<M;v++)Kr.fromBufferAttribute(g,v),Lc(Kr,v,u,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,c=r.length;s<c;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function Lc(i,t,e,n,r,s,c){const a=yo.distanceSqToPoint(i);if(a<e){const u=new H;yo.closestPointToPoint(i,u),u.applyMatrix4(n);const h=r.ray.origin.distanceTo(u);if(h<r.near||h>r.far)return;s.push({distance:h,distanceToRay:Math.sqrt(a),point:u,index:t,face:null,object:c})}}class Lg extends He{constructor(t,e,n,r,s,c,a,u,h){super(t,e,n,r,s,c,a,u,h),this.isCanvasTexture=!0,this.needsUpdate=!0}}class hs extends je{constructor(t=1,e=32,n=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:r},e=Math.max(3,e);const s=[],c=[],a=[],u=[],h=new H,p=new ee;c.push(0,0,0),a.push(0,0,1),u.push(.5,.5);for(let g=0,_=3;g<=e;g++,_+=3){const x=n+g/e*r;h.x=t*Math.cos(x),h.y=t*Math.sin(x),c.push(h.x,h.y,h.z),a.push(0,0,1),p.x=(c[_]/t+1)/2,p.y=(c[_+1]/t+1)/2,u.push(p.x,p.y)}for(let g=1;g<=e;g++)s.push(g,g+1,0);this.setIndex(s),this.setAttribute("position",new Ae(c,3)),this.setAttribute("normal",new Ae(a,3)),this.setAttribute("uv",new Ae(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hs(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class mr extends je{constructor(t=1,e=1,n=1,r=32,s=1,c=!1,a=0,u=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:r,heightSegments:s,openEnded:c,thetaStart:a,thetaLength:u};const h=this;r=Math.floor(r),s=Math.floor(s);const p=[],g=[],_=[],x=[];let v=0;const M=[],d=n/2;let f=0;P(),c===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(p),this.setAttribute("position",new Ae(g,3)),this.setAttribute("normal",new Ae(_,3)),this.setAttribute("uv",new Ae(x,2));function P(){const w=new H,G=new H;let F=0;const I=(e-t)/n;for(let nt=0;nt<=s;nt++){const A=[],S=nt/s,U=S*(e-t)+t;for(let V=0;V<=r;V++){const $=V/r,N=$*u+a,W=Math.sin(N),O=Math.cos(N);G.x=U*W,G.y=-S*n+d,G.z=U*O,g.push(G.x,G.y,G.z),w.set(W,I,O).normalize(),_.push(w.x,w.y,w.z),x.push($,1-S),A.push(v++)}M.push(A)}for(let nt=0;nt<r;nt++)for(let A=0;A<s;A++){const S=M[A][nt],U=M[A+1][nt],V=M[A+1][nt+1],$=M[A][nt+1];p.push(S,U,$),p.push(U,V,$),F+=6}h.addGroup(f,F,0),f+=F}function b(w){const G=v,F=new ee,I=new H;let nt=0;const A=w===!0?t:e,S=w===!0?1:-1;for(let V=1;V<=r;V++)g.push(0,d*S,0),_.push(0,S,0),x.push(.5,.5),v++;const U=v;for(let V=0;V<=r;V++){const N=V/r*u+a,W=Math.cos(N),O=Math.sin(N);I.x=A*O,I.y=d*S,I.z=A*W,g.push(I.x,I.y,I.z),_.push(0,S,0),F.x=W*.5+.5,F.y=O*.5*S+.5,x.push(F.x,F.y),v++}for(let V=0;V<r;V++){const $=G+V,N=U+V;w===!0?p.push(N,N+1,$):p.push(N+1,N,$),nt+=3}h.addGroup(f,nt,w===!0?1:2),f+=nt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mr(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class gr extends je{constructor(t=.5,e=1,n=32,r=1,s=0,c=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:c},n=Math.max(3,n),r=Math.max(1,r);const a=[],u=[],h=[],p=[];let g=t;const _=(e-t)/r,x=new H,v=new ee;for(let M=0;M<=r;M++){for(let d=0;d<=n;d++){const f=s+d/n*c;x.x=g*Math.cos(f),x.y=g*Math.sin(f),u.push(x.x,x.y,x.z),h.push(0,0,1),v.x=(x.x/e+1)/2,v.y=(x.y/e+1)/2,p.push(v.x,v.y)}g+=_}for(let M=0;M<r;M++){const d=M*(n+1);for(let f=0;f<n;f++){const P=f+d,b=P,w=P+n+1,G=P+n+2,F=P+1;a.push(b,w,F),a.push(w,G,F)}}this.setIndex(a),this.setAttribute("position",new Ae(u,3)),this.setAttribute("normal",new Ae(h,3)),this.setAttribute("uv",new Ae(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gr(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class ei extends je{constructor(t=1,e=32,n=16,r=0,s=Math.PI*2,c=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:r,phiLength:s,thetaStart:c,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const u=Math.min(c+a,Math.PI);let h=0;const p=[],g=new H,_=new H,x=[],v=[],M=[],d=[];for(let f=0;f<=n;f++){const P=[],b=f/n;let w=0;f===0&&c===0?w=.5/e:f===n&&u===Math.PI&&(w=-.5/e);for(let G=0;G<=e;G++){const F=G/e;g.x=-t*Math.cos(r+F*s)*Math.sin(c+b*a),g.y=t*Math.cos(c+b*a),g.z=t*Math.sin(r+F*s)*Math.sin(c+b*a),v.push(g.x,g.y,g.z),_.copy(g).normalize(),M.push(_.x,_.y,_.z),d.push(F+w,1-b),P.push(h++)}p.push(P)}for(let f=0;f<n;f++)for(let P=0;P<e;P++){const b=p[f][P+1],w=p[f][P],G=p[f+1][P],F=p[f+1][P+1];(f!==0||c>0)&&x.push(b,w,F),(f!==n-1||u<Math.PI)&&x.push(w,G,F)}this.setIndex(x),this.setAttribute("position",new Ae(v,3)),this.setAttribute("normal",new Ae(M,3)),this.setAttribute("uv",new Ae(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ei(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class fs extends je{constructor(t=1,e=.4,n=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:r,arc:s},n=Math.floor(n),r=Math.floor(r);const c=[],a=[],u=[],h=[],p=new H,g=new H,_=new H;for(let x=0;x<=n;x++)for(let v=0;v<=r;v++){const M=v/r*s,d=x/n*Math.PI*2;g.x=(t+e*Math.cos(d))*Math.cos(M),g.y=(t+e*Math.cos(d))*Math.sin(M),g.z=e*Math.sin(d),a.push(g.x,g.y,g.z),p.x=t*Math.cos(M),p.y=t*Math.sin(M),_.subVectors(g,p).normalize(),u.push(_.x,_.y,_.z),h.push(v/r),h.push(x/n)}for(let x=1;x<=n;x++)for(let v=1;v<=r;v++){const M=(r+1)*x+v-1,d=(r+1)*(x-1)+v-1,f=(r+1)*(x-1)+v,P=(r+1)*x+v;c.push(M,d,P),c.push(d,f,P)}this.setIndex(c),this.setAttribute("position",new Ae(a,3)),this.setAttribute("normal",new Ae(u,3)),this.setAttribute("uv",new Ae(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new fs(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Kn extends Qi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new se(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Jc,this.normalScale=new ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class vl extends Je{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new se(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}const eo=new Re,Dc=new H,Uc=new H;class Dg{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ee(512,512),this.map=null,this.mapPass=null,this.matrix=new Re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Lo,this._frameExtents=new ee(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Dc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Dc),Uc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Uc),e.updateMatrixWorld(),eo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(eo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(eo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Ic=new Re,hr=new H,no=new H;class Ug extends Dg{constructor(){super(new an(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ee(4,2),this._viewportCount=6,this._viewports=[new Ee(2,1,1,1),new Ee(0,1,1,1),new Ee(3,1,1,1),new Ee(1,1,1,1),new Ee(3,0,1,1),new Ee(1,0,1,1)],this._cubeDirections=[new H(1,0,0),new H(-1,0,0),new H(0,0,1),new H(0,0,-1),new H(0,1,0),new H(0,-1,0)],this._cubeUps=[new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,1,0),new H(0,0,1),new H(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,r=this.matrix,s=t.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),hr.setFromMatrixPosition(t.matrixWorld),n.position.copy(hr),no.copy(n.position),no.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(no),n.updateMatrixWorld(),r.makeTranslation(-hr.x,-hr.y,-hr.z),Ic.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ic)}}class Nc extends vl{constructor(t,e,n=0,r=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new Ug}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Ig extends vl{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class Ng{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Fc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Fc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Fc(){return(typeof performance>"u"?Date:performance).now()}class Io{constructor(t,e,n=0,r=1/0){this.ray=new Co(t,e),this.near=n,this.far=r,this.camera=null,this.layers=new Po,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return Eo(t,this,n,e),n.sort(Oc),n}intersectObjects(t,e=!0,n=[]){for(let r=0,s=t.length;r<s;r++)Eo(t[r],this,n,e);return n.sort(Oc),n}}function Oc(i,t){return i.distance-t.distance}function Eo(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){const r=i.children;for(let s=0,c=r.length;s<c;s++)Eo(r[s],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ao}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ao);class Fg{constructor(t,e){this.parentScene=t,this.camera=e,this.group=new En,this.visible=!1,this.stars=null,this.starCount=3e3,this.planets=[],this.planetGroup=new En,this.group.add(this.planetGroup),this.raycaster=new Io,this.mouseNDC=new ee(-10,-10),this.dragging=null,this.hovered=null,this.dragPlane=new Fn,this.tempVector=new H,this.onPhotoHover=null,this.onPhotoClick=null,this.planetCount=0,this.time=0,this.init()}async init(){this.createStarField()}createStarField(){const t=new je,e=new Float32Array(this.starCount*3),n=new Float32Array(this.starCount*3),r=new Float32Array(this.starCount);for(let c=0;c<this.starCount;c++){const a=50+Math.random()*30,u=Math.random()*Math.PI*2,h=Math.acos(2*Math.random()-1);e[c*3]=a*Math.sin(h)*Math.cos(u),e[c*3+1]=a*Math.sin(h)*Math.sin(u),e[c*3+2]=a*Math.cos(h);const p=Math.random();p<.6?(n[c*3]=1,n[c*3+1]=.85+Math.random()*.15,n[c*3+2]=.4):p<.85?(n[c*3]=.9,n[c*3+1]=.95,n[c*3+2]=1):(n[c*3]=1,n[c*3+1]=1,n[c*3+2]=1),r[c]=.5+Math.random()*2}t.setAttribute("position",new Xe(e,3)),t.setAttribute("color",new Xe(n,3)),t.setAttribute("size",new Xe(r,1));const s=new is({size:.8,vertexColors:!0,transparent:!0,opacity:.9,blending:wn,sizeAttenuation:!0,depthWrite:!1});this.stars=new So(t,s),this.group.add(this.stars),this.createCrossStars()}createCrossStars(){const e=[];new se(16766720);for(let s=0;s<80;s++){const c=40+Math.random()*40,a=Math.random()*Math.PI*2,u=Math.acos(2*Math.random()-1);e.push(c*Math.sin(u)*Math.cos(a),c*Math.sin(u)*Math.sin(a),c*Math.cos(u))}const n=new je;n.setAttribute("position",new Ae(e,3));const r=new is({size:2.5,color:16766720,transparent:!0,opacity:.7,blending:wn,depthWrite:!1,map:this.createStarTexture(),alphaTest:.1});this.crossStars=new So(n,r),this.group.add(this.crossStars)}createStarTexture(){const t=document.createElement("canvas");t.width=64,t.height=64;const e=t.getContext("2d");e.fillStyle="rgba(255, 215, 0, 1)",e.beginPath(),e.moveTo(32,4),e.lineTo(36,28),e.lineTo(60,32),e.lineTo(36,36),e.lineTo(32,60),e.lineTo(28,36),e.lineTo(4,32),e.lineTo(28,28),e.closePath(),e.fill();const n=new Lg(t);return n.needsUpdate=!0,n}show(){this.visible=!0,this.parentScene.add(this.group),this.group.visible=!0}hide(){this.visible=!1,this.group.visible=!1,this.parentScene.children.includes(this.group)&&this.parentScene.remove(this.group)}async loadPhotos(t){for(const e of this.planets)this.planetGroup.remove(e.mesh),e.dispose();this.planets=[];for(const e of t){const n=await this.createPlanet(e);n&&(this.planetGroup.add(n.mesh),this.planets.push(n))}this.planetCount=this.planets.length}async createPlanet(t){var F;let e=t.dataUrl;if(!e)try{const I=await bo(t.id);e=I==null?void 0:I.dataUrl}catch{return console.warn("获取照片失败:",t.id),null}const n=await this.loadTexture(e);if(!n)return null;const r=new En,s=2+Math.random()*1.5,c=new hs(s,32),a=new pn({map:n,transparent:!0,side:$e}),u=new ue(c,a);r.add(u);const h=new gr(s*1,s*1.3,32),p=new pn({color:16766720,transparent:!0,opacity:.6,side:$e,blending:wn,depthWrite:!1}),g=new ue(h,p);r.add(g);const _=new gr(s*1.3,s*1.8,32),x=new pn({color:16766720,transparent:!0,opacity:.2,side:$e,blending:wn,depthWrite:!1}),v=new ue(_,x);r.add(v);let M;const d=(F=t.scenePositions)==null?void 0:F.starfield;d&&Array.isArray(d)?M=new H(d[0],d[1],d[2]):M=new H((Math.random()-.5)*30,(Math.random()-.5)*18,(Math.random()-.5)*20),r.position.copy(M);const f=.3+Math.random()*.5,P=Math.random()*Math.PI*2,b=.5+Math.random()*1,w=(Math.random()-.5)*.5;return{id:t.id,mesh:r,photoData:t,plane:u,halo:g,glow:v,size:s,basePosition:M.clone(),floatSpeed:f,floatPhase:P,floatRadius:b,rotSpeed:w,hoveredScale:1,targetScale:1,dispose:()=>{c.dispose(),a.dispose(),h.dispose(),p.dispose(),_.dispose(),x.dispose(),n.dispose()}}}loadTexture(t){return new Promise(e=>{const n=new Image;n.crossOrigin="anonymous",n.onload=()=>{const r=new He(n);r.needsUpdate=!0,r.minFilter=en,r.magFilter=en,e(r)},n.onerror=()=>{console.warn("照片加载失败"),e(null)},n.src=t})}screenToNDC(t,e){return new ee(t/window.innerWidth*2-1,-(e/window.innerHeight)*2+1)}onPointerMove(t){if(!this.visible)return;const e=this.screenToNDC(t.x,t.y);if(this.mouseNDC.copy(e),this.dragging){this.raycaster.setFromCamera(e,this.camera);const s=new H;this.raycaster.ray.intersectPlane(this.dragPlane,s)&&this.dragging.mesh.position.copy(s);return}this.raycaster.setFromCamera(e,this.camera);const n=this.planets.map(s=>s.plane),r=this.raycaster.intersectObjects(n);if(r.length>0){const s=r[0].object,c=this.planets.find(a=>a.plane===s);c!==this.hovered&&(this.hovered&&(this.hovered.targetScale=1),this.hovered=c,this.hovered.targetScale=1.3,this.onPhotoHover&&this.onPhotoHover(c.photoData))}else this.hovered&&(this.hovered.targetScale=1,this.hovered=null)}onPointerDown(t){if(this.visible&&this.hovered){this.dragging=this.hovered;const e=new H;this.camera.getWorldDirection(e),this.dragPlane.setFromNormalAndCoplanarPoint(e,this.dragging.mesh.position),this.dragging.basePosition.copy(this.dragging.mesh.position)}}async onPointerUp(t){if(!this.dragging)return;const e=this.dragging,n=e.mesh.position;try{await pu(e.id,"starfield",[n.x,n.y,n.z])}catch(r){console.warn("保存位置失败:",r)}e.basePosition.copy(n),this.dragging=null}update(t,e){if(this.visible){this.time=e,this.stars&&(this.stars.rotation.y+=t*.01,this.stars.rotation.x=Math.sin(e*.05)*.05),this.crossStars&&(this.crossStars.rotation.y-=t*.008);for(const n of this.planets){if(n!==this.dragging){const s=Math.sin(e*n.floatSpeed+n.floatPhase)*n.floatRadius,c=Math.cos(e*n.floatSpeed*.8+n.floatPhase)*n.floatRadius*.7,a=Math.sin(e*n.floatSpeed*.5+n.floatPhase*2)*n.floatRadius*.3;n.mesh.position.x=n.basePosition.x+s,n.mesh.position.y=n.basePosition.y+c,n.mesh.position.z=n.basePosition.z+a}n.mesh.lookAt(this.camera.position),n.hoveredScale+=(n.targetScale-n.hoveredScale)*.1,n.mesh.scale.setScalar(n.hoveredScale);const r=.8+Math.sin(e*2+n.floatPhase)*.2;n.halo.material&&(n.halo.material.opacity=.4*r)}}}dispose(){for(const t of this.planets)t.dispose();this.stars&&(this.stars.geometry.dispose(),this.stars.material.dispose()),this.crossStars&&(this.crossStars.geometry.dispose(),this.crossStars.material.dispose())}}class Og{constructor(t,e){this.parentScene=t,this.camera=e,this.group=new En,this.visible=!1,this.tree=null,this.treeParticles=null,this.decorationBalls=[],this.topStar=null,this.base=null,this.photoOrbs=[],this.raycaster=new Io,this.hovered=null,this.dragging=null,this.dragPlane=new Fn,this.onPhotoHover=null,this.time=0}async init(){this.createTree(),this.createTopStar(),this.createBase(),this.createDecorationBalls()}createTree(){const r=new Float32Array(24e3),s=new Float32Array(8e3*3),c=new Float32Array(8e3);for(let h=0;h<8e3;h++){const p=Math.random(),g=-20*.5+p*20,_=6*(1-p*.95),x=Math.random()*Math.PI*2,v=Math.sqrt(Math.random())*_,M=(Math.random()-.5)*.8;r[h*3]=v*Math.cos(x)+M*Math.cos(x),r[h*3+1]=g+M*.3,r[h*3+2]=v*Math.sin(x)+M*Math.sin(x);const d=Math.random();if(d<.1)s[h*3]=1,s[h*3+1]=.85,s[h*3+2]=.3;else if(d<.85){const f=.4+p*.3+Math.random()*.2;s[h*3]=.1+Math.random()*.1,s[h*3+1]=f,s[h*3+2]=.2+Math.random()*.1}else s[h*3]=1,s[h*3+1]=1,s[h*3+2]=1;c[h]=Math.random()}const a=new je;a.setAttribute("position",new Xe(r,3)),a.setAttribute("color",new Xe(s,3)),a.setAttribute("random",new Xe(c,1));const u=new is({size:.25,vertexColors:!0,transparent:!0,opacity:.95,blending:wn,depthWrite:!1,sizeAttenuation:!0});this.treeParticles=new So(a,u),this.group.add(this.treeParticles)}createTopStar(){const t=new En,e=new ei(.8,16,16),n=new pn({color:16766720,transparent:!0,opacity:.9}),r=new ue(e,n);t.add(r);const s=new ei(1.5,16,16),c=new pn({color:16766720,transparent:!0,opacity:.3,blending:wn,depthWrite:!1}),a=new ue(s,c);t.add(a);const u=5;for(let h=0;h<u;h++){const p=new mr(.03,.03,2,4),g=new pn({color:16766720,transparent:!0,opacity:.7,blending:wn,depthWrite:!1}),_=new ue(p,g);_.rotation.z=h/u*Math.PI*2,_.position.y=.7,t.add(_)}t.position.set(0,10.5,0),this.topStar={group:t,core:r,glow:a,rays:t.children.slice(2)},this.group.add(t)}createBase(){const t=new mr(1.5,1.8,1,32),e=new Kn({color:4863784,roughness:.8,metalness:.2});this.base=new ue(t,e),this.base.position.set(0,-10.5,0),this.group.add(this.base);const n=new fs(1.8,.1,8,32),r=new pn({color:16766720}),s=new ue(n,r);s.rotation.x=Math.PI/2,s.position.set(0,-9.9,0),this.group.add(s)}createDecorationBalls(){const t=[16766720,16729156,4521796,4491519,16746564],e=12;for(let n=0;n<e;n++){const r=new ei(.5,16,16),s=new Kn({color:t[n%t.length],metalness:.6,roughness:.3,emissive:t[n%t.length],emissiveIntensity:.3}),c=new ue(r,s),a=Math.random()*.85+.1,u=-10+a*18,h=5.5*(1-a*.9),p=Math.random()*Math.PI*2;c.position.set(h*Math.cos(p)+(Math.random()-.5),u,h*Math.sin(p)+(Math.random()-.5)),c.userData.originalPos=c.position.clone(),c.userData.angle=p,c.userData.isDecor=!0,this.decorationBalls.push(c),this.group.add(c)}}show(){this.visible=!0,this.parentScene.add(this.group),this.group.visible=!0}hide(){this.visible=!1,this.group.visible=!1,this.parentScene.children.includes(this.group)&&this.parentScene.remove(this.group)}async loadPhotos(t){for(const n of this.photoOrbs)this.group.remove(n.mesh),n.dispose();this.photoOrbs=[];const e=Math.min(t.length,this.decorationBalls.length);for(let n=0;n<e;n++){const r=t[n],s=this.decorationBalls[n];let c=r.dataUrl;if(!c){const x=await bo(r.id);c=x==null?void 0:x.dataUrl}if(!c)continue;const a=await this.loadTexture(c);if(!a)continue;const u=1,h=new ls(u,u),p=new pn({map:a,transparent:!0,side:$e}),g=new ue(h,p);g.position.copy(s.position),g.position.z+=.35;const _={id:r.id,mesh:g,photoData:r,dispose:()=>{h.dispose(),p.dispose(),a.dispose()}};this.photoOrbs.push(_),this.group.add(g)}}loadTexture(t){return new Promise(e=>{const n=new Image;n.crossOrigin="anonymous",n.onload=()=>{const r=new He(n);r.needsUpdate=!0,e(r)},n.onerror=()=>e(null),n.src=t})}onPointerMove(t){if(!this.visible)return;const e=new ee(t.x/window.innerWidth*2-1,-(t.y/window.innerHeight)*2+1);this.raycaster.setFromCamera(e,this.camera);const n=this.photoOrbs.map(s=>s.mesh),r=this.raycaster.intersectObjects(n);if(r.length>0){const s=r[0].object,c=this.photoOrbs.find(a=>a.mesh===s);c!==this.hovered&&(this.hovered&&this.hovered.mesh.scale.setScalar(1),this.hovered=c,c.mesh.scale.setScalar(1.2),this.onPhotoHover&&this.onPhotoHover(c.photoData))}else this.hovered&&(this.hovered.mesh.scale.setScalar(1),this.hovered=null)}onPointerDown(t){}onPointerUp(t){}update(t,e){if(this.visible){if(this.time=e,this.treeParticles&&(this.treeParticles.rotation.y=Math.sin(e*.1)*.1),this.topStar){const n=.7+Math.sin(e*3)*.3;this.topStar.core.material.opacity=n,this.topStar.glow.material.opacity=.25*n,this.topStar.group.rotation.y+=t*.5}for(const n of this.decorationBalls){const r=Math.sin(e*.8+n.userData.angle)*.15;n.position.x=n.userData.originalPos.x+r}for(let n=0;n<this.photoOrbs.length&&n<this.decorationBalls.length;n++){const r=this.photoOrbs[n],s=this.decorationBalls[n];r.mesh.position.copy(s.position),r.mesh.position.z+=.35,r.mesh.lookAt(this.camera.position)}}}dispose(){this.treeParticles&&(this.treeParticles.geometry.dispose(),this.treeParticles.material.dispose());for(const t of this.photoOrbs)t.dispose();for(const t of this.decorationBalls)t.geometry.dispose(),t.material.dispose();this.base&&(this.base.geometry.dispose(),this.base.material.dispose())}}class Bg{constructor(t,e){this.parentScene=t,this.camera=e,this.group=new En,this.visible=!1,this.wreathRings=[],this.bow=null,this.gifts=[],this.photoDisks=[],this.raycaster=new Io,this.hovered=null,this.onPhotoHover=null,this.time=0}async init(){this.createWreath(),this.createBow(),this.createGifts()}createWreath(){const n=new fs(8,1.2,16,64),r=new Kn({color:1727534,roughness:.8,metalness:.1,emissive:863765,emissiveIntensity:.3}),s=new ue(n,r);s.rotation.x=Math.PI/2,this.group.add(s);const c=32;for(let a=0;a<c;a++){const u=a/c*Math.PI*2,h=(Math.random()-.5)*.5,p=new ei(.4+Math.random()*.3,8,8),g=[1727534,2980415,999448,9136404],_=new Kn({color:g[a%g.length],roughness:.9,metalness:.1}),x=new ue(p,_),v=8+h*.5;x.position.set(Math.cos(u)*v,h*.3,Math.sin(u)*v),x.userData.angle=u,this.wreathRings.push(x),this.group.add(x)}for(let a=0;a<16;a++){const u=a/16*Math.PI*2+Math.PI/16,h=new ei(.15,8,8),p=new Kn({color:16766720,metalness:.9,roughness:.2,emissive:16766720,emissiveIntensity:.3}),g=new ue(h,p),_=8+1.2*.6;g.position.set(Math.cos(u)*_,(Math.random()-.5)*.3,Math.sin(u)*_),this.group.add(g)}}createBow(){const t=new En,e=new ei(1.5,16,12);e.scale(1,.7,.5);const n=new Kn({color:12852794,roughness:.5,metalness:.2,emissive:6426397,emissiveIntensity:.2}),r=new ue(e,n);r.position.x=-1.2,t.add(r);const s=new ue(e,n);s.position.x=1.2,t.add(s);const c=new mr(.5,.5,.8,12),a=new ue(c,n);a.rotation.z=Math.PI/2,t.add(a);const u=new Bn(.2,2.5,.15),h=new ue(u,n);h.position.set(-.5,-2,0),h.rotation.z=.3,t.add(h);const p=new ue(u,n);p.position.set(.5,-2,0),p.rotation.z=-.3,t.add(p),t.position.set(0,-7.8,8),t.rotation.x=Math.PI/2,t.rotation.z=Math.PI,this.bow=t,this.group.add(t)}createGifts(){const t=[12852794,1727534,16766720,2771594];for(let e=0;e<6;e++){const n=e/6*Math.PI*2+Math.PI/12,r=new Bn(.8,.8,.8),s=t[e%t.length],c=new Kn({color:s,roughness:.6,metalness:.1}),a=new ue(r,c),u=9.5;a.position.set(Math.cos(n)*u,(Math.random()-.5)*.5,Math.sin(n)*u*.9),a.rotation.y=Math.random()*Math.PI,a.userData.angle=n;const h=new Bn(.82,.1,.82),p=new Kn({color:16766720,metalness:.8,roughness:.2}),g=new ue(h,p);g.position.y=0,a.add(g);const _=new ue(new Bn(.1,.82,.82),p);a.add(_),this.gifts.push(a),this.group.add(a)}}show(){this.visible=!0,this.parentScene.add(this.group),this.group.visible=!0}hide(){this.visible=!1,this.group.visible=!1,this.parentScene.children.includes(this.group)&&this.parentScene.remove(this.group)}async loadPhotos(t){for(const n of this.photoDisks)this.group.remove(n.mesh),n.dispose();this.photoDisks=[];const e=Math.min(t.length,16);for(let n=0;n<e;n++){const r=t[n];let s=r.dataUrl;if(!s){const f=await bo(r.id);s=f==null?void 0:f.dataUrl}if(!s)continue;const c=await this.loadTexture(s);if(!c)continue;const a=8,u=n/e*Math.PI*2+Math.PI/e,h=a+.3,p=.9,g=new hs(p,32),_=new pn({map:c,transparent:!0,side:$e}),x=new ue(g,_);x.position.set(Math.cos(u)*h,(Math.random()-.5)*.4,Math.sin(u)*h),x.lookAt(0,0,0);const v=new gr(p,p*1.12,32),M=new pn({color:16766720,transparent:!0,opacity:.7,side:$e,blending:wn,depthWrite:!1}),d=new ue(v,M);x.add(d),this.photoDisks.push({id:r.id,mesh:x,photoData:r,baseAngle:u,dispose:()=>{g.dispose(),_.dispose(),v.dispose(),M.dispose(),c.dispose()}}),this.group.add(x)}}loadTexture(t){return new Promise(e=>{const n=new Image;n.crossOrigin="anonymous",n.onload=()=>{const r=new He(n);r.needsUpdate=!0,e(r)},n.onerror=()=>e(null),n.src=t})}onPointerMove(t){if(!this.visible)return;const e=new ee(t.x/window.innerWidth*2-1,-(t.y/window.innerHeight)*2+1);this.raycaster.setFromCamera(e,this.camera);const n=this.photoDisks.map(s=>s.mesh),r=this.raycaster.intersectObjects(n);if(r.length>0){const s=r[0].object,c=this.photoDisks.find(a=>a.mesh===s);c!==this.hovered&&(this.hovered&&this.hovered.mesh.scale.setScalar(1),this.hovered=c,c.mesh.scale.setScalar(1.2),this.onPhotoHover&&this.onPhotoHover(c.photoData))}else this.hovered&&(this.hovered.mesh.scale.setScalar(1),this.hovered=null)}onPointerDown(){}onPointerUp(){}update(t,e){if(this.visible){this.time=e,this.group.rotation.x=Math.sin(e*.3)*.02,this.group.rotation.z=Math.sin(e*.2)*.015,this.bow&&(this.bow.rotation.z=Math.PI+Math.sin(e*1.2)*.08);for(const n of this.gifts)n.rotation.y+=t*.3;for(const n of this.photoDisks)n.mesh.rotation.z+=t*.15}}dispose(){for(const t of this.photoDisks)t.dispose();for(const t of this.wreathRings)t.geometry.dispose(),t.material.dispose()}}class zg{constructor(t,e){this.canvas=t,this.interaction=e,this.renderer=null,this.scene=null,this.camera=null,this.clock=new Ng,this.currentSceneName="starfield",this.scenes={},this.frameCount=0,this.fpsTime=0,this.fps=0,this.onFpsUpdate=null,this.init(),this.initInteraction()}init(){this.renderer=new _l({canvas:this.canvas,antialias:!0,alpha:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.setClearColor(657946,1),this.scene=new Pg,this.scene.fog=new Uo(657946,.015);const t=window.innerWidth/window.innerHeight;this.camera=new an(60,t,.1,1e3),this.camera.position.set(0,0,60);const e=new Ig(16777215,.3);this.scene.add(e);const n=new Nc(16766720,1.5,200);n.position.set(30,30,30),this.scene.add(n);const r=new Nc(4491519,.5,200);r.position.set(-30,-10,20),this.scene.add(r),this.scenes.starfield=new Fg(this.scene,this.camera),this.scenes.tree=new Og(this.scene,this.camera),this.scenes.wreath=new Bg(this.scene,this.camera),this.activateScene("starfield"),window.addEventListener("resize",()=>this.onResize())}initInteraction(){const t=this.interaction;t.on("onPointerMove",e=>{var n;(n=this.scenes[this.currentSceneName])==null||n.onPointerMove(e)}),t.on("onPointerDown",e=>{var n;(n=this.scenes[this.currentSceneName])==null||n.onPointerDown(e)}),t.on("onPointerUp",e=>{var n;(n=this.scenes[this.currentSceneName])==null||n.onPointerUp(e)})}activateScene(t){if(Object.values(this.scenes).forEach(e=>e.hide()),this.scenes[t]){this.scenes[t].show(),this.currentSceneName=t;const e=this.getCameraTargetPosition(t);this.animateCamera(e,t)}this.updateSlogan(t)}getCameraTargetPosition(t){switch(t){case"tree":return{pos:new H(0,5,40),lookAt:new H(0,5,0)};case"wreath":return{pos:new H(0,0,35),lookAt:new H(0,0,0)};case"starfield":default:return{pos:new H(0,0,60),lookAt:new H(0,0,0)}}}animateCamera(t,e){const n=this.camera.position.clone(),r=new H;this.camera.getWorldDirection(r);let s=0;const c=1,a=()=>{if(s+=.016/c,s>=1){this.camera.position.copy(t.pos);return}const u=1-Math.pow(1-s,3);this.camera.position.lerpVectors(n,t.pos,u),this.camera.lookAt(t.lookAt),requestAnimationFrame(a)};a()}updateSlogan(t){const e={starfield:"每一颗星，都有故事",tree:"让美好，慢慢聚拢",wreath:"把祝福，编成花环",heart:"心中有光"},n=document.getElementById("scene-slogan");n&&(n.textContent=e[t]||"")}onResize(){const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e)}render(){var n;const t=this.clock.getDelta(),e=this.clock.getElapsedTime();this.frameCount++,this.fpsTime+=t,this.fpsTime>=.5&&(this.fps=Math.round(this.frameCount/this.fpsTime),this.frameCount=0,this.fpsTime=0,this.onFpsUpdate&&this.onFpsUpdate(this.fps)),(n=this.scenes[this.currentSceneName])==null||n.update(t,e),this.renderer.render(this.scene,this.camera)}getCurrentScene(){return this.scenes[this.currentSceneName]}async loadPhotos(t){for(const e of Object.values(this.scenes))e.loadPhotos&&await e.loadPhotos(t)}dispose(){window.removeEventListener("resize",this.onResize),Object.values(this.scenes).forEach(t=>t.dispose()),this.renderer.dispose()}}let Ge=null,An=null,fn=[];const ne=i=>document.getElementById(i);async function Gg(){try{ki("正在初始化存储..."),await _i(),ki("正在加载 Three.js..."),Vg(),ki("正在加载交互系统..."),kg(),ki("正在恢复你的回忆..."),await qg(),ki("正在准备好星光...");const i=_u();Ge.activateScene(i),ki(""),Hg(),xl(),Kg(),setInterval(ps,5e3)}catch(i){console.error("启动失败:",i),ne("loading-text").textContent="启动失败: "+i.message,ne("loading-text").style.color="#ff6b6b"}}function ki(i){ne("loading-text").textContent=i}function Hg(){const i=ne("loading-overlay");i.classList.add("fade-out"),setTimeout(()=>{i.style.display="none"},800)}function Vg(){const i=ne("three-canvas");An=new yu,Ge=new zg(i,An),Ge.onFpsUpdate=t=>{ne("fps-value").textContent=t},setInterval(()=>{const t=Ge.getCurrentScene();(t==null?void 0:t.planetCount)!==void 0?ne("planet-count").textContent=t.planetCount:ne("planet-count").textContent=fn.length},1e3)}function kg(){An.on("onPointerMove",i=>{var t;jg(i),(t=Ge.getCurrentScene())==null||t.onPointerMove(i)}),An.on("onPointerDown",i=>{var t;(t=Ge.getCurrentScene())==null||t.onPointerDown(i)}),An.on("onPointerUp",i=>{var t;(t=Ge.getCurrentScene())==null||t.onPointerUp(i)}),An.on("onGestureChange",i=>{ne("gesture-text").textContent=Wg(i)}),An.on("onStatusChange",(i,t)=>{Xg(i,t)})}function Wg(i){return{open_palm:"张开",pinch:"捏合",fist:"握拳",none:"-"}[i]||i}function Xg(i,t){const e=ne("hand-status"),n=e.querySelector(".status-text");e.className="status-indicator"+(i==="active"?" active":i==="loading"?" loading":""),n.textContent=t}function jg(i){const t=ne("cursor-target");t&&(i.isInside?(t.classList.remove("hidden"),t.style.left=i.x+"px",t.style.top=i.y+"px"):t.classList.add("hidden"))}async function qg(){fn=await To(),await Ge.loadPhotos(fn),ds()}function ds(){const i=ne("photos-list"),t=ne("photo-count");if(i.innerHTML="",t.textContent=fn.length,fn.length===0){i.innerHTML='<div style="color:#666;font-size:11px;">还没有照片，点击上方按钮上传</div>';return}for(const e of fn){const n=document.createElement("div");n.className="photo-thumb-container";const r=document.createElement("img");r.className="photo-thumb",r.src=e.dataUrl,r.title=e.name||e.id,r.addEventListener("click",()=>Yg(e));const s=document.createElement("button");s.className="photo-thumb-delete",s.textContent="✕",s.title="删除",s.addEventListener("click",async c=>{c.stopPropagation(),confirm("确定要删除这张照片吗？")&&(await mu(e.id),fn=fn.filter(a=>a.id!==e.id),await Ge.loadPhotos(fn),ds(),ps())}),n.appendChild(r),n.appendChild(s),i.appendChild(n)}}async function Bc(i){if(!i||i.length===0)return;const t=[];for(const e of i)if(e.type.startsWith("image/"))try{const n=await du(e,{name:e.name});t.push(n)}catch(n){console.error("保存照片失败:",n)}t.length>0&&(fn=await To(),await Ge.loadPhotos(fn),ds(),ps())}function Yg(i){const t=ne("photo-modal"),e=ne("modal-image");e.src=i.dataUrl,ne("modal-caption").textContent=i.name||"· 拾光圣诞 ·",t.classList.remove("hidden");const n=ne("cursor-target");n&&n.classList.add("hidden")}function io(){if(ne("photo-modal").classList.add("hidden"),An.mode==="hand"){const t=ne("cursor-target");t&&t.classList.remove("hidden")}}async function ps(){const i=await vu();ne("storage-info").textContent=i.kb+" KB"}function Kg(){const i=ne("file-input");ne("upload-btn").addEventListener("click",()=>i.click()),i.addEventListener("change",e=>Bc(e.target.files)),document.addEventListener("dragover",e=>{e.preventDefault(),ne("upload-btn").style.borderColor="#ffd700"}),document.addEventListener("dragleave",()=>{ne("upload-btn").style.borderColor=""}),document.addEventListener("drop",e=>{e.preventDefault(),ne("upload-btn").style.borderColor="",Bc(e.dataTransfer.files)}),document.querySelectorAll(".scene-btn").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.scene;document.querySelectorAll(".scene-btn").forEach(r=>r.classList.remove("active")),e.classList.add("active"),Ge.activateScene(n),gu(n)})}),document.querySelectorAll(".toggle-btn").forEach(e=>{e.addEventListener("click",async()=>{e.dataset.mode==="hand"?ne("hand-permission-modal").classList.remove("hidden"):(An.disableHandTracking(),document.querySelectorAll(".toggle-btn").forEach(r=>r.classList.remove("active")),document.querySelector('.toggle-btn[data-mode="mouse"]').classList.add("active"),ne("cursor-target").classList.add("hidden"))})}),ne("enable-hand-btn").addEventListener("click",async()=>{ne("hand-permission-modal").classList.add("hidden"),await An.enableHandTracking()&&(document.querySelectorAll(".toggle-btn").forEach(n=>n.classList.remove("active")),document.querySelector('.toggle-btn[data-mode="hand"]').classList.add("active"),ne("hand-controls").style.display="block",ne("cursor-target").classList.remove("hidden"))}),ne("cancel-hand-btn").addEventListener("click",()=>{ne("hand-permission-modal").classList.add("hidden")}),ne("modal-close").addEventListener("click",io),ne("photo-modal").addEventListener("click",e=>{e.target.id==="photo-modal"&&io()}),document.addEventListener("keydown",e=>{e.key==="Escape"&&io()}),ne("clear-all-btn").addEventListener("click",async()=>{confirm("确定要清除所有数据吗？这将删除所有照片和场景状态，且不可恢复。")&&(await xu(),fn=[],await Ge.loadPhotos([]),ds(),ps())});const t=ne("left-panel");if("ontouchstart"in window){const e=ne("tips");e&&e.addEventListener("click",()=>{t.classList.toggle("expanded")})}}function xl(){if(requestAnimationFrame(xl),Ge.render(),Ge.currentSceneName==="starfield"){const i=performance.now()*1e-4;Ge.camera.position.x=Math.sin(i)*2,Ge.camera.position.y=Math.cos(i*.7)*1,Ge.camera.lookAt(0,0,0)}}Gg().catch(console.error);
//# sourceMappingURL=index-CGFoN-A2.js.map
