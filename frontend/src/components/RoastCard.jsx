export default function RoastCard({ roast }) {
  return (
    <section className="roast-result-card" aria-label="AI-generated roast">
      <div className="roast-card-top">
        <span className="roast-card-label"><span>✳</span> THE CRITIQUE / FINAL REMARKS</span>
        <span className="quote-mark">“</span>
      </div>
      <blockquote className="roast-quote">{roast}</blockquote>
      <div className="roast-card-footer">
        <span><span className="footer-spark">✳</span> Based on publicly available GitHub information</span>
        <span className="roast-disclaimer">A joke, not a performance review.</span>
      </div>
    </section>
  );
}
