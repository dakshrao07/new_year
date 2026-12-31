// Each row is a binary bitmap. SVG paths keep the type crisp at any zoom.
const alphabet = {
 H:[99,99,99,99,127,99,99,99,99], N:[99,115,115,123,107,111,103,103,99],
 Y:[99,99,99,54,28,12,12,12,12], D:[126,99,99,99,99,99,99,99,126],
 T:[255,255,24,24,24,24,24,24,24], I:[63,12,12,12,12,12,12,12,63],
 a:[0,0,30,51,3,31,51,51,31], p:[0,0,62,51,51,51,51,51,62,48,48],
 y:[0,0,51,51,51,51,51,51,31,3,62], e:[0,0,30,51,51,63,48,51,30],
 w:[0,0,195,195,195,219,219,255,102], r:[0,0,55,59,48,48,48,48,48],
 i:[3,0,3,3,3,3,3,3,3], s:[0,0,31,48,48,30,3,3,62],
 h:[48,48,62,51,51,51,51,51,51], o:[0,0,30,51,51,51,51,51,30],
 m:[0,0,246,219,219,219,219,219,219],
 2:[62,99,99,3,14,56,96,96,127],0:[62,99,99,107,107,107,99,99,62],
 7:[127,3,3,6,12,24,24,24,24]
};
function lettering(el){
  let x=0, shapes='', height=9;
  for(const letter of el.dataset.pixels){
    if(letter===' '){x+=4;continue}
    const rows=alphabet[letter];
    const width=Math.max(...rows).toString(2).length;
    let path='';
    rows.forEach((row,y)=>{
      const bits=row.toString(2).padStart(width,'0');
      for(const segment of bits.matchAll(/1+/g)){
        let count=segment[0].length;
        path+='M'+(x+segment.index)+' '+y+'h'+count+'v1h-'+count+'Z';
      }
    });
    height=Math.max(height,rows.length);
    shapes+='<path data-end="'+(x+width)+'" d="'+path+'"/>';
    x+=width+1;
  }
  el.innerHTML='<svg viewBox="0 0 '+(x-1)+' '+height+'" aria-hidden="true" shape-rendering="crispEdges">'+shapes+'</svg>';
}
document.querySelectorAll('[data-pixels]').forEach(lettering);
const envelope='<svg viewBox="0 0 22 16" shape-rendering="crispEdges"><path fill="#552243" d="M1 0h20v1h1v14h-1v1H1v-1H0V1h1z"/><path fill="#fff2db" d="M1 1h20v14H1z"/><path fill="#ffb6b8" d="M1 2h2v2h2v2h2v2h8V6h2V4h2V2h2v12h-2v-2h-2v-2H5v2H3v2H1z"/><path fill="#873650" d="M1 2h2v2H1zM3 4h2v2H3zM5 6h2v2H5zM15 6h2v2h-2zM17 4h2v2h-2zM19 2h2v2h-2zM1 13h2v1H1zM3 11h2v2H3zM5 9h2v2H5zM15 9h2v2h-2zM17 11h2v2h-2zM19 13h2v1h-2z"/><path fill="#e42a5b" d="M8 5h2v1h2V5h2v1h1v3h-1v1h-1v1h-1v1h-2v-1H9v-1H8V9H7V6h1z"/></svg>';
document.querySelectorAll('.mail').forEach(el=>el.innerHTML=envelope);

const rocketArt=[
'.......k.......','......kak......','.....khlak.....','.....khlak.....',
'....khlllak....','....khlllak....','...kwwwwwwsk...','...kwwwwwwsk...',
'...kwwkkkwsk...','...kwkbccksk...','...kwkcddksk...','...kwkdddksk...',
'...kwwkkkwsk...','...kwwwwwwsk...','..klwwwwwwsak..','..klwswwwwsak..',
'.khlswwwwwssak.','.kllsssssssaak.','khlakaaaaakaaak','klakkdddddkkaak',
'kak..kkkkk..kak','kk...offfo...kk','.....ofyfo.....','......fyf......',
'......oyo......','.......o.......'];
const colors={k:'#260e3e',w:'#fff4de',s:'#c6bde9',b:'#ffffff',c:'#91eafa',d:'#4c458b',o:'#ff783e',f:'#ffb948',y:'#fff69a'};
function mosaic(rows,palette){
  let paths={};
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(c!=='.') paths[c]=(paths[c]||'')+'M'+x+' '+y+'h1v1h-1z';
  }));
  return Object.entries(paths).map(([c,d])=>'<path fill="'+palette[c]+'" d="'+d+'"/>').join('');
}
const paints=[['#ffb5cf','#ff547e','#bc2859'],['#fff1ae','#ffb33f','#df5a35'],['#f4d1ff','#b48bff','#804be2']];
document.querySelectorAll('.rocket span').forEach((el,i)=>{
  let [h,l,a]=paints[i];
  el.innerHTML='<svg viewBox="0 0 15 26" shape-rendering="crispEdges">'+mosaic(rocketArt,{...colors,h,l,a})+'</svg>';
});

// A tiny bouquet made from individual rose sprites.
const rose=[
'...kkkkk...','..klhhllk..','.khlaaallk.','khlalllaalk','klalahhalak',
'klalalalalk','kalallaalak','kalaaaaalkk','.kaalllaak.','..kaaaaak..','...kkkkk...'];
const flowers=[[19,0,0],[9,4,1],[29,4,1],[1,11,0],[37,11,0],[19,10,0],[10,14,0],[28,14,0],[19,20,1]];
const bouquet=document.querySelector('#bouquet');
bouquet.innerHTML='<svg viewBox="-2 -2 53 54" shape-rendering="crispEdges">'+
  '<path fill="#319a87" d="M1 3h5v2h4v3h2v5h3V1h3v4h12V1h4v8h4V6h3V4h6v6h-3v13h5v4h-5v3H5v-3H0v-6h5V12H3V9H1z"/>'+
  '<path fill="#f1b690" d="M3 19h42v7h-4v4h-4v4h-4v4h-4v5h3v6H16v-6h3v-5h-4v-4h-4v-4H7v-4H3z"/>'+
  '<path fill="#fff2d9" d="M2 18h5v4h5v3h5v3h6v3h8v4h-3v4h-8v-4h-5v-4h-5v-4H6v-3H2zM46 20v5h-4v4h-5v4h-4v-4h4v-5h4v-4z"/>'+
  flowers.map(([x,y,white],i)=>'<g class="rose" style="animation-delay:'+i*.085+'s" transform="translate('+x+' '+y+')"><g>'+mosaic(rose,white?{k:'#c78684',a:'#ffcdb0',l:'#fff4db',h:'#fff'}:{k:'#9b1f56',a:'#ec3869',l:'#ff84ab',h:'#ffdbda'})+'</g></g>').join('')+
  '<path fill="#d82d63" d="M13 35h6v2h10v-2h6v7h-5v3h3v3h-5v-3h-2v-4h-4v4h-2v3h-5v-3h3v-3h-5z"/><path fill="#ff82ae" d="M14 36h5v2h3v2h-8zM34 36h-5v2h-3v2h8zM23 37h3v4h-3z"/></svg>';
