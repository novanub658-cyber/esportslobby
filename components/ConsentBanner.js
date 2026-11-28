import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ConsentBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem('consent')) setShow(true); } catch (e) {}
  }, []);
  const pick = (v) => {
    try { localStorage.setItem('consent', v); } catch (e) {}
    setShow(false);
  };
  if (!show) return null;
  return (
    <div className="cb" role="dialog" aria-label="Cookie consent">
      <p>We use cookies to show ads and to understand how the site is used. Accept for personalised ads, or reject to see non-personalised ads. <Link href="/privacy">Privacy policy</Link></p>
      <div className="cbb">
        <button className="btn" type="button" onClick={() => pick('accept')}>Accept</button>
        <button className="btn o" type="button" onClick={() => pick('reject')}>Reject</button>
      </div>
    </div>
  );
}
