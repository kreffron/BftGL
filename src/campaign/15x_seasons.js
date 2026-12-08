/* ---------------- the seasons on the campaign map ----------------
Winter whitens the land (more in the north) and freezes the lakes and rivers; autumn turns the woods to rust and gold;
spring greens a little. Built once per season from the region map, where the ocean is told apart from inland water by
filling outward from the open Atlantic. */
const seasonCv={};let oceanMask=null;
function buildOcean(){const W=provData.width,H=provData.height,d=provData.data,m=new Uint8Array(W*H),q=new Int32Array(W*H);let qh=0,qt=0;
 const water=i=>d[i*4]===255;const seed=i=>{if(water(i)&&!m[i]){m[i]=1;q[qt++]=i}};
 for(let x=W-1;x>=W*.7;x-=3)seed((H-1)*W+x);for(let y=H-1;y>=H*.5;y-=3)seed(y*W+W-1);
 while(qh<qt){const i=q[qh++],x=i%W,y=(i/W)|0;if(x>0&&!m[i-1]&&water(i-1)){m[i-1]=1;q[qt++]=i-1}if(x<W-1&&!m[i+1]&&water(i+1)){m[i+1]=1;q[qt++]=i+1}if(y>0&&!m[i-W]&&water(i-W)){m[i-W]=1;q[qt++]=i-W}if(y<H-1&&!m[i+W]&&water(i+W)){m[i+W]=1;q[qt++]=i+W}}
 oceanMask=m}
function seasonLayer(se){if(se===1||!provData)return null;if(seasonCv[se])return seasonCv[se];if(!oceanMask)buildOcean();
 const W=provData.width,H=provData.height,d=provData.data,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),img=g.createImageData(W,H),o=img.data;
 const nz=(x,y)=>.5+.25*Math.sin(x*.013+Math.sin(y*.011)*2)+.15*Math.sin(y*.031-x*.017)+.1*Math.sin(x*.07+y*.05);
 for(let y=0;y<H;y++){const north=1-y/H;for(let x=0;x<W;x++){const i=y*W+x,j=i*4,water=d[j]===255,n=nz(x,y);
  if(se===3){if(water){if(oceanMask[i])continue;o[j]=226;o[j+1]=238;o[j+2]=246;o[j+3]=Math.round(150*(.55+.45*north)*(.8+.4*n))}
   else{const a=clamp(.12+.62*north*north+.12*n,0,.66);o[j]=246;o[j+1]=248;o[j+2]=252;o[j+3]=Math.round(255*a)}}
  else if(se===2){if(water)continue;const a=clamp((.07+.1*north)*(.6+n),0,.2);o[j]=196+Math.round(40*n);o[j+1]=104+Math.round(50*n);o[j+2]=34;o[j+3]=Math.round(255*a)}
  else if(se===0){if(water)continue;o[j]=120;o[j+1]=170;o[j+2]=80;o[j+3]=Math.round(255*.05*(.6+n))}}}
 g.putImageData(img,0,0);seasonCv[se]=c;return c}
function drawSeason(){if(!st)return;const L=seasonLayer(st.season);if(L)cx.drawImage(L,0,0,D.W,D.H)}
