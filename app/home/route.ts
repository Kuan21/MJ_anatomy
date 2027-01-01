/** The address of the landing page. The page itself is built by another screen; the 3D home only links here and gives back the scroll position the person left. */
export const HOME_HASH='#/home';
const KEY='mj-home-scroll';
/** Remember how far the landing page was scrolled (called by the landing page while it is open). */
export const saveHomeScroll=(y:number)=>{try{sessionStorage.setItem(KEY,String(Math.round(y)));}catch{/* private mode: the page simply opens at the top */}};
/** Where to put the landing page back when it opens again (0 when nothing was saved). */
export const savedHomeScroll=()=>{try{return Number(sessionStorage.getItem(KEY))||0;}catch{return 0;}};
