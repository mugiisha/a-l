import * as T from './vendor/three.module.js';
export async function mount(host,reduce){
 const texture=await new T.TextureLoader().loadAsync(host.dataset.texture);
 texture.colorSpace=T.SRGBColorSpace;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,20);
 camera.position.z=4.2;
 const dial=new T.Mesh(new T.PlaneGeometry(2.15*texture.image.width/texture.image.height,2.15),new T.MeshBasicMaterial({map:texture,transparent:true}));scene.add(dial);
 const ring=new T.Mesh(new T.TorusGeometry(1.28,.003,6,128),new T.MeshBasicMaterial({color:0xb39155,transparent:true,opacity:.32}));
 ring.position.z=-.42;ring.rotation.y=.40;scene.add(ring);
 let active=false,frame=0;
 function draw(){
  frame=0;if(!active||document.hidden)return;
  const rect=host.getBoundingClientRect(),p=reduce.matches?0:Math.max(-1,Math.min(1,(innerHeight/2-rect.top-rect.height/2)/innerHeight));
  const chapter=host.closest('.signature').getBoundingClientRect();
  const progress=reduce.matches?0:Math.max(0,Math.min(1,-chapter.top/Math.max(1,chapter.height-innerHeight)));
  dial.rotation.set(.05*p,-.14+progress*.23,-.07);dial.scale.setScalar(1+progress*.14);camera.position.x=.12*p;camera.lookAt(0,0,0);ring.rotation.z=p*.4;
  renderer.render(scene,camera);
 }
 function schedule(){if(active&&!frame)frame=requestAnimationFrame(draw)}
 new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();schedule()}).observe(host);
 host.append(renderer.domElement);
 host.querySelector('img').style.opacity='0';
 renderer.domElement.addEventListener('webglcontextlost',()=>{host.querySelector('img').style.opacity='1';renderer.domElement.hidden=true});
 new IntersectionObserver(([e])=>{active=e.isIntersecting;schedule()}).observe(host);
 window.addEventListener('scroll',schedule,{passive:true});reduce.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
}
