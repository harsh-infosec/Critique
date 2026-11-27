import { useEffect, useState } from "react";

const messages = [
  "Reading the public record...",
  "Inspecting the repositories...",
  "Connecting the questionable dots...",
  "Preparing the final remarks...",
];

export default function Loading() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((value) => (value + 1) % messages.length), 1600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-content">
        <div className="loading-spinner" />
        <h2>{messages[index]}</h2>
        <p>CRITIQUE is putting the evidence together.</p>
        <div className="loading-status"><span /> REVIEW IN PROGRESS</div>
      </div>
    </div>
  );
}
