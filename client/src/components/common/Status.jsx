export default function Status({ error, reload }) {
  if (error) return <p role="alert">{error} <button className="btn" onClick={reload}>Try again</button></p>;
  return <div role="status" aria-label="Loading" className="grid gap-3"><div className="skeleton h-24!" /><div className="skeleton h-64!" /></div>;
}
