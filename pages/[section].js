import Head from 'next/head';
import { CREATORS, GAMES, SCHEDULE } from '../data/content';
import { BackLink, ContactForm, Tag } from '../components/ui';

const TITLES = { schedule: 'Schedule', creators: 'Teams and creators', about: 'About', contact: 'Contact' };

export default function Section({ section }) {
  return (
    <section>
      <Head><title>{TITLES[section]} | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>{TITLES[section]}</h2>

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
          <div className="c">
            <p style={{ margin: 0 }}>esports lobby.gg is a media page for Indian mobile and PC gaming fans. We cover the scene as it happens: tournaments, results, player stories and the memes that follow. Replace this text with your own story.</p>
          </div>
        )}

        {section === 'contact' && (
          <>
            <p className="sub">Collabs, sponsorships or tips.</p>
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
