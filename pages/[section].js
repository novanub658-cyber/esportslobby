import Head from 'next/head';
import { CREATORS, SCHEDULE, SOCIALS, CONTACT_EMAIL } from '../data/content';
import { BackLink, ContactForm, Tag } from '../components/ui';

const TITLES = {
  schedule: 'Schedule',
  creators: 'Creators',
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

const ABOUT = [
  'esports lobby.gg covers the games India plays most: BGMI, PUBG, Free Fire, Valorant, Clash of Clans and GTA 6. We publish tournament news, match coverage and streamer stats as it happens, with a live PMGC 2026 scoreboard built directly into the site.',
  'We cover both home and global scenes side by side — flip between India and Global coverage from the switch in the menu — and we back every stat we publish with a real, checkable source: official tournament data, YouTube\u2019s own numbers, or our own editorial team on the ground.',
  'The site is actively growing. New articles, a full creator network and expanded tournament coverage are rolling out continuously as the team scales up.',
];

export default function Section({ section }) {
  const legal = section === 'privacy' ? PRIVACY : section === 'terms' ? TERMS : null;
  const email = CONTACT_EMAIL;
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
            <p className="sub">Confirmed fixtures. We only list a match once it's officially confirmed.</p>
            {SCHEDULE.length === 0 ? (
              <div className="c"><p style={{ margin: 0 }}>No confirmed fixtures right now. Check back soon, or follow us on <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer">X</a> for the first word when a new one is announced.</p></div>
            ) : (
              <div className="c tw">
                <table>
                  <thead><tr><th>Game</th><th>Event</th><th>Date</th><th>Status</th></tr></thead>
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
            )}
          </>
        )}

        {section === 'creators' && (
          <>
            <p className="sub">Casters, analysts and creators who work with esports lobby.gg.</p>
            {CREATORS.length === 0 ? (
              <div className="c">
                <p style={{ margin: 0 }}>We're building out our creator network. If you cast, analyse or create content around BGMI, PUBG, Free Fire, Valorant, GTA 6 or Clash of Clans and want to work with us, <a href={email ? `mailto:${email}` : '/contact'}>get in touch</a>.</p>
              </div>
            ) : (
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
            )}
          </>
        )}

        {section === 'about' && (
          <div className="c legal">{ABOUT.map((t, i) => <p key={i}>{t}</p>)}</div>
        )}

        {section === 'contact' && (
          <>
            <p className="sub">Tips, collaborations and sponsorships.</p>
            {email && <p>Email: <a href={`mailto:${email}`}><b>{email}</b></a></p>}
            <p>Or message us on <a href={SOCIALS.instagram} target="_blank" rel="noopener noreferrer"><b>Instagram</b></a>, <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer"><b>YouTube</b></a> or <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer"><b>X</b></a>.</p>
            <ContactForm />

            <div className="c" style={{ marginTop: 24 }}>
              <h3 style={{ marginTop: 0 }}>Partner with esports lobby.gg</h3>
              <p>We cover six of India's biggest competitive titles under one roof, with a live PMGC 2026 scoreboard, real-time streamer stats, and both India and Global coverage tracks. If you're a brand, organiser or publisher looking to reach the Indian esports audience, we'd like to talk.</p>
              <p style={{ marginBottom: 0 }}>Reach out{email ? <> at <a href={`mailto:${email}`}><b>{email}</b></a></> : ' using the form above'} for our current media kit and sponsorship options.</p>
            </div>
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
