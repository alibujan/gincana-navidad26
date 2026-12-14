// Indicadores de interacción, NO detector de autoría por IA.
export function observarRespuesta(campo,{bloquearPegado=true,avisar=()=>{}}={}){
 let inicio=null,pegados=0,saltos=0,anterior=campo.value.length;
 campo.addEventListener('focus',()=>{inicio??=Date.now();});
 campo.addEventListener('paste',e=>{pegados++;if(bloquearPegado){e.preventDefault();avisar('Escribe la explicación con tus propias palabras.');}});
 campo.addEventListener('drop',e=>{if(bloquearPegado)e.preventDefault();});
 campo.addEventListener('input',()=>{inicio??=Date.now();if(campo.value.length-anterior>35)saltos++;anterior=campo.value.length;});
 return ()=>({segundos:inicio===null?0:Math.round((Date.now()-inicio)/1000),pegados,saltos});
}
