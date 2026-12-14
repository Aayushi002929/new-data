export const dynamic='force-dynamic';
export async function GET(){return Response.json({ok:true,refreshedAt:new Date().toISOString(),message:'Data refresh requested. The data route reads the latest sheet values on every request.'});}
