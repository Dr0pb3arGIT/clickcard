export default function PrivacyPage() {
  return (
    <article className="prose prose-slate max-w-3xl">
      <h1>Privacy Policy</h1>
      <p>ClickCard collects the minimum data needed to operate campaign links and basic analytics.</p>
      <h2>Data we store</h2>
      <ul>
        <li>Account email through Supabase Auth.</li>
        <li>Campaign details created by users.</li>
        <li>Click events, including referrer, user agent, hashed IP address, and parsed device/browser.</li>
      </ul>
      <h2>How data is used</h2>
      <p>Data is used to authenticate users, redirect visitors, show campaign totals, and prevent abuse.</p>
      <h2>Contact</h2>
      <p>For deletion or privacy requests, contact the site owner configured for this deployment.</p>
    </article>
  );
}
