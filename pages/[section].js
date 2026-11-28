import Head from 'next/head';
import { CREATORS, SCHEDULE, SOCIALS } from '../data/content';
import { BackLink, ContactForm, Tag } from '../components/ui';

const TITLES = {
  schedule: 'Schedule',
  creators: 'Teams and creators',
  about: 'About',
  contact: 'Contact',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
};

const UPDATED = 'Last updated: 28 November 2026';

const PRIVACY = [
  'esports lobby.gg (“we”, “us”) publishes esports news, results and streamer statistics. This page explains what information is used when you visit the site.',
  'We do not ask you to create an account to read the site. Your browser stores a few small settings on your device: your light or dark theme, your India or Global choice, and your cookie choice.',
  'Advertising: we use Google AdSense to show ads. Google and its partners use cookies to show ads based on your previous visits to this and other sites. You can turn off personalised ads at https://adssettings.google.com, and you can choose Reject in our cookie banner to see non-personalised ads.',
  'Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites. Google’s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the internet.',
  'Live data: the site reads public information from YouTube and Liquipedia to show streamer numbers and tournament standings. Visiting the site does not send your personal details to them.',
  'Hosting: the site is hosted on Vercel, which keeps standard server logs such as IP address and browser type for security and reliability.',
  'You can delete cookies and stored settings at any time in your browser settings. If you have questions about this policy, use the Contact page.',
];

const TERMS = [
  'By using esports lobby.gg you agree to these terms. If you do not agree, please do not use the site.',
  'Content: the news, text and design on this site belong to esports lobby.gg unless stated otherwise. Game names, logos, team names and images belong to their owners and are used to report on esports. Please do not copy our articles without permission.',
  'Accuracy: we try to keep news, schedules, results and statistics correct, but they come from public sources and can be late or wrong. Use them as information only.',
  'Third-party links and ads: the site may link to other websites and show ads from third parties. We are not responsible for their content or practices.',
  'Use of the site: do not misuse the site, try to break it, or use automated tools to copy large parts of it.',
  'We may change the site or these terms at any time. Continuing to use the site means you accept the updated terms.',
];

export default function Section({ section }) {
  const legal = section === 'privacy' ? PRIVACY : section === 'terms' ? TERMS : null;
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <section>
      <Head><title>{TITLES[section]} | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>{TITLES[section]}</h2>

        {legal && (
          <div className="c legal">
            <p className="sub">{UPDATED}</p>
            {legal.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        )}

        {section === 'schedule' && (
          <>
            <p className="sub">Upcoming matches and tournaments.</p>
            <div className="c tw">
              <table>
                <thead><tr><th>Game</th><th>Event</th><th>Date</th><th>Time (IST)</th></tr></thead>
                <tbody>
                  {SCHEDULE.map((s, i) => (
                    <tr key={i}>
                      <td><Tag game={s.game} /></td>
                      <td>
                        {s.pmgc && <span className="plg"><img src="/pmgc-logo.png" alt="PMGC" /></span>}
                        {s.event}
                      </td>
                      <td>{s.date}</td>
                      <td>{s.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'creators' && (
          <>
            <p className="sub">Faces behind the lobby (sample profiles).</p>
            <div className="grid">
              {CREATORS.map((c) => (
                <div key={c.name} className="c" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div className="av">{c.ini}</div>
                  <div>
                    <b>{c.name}</b>
                    <div className="meta">{c.role}</div>
                    <div style={{ marginTop: 6 }}><Tag game={c.game} /></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {section === 'about' && (
          <div className="c legal">
            <p>esports lobby.gg is a media page for Indian mobile and PC gaming fans. We cover the scene as it happens: tournaments, results, player stories and the memes that follow. Replace this text with your own story.</p>
          </div>
        )}

        {section === 'contact' && (
          <>
            <p className="sub">Collabs, sponsorships or tips.</p>
            {email && <p>Email: <a href={`mailto:${email}`}><b>{email}</b></a></p>}
            <p>Or message us on <a href={SOCIALS.instagram} target="_blank" rel="noopener noreferrer"><b>Instagram</b></a>, <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer"><b>YouTube</b></a> or <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer"><b>X</b></a>.</p>
            <ContactForm />
          </>
        )}
      </div>
    </section>
  );
}

export function getStaticPaths() {
  return { paths: Object.keys(TITLES).map((section) => ({ params: { section } })), fallback: false };
}

export function getStaticProps({ params }) {
  return { props: { section: params.section } };
}
