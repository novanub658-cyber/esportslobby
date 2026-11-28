import { useEffect, useRef, useState } from 'react';

const ON = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true';
const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

// Reserves the exact size so the page never jumps. d = desktop [w,h], m = mobile [w,h] (under 768px).
// Shows a placeholder until NEXT_PUBLIC_ADS_ENABLED is "true" and the slot id is set.
export default function AdSlot({ slot, d, m, className = '' }) {
  const box = useRef(null);
  const [live, setLive] = useState(false);
  const mob = m || d;
  const style = { '--w': d[0] + 'px', '--h': d[1] + 'px', '--mw': mob[0] + 'px', '--mh': mob[1] + 'px' };

  // Lazy-load: only start the ad when it is close to the screen.
  useEffect(() => {
    if (!ON || !CLIENT || !slot || !box.current || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setLive(true); io.disconnect(); }
    }, { rootMargin: '300px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, [slot]);

  useEffect(() => {
    if (!live) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      if (localStorage.getItem('consent') === 'reject') window.adsbygoogle.requestNonPersonalizedAds = 1;
      window.adsbygoogle.push({});
    } catch (e) {}
  }, [live]);

  return (
    <div className={`adw ${className}`} style={style}>
      <div className="adl">Advertisement</div>
      <div ref={box} className="adbox">
        {live ? (
          <ins className="adsbygoogle" data-ad-client={CLIENT} data-ad-slot={slot} />
        ) : (
          <div className="adph">Ad space <span className="dsk">{d[0]}x{d[1]}</span><span className="mob">{mob[0]}x{mob[1]}</span></div>
        )}
      </div>
    </div>
  );
}
