import Link from "next/link";

export default function NotFound() {
  return (
    <main className="report-not-found">
      <h1>Report not found</h1>
      <p>This public TokenTrim report may be invalid or unavailable.</p>
      <Link className="button button-primary" href="/#estimator">
        Create a report
      </Link>
    </main>
  );
}
