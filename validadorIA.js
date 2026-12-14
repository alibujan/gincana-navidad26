// Motor reutilizable de similitud semántica. No verifica lógica formal.
let modelo;
const cache = new Map();
async function motor() {
  if (!modelo) modelo = import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2').then(({pipeline,env})=>{
    env.allowLocalModels=false;
    return pipeline('feature-extraction','Xenova/paraphrase-multilingual-MiniLM-L12-v2',{dtype:'q8',device:'wasm'});
  }).catch(e=>{modelo=null;throw e;});
  return modelo;
}
export async function prepararValidador(){await motor();}
async function vector(texto){const m=await motor();return Array.from((await m(texto,{pooling:'mean',normalize:true})).data);}
function cos(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
async function referencia(t){if(!cache.has(t))cache.set(t,await vector(t));return cache.get(t);}
export async function validarRespuesta(texto, conceptos){
  if(!texto.trim())return {correcta:false,detalles:[]};
  const partes=[texto,...texto.split(/[.;\n]+/).map(x=>x.trim()).filter(x=>x.length>12)];
  const vectores=[];for(const p of new Set(partes))vectores.push(await vector(p));
  const detalles=[];
  for(const c of conceptos){
    const positivos=[];for(const t of c.ejemplos)positivos.push(await referencia(t));
    const negativos=[];for(const t of c.contrarios||[])negativos.push(await referencia(t));
    const puntuacion=Math.max(...vectores.flatMap(v=>positivos.map(p=>cos(v,p))));
    const contrario=negativos.length?Math.max(...vectores.flatMap(v=>negativos.map(p=>cos(v,p)))):-1;
    detalles.push({id:c.id,puntuacion,contrario,correcta:puntuacion>=(c.umbral??0.65)&&puntuacion>contrario+(c.margen??0.02)});
  }
  return {correcta:detalles.every(d=>d.correcta),detalles};
}
