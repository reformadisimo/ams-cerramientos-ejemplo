import { createSign } from "node:crypto";
import { sql } from "@/lib/db";

const PROPERTY = "560165616"; // www.amscerramientos.es
const URLS = ["/ventanas-ayuda-madrid", "/ventanas-ayuda-madrid-b"];
type GaRow = Record<string, string | number>;
type Metric = { metricName: string; information: Record<string, unknown>[] };
const n = (v: unknown): number => Number.isFinite(Number(v)) ? Number(v) : 0;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
const field = (f: Record<string, unknown>, k: string) => Object.entries(f).find(([key]) => norm(key) === k)?.[1];
const iso = (s: string) => s.slice(0,4)+"-"+s.slice(4,6)+"-"+s.slice(6,8);
const today = () => new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Madrid"});
const base64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");
let auth: {token:string; expires:number}|null = null;
export const gaConfigured = () => Boolean(process.env.GOOGLE_SA_JSON?.trim());
export const clarityConfigured = () => Boolean(process.env.CLARITY_API_TOKEN?.trim());
async function gaToken() {
  if (auth && auth.expires>Date.now()+60000) return auth.token;
  const raw = process.env.GOOGLE_SA_JSON;
  if (!raw) throw new Error("GA4 sin credencial");
  const key = JSON.parse(raw) as {client_email:string;private_key:string};
  if (!key.client_email || !key.private_key) throw new Error("GA4 credencial inválida");
  const iat = Math.floor(Date.now()/1000);
  const claim = base64url(JSON.stringify({alg:"RS256",typ:"JWT"}))+"."+base64url(JSON.stringify({iss:key.client_email,scope:"https://www.googleapis.com/auth/analytics.readonly",aud:"https://oauth2.googleapis.com/token",iat,exp:iat+3600}));
  const assertion = claim+"."+base64url(createSign("RSA-SHA256").update(claim).sign(key.private_key));
  const r = await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion}),cache:"no-store",signal:AbortSignal.timeout(7000)});
  if(!r.ok) throw new Error("GA4 autenticación "+r.status);
  const j = await r.json() as {access_token?:string;expires_in?:number};
  if(!j.access_token) throw new Error("GA4 no devolvió acceso");
  auth={token:j.access_token,expires:Date.now()+(j.expires_in??3600)*1000};return auth.token;
}
async function gaReport(desde:string,hasta:string,dimensions:string[],metrics:string[],dimensionFilter?:unknown):Promise<GaRow[]> {
  const token=await gaToken();
  const r=await fetch("https://analyticsdata.googleapis.com/v1beta/properties/"+PROPERTY+":runReport",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({dateRanges:[{startDate:desde,endDate:hasta}],dimensions:dimensions.map(name=>({name})),metrics:metrics.map(name=>({name})),...(dimensionFilter?{dimensionFilter}:{}),limit:20000}),signal:AbortSignal.timeout(8000),cache:"no-store"});
  if(!r.ok)throw new Error("GA4 informe "+r.status);
  const j=await r.json() as {rows?:{dimensionValues:{value:string}[];metricValues:{value:string}[]}[]};
  return (j.rows??[]).map(row=>Object.fromEntries([...dimensions.map((d,i)=>[d,row.dimensionValues[i]?.value??""]),...metrics.map((m,i)=>[m,n(row.metricValues[i]?.value)])]));
}
const dayRow=(f:GaRow)=>({dia:iso(String(f.date)),sesiones:n(f.sessions),usuarios:n(f.totalUsers),interes:n(f.engagedSessions),clave:n(f.keyEvents)});
let seriesCache:{key:string;until:number;value:{ga:ReturnType<typeof dayRow>[] & {canal?:string}[]; gaTotal:ReturnType<typeof dayRow>[]}}|null=null;
export async function gaSeries(desde:string,hasta:string) {
  const key=desde+":"+hasta;
  if(seriesCache?.key===key&&seriesCache.until>Date.now())return seriesCache.value;
  const ms=["sessions","totalUsers","engagedSessions","keyEvents"];
  const [canales,total]=await Promise.all([gaReport(desde,hasta,["date","sessionDefaultChannelGroup"],ms),gaReport(desde,hasta,["date"],ms)]);
  const value={ga:canales.map(f=>({...dayRow(f),canal:String(f.sessionDefaultChannelGroup)})),gaTotal:total.map(dayRow)};
  seriesCache={key,until:Date.now()+300000,value};return value;
}
export async function gaDetalle(desde:string,hasta:string) {
  const ms=["sessions","engagedSessions","keyEvents","userEngagementDuration"];
  const dims=["deviceCategory","region","newVsReturning","landingPage"];
  const [dispositivo,zona,tipo,paginas]=await Promise.all(dims.map(d=>gaReport(desde,hasta,[d],ms)));
  const fila=(f:GaRow,k:string)=>({clave:String(f[k]??"(sin dato)"),sesiones:n(f.sessions),interes:n(f.engagedSessions),eventos:n(f.keyEvents),segundos:n(f.userEngagementDuration)});
  const p=paginas.map(f=>fila(f,"landingPage")).filter(f=>f.clave.startsWith("/")&&!/^\/(mesa|crm|api)([/-]|$)/.test(f.clave)).sort((a,b)=>b.sesiones-a.sesiones);
  const entradas=p.map(f=>({pagina:f.clave,sesiones:f.sesiones,interes_pct:f.sesiones?Math.round(100*f.interes/f.sesiones):0,clave:f.eventos}));
  const renove=await gaReport(desde,hasta,["landingPage","eventName"],["eventCount"],{andGroup:{expressions:[{filter:{fieldName:"landingPage",inListFilter:{values:URLS}}},{filter:{fieldName:"eventName",inListFilter:{values:["solicitud_recibida","click_whatsapp","click_call"]}}}]}}).catch(()=>null);
  const contactos=renove?Object.fromEntries(URLS.map(u=>[u,renove.filter(f=>f.landingPage===u&&f.eventName==="solicitud_recibida").reduce((a,f)=>a+n(f.eventCount),0)])):null;
  return {entradas,rebote:{dispositivo:dispositivo.map(f=>fila(f,"deviceCategory")),zona:zona.map(f=>fila(f,"region")),tipo:tipo.map(f=>fila(f,"newVsReturning")),paginas:p},contactos};
}

let tableReady=false;
async function ensureTable(){
  if(tableReady)return;
  await sql()`CREATE TABLE IF NOT EXISTS ams_clarity_dia (dia DATE NOT NULL, dimension TEXT NOT NULL, datos JSONB, intento TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY(dia,dimension))`;
  tableReady=true;
}
// Una exportación por dimensión y día; el intento persistente evita agotar cuota con recargas.
export async function importarClarity() {
  if(!clarityConfigured())return false;
  await ensureTable();
  const q=sql(), dia=today();
  const dims=[["pagina","URL"],["dispositivo","Device"]] as const;
  await Promise.all(dims.map(async ([key,dim])=>{
    const lock=await q`INSERT INTO ams_clarity_dia(dia,dimension,datos) VALUES(${dia}::date,${key},NULL)
      ON CONFLICT(dia,dimension) DO UPDATE SET intento=now() WHERE ams_clarity_dia.datos IS NULL AND ams_clarity_dia.intento<now()-interval '2 hours' RETURNING dimension`;
    if(!lock.length)return;
    try{
      const r=await fetch("https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=1&dimension1="+dim,{headers:{Authorization:"Bearer "+process.env.CLARITY_API_TOKEN,"Content-Type":"application/json"},signal:AbortSignal.timeout(9000),cache:"no-store"});
      if(!r.ok){console.error("[AMS Clarity] API",r.status);return;}
      const j=await r.json() as Metric[];
      if(!Array.isArray(j))return;
      // Guardar solo métricas agregadas; eliminar query strings de URLs y no conservar identificadores ni datos de sesión.
      const clean=j.filter(m=>["traffic","scrolldepth","engagementtime","deadclickcount","rageclickcount","quickbackclick","excessivescroll"].includes(norm(m.metricName))).map(m=>({metricName:m.metricName,information:(m.information??[]).map(f=>{
        const o:Record<string,unknown>={};
        for(const [k,v] of Object.entries(f)){
          const nk=norm(k);
          if(nk==="url"){try{o.URL=new URL(String(v)).pathname;}catch{o.URL=String(v).split("?")[0].split("#")[0];}}
          else if(nk==="device"||["totalsessioncount","sessionscount","sessionswithmetricpercentage","averagescrolldepth","activetime"].includes(nk))o[k]=v;
        }return o;
      })}));
      await q`UPDATE ams_clarity_dia SET datos=${JSON.stringify(clean)}::jsonb WHERE dia=${dia}::date AND dimension=${key}`;
    }catch(e){console.error("[AMS Clarity] descarga fallida");}
  }));
  return true;
}
type Acc={clave:string;sesiones:number;issues:Record<string,{num:number;den:number}>;scroll:{sum:number;count:number};activo:{sum:number;count:number}};
export function aggregateClarity(rows:{dia:unknown;dimension:unknown;datos:unknown}[]){
  const groups:Record<string,Map<string,Acc>>={pagina:new Map(),dispositivo:new Map()};
  const days=new Set<string>();
  for(const r of rows){
    const dim=String(r.dimension), group=groups[dim];if(!group||!Array.isArray(r.datos))continue;
    days.add(String(r.dia));
    for(const m of r.datos as Metric[]){
      const k=norm(m.metricName);
      for(const f of m.information??[]){
        const key=String(field(f,dim==="pagina"?"url":"device")??"");
        if(!key||/^\/(mesa|crm|api)([/-]|$)/.test(key))continue;
        let a=group.get(key);if(!a){a={clave:key,sesiones:0,issues:{},scroll:{sum:0,count:0},activo:{sum:0,count:0}};group.set(key,a);}
        if(k==="traffic")a.sesiones+=n(field(f,"totalsessioncount"));
        const issue=({rageclickcount:"rabia",deadclickcount:"muertos",quickbackclick:"vuelven",excessivescroll:"vaiven"} as Record<string,string>)[k];
        if(issue){const d=n(field(f,"sessionscount")),pct=field(f,"sessionswithmetricpercentage");if(d&&pct!=null){const i=a.issues[issue]??={num:0,den:0};i.num+=d*n(pct)/100;i.den+=d;}}
        const metric=k==="scrolldepth"?a.scroll:k==="engagementtime"?a.activo:null;
        if(metric){const value=field(f,k==="scrolldepth"?"averagescrolldepth":"activetime");if(value!=null&&value!==""&&Number.isFinite(Number(value))){metric.sum+=n(value);metric.count++;}}
      }
    }
  }
  const pct=(a:Acc,k:string)=>a.issues[k]?.den?Math.round(1000*a.issues[k].num/a.issues[k].den)/10:null;
  const mean=(a:{sum:number;count:number})=>a.count?Math.round(a.sum/a.count):null;
  const out=(m:Map<string,Acc>)=>Array.from(m.values()).filter(a=>a.sesiones>0||a.scroll.count||a.activo.count).map(a=>({clave:a.clave,sesiones:a.sesiones,rabia_pct:pct(a,"rabia"),muertos_pct:pct(a,"muertos"),vuelven_pct:pct(a,"vuelven"),vaiven_pct:pct(a,"vaiven"),scroll:mean(a.scroll),activo:mean(a.activo)})).sort((a,b)=>b.sesiones-a.sesiones);
  return {dias:days.size,desde:Array.from(days).sort()[0]??null,paginas:out(groups.pagina),dispositivos:out(groups.dispositivo)};
}
export async function clarityDetalle(desde:string,hasta:string){
  if(!clarityConfigured())return null;
  await ensureTable();
  if(hasta>=today())await importarClarity();
  const rows=await sql()`SELECT to_char(dia,'YYYY-MM-DD') AS dia,dimension,datos FROM ams_clarity_dia WHERE dia BETWEEN ${desde}::date AND ${hasta}::date AND datos IS NOT NULL`;
  return aggregateClarity(rows as {dia:unknown;dimension:unknown;datos:unknown}[]);
}
