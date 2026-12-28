export default async function play(root){
 const surface=document.createElement('canvas')
 const context=surface.getContext('webgl2',{antialias:true}) || surface.getContext('webgl',{antialias:true})
 if(!context) throw new Error('WebGL unavailable')
 const T=await import('./vendor/three.module.min.js')
 const [start,pet,feed,toy,pause]=root.querySelectorAll('button')
 const lines=root.dataset.lines.split('|'), pauseLabel=pause.getAttribute('aria-label')
 const img=root.querySelector('img'), frame=img.parentNode, bubble=frame.querySelector('b'), status=root.querySelector('[role=status]')
 const renderer=new T.WebGLRenderer({canvas:surface,context,antialias:true}), canvas=renderer.domElement
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',img.alt)
 const room=new T.Scene(), camera=new T.OrthographicCamera(-5,5,3.125,-3.125,.1,60)
 camera.position.set(3,10,18);camera.lookAt(0,1,0)
 room.background=new T.Color(0xefe5f7)
 room.add(new T.HemisphereLight(0xfff8f8,0xffdfef,2))
 const sun=new T.DirectionalLight(0xfff5dd,1.65)
 sun.position.set(-4,9,4);room.add(sun)
 const ball=new T.SphereGeometry(1,18,12), cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,32)
 function put(parent,geo,color,x,y,z,w,h,d){
   const m=geo?new T.Mesh(geo,new T.MeshStandardMaterial({color})):new T.Group()
   parent.add(m);m.position.set(x,y,z)
   if(geo)m.scale.set(w,h,d)
   return m
 }
 const group=(p,x,y,z)=>put(p,null,null,x,y,z)
 const box=(...args)=>put(room,cube,...args)
 const oval=(p,...args)=>put(p,ball,...args)
 const disk=(p,c,x,y,z,r,h)=>put(p,drum,c,x,y,z,r,h,r)
 const cream=0xfff2ce, plum=0x502945, wood=0xe6a671, mint=0x80c8b8, rose=0xec8098
 box(0xf1cdaf,0,-.15,0,9,.3,6.6)
 box(0xdac6ed,0,1.9,-3.3,9,3.8,.15)
 box(0xf5dae2,-4.5,1.9,0,.15,3.8,6.6)
 box(cream,0,.13,-3.16,9,.26,.14)
 box(0x92d7ef,-1,2.34,-3.18,3.6,2.15,.08)
 oval(room,0xffcf62,-1.85,2.8,-3.1,.38,.38,.04)
 for(const x of [-2.8,-1,.8])box(cream,x,2.34,-3.04,.11,2.3,.15)
 for(const y of [1.25,2.3,3.43])box(cream,-1,y,-3.04,3.75,.12,.16)
 box(wood,-1,1.16,-3,4,.14,.52)
 oval(room,0xfcf0db,0,.015,.8,3.93,.035,2.1)
 oval(room,0xd9c4ea,0,.045,.8,3.74,.025,1.93)
 for(const x of [-3,0,3])oval(room,0xc3968a,x,.01,-1.92,1.13,.025,.93)
 disk(room,wood,-3,.6,-2,.86,1.2)
 oval(room,plum,-2.94,.52,-1.23,.45,.46,.14)
 disk(room,mint,-3,1.29,-2,1.03,.22)
 oval(room,cream,-3,1.4,-2,.93,.18,.93)
 disk(room,mint,0,.12,-2,.78,.24)
 for(let i=0;i<18;i++)disk(room,i%2?wood:cream,0,.28+i*.091,-2,.24,.105)
 oval(room,rose,0,1.94,-2,.34,.19,.34)
 disk(room,rose,3,.18,-2,1.04,.32)
 oval(room,cream,3,.3,-2,.94,.13,.94)
 const rim=put(room,new T.TorusGeometry(.89,.21,10,36),rose,3,.39,-2,1,1,1)
 rim.rotation.x=Math.PI/2
 const cat=group(room,0,.07,1.55), fur=0xee873f, stripe=0xa64732
 oval(cat,0xad93c2,0,.01,0,.56,.012,.89)
 const body=oval(cat,fur,0,.59,0,.43,.42,.73),head=group(cat,0,1,.52)
 oval(head,fur,0,0,0,.57,.5,.49)
 const legs=[]
 for(const x of [-1,1]){
   const ear=put(head,new T.ConeGeometry(.24,.51,5),fur,x*.35,.42,0,1,1,1)
   ear.rotation.z=-x*.24
   oval(head,rose,x*.37,.44,.109,.111,.154,.052)
   oval(head,0x321e32,x*.23,.04,.45,.07,.105,.045)
   oval(head,0xffffff,x*.23-.012,.08,.49,.022,.026,.016)
   oval(head,cream,x*.098,-.115,.452,.142,.105,.066)
   oval(head,rose,x*.36,-.07,.37,.078,.045,.04)
   for(const z of [-1,1]){
     const leg=group(cat,x*.235,.54,z*.39)
     oval(leg,fur,0,-.2,0,.132,.25,.135)
     oval(leg,cream,0,-.428,.035,.143,.116,.166)
     legs.push({leg,x,z})
   }
 }
 for(const i of [-1,0,1])oval(head,stripe,i*.135,.355,.316,.047,.124,.054)
 oval(head,plum,0,-.047,.522,.059,.04,.034)
 const tail=group(cat,0,.63,-.55)
 for(let i=0;i<12;i++)oval(tail,i>9?cream:i%4<2?stripe:fur,Math.sin(i*.28)*.19,i*.089,-.52*Math.sin(i*.23),.109,.124,.11)
 const bowl=group(room,2,.07,1.85), dot=oval(room,0xec2153,0,.22,0,.15,.15,.15)
 disk(bowl,mint,0,.12,0,.39,.24)
 for(let i=-1;i<2;i++)oval(bowl,wood,i*.15,.24,0,.128,.105,.12)
 bowl.visible=dot.visible=false
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches, onscreen=false, raf=0,last=0,time=0
 let state=0,goal,action,wait=0,spot=0,turn=0
 function show(){
   const text=lines[paused?5:state]
   if(status.textContent!==text)status.textContent=text
   pause.textContent=lines[paused?11:10];pause.setAttribute('aria-label',paused?root.dataset.resume:pauseLabel)
   pet.disabled=feed.disabled=toy.disabled=paused
 }
 function sit(kind,msg){
   goal=null;state=kind;wait=2.6;bubble.textContent=lines[msg]
   dot.visible=false;bowl.visible=kind===3
   if(kind!==3)cat.rotation.y=.12
   show()
 }
 function walk(x,z,kind){
   goal=new T.Vector3(x,.07,z);action=kind
   bowl.visible=kind==='food';dot.visible=kind==='toy'
   dot.position.set(x,.22,z);state=dot.visible?4:0;bubble.textContent='';show()
 }
 function roam(){walk([-3,0,3,0][spot++%4],-.28,'walk')}
 function tick(dt){
   time+=dt
   if(goal){
     const v=goal.clone().sub(cat.position),len=v.length()
     cat.rotation.y=Math.atan2(v.x,v.z)
     const distance=len-(action==='food'?.96:.09)
     if(distance<=.01)action==='food'?sit(3,8):sit(1,action==='toy'?9:6)
     else cat.position.addScaledVector(v,Math.min(distance,dt*1.65)/len)
   }else if((wait-=dt)<=0)roam()
   const seated=!goal&&state!==3, gait=goal?Math.sin(time*10):0
   body.rotation.x=seated?-.63:0;body.position.y=seated?.62:.59
   tail.rotation.z=.72*Math.sin(time*2);tail.position.y=seated?.2:.63
   head.position.y=(state===3?.51:seated?1.17:1)+.04*Math.sin(time*5)
   head.rotation.z=state===2?.32*Math.sin(time*4):0
   head.rotation.x=state===3?.58:-.12
   for(const {leg,x,z} of legs){
     leg.rotation.x=.57*gait*x*z
     leg.position.y=seated&&z<0?.26:.54+.06*Math.max(0,gait*x*z)
     leg.scale.y=seated&&z<0?.48:1
   }
 }
 function draw(){renderer.render(room,camera)}
 function loop(now){
   tick(Math.min(.05,(now-last)/1000));last=now;draw();raf=requestAnimationFrame(loop)
 }
 function sync(){
   cancelAnimationFrame(raf)
   if(onscreen&&!document.hidden){
     last=performance.now();draw()
     if(!paused)raf=requestAnimationFrame(loop)
   }
 }
 pause.onclick=()=>{paused=!paused;show();sync()}
 pet.onclick=()=>sit(2,7)
 feed.onclick=()=>walk(2,1.85,'food')
 toy.onclick=()=>walk(...[[-2,1.6],[2,-.22],[0,2.1],[-3,-.27]][turn++%4],'toy')
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),-.07)
 function point(e){
   if(paused)return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
   if(ray.intersectObject(cat,true).length){
     if(e.type==='click')sit(1,6)
     return
   }
   const hit=ray.ray.intersectPlane(floor,new T.Vector3())
   if(hit&&Math.abs(hit.x)<4.5&&hit.z>=-.9&&hit.z<3.3)
     walk(T.MathUtils.clamp(hit.x,-3.4,3.4),T.MathUtils.clamp(hit.z,-.32,2.22),'toy')
 }
 canvas.onclick=point
 canvas.onpointermove=e=>{if(e.pointerType==='mouse'&&(goal||wait<1.9))point(e)}
 img.replaceWith(canvas)
 start.hidden=true
 for(const b of [pet,feed,toy,pause])b.hidden=false
 roam();(paused?pause:pet).focus({preventScroll:true})
 new ResizeObserver(()=>{
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
   renderer.setSize(frame.clientWidth,frame.clientHeight,false);sync()
 }).observe(frame)
 new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync()}).observe(frame)
 document.addEventListener('visibilitychange',sync)
}
