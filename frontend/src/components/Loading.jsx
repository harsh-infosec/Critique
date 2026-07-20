import { useEffect, useState } from "react";

const messages = [
  "👨‍🍳 Cooking...",
  "🔥 Sharpening insults...",
  "😂 Finding embarrassing moments...",
  "💀 Charging emotional damage...",
  "🔥 Almost done...",
];

function Loading() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="loading">
      <div className="fire">
        🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥
      </div>

      <h2>{messages[index]}</h2>
    </div>
  );
}

export default Loading;