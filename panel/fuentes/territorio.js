(()=>{
 const D=window.__DATOS,L=window.LB,{nf,tm}=L;
 const proj=d3.geoMercator().scale(1024*512/(2*Math.PI)).translate([(512-306)*512,(512-611)*512]);
 const xy=p=>proj([p.lon,p.lat]), cap=xy(D.canal_bocatoma[0]),boca=xy(D.mapa_rio.at(-1));
 const lila='#714299',azul='#176699';
 const line=d3.line(),mapas=new Map(),agua=window.aguaEnMapa;
 let ultimaClave='';
 window.actualizarPlanos=()=>{
  const clave=window.pasoMapa+'-'+window.Rutas.sol.cierre+'-'+window.Rutas.sol.km+'-'+window.Rutas.sol.mar+'-'+window.Rutas.sol.mezcla;
  if(clave===ultimaClave)return;
  ultimaClave=clave;
  for(const [el,pintar] of mapas)if(el.clientWidth)pintar()
 };
 function plano(el,canal){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  el.replaceChildren();
  const raster=document.querySelector('.basemap').cloneNode(false);raster.removeAttribute('style');raster.className='zone-base';raster.alt='';el.append(raster);
  const svg=d3.select(el).append('svg').attr('viewBox','0 0 '+w+' '+h);
  const cent=canal?proj([-71.038,-33.477]):[boca[0]-54,boca[1]-4];
  const z=canal?Math.min((w-65)/705,(h-66)/315):Math.min((w-42)/243,(h-60)/147);
  let x=w/2-z*cent[0],y=h/2-z*cent[1];
  raster.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  const pt=([a,b])=>[a*z+x,b*z+y];
  const refrescar=agua.cauceEnMapa(svg,x,y,z,w<450?5.5:7);
  const trozos=[];
  if(canal)for(const g of d3.group(window.Rutas.line,(_,i)=>D.canal_trazado[i].tramo).values()){
    svg.append('path').attr('d',line(g.map(q=>pt(xy(q))))).attr('fill','none').attr('stroke','white').attr('stroke-width',6.4).attr('stroke-linejoin','round');
    let km=0;
    for(let j=1;j<g.length;j++){
     const arr=g.slice(j-1,j+1).map(q=>pt(xy(q)));
     const t=svg.append('path').attr('d',line(arr)).attr('fill','none').attr('stroke-dasharray','6 3.5').attr('stroke-dashoffset',km).attr('stroke-width',w<450?3:4);
     trozos.push([t,(g[j-1].km+g[j].km)/2]);
     km+=Math.hypot(arr[0][0]-arr[1][0],arr[0][1]-arr[1][1])
    }
  }
  const aguaMar=canal?null:svg.append('g');
  const pintar=()=>{
    if(aguaMar){
      aguaMar.selectAll('*').remove();
      window.trazarMar(aguaMar,...pt(boca),z,true,w,k=>{
        const e=document.querySelector('[data-ruta="mar"]');e.value=k;e.dispatchEvent(new Event('change'))
      });
    }
    refrescar();
    const reloj=el.parentElement.querySelector('.rotulo-hidrologico');
    if(reloj)reloj.innerHTML=agua.rotuloRio();
    for(const [t,k] of trozos){
      const v=window.Rutas.canal((window.pasoMapa??(D.pluma.length-1)),k);t.attr('stroke',v==null?'#78628c':agua.tonoMn(v))
    }
  };
  mapas.set(el,pintar);pintar();
  function label(p,title,dx,dy,opt='middle',color='#183345',dot=true){
   const [xx,yy]=pt(p);
   if(dot)svg.append('circle').attr('cx',xx).attr('cy',yy).attr('r',4).attr('fill',color).attr('stroke','white').attr('stroke-width',1.8);
   svg.append('text').attr('x',xx+dx).attr('y',yy+dy).attr('text-anchor',opt).attr('fill',color).attr('font-size',w<430?11:13).text(title)
  }
  if(canal){
   label([1882.38,973],'Curacaví',0,-10);
   label([1896,1171.62],'María Pinto',5,18,'start');
   const r=window.Rutas.sol.km;
   if(r>0){const [a,b]=pt(xy(window.Rutas.locationAt(r)));svg.append('circle').attr('cx',a).attr('cy',b).attr('r',7).attr('fill',lila).attr('stroke','#fff').attr('stroke-width',3)}
   label(cap,'Bocatoma',-9,-10,'end',lila);
   label(proj([-71.07,-33.47]),'Canal de las Mercedes',0,Math.min(h/2-29,94*z+45),'middle',lila,false);
   label(proj([-70.82,-33.45]),'Mapocho',-6,-12,'end',azul,false);
  }else{
   label(boca,'Llolleo',8,-10,'start',azul);
   label([1177.62,1285],'San Antonio',8,-6,'start');

   label(proj([-71.628,-33.636]),'Santo Domingo',8,14,'start');

  }
  const km=canal?5:2,sw=km*15.7*z;
  svg.append('path').attr('d','M18 '+(h-22)+'v5h'+sw+'v-5').attr('stroke','#183345').attr('fill','none').attr('stroke-width',2);
  svg.append('text').attr('x',18).attr('y',h-28).attr('font-size',11).attr('fill','#183345').text(km+' km');
  svg.append('text').attr('x',w-10).attr('y',h-9).attr('text-anchor','end').attr('fill','#365060').attr('font-size',9).text((canal?'CNR · ':'')+'© OpenStreetMap · OpenFreeMap · Mapzen')
 }
 dash.draw('zoom-canal',el=>plano(el,true));dash.draw('zoom-mar',el=>plano(el,false));
 document.getElementById('buscar-canal').onclick=()=>window.mostrarZona('CANAL');
 document.getElementById('buscar-mar').onclick=()=>window.mostrarZona('PAC');
 dash.draw('metales-canal',el=>{
  el.innerHTML='<div class="metal-heading"><span>Metal</span><span>Muestra</span><span>Límite de riego</span><span>Veces el límite</span></div>'+D.canal_metales.map(r=>'<div class="metal-row"><b>'+r.metal+'</b><span>'+nf(r.total_mg_L,2)+' mg/L</span><span>'+nf(r.referencia_riego_mg_L,2)+' mg/L</span><div><i style="--len:'+r.veces_limite/27.8*100+'%"></i><b>'+nf(r.veces_limite,2)+' ×</b></div></div>').join('');
 });
 dash.draw('serie-boca',el=>{
  const s=D.desembocadura.map(r=>({t:tm(r.t),v:r.mn_mejor_mg_L,lo:r.mn_p05_mg_L,hi:r.mn_p95_mg_L}));
  const f=L.frame(el,{h:263,m:{l:49,r:24,t:24,b:32},label:'Manganeso total en la desembocadura, simulación horaria en miligramos por litro'});
  const x=d3.scaleTime().domain(d3.extent(s,r=>r.t)).range([0,f.w]),y=d3.scaleLinear([0,2.55],[f.h,0]);
  L.axes(f,x,y,{xf:L.fD,ylab:'Manganeso total en el río (mg/L)'});
  f.g.append('path').attr('fill','#e0eff6').attr('d',d3.area().x(r=>x(r.t)).y0(f.h).y1(r=>y(r.v))(s));
  f.g.append('path').attr('d',d3.line().x(r=>x(r.t)).y(r=>y(r.v))(s)).attr('stroke',azul).attr('stroke-width',2.3).attr('fill','none');
  const peak=d3.greatest(s,r=>r.v);
  for(const r of [peak,s.at(-1)]){
   f.g.append('circle').attr('cx',x(r.t)).attr('cy',y(r.v)).attr('r',5).attr('fill',azul).attr('stroke','white').attr('stroke-width',1.4)
   f.g.append('text').attr('x',x(r.t)-8).attr('y',y(r.v)-6).attr('text-anchor','end').attr('fill',azul).attr('font-size',12).attr('font-weight',700).text(nf(r.v,2))
  }
  L.hover(f,x,s.map(r=>({x:r.t,rows:[L.fDH(r.t),['Mediana',nf(r.v,3)+' mg/L',azul],['Rango probable, con el error del modelo',nf(r.lo,2)+' a '+nf(r.hi,2)+' mg/L']]})));
  f.svg.style('cursor','pointer').on('click',e=>{const p=d3.pointer(e,f.g.node())[0],time=x.invert(Math.max(0,Math.min(p,f.w)));
   const i=d3.bisector(r=>tm(r.t)).center(D.pluma,time);
   window.mostrarZona('MAR');
   const r=document.querySelector('#mp-rango');r.value=i;r.dispatchEvent(new Event('input'));
  });
 });
})();
