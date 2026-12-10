import Head from 'next/head';
import { BackLink } from '../components/ui';
import StatsTable from '../components/StatsTable';

export default function Stats() {
  return (
    <section>
      <Head><title>BGMI streamers | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>BGMI streamers<i className="pipe">/</i>India</h2>
        <p className="sub">Indian YouTubers who stream BGMI, with their YouTube numbers. Tap a column to sort.</p>
        <StatsTable />
        <p className="note">Subscribers and views refresh automatically from the YouTube API. YouTube rounds subscriber counts. Watch time and revenue are not public, so they are not shown.</p>
      </div>
    </section>
  );
}
