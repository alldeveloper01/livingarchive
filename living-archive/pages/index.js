import { useState, useRef } from 'react';
import Head from 'next/head';

const CURATOR_NAME = process.env.NEXT_PUBLIC_CURATOR_NAME || 'the curator';

export default function Home() {
  const [stage, setStage] = useState('gate'); // gate -> cover -> titlecard -> article
  const [passphrase, setPassphrase] = useState('');
  const [gateError, setGateError] = useState('');
  const [articleHtml, setArticleHtml] = useState('');
  const audioRef = useRef(null);

  async function tryUnlock() {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase }),
    });
    if (res.ok) {
      setGateError('');
      setStage('cover');
      if (audioRef.current) audioRef.current.play().catch(() => {});
      const contentRes = await fetch('/api/content');
      if (contentRes.ok) {
        const data = await contentRes.json();
        setArticleHtml(data.html);
      }
    } else {
      setGateError("That passphrase doesn't match. Try again.");
      setPassphrase('');
    }
  }

  function enterGallery() {
    setStage('titlecard');
    setTimeout(() => setStage('titlecard-open'), 30);
    setTimeout(() => setStage('article'), 2400 + 1300);
  }

  return (
    <>
      <Head>
        <title>The Living Archive</title>
        <meta name="robots" content="noindex, nofollow, noai, noimageai, noarchive" />
      </Head>

      {stage === 'gate' && (
        <section id="gate" className="screen">
          <div className="plaque">
            <div className="eyebrow">By Invitation Only</div>
            <h1>The Living Archive</h1>
            <div className="curator">Curated by {CURATOR_NAME}</div>
            <input
              id="passInput"
              type="password"
              placeholder="Enter the passphrase"
              autoComplete="off"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && tryUnlock()}
            />
            <div id="gateError">{gateError}</div>
            <button id="unlockBtn" onClick={tryUnlock}>Unlock</button>
          </div>
        </section>
      )}

      {(stage === 'cover') && (
        <section id="cover" className="screen">
          <img src="/cover.jpg" alt="" />
          <div className="cover-content">
            <div className="cover-eyebrow">A Private Viewing</div>
            <h1>The Living<br />Archive</h1>
            <p className="sub">Curated for those who already know where to look.</p>
            <div className="curator-credit">Curated by {CURATOR_NAME}</div>
            <button id="enterBtn" onClick={enterGallery}>Enter the Archive</button>
          </div>
        </section>
      )}

      {(stage === 'titlecard' || stage === 'titlecard-open') && (
        <section id="titlecard" className={`screen ${stage === 'titlecard-open' ? 'open' : ''}`}>
          <div className="card-inner">
            <div className="script">
              The Living Archive
              <small>curated by {CURATOR_NAME}</small>
            </div>
          </div>
        </section>
      )}

      {stage === 'article' && (
        <section id="article" style={{ display: 'block' }}>
          <div className="article-wrap">
            <div className="a-eyebrow">The Roadmap</div>
            <h1 className="a-title">The Living Archive</h1>
            <div className="a-meta">Curated by {CURATOR_NAME}</div>
            <div id="articleBody" dangerouslySetInnerHTML={{ __html: articleHtml }} />
          </div>
        </section>
      )}

      <audio ref={audioRef} src="/music.mp3" loop preload="auto" />
    </>
  );
}
