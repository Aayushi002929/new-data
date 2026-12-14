import { google } from 'googleapis';
import { getDemoData, validateData } from '../../../lib/data';

export const dynamic = 'force-dynamic';
const ranges = { Products: 'Products!A:F', Sales: 'Sales!A:G', Inventory: 'Inventory!A:E', Stores: 'Stores!A:D', Suppliers: 'Suppliers!A:D' };
function rowsToObjects(values=[]){if(values.length<2)return[];const keys=values[0].map(x=>String(x).trim());return values.slice(1).filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]??''])));}
async function getLiveData(){
  const email=process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key=process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,'\n'), id=process.env.GOOGLE_SHEET_ID;
  if(!email||!key||!id)throw new Error('Google Sheets credentials are incomplete.');
  const auth=new google.auth.JWT({email, key, scopes:['https://www.googleapis.com/auth/spreadsheets.readonly']});
  const sheets=google.sheets({version:'v4',auth});
  const result=await Promise.all(Object.entries(ranges).map(async([name,range])=>{const response=await sheets.spreadsheets.values.get({spreadsheetId:id,range});return[name,rowsToObjects(response.data.values)];}));
  return Object.fromEntries(result);
}
export async function GET(request){
  const requested=new URL(request.url).searchParams.get('mode');
  const mode=requested==='live'||(!requested&&process.env.DATA_SOURCE==='live')?'live':'demo';
  try{const data=mode==='live'?await getLiveData():getDemoData();return Response.json({mode,data,counts:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.length])),warnings:validateData(data),refreshedAt:new Date().toISOString()});}
  catch(error){return Response.json({mode:'demo',fallback:true,error:error.message,data:getDemoData(),counts:Object.fromEntries(Object.entries(getDemoData()).map(([k,v])=>[k,v.length])),warnings:validateData(getDemoData()),refreshedAt:new Date().toISOString()},{status:200});}
}
