import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { GameContext, readPreferences, runtime } from './game/state';
import type { Mode, Panel, Place } from './game/state';
import { ringBell, setAudio, startAudio } from './game/audio';
import TouchControls from './components/ui/TouchControls';
import Modal from './components/ui/Modal';
import SceneBoundary from './components/ui/SceneBoundary';

const TempleScene = lazy(() => import('./scenes/TempleScene'));
const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
function App() {
  const [prefs, setPrefs] = useState(readPreferences), [started, setStarted] = useState(false);
  const [mode, setMode] = useState<Mode>('walk'), [panel, setPanel] = useState<Panel>('none');
  const [nearby, setNearby] = useState<Place>(null), [incense, setIncense] = useState(false);
  const [notice, setNotice] = useState(''), [now, setNow] = useState(() => Date.now()), [sitStart, setSitStart] = useState(0);
  const [track, setTrack] = useState<{ url: string; name: string } | null>(null), [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null), lastHour = useRef(new Date().toDateString() + new Date().getHours());
  const vi = prefs.language === 'vi';
  const t = (en: string, vn: string) => vi ? vn : en;
  const say = useCallback((message: string) => setNotice(message), []);
  useEffect(() => { try { localStorage.setItem('pagoda.preferences', JSON.stringify(prefs)); } catch { /* Storage may be disabled; current-session settings still work. */ } }, [prefs]);
  useEffect(() => {
    document.documentElement.lang = prefs.language;
    setAudio(prefs.volume, prefs.muted || !started, !playing);
    if (audio.current) { audio.current.volume = prefs.volume; audio.current.muted = prefs.muted; }
  }, [prefs, playing, started]);
  useEffect(() => { if (!notice) return; const id = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(id); }, [notice]);
  useEffect(() => {
    const id = setInterval(() => {
      const time = new Date(); setNow(time.getTime());
      const hour = time.toDateString() + time.getHours();
      if (started && !document.hidden && time.getMinutes() === 59 && time.getSeconds() >= 50 && runtime.monkJourney < time.getTime() - 25000) runtime.monkJourney = time.getTime() - (time.getSeconds() - 50) * 1000;
      if (hour !== lastHour.current) {
        lastHour.current = hour;
        if (started && !document.hidden && time.getMinutes() === 0 && time.getSeconds() < 3) {
          runtime.bellAt = time.getTime(); runtime.monkJourney = time.getTime() - 10000; ringBell();
          say(vi ? 'Thầy đang thỉnh chuông đầu giờ.' : 'The monk welcomes the hour with a bell.');
        }
      }
    }, 500);
    return () => clearInterval(id);
  }, [started, vi, say]);
  useEffect(() => {
    if (mode !== 'bow') return;
    const id = setTimeout(() => setMode('walk'), 4200);
    return () => clearTimeout(id);
  }, [mode]);
  useEffect(() => () => { if (track) URL.revokeObjectURL(track.url); }, [track]);
  const stand = useCallback(() => {
    setMode('walk');
    if (sitStart) say(`${vi ? 'Thời gian tĩnh tọa' : 'Time in stillness'} · ${formatTime(Math.floor((Date.now() - sitStart) / 1000))}`);
    setSitStart(0);
  }, [sitStart, vi, say]);
  const interact = useCallback(() => {
    if (!started || panel !== 'none') return;
    if (mode === 'meditate') { stand(); return; }
    if (mode !== 'walk') return;
    runtime.move.x = 0; runtime.move.y = 0;
    if (nearby === 'incense') { setIncense(true); say(vi ? 'Một nén hương, một phút lắng lòng.' : 'An offering of incense. A moment to reflect.'); }
    if (nearby === 'bow') setMode('bow');
    if (nearby === 'sit') { setMode('meditate'); setSitStart(Date.now()); }
    if (nearby === 'listen') setPanel('listen');
  }, [started, panel, mode, nearby, stand, vi, say]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches('input, select, textarea')) return;
      if (event.code === 'KeyE' && !event.repeat) interact();
      if (event.code === 'Escape' && started) {
        if (panel !== 'none') setPanel('none'); else if (mode !== 'walk') stand(); else setPanel('settings');
      }
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [interact, started, panel, mode, stand]);
  async function enter() {
    // Audio permission must never block entry to the temple.
    setStarted(true);
    try { await startAudio(); } catch { say(t('Audio is unavailable; you can still explore.', 'Không thể mở âm thanh; bạn vẫn có thể tham quan.')); }
  }
  function loadTrack(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) { say(t('Choose an audio file smaller than 40 MB.', 'Chọn tệp âm thanh nhỏ hơn 40 MB.')); return; }
    audio.current?.pause(); setPlaying(false); setTrack({ url: URL.createObjectURL(file), name: file.name });
    event.target.value = '';
  }
  async function toggleTrack() {
    if (!audio.current || !track) return;
    if (playing) audio.current.pause();
    else try { await startAudio(); await audio.current.play(); } catch { say(t('This recording could not play. Try MP3, M4A, or WAV.', 'Không thể phát tệp này. Hãy thử MP3, M4A hoặc WAV.')); }
  }
  const prompt = mode === 'meditate' ? t('Stand up', 'Đứng dậy') : nearby === 'incense' ? t(incense ? 'Reflect by the incense' : 'Offer incense', incense ? 'Lắng lòng bên hương' : 'Thắp hương') : nearby === 'bow' ? t('Bow respectfully', 'Lễ Phật') : nearby === 'listen' ? t('Choose listening', 'Chọn âm thanh') : nearby === 'sit' ? t('Sit in stillness', 'Tĩnh tọa') : '';
  const closePanel = () => setPanel('none');
  const elapsed = sitStart ? Math.max(0, Math.floor((now - sitStart) / 1000)) : 0;
  return <GameContext.Provider value={{ started, mode, panel, nearby, incense, prefs, setNearby }}>
    <main className="temple-app">
      <SceneBoundary><Suspense fallback={<div className="loading" role="status">{t('Opening the temple…', 'Đang mở cửa chùa…')}</div>}><TempleScene /></Suspense></SceneBoundary>
      <div className="vignette" />
      <TouchControls key={`${panel}:${mode}:${started}`} disabled={!started || panel !== 'none' || mode !== 'walk'} label={t('Drag below to move; drag above to look', 'Kéo bên dưới để đi; kéo bên trên để nhìn')} />
      <header className="hud-header"><div><span className="eyebrow">CHÙA ONLINE</span><h1>Pagoda Online</h1></div>
        <div className="header-actions"><button className="icon-button" aria-label={t('Listening', 'Âm thanh')} onClick={() => setPanel('listen')}>♫</button><button className="icon-button" aria-label={t('Settings and pause', 'Cài đặt và tạm dừng')} onClick={() => setPanel('settings')}>☷</button></div>
      </header>
      {started && <>
        <div className="place-label"><span className="fine-line" />{t('The worship hall', 'Chánh điện')}<span className="fine-line" /></div>
        {mode === 'meditate' && <div className="meditation-label"><span className="eyebrow">{t('A moment of stillness', 'Một phút lắng lòng')}</span>{prefs.timer && <time>{formatTime(elapsed)}</time>}<p>{t('Nothing to achieve. Simply be here.', 'Không cần vội. Chỉ cần hiện diện.')}</p></div>}
        {mode === 'bow' && <div className="activity-label">{t('A moment of reverence', 'Một phút thành kính')}</div>}
        {nearby === 'bell' && mode === 'walk' && <div className="bell-note">{t('The monk rings this bell every hour, on the hour.', 'Chuông được thầy thỉnh vào đầu mỗi giờ.')}</div>}
        {prompt && mode !== 'bow' && <button className="interaction" onClick={interact}><span className="key-hint">E</span>{prompt}<span className="action-mark">✧</span></button>}
        <footer className="hud-footer"><span>{t('A quiet place to return to', 'Chốn bình yên để trở về')}</span><button className="text-button" onClick={() => { runtime.yaw = 0; runtime.pitch = .24; runtime.zoom = 3.6; }}>{t('Center view', 'Chỉnh góc nhìn')}</button></footer>
        {mode === 'walk' && <div className="movement-hint">{t('Touch anywhere below to walk · Drag above to look', 'Chạm vùng dưới để đi · Kéo vùng trên để nhìn')}<small>WASD / ↑↓←→ · E</small></div>}
        {playing && track && <button className="now-playing" onClick={() => setPanel('listen')}>♫ <span>{track.name}</span></button>}
      </>}
      {!started && <div className="welcome"><div className="welcome-content"><span className="lotus-mark" aria-hidden="true">❋</span><span className="eyebrow">{t('A little space for stillness', 'Một khoảng lặng bình yên')}</span><h2>{t('Come as you are.', 'Thảnh thơi về chùa.')}<br /><em>{t('Stay a while.', 'An trú nơi đây.')}</em></h2><p>{t('Step into a peaceful temple. Light incense, sit quietly, and let the outside world soften.', 'Bước vào chánh điện bình yên. Thắp nén hương, ngồi tĩnh lặng, để lòng nhẹ nhàng hơn.')}</p><button className="primary" onClick={enter}>{t('Enter the temple', 'Vào chùa')} <span>✧</span></button><div className="welcome-options"><button onClick={() => setPrefs({ ...prefs, language: vi ? 'en' : 'vi' })}>Tiếng Việt / English</button><span>{t('Sound optional · No account needed', 'Âm thanh tùy chọn · Không cần tài khoản')}</span></div></div></div>}
      {notice && <div className="toast" role="status">{notice}</div>}
      {panel !== 'none' && <Modal title={panel === 'settings' ? t('Make yourself comfortable', 'An trú thoải mái') : t('Listen, and be here', 'Lắng nghe, an trú')} close={closePanel}>
        {panel === 'settings' ? <>
          <p className="modal-intro">{t('Movement is paused. Take your time.', 'Đã tạm dừng di chuyển. Bạn cứ thong thả.')}</p>
          <label className="setting">{t('Language', 'Ngôn ngữ')}<select value={prefs.language} onChange={e => setPrefs({ ...prefs, language: e.target.value as 'en' | 'vi' })}><option value="en">English</option><option value="vi">Tiếng Việt</option></select></label>
          <label className="setting">{t('Volume', 'Âm lượng')}<input aria-label={t('Volume', 'Âm lượng')} type="range" min="0" max="1" step=".01" value={prefs.volume} onChange={e => setPrefs({ ...prefs, volume: +e.target.value })} /></label>
          <label className="setting">{t('Mute all sound', 'Tắt âm thanh')}<input type="checkbox" checked={prefs.muted} onChange={e => setPrefs({ ...prefs, muted: e.target.checked })} /></label>
          <label className="setting">{t('Show sitting timer', 'Hiện giờ tĩnh tọa')}<input type="checkbox" checked={prefs.timer} onChange={e => setPrefs({ ...prefs, timer: e.target.checked })} /></label>
          <label className="setting">{t('Reduced motion', 'Giảm chuyển động')}<input type="checkbox" checked={prefs.reducedMotion} onChange={e => setPrefs({ ...prefs, reducedMotion: e.target.checked })} /></label>
          <label className="setting">{t('Camera distance', 'Khoảng cách máy quay')}<input aria-label={t('Camera distance', 'Khoảng cách máy quay')} type="range" min="2.2" max="4.1" step=".1" defaultValue={runtime.zoom} onChange={e => { runtime.zoom = +e.target.value; }} /></label>
          <label className="setting">{t('Rendering quality', 'Chất lượng hình ảnh')}<select value={prefs.quality} onChange={e => setPrefs({ ...prefs, quality: e.target.value as 'low' | 'high' })}><option value="low">{t('Gentle on battery', 'Tiết kiệm pin')}</option><option value="high">{t('Detailed shadows', 'Bóng đổ chi tiết')}</option></select></label>
          <div className="help-card">{t('Lower screen: floating joystick. Upper screen: drag to look. Use two fingers to move and look together. On desktop: WASD, mouse drag, wheel, E, Esc.', 'Vùng dưới: cần điều khiển nổi. Vùng trên: kéo để nhìn. Dùng hai ngón để đi và nhìn cùng lúc. Máy tính: WASD, kéo chuột, cuộn, E, Esc.')}</div>
          <p className="credits">{t('Original procedural art and synthesized ambience. No external models or recordings are included. Visitor characters are local simulations.', 'Hình khối và âm nền tự tạo. Chưa dùng mô hình hay bản thu bên ngoài. Khách trong chùa là nhân vật mô phỏng.')}</p>
          <button className="primary" onClick={closePanel}>{t('Return to the hall', 'Trở về chánh điện')}</button>
        </> : <>
          <p className="modal-intro">{t('Choose your own recording. It keeps playing as you explore or sit.', 'Chọn bản thu của bạn. Âm thanh tiếp tục khi bạn đi hoặc ngồi tĩnh tọa.')}</p>
          <div className="audio-card"><span className="audio-icon">≈</span><div><strong>{t('Quiet temple air', 'Gió nhẹ chốn thiền môn')}</strong><p>{t('Original, gently synthesized ambience', 'Âm nền nhẹ nhàng, tự tạo')}</p></div></div>
          <button className="secondary" onClick={() => { audio.current?.pause(); setPlaying(false); }}>{t('Use temple ambience', 'Dùng âm nền chùa')}</button>
          <label className="file-label">{t('Choose a chanting recording', 'Chọn bản thu tụng kinh')}<input type="file" accept="audio/*" onChange={loadTrack} /></label>
          {track && <div className="track"><strong>{track.name}</strong><button className="primary" onClick={toggleTrack}>{playing ? t('Pause recording', 'Tạm dừng') : t('Play recording', 'Phát bản thu')}</button></div>}
          <label className="setting">{t('Volume', 'Âm lượng')}<input aria-label={t('Volume', 'Âm lượng')} type="range" min="0" max="1" step=".01" value={prefs.volume} onChange={e => setPrefs({ ...prefs, volume: +e.target.value })} /></label>
          <p className="credits">{t('Files stay on your device and are not uploaded. Select them again after reloading. Licensed chanting tracks will be added after verification.', 'Tệp ở trên thiết bị, không được tải lên. Cần chọn lại sau khi tải lại trang. Bản thu tụng kinh sẽ được thêm sau khi xác minh giấy phép.')}</p>
        </>}
      </Modal>}
      <audio ref={audio} src={track?.url} loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); say(t('This audio file could not load.', 'Không thể mở tệp âm thanh.')); }} />
    </main>
  </GameContext.Provider>;
}
export default App;
