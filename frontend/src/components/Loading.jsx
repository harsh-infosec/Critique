import { useEffect, useState } from "react";

const messages = [
  "🔥 Reading profile...",
  "😂 Looking at repositories...",
  "👨‍🍳 Cooking the roast...",
  "💀 Finding embarrassing commits...",
  "🔥 Finalizing..."
];

export default function Loading() {

  const [index,setIndex] = useState(0);

  useEffect(()=>{

    const interval = setInterval(()=>{

      setIndex(prev => (prev+1)%messages.length);

    },700);

    return ()=>clearInterval(interval);

  },[]);

  return (

    <div className="loading">

      <h2>{messages[index]}</h2>

      <div className="fire">

        🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥

      </div>

    </div>

  )

}