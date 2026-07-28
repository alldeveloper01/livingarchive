import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  const [saveStatus, setSaveStatus] = useState('Not saved yet');
  const articleBodyRef = useRef(null);
  const savedRangeRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (loggedIn) {
      fetch('/api/content')
        .then((r) => r.json())
        .then((data) => {
          if (articleBodyRef.current) articleBodyRef.current.innerHTML = data.html;
        });
    }
  }, [loggedIn]);

  async function tryLogin() {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: adminPass }),
    });
    if (res.ok) {
      setLoggedIn(true);
    } else {
      setAdminError('Incorrect admin passphrase.');
      setAdminPass('');
    }
  }

  function saveSelection() {
    const el = articleBodyRef.current;
    const sel = window.getSelection();
    if (sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (el.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    }
  }

  function restoreSelection() {
    const el = articleBodyRef.current;
    el.focus();
    const sel = window.getSelection();
    sel.removeAllRanges();
    if (savedRangeRef.current) {
      sel.addRange(savedRangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      sel.addRange(range);
    }
  }

  function getBlockAncestor(node) {
    const el = articleBodyRef.current;
    while (node && node.parentNode !== el) node = node.parentNode;
    return node;
  }

  function insertBlock(html) {
    const el = articleBodyRef.current;
    el.focus();
    const sel = window.getSelection();
    let anchorNode = null;
    if (savedRangeRef.current && el.contains(savedRangeRef.current.startContainer)) {
      anchorNode = savedRangeRef.current.startContainer;
    } else if (sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      anchorNode = sel.getRangeAt(0).startContainer;
    }

    const temp = document.createElement('div');
    temp.innerHTML = html;
    const newNode = temp.firstElementChild;

    const blockAncestor = anchorNode ? getBlockAncestor(anchorNode) : null;
    if (blockAncestor && blockAncestor !== el && blockAncestor.parentNode === el) {
      blockAncestor.parentNode.insertBefore(newNode, blockAncestor.nextSibling);
    } else {
      el.appendChild(newNode);
    }

    const range = document.createRange();
    range.selectNodeContents(newNode);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
    savedRangeRef.current = range.cloneRange();
  }

  function runCmd(cmd) {
    restoreSelection();
    if (cmd === 'h2' || cmd === 'h3' || cmd === 'p') {
      document.execCommand('formatBlock', false, cmd);
    } else {
      document.execCommand(cmd, false, null);
    }
    saveSelection();
  }

  async function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setSaveStatus('Uploading image…');
    const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
    if (res.ok) {
      const data = await res.json();
      restoreSelection();
      document.execCommand('insertImage', false, data.url);
      saveSelection();
      setSaveStatus('Image uploaded — not saved yet');
    } else {
      setSaveStatus('Image upload failed');
    }
    e.target.value = '';
  }

  async function handleSave() {
    setSaveStatus('Saving…');
    const res = await fetch('/api/admin/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: articleBodyRef.current.innerHTML }),
    });
    setSaveStatus(res.ok ? 'Saved ✓' : 'Save failed');
  }

  if (!loggedIn) {
    return (
      <>
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <section id="adminGate" className="screen">
          <div className="plaque">
            <div className="eyebrow">Admin</div>
            <h1>The Living Archive</h1>
            <input
              id="adminPassInput"
              type="password"
              placeholder="Admin passphrase"
              autoComplete="off"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && tryLogin()}
            />
            <div id="adminError">{adminError}</div>
            <button id="adminLoginBtn" onClick={tryLogin}>Sign in</button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div id="adminToolbar">
        <button onClick={() => runCmd('bold')}><b>B</b></button>
        <button onClick={() => runCmd('italic')}><i>I</i></button>
        <button onClick={() => runCmd('h2')}>H2</button>
        <button onClick={() => runCmd('h3')}>H3</button>
        <button onClick={() => runCmd('p')}>¶</button>
        <button onClick={() => { saveSelection(); fileInputRef.current.click(); }}>+ Image</button>
        <button onClick={() => insertBlock(
          '<div class="phase"><div class="num">00</div><div class="body"><h3>Phase title</h3><p>Phase description goes here.</p></div></div>'
        )}>+ Roadmap Phase</button>
        <button onClick={() => insertBlock('<p class="placard">LABEL</p>')}>+ Label</button>
        <button onClick={() => insertBlock('<div class="rule"></div>')}>+ Divider</button>
        <span className="spacer"></span>
        <span className="note">{saveStatus}</span>
        <button id="saveBtn" onClick={handleSave}>Save</button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageChange}
      />
      <div style={{ background: 'var(--bone)', color: 'var(--ink)', minHeight: '100vh' }}>
        <div className="article-wrap">
          <div className="a-eyebrow">The Roadmap</div>
          <h1 className="a-title">The Living Archive</h1>
          <div
            id="articleBody"
            ref={articleBodyRef}
            contentEditable
            onMouseUp={saveSelection}
            onKeyUp={saveSelection}
            suppressContentEditableWarning
          />
        </div>
      </div>
    </>
  );
}
