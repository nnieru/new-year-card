"use client";

import { useEffect, useRef, useState } from "react";

export default function Card() {
  const canvas = useRef(null);
  const scene = useRef(null);
  const [done, finish] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    import("./mountain")
      .then(({ mount }) => {
        if (active) scene.current = mount(canvas.current, finish);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        finish(true);
        setFailed(true);
      });
    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <main className={done ? "done" : ""}>
      <div className="stars"></div>
      <div className="moon"></div>
      <canvas ref={canvas}></canvas>
      <div className="loader" role="status">
        <small>✦ &nbsp; ✦ &nbsp; ✦</small>
        <strong>Preparing the trail…</strong>
        <span>
          <i></i>
        </span>
        <output>Loading…</output>
      </div>
      <header>
        <small>DEC 31 &nbsp; ✦ &nbsp; 2026</small>
        <h1>
          Midnight on the
          <br />
          <i>Mountain</i>
        </h1>
      </header>
      <div className="year" aria-hidden="true">
        202
        <span>
          <b>6</b>
          <b>7</b>
        </span>
      </div>
      <section aria-live="polite">
        <small>✦ &nbsp; 2 0 2 7 &nbsp; ✦</small>
        <h2>Happy New Year!</h2>
        <p>
          Take a moment to celebrate how far you’ve come in 2026. Here’s to
          every win, the hard work behind it, the tears along the way, and the
          laughter that made the climb a little lighter.
        </p>
        <p>
          Let’s walk into 2027 with our heads held high, new dreams to chase,
          and room to grow into who we want to be.
        </p>
        <p>
          May your year be filled with joy, love, and prosperity. May all your
          dreams come true.
        </p>
        <em>– niell –</em>
      </section>
      <button hidden={failed} onClick={() => scene.current?.play()}>
        ↻ Replay the hike
      </button>
    </main>
  );
}
