import { useEffect, useRef, useState } from 'react';
import { createMatch } from './game.js';
import { Volume2, VolumeX, Maximize2, Play, RotateCcw } from 'lucide-react';

export default function App() {
  const mountRef = useRef(null);
  const matchRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState([0, 0]);
  const [clock, setClock] = useState(0);
  const [muted, setMuted] = useState(true);
  const [notice, setNotice] = useState('READY FOR KICK-OFF');

  useEffect(() => {
    if (!mountRef.current) return;
    const match = createMatch(mountRef.current, {
      onScore: (team) => setScore(s => team === 'home' ? [s[0] + 1, s[1]] : [s[0], s[1] + 1]),
      onClock: setClock,
      onNotice: setNotice,
    });
    matchRef.current = match;
    return () => match.destroy();
  }, []);

  const begin = () => { matchRef.current?.start(); setStarted(true); };
  const restart = () => { matchRef.current?.reset(); setScore([0, 0]); setClock(0); setStarted(true); };
  const touch = (action, active) => matchRef.current?.setTouch(action, active);
  const fullscreen = () => document.documentElement.requestFullscreen?.();

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">V</span><div><strong>VORTEX<span>FC</span></strong><small>THE BEAUTIFUL GAME</small></div></div>
      <div className="live-pill"><i /> {started ? 'MATCH LIVE' : 'MATCH DAY'}</div>
      <button className="icon-btn" onClick={() => setMuted(v => !v)} aria-label="Toggle sound">{muted ? <VolumeX/> : <Volume2/>}</button>
    </header>

    <section className="match-wrap">
      <div className="match-heading"><div><span className="eyebrow">EXHIBITION MATCH · 3D SIMULATION</span><h1>EL CLÁSICO</h1></div><button className="icon-btn fullscreen" onClick={fullscreen} aria-label="Fullscreen"><Maximize2/></button></div>
      <div className="scoreboard">
        <div className="team home"><span className="crest madrid">R</span><div><b>REAL MADRID</b><small>HOME</small></div></div>
        <div className="score-center"><div className="score">{score[0]} <em>:</em> {score[1]}</div><div className="timer">{String(Math.floor(clock / 60)).padStart(2,'0')}:{String(clock % 60).padStart(2,'0')}</div></div>
        <div className="team away"><div><b>BARCELONA</b><small>AWAY</small></div><span className="crest barca">B</span></div>
      </div>

      <div className="game-frame">
        <div className="canvas-mount" ref={mountRef} />
        {!started && <div className="kickoff-overlay"><div className="kickoff-card"><span className="eyebrow">VORTEX FC · FIRST PLAYABLE BUILD</span><h2>Own the moment.</h2><p>Take control of the attack. Find space, make the pass and hit the target.</p><button className="play-btn" onClick={begin}><Play size={18} fill="currentColor"/> KICK OFF</button><small>WASD / ARROWS TO MOVE · SPACE TO SHOOT · E TO PASS</small></div></div>}
        <div className="frame-status">{notice}</div>
      </div>

      <div className="controls-row">
        <div className="control-copy"><b>CONTROLS</b><span>Move: WASD / arrows</span><span>Pass: E · Shoot: Space · Sprint: Shift</span></div>
        <button className="restart-btn" onClick={restart}><RotateCcw size={15}/> RESTART MATCH</button>
      </div>
      <div className="touch-controls">
        <div className="dpad">
          <button onTouchStart={() => touch('up',true)} onTouchEnd={() => touch('up',false)}>▲</button>
          <div><button onTouchStart={() => touch('left',true)} onTouchEnd={() => touch('left',false)}>◀</button><button onTouchStart={() => touch('down',true)} onTouchEnd={() => touch('down',false)}>▼</button><button onTouchStart={() => touch('right',true)} onTouchEnd={() => touch('right',false)}>▶</button></div>
        </div>
        <div className="action-buttons"><button onTouchStart={() => touch('pass',true)} onTouchEnd={() => touch('pass',false)}>PASS</button><button className="shoot" onTouchStart={() => touch('shoot',true)} onTouchEnd={() => touch('shoot',false)}>SHOOT</button><button onTouchStart={() => touch('sprint',true)} onTouchEnd={() => touch('sprint',false)}>SPRINT</button></div>
      </div>
    </section>
    <footer><span>VORTEX FC</span> · BUILD 0.1.0 <span className="footer-right">A GAME IN THE MAKING</span></footer>
  </main>;
}