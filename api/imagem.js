export const config={runtime:"edge"};
export default async function handler(req){
  const {prompt}=await req.json().catch(()=>({}));
  const tema=String(prompt||"Nossa Senhora Aparecida, arte digital").slice(0,500);
  const url="https://image.pollinations.ai/prompt/"+encodeURIComponent(tema+", alta qualidade, detalhado")+"?width=1024&height=1024&nologo=true&model=flux";
  return Response.json({modelo:"meta-imagine",imagem:url,prompt:tema});
}
