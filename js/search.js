/* Linear and Binary Search with traces. */
globalThis.Search=(()=>{
const norm=v=>String(v).toLowerCase().trim();
function linear(data,field,q,exact=false){const t=[];let comparisons=0;const found=[];q=norm(q);
 data.forEach((s,i)=>{comparisons++;const v=norm(s[field]);const hit=exact?v===q:v.includes(q);t.push({index:i,value:s[field],hit});if(hit)found.push(s)});
 return{found,comparisons,trace:t}}
/* Binary search needs data sorted by `field` ascending; caller sorts first (we verify). */
function isSorted(data,field){for(let i=1;i<data.length;i++)if(norm(data[i-1][field])>norm(data[i][field]))return false;return true}
function binary(sortedData,field,q){if(!isSorted(sortedData,field))throw new Error('Binary Search requires data sorted by '+field);
 q=norm(q);let low=0,high=sortedData.length-1,comparisons=0;const trace=[];
 while(low<=high){const mid=(low+high)>>1;const v=norm(sortedData[mid][field]);comparisons++;trace.push({low,high,mid,value:sortedData[mid][field]});
  if(v===q)return{found:sortedData[mid],index:mid,comparisons,trace};
  if(v<q)low=mid+1;else high=mid-1}
 return{found:null,index:-1,comparisons,trace}}
return{linear,binary,isSorted};
})();
