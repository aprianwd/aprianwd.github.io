"use strict";
const CloudPortfolio=(()=>{
  const base="https://pbcdvpbimlpboishxaum.supabase.co";
  const key="sb_publishable_cnKvXlSsGTMygqJA16MDvQ_IMefvCG8";
  const bucket="portfolio-assets";
  let session=null,refreshing=null;
  const types={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","application/pdf":"pdf"};
  async function request(path,{method="GET",body,token,headers={}}={}){
    const h={apikey:key,...headers};
    if(token)h.Authorization="Bearer "+token;
    if(body!==undefined && !(body instanceof FormData) && !(body instanceof Blob)){h["Content-Type"]="application/json";body=JSON.stringify(body)}
    const response=await fetch(base+path,{method,headers:h,body,cache:"no-store"});
    let data=null;const raw=await response.text();
    if(raw){try{data=JSON.parse(raw)}catch{data=raw}}
    if(!response.ok){const err=new Error((data&&typeof data==="object"&&(data.msg||data.message||data.error_description||data.error))||"Request failed ("+response.status+")");err.status=response.status;throw err}
    return data;
  }
  function setSession(data){if(!data?.access_token||!data?.refresh_token)throw new Error("Authentication did not return a valid session.");session={access:data.access_token,refresh:data.refresh_token,expires:Date.now()+Number(data.expires_in||3600)*1000,user:data.user||session?.user};return session.user}
  async function signIn(email,password){return setSession(await request("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}}))}
  async function token(){if(!session)throw new Error("Please sign in again.");if(session.expires>Date.now()+60000)return session.access;if(!refreshing){refreshing=request("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:session.refresh}}).then(data=>{setSession(data);return session.access}).catch(e=>{session=null;throw e}).finally(()=>refreshing=null)}return refreshing}
  async function signOut(){try{if(session)await request("/auth/v1/logout?scope=local",{method:"POST",token:await token()})}finally{session=null}}
  async function read(){const rows=await request("/rest/v1/portfolio?id=eq.1&select=id,content");if(!Array.isArray(rows)||rows.length!==1)throw new Error("Portfolio row not found. Check the table, grants and RLS read policy.");return rows[0].content}
  async function save(content){const rows=await request("/rest/v1/portfolio?id=eq.1&select=id,content",{method:"PATCH",token:await token(),headers:{Prefer:"return=representation"},body:{content}});if(!Array.isArray(rows)||rows.length!==1)throw new Error("Save denied. Check that this account matches your admin UID in the RLS policy.");return rows[0].content}
  function isAsset(f){return !!(f&&typeof f==="object"&&typeof f.path==="string"&&/^uploads\/[a-z0-9-]+\.(png|jpg|webp|pdf)$/.test(f.path))}
  function assetURL(file,download=false){if(!isAsset(file))throw new Error("Invalid portfolio asset.");let u=base+"/storage/v1/object/public/"+bucket+"/"+file.path.split("/").map(encodeURIComponent).join("/");if(download)u+="?download="+encodeURIComponent(file.name||"portfolio-file");return u}
  function validateFile(file){if(!types[file.type])throw new Error("Only PNG, JPG, WebP and PDF files are supported: "+file.name);if(file.size>20*1024*1024)throw new Error("File exceeds 20 MB: "+file.name)}
  async function upload(file){validateFile(file);const path="uploads/"+crypto.randomUUID()+"."+types[file.type];let form=new FormData();form.append("cacheControl","3600");form.append("",file);await request("/storage/v1/object/"+bucket+"/"+path,{method:"POST",token:await token(),headers:{"x-upsert":"false"},body:form});return {path,name:file.name,type:file.type,size:file.size}}
  async function prepare(value,progress){let list=[];function collect(x){if(x instanceof File)list.push(x);else if(Array.isArray(x))x.forEach(collect);else if(x&&typeof x==="object")Object.values(x).forEach(collect)}collect(value);list.forEach(validateFile);const mapped=new Map();let done=0;for(const file of list){if(mapped.has(file))continue;progress?.(++done,list.length,file.name);mapped.set(file,await upload(file))}function walk(x){if(x instanceof File)return mapped.get(x);if(Array.isArray(x))return x.map(walk);if(x&&typeof x==="object")return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,walk(v)]));return x}return walk(value)}
  return {read,save,signIn,signOut,prepare,isAsset,assetURL,validateFile,isSignedIn:()=>!!session};
})();
