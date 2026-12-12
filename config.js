/* ChronoFlow • Central configuration. Firebase web keys are public identifiers, not secrets. */
export const CHRONOFLOW_CONFIG = {
 app:{name:'ChronoFlow',version:'1.0.0',defaultLanguage:'id-ID',defaultTimezone:'Asia/Jakarta'},
 firebase:{apiKey:'AIzaSyA5ZmQ-RvjNtgYEIf4aYji_DPVzmd3xBOg',authDomain:'chronoflow-b4296.firebaseapp.com',databaseURL:'https://chronoflow-b4296-default-rtdb.asia-southeast1.firebasedatabase.app/',projectId:'chronoflow-b4296',storageBucket:'chronoflow-b4296.firebasestorage.app',messagingSenderId:'303437554775',appId:'1:303437554775:web:193558e6499e35afe06f12'},
 backend:{url:'https://script.google.com/macros/s/AKfycbyZaB3ojsbLjkKLpymIyoL7hXrTLc8j3fOgxgAGjUdJEjjdYJjCnVWu3bzhW1I7CFuWgA/exec',timeout:20000,maxRetries:1},
 time:{synchronizationInterval:300000,displayFormat:'24h'},weather:{cacheDuration:600000,temperatureUnit:'celsius'},debug:{enabled:false}
};
export const C=CHRONOFLOW_CONFIG;
const SDK='https://www.gstatic.com/firebasejs/11.10.0/firebase-';
let init;
export function firebase(){return init ||= (async()=>{
 if(['apiKey','authDomain','databaseURL','projectId','appId'].some(k=>!C.firebase[k]||C.firebase[k].startsWith('YOUR_')))throw Error('Lengkapi Firebase di config.js terlebih dahulu.');
 const [a,u,d]=await Promise.all(['app','auth','database'].map(s=>import(SDK+s+'.js')));
 const app=a.getApps().length?a.getApp():a.initializeApp(C.firebase);
 return {a,u,d,app,auth:u.getAuth(app),db:d.getDatabase(app)};
 })().catch(e=>{init=null;throw e;});}
export const page=n=>new URL(n,location.href).href;
export const actionSettings=()=>({url:page('verify.html'),handleCodeInApp:false});
export const verified=u=>!!u?.emailVerified;
export function message(e){const m={'auth/invalid-credential':'Email atau password tidak sesuai.','auth/email-already-in-use':'Email sudah digunakan.','auth/weak-password':'Password terlalu lemah.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.','auth/popup-closed-by-user':'Login dibatalkan.','auth/network-request-failed':'Koneksi autentikasi gagal.','auth/requires-recent-login':'Masuk ulang sebelum tindakan sensitif.','auth/expired-action-code':'Tautan sudah kedaluwarsa.','auth/invalid-action-code':'Tautan tidak valid atau sudah digunakan.'};return m[e?.code]||e?.message||'Terjadi kesalahan.';}
export const backendConfigured=()=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(C.backend.url);
const pending=new Map();
export async function api(action,params={},options={}){
 if(!backendConfigured())throw Error('URL Apps Script /exec belum dikonfigurasi.');
 const key=JSON.stringify([action,params]); if(pending.has(key))return pending.get(key);
 const job=(async()=>{let token;if(action!=='health'){const {auth,u}=await firebase();if(!verified(auth.currentUser))throw Error('Verifikasi akun diperlukan.');token=await u.getIdToken(auth.currentUser);}
 for(let i=0;i<=C.backend.maxRetries;i++){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),C.backend.timeout);try{
 const res=await fetch(C.backend.url,{method:action==='health'?'GET':'POST',...(action==='health'?{}:{headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,params,token})}),redirect:'follow',credentials:'omit',signal:controller.signal,cache:'no-store'});
 const text=await res.text();let out;try{out=JSON.parse(text);}catch{throw Error('Respons bukan JSON. Periksa deployment /exec, akses publik, dan CORS.');}
 if(!res.ok||!out.ok){const err=Error(out.error?.message||`HTTP ${res.status}`);err.retryable=out.meta?.retryable===true;err.retryAfterMs=out.meta?.retryAfterMs;throw err;}return out;
 }catch(e){if(i===C.backend.maxRetries||!e.retryable||e.retryAfterMs>3000)throw e;await new Promise(r=>setTimeout(r,Math.max(500,e.retryAfterMs||0)*2**i));}finally{clearTimeout(timeout);}}})();pending.set(key,job);try{return await job;}finally{pending.delete(key);}}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uid=()=>crypto.randomUUID();
export function download(name,text,type='text/plain'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}

/* FIREBASE REALTIME DATABASE RULES — copy ONLY the JSON below into Firebase Console > Realtime Database > Rules, then Publish.
{
  "rules": {
    ".read": false,
    ".write": false,
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid && auth.token.email_verified === true",
        ".write": "auth != null && auth.uid === $uid && auth.token.email_verified === true",
        "worldClocks": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"country\", \"zone\", \"lat\", \"lon\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "country": {
              ".validate": "newData.isString() && newData.val().length <= 200"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "lat": {
              ".validate": "newData.isNumber() && newData.val() >= -90 && newData.val() <= 90"
            },
            "lon": {
              ".validate": "newData.isNumber() && newData.val() >= -180 && newData.val() <= 180"
            },
            "order": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "id": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            }
          }
        },
        "settings": {
          ".validate": "newData.hasChildren([\"zone\", \"city\", \"format\", \"unit\", \"dailyGoal\"])",
          "zone": {
            ".validate": "newData.isString() && newData.val().length <= 100"
          },
          "format": {
            ".validate": "newData.val() === '12h' || newData.val() === '24h'"
          },
          "unit": {
            ".validate": "newData.val() === 'celsius' || newData.val() === 'fahrenheit'"
          },
          "dailyGoal": {
            ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 1440"
          },
          "notifications": {
            ".validate": "newData.isBoolean()"
          },
          "clocksInitialized": {
            ".validate": "newData.isBoolean()"
          },
          "language": {
            ".validate": "newData.val() === 'id-ID' || newData.val() === 'en-US'"
          },
          "sound": {
            ".validate": "newData.val() === 'soft' || newData.val() === 'bright' || newData.val() === 'silent'"
          },
          "city": {
            ".validate": "newData.hasChildren([\"name\", \"country\", \"zone\", \"lat\", \"lon\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "country": {
              ".validate": "newData.isString() && newData.val().length <= 200"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "lat": {
              ".validate": "newData.isNumber() && newData.val() >= -90 && newData.val() <= 90"
            },
            "lon": {
              ".validate": "newData.isNumber() && newData.val() >= -180 && newData.val() <= 180"
            },
            "order": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "id": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            }
          }
        },
        "profile": {
          ".validate": "newData.hasChildren([\"displayName\"])",
          "displayName": {
            ".validate": "newData.isString() && newData.val().length <= 80"
          },
          "photoURL": {
            ".validate": "newData.isString() && newData.val().length <= 2048"
          }
        },
        "timers": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"total\", \"remaining\", \"running\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "total": {
              ".validate": "newData.isNumber() && newData.val() > 0 && newData.val() <= 360000000"
            },
            "remaining": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "running": {
              ".validate": "newData.isBoolean()"
            },
            "end": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "completedAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "kind": {
              ".validate": "newData.isString() && newData.val().length <= 20"
            },
            "auto": {
              ".validate": "newData.isBoolean()"
            }
          }
        },
        "focusTimers": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"total\", \"remaining\", \"running\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "total": {
              ".validate": "newData.isNumber() && newData.val() > 0 && newData.val() <= 360000000"
            },
            "remaining": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "running": {
              ".validate": "newData.isBoolean()"
            },
            "end": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "completedAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "kind": {
              ".validate": "newData.isString() && newData.val().length <= 20"
            },
            "auto": {
              ".validate": "newData.isBoolean()"
            }
          }
        },
        "stopwatchSessions": {
          "$id": {
            ".validate": "newData.hasChildren([\"elapsed\", \"running\"])",
            "elapsed": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "running": {
              ".validate": "newData.isBoolean()"
            },
            "start": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "alarms": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"time\", \"zone\", \"enabled\", \"next\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "time": {
              ".validate": "newData.isString() && newData.val().length <= 5"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "enabled": {
              ".validate": "newData.isBoolean()"
            },
            "next": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "repeat": {
              ".validate": "newData.isString() && newData.val().length <= 15"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "last": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "countdownEvents": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"target\", \"category\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "target": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "focusSessions": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"duration\", \"createdAt\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "duration": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "calendarEvents": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"start\", \"end\"]) && newData.child(\"end\").val() > newData.child(\"start\").val()",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "start": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "end": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "repeat": {
              ".validate": "newData.isString() && newData.val().length <= 15"
            },
            "allDay": {
              ".validate": "newData.isBoolean()"
            },
            "reminder": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "actual": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "done": {
              ".validate": "newData.isBoolean()"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "timeBlocks": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"start\", \"end\"]) && newData.child(\"end\").val() > newData.child(\"start\").val()",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "start": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "end": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "repeat": {
              ".validate": "newData.isString() && newData.val().length <= 15"
            },
            "allDay": {
              ".validate": "newData.isBoolean()"
            },
            "reminder": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "actual": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "done": {
              ".validate": "newData.isBoolean()"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "meetings": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"start\", \"end\"]) && newData.child(\"end\").val() > newData.child(\"start\").val()",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "start": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "end": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "zone": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "repeat": {
              ".validate": "newData.isString() && newData.val().length <= 15"
            },
            "allDay": {
              ".validate": "newData.isBoolean()"
            },
            "reminder": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "actual": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "done": {
              ".validate": "newData.isBoolean()"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "tasks": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"status\", \"category\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "priority": {
              ".validate": "newData.isString() && newData.val().length <= 20"
            },
            "status": {
              ".validate": "newData.val() === 'To Do' || newData.val() === 'In Progress' || newData.val() === 'Completed'"
            },
            "due": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "completedAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "estimated": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "actual": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "subtasks": {
              ".validate": "newData.isString() && newData.val().length <= 2000"
            },
            "repeat": {
              ".validate": "newData.isString() && newData.val().length <= 15"
            }
          }
        },
        "activityLogs": {
          "$id": {
            ".validate": "newData.hasChildren([\"name\", \"category\", \"running\", \"elapsed\", \"createdAt\"])",
            "name": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "category": {
              ".validate": "newData.isString() && newData.val().length <= 160"
            },
            "running": {
              ".validate": "newData.isBoolean()"
            },
            "paused": {
              ".validate": "newData.isBoolean()"
            },
            "elapsed": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "duration": {
              ".validate": "newData.isNumber() && newData.val() >= 0"
            },
            "start": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "notifications": {
          "$id": {
            ".validate": "newData.hasChildren([\"text\", \"type\", \"read\", \"createdAt\"])",
            "text": {
              ".validate": "newData.isString() && newData.val().length <= 500"
            },
            "type": {
              ".validate": "newData.isString() && newData.val().length <= 30"
            },
            "read": {
              ".validate": "newData.isBoolean()"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "conversions": {
          "$id": {
            ".validate": "newData.hasChildren([\"source\", \"dest\", \"datetime\", \"lines\"])",
            "source": {
              ".validate": "newData.isString() && newData.val().length <= 100"
            },
            "datetime": {
              ".validate": "newData.isString() && newData.val().length <= 30"
            },
            "createdAt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9007199254740991"
            }
          }
        },
        "diagnostics": {
          "$id": {
            ".validate": "newData.hasChildren([\"value\"])",
            "value": {
              ".validate": "newData.val() === 1"
            }
          }
        },
        "$other": {
          ".validate": false
        }
      }
    }
  }
}
*/

/* SETUP GUIDE / CHRONOFLOW
1. Firebase Console (https://console.firebase.google.com/): create a project and Web App.
   Copy web app config into C.firebase; databaseURL comes from Realtime Database.
   Authentication > Sign-in method: enable Email/Password and Google, select support email.
   Authentication > Settings > Authorized domains: add localhost and your deployment domain.
   Realtime Database > Create Database > locked mode; paste JSON rules from this file.
   Authentication > Templates: edit verification and password reset templates; set custom
   action URL to https://YOUR-HOST/verify.html. Keep continue URL on the same authorized host.
2. Apps Script (https://script.google.com/): create new project, paste code.gs.
   Project Settings > Script properties: FIREBASE_API_KEY = Firebase web apiKey;
   FIREBASE_PROJECT_ID = projectId. Optional OPEN_METEO_API_KEY for commercial service.
   Deploy > New deployment > Web app > Execute as Me > Who has access Anyone.
   Authorize UrlFetchApp, copy the URL ending /exec into C.backend.url.
   Open /exec in browser: expected JSON ok:true, configured:true. This is a gateway
   reachability check, NOT a provider check. After code edits use Manage deployments > Edit > New version.
3. Place index.html, main.html, verify.html, config.js in one local folder; open with VS Code
   Live Server or local HTTP server. Do not use file:// because ES module imports need HTTP.
   Open index.html, register, verify email, log in. In Settings test DB and real provider diagnostics.
   Deploy only the four frontend files to static hosting (not code.gs). No build required;
   compiled Tailwind utilities and custom CSS are embedded in HTML.
4. Troubleshooting: /exec HTML instead of JSON = deployment or permission issue;
   CORS/network error = browser or Apps Script redirect accessibility issue, inspect Network tab.
   Do not use no-cors. Firebase permission_denied = check rules, UID, token email_verified
   and databaseURL. For action codes, check Firebase template handler and authorized domains.
   auth/unauthorized-domain = add exact domain. If login persists but verified state stale,
   use verify.html check button, reload, and fresh ID token.
5. Open-Meteo free endpoint is non-commercial, attribution required; paid service for commercial.
   Weather/AQI are model estimates, not observations. Time provider fallback is labeled;
   accuracy depends on network RTT and browser/OS suspension. Alarms cannot guarantee
   background or closed browser delivery. Production validation still requires live deployment,
   cross-account rules tests, browser UX/accessibility, latency, quota, and load testing.
*/
