// Convert native packets into a deliberately small, transient stream.
// Do not expose the other contents of a Metrics message to the client.
export function createReader(decode){
 let last=-Infinity,valid=false;
 return {
  validate(code){valid=code===0;return valid},
  read(buffer,ts){
   if(!valid)return [];
   const list=decode(buffer)?.face?.blinking??[];
   const out=[];
   for(const item of list){
    const us=Number(item.timestamp)||Number(ts);
    if(!Number.isFinite(us)||us<=0||us<=last)continue;
    last=us;
    if(!item.stable){out.push({type:'weak'});continue}
    out.push({type:'eye',closed:Boolean(item.detected),ms:us/1000});
   }
   return out;
  }
 }
}
