const categories = ['Beverages','Snacks','Personal Care','Home Essentials','Packaged Foods','Dairy','Household','Stationery'];
const suppliers = Array.from({length:15},(_,i)=>({supplier_id:`SUP-${String(i+1).padStart(3,'0')}`,supplier_name:['Northstar Wholesale','BluePeak Distributors','Evergreen Supply','Metroline Trading','Cedar & Co.'][i%5]+(i>4?` ${Math.floor(i/5)+1}`:''),lead_time_days:[3,5,7,9,12,14,4,6,10,8,11,2,13,5,7][i],supplier_location:['Mumbai','Delhi','Pune','Bengaluru','Ahmedabad'][i%5]}));
const stores=Array.from({length:10},(_,i)=>({store_id:`ST-${String(i+1).padStart(2,'0')}`,store_name:['Indiranagar','Koramangala','Whitefield','Connaught Place','Powai','Banjara Hills','Anna Nagar','Salt Lake','Viman Nagar','Civil Lines'][i],city:['Bengaluru','Bengaluru','Bengaluru','Delhi','Mumbai','Hyderabad','Chennai','Kolkata','Pune','Jaipur'][i],region:['South','South','South','North','West','South','South','East','West','North'][i]}));
const products=Array.from({length:100},(_,i)=>{const cat=categories[i%categories.length],cost=45+(i*37%710);return{product_id:`P-${String(i+1).padStart(3,'0')}`,product_name:`${['Essential','Select','Daily','Premium','Classic'][i%5]} ${cat.split(' ')[0]} ${String(i+1).padStart(2,'0')}`,category:cat,cost_price:cost,selling_price:Math.round(cost*(1.28+(i%6)*.085)),supplier_id:suppliers[i%15].supplier_id,demand:[12,9,6,4,2,1.5,5,3,1,8][i%10]};});
const hash=(n)=>Math.abs(Math.sin(n*12.9898+78.233)*43758.5453)%1;
function makeSales(){const list=[],end=new Date('2026-12-14T12:00:00Z');for(let i=0;i<10000;i++){const p=products[(i*17+Math.floor(hash(i)*100))%100],store=stores[(i*7+Math.floor(hash(i+2)*10))%10],days=Math.floor(hash(i+4)*365),date=new Date(end);date.setUTCDate(date.getUTCDate()-days);const seasonal=(date.getUTCMonth()===9||date.getUTCMonth()===10)?1.35:1;const qty=Math.max(1,Math.round((p.demand*(.35+hash(i+3)*1.5)*seasonal)/4));const discount=hash(i+5)>.83?.1:0;list.push({order_id:`ORD-${String(i+1).padStart(5,'0')}`,order_date:date.toISOString().slice(0,10),product_id:p.product_id,store_id:store.store_id,quantity_sold:qty,revenue:Math.round(qty*p.selling_price*(1-discount)),discount});}return list;}
const sales=makeSales();
const lineSales=new Map();sales.forEach(row=>{const key=`${row.product_id}|${row.store_id}`;lineSales.set(key,(lineSales.get(key)||0)+row.quantity_sold);});
const inventory=products.flatMap((p,i)=>stores.map((s,j)=>{const velocity=(lineSales.get(`${p.product_id}|${s.store_id}`)||0)/365;const lead=suppliers[i%15].lead_time_days;const point=Math.ceil(velocity*lead+Math.ceil(velocity*5));const target=Math.max(point+4,Math.ceil(velocity*(lead+14)+Math.ceil(velocity*5)));const group=(i*10+j)%10;const stock=group<2?Math.max(0,point-1):group<4?point:group<6?point+2:group===6?target-1:i%19===0?Math.ceil(velocity*110):p.demand<=3?35:target+Math.max(1,Math.ceil(velocity*10));return{product_id:p.product_id,store_id:s.store_id,available_stock:stock,reorder_level:point,last_updated:'2026-12-14'};}));
const rows={Products:products,Sales:sales,Inventory:inventory,Stores:stores,Suppliers:suppliers};
export function getDemoData(){return rows;}
export function validateData(d){
 const warnings=[];
 const required={Products:['product_id','product_name','category','cost_price','selling_price','supplier_id'],Sales:['order_id','order_date','product_id','store_id','quantity_sold','revenue','discount'],Inventory:['product_id','store_id','available_stock','reorder_level','last_updated'],Stores:['store_id','store_name','city','region'],Suppliers:['supplier_id','supplier_name','lead_time_days','supplier_location']};
 for(const name of Object.keys(required)){
  const list=d[name]||[];if(!list.length){warnings.push(`${name}: no rows loaded`);continue;}
  const missingHeaders=required[name].filter(k=>!(k in (list[0]||{})));if(missingHeaders.length)warnings.push(`${name}: missing columns ${missingHeaders.join(', ')}`);
  if(list.some(r=>required[name].some(k=>r[k]==null||r[k]==='')))warnings.push(`${name}: missing required values found`);
  const idKey={Products:'product_id',Sales:'order_id',Inventory:null,Stores:'store_id',Suppliers:'supplier_id'}[name];
  if(idKey){const ids=list.map(r=>r[idKey]);if(new Set(ids).size<ids.length)warnings.push(`${name}: duplicate ${idKey} values found`);}
 }
 const badNumber=(list,keys)=>list.some(r=>keys.some(k=>!Number.isFinite(Number(r[k]))||Number(r[k])<0));
 if(badNumber(d.Products||[],['cost_price','selling_price']))warnings.push('Products: invalid or negative price values found');
 if(badNumber(d.Sales||[],['quantity_sold','revenue','discount']))warnings.push('Sales: invalid or negative numeric values found');
 if(badNumber(d.Inventory||[],['available_stock','reorder_level']))warnings.push('Inventory: invalid or negative stock values found');
 if(badNumber(d.Suppliers||[],['lead_time_days']))warnings.push('Suppliers: invalid lead time values found');
 const productIds=new Set((d.Products||[]).map(r=>r.product_id)),storeIds=new Set((d.Stores||[]).map(r=>r.store_id)),supplierIds=new Set((d.Suppliers||[]).map(r=>r.supplier_id));
 if((d.Sales||[]).some(r=>!productIds.has(r.product_id)||!storeIds.has(r.store_id)))warnings.push('Sales: product or store references do not match loaded IDs');
 if((d.Inventory||[]).some(r=>!productIds.has(r.product_id)||!storeIds.has(r.store_id)))warnings.push('Inventory: product or store references do not match loaded IDs');
 if((d.Products||[]).some(r=>!supplierIds.has(r.supplier_id)))warnings.push('Products: supplier references do not match loaded IDs');
 if((d.Sales||[]).some(r=>Number.isNaN(Date.parse(r.order_date))))warnings.push('Sales: invalid order dates found');
 return [...new Set(warnings)];
}
export function money(n){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0)}
export {categories};
