import {useEffect} from 'react';
import {saveHomeScroll,savedHomeScroll} from './route';

/** Placeholder of the landing page (#/home). The real page is built by the 「首頁與開場」 screen and replaces this file; the route, the scroll memory and the link back to the 3D model stay. */
export default function HomePage(){
 useEffect(()=>{
  window.scrollTo(0,savedHomeScroll());
  const onScroll=()=>saveHomeScroll(window.scrollY);
  window.addEventListener('scroll',onScroll,{passive:true});
  return()=>window.removeEventListener('scroll',onScroll);
 },[]);
 return <main style={{padding:32,maxWidth:560,lineHeight:1.7}}>
  <h1 style={{fontSize:28,margin:'0 0 12px'}}>MJ Anatomy</h1>
  <p><a href="#/" style={{fontSize:18}}>進入 3D 模型 Open the 3D model</a></p>
 </main>;
}
