// ---------- Replay as a video file: films the replay with its sound while it plays, then hands it over as a download ----------
// It follows what you do: another camera, slow motion or a jump are all in the film. While the replay stands still, so does the recorder.
// The frames are taken before the glass panels are drawn (draw() in core/05-post.js), so no button is in the picture
const VTYPES = ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/mp4;codecs=avc1.4D0033,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'],
  vidType = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? VTYPES.find(t => MediaRecorder.isTypeSupported(t)) : null;
let vid = null;
$('rVid').hidden = !vidType;
function vidLabel() {
  const s = vid ? Math.floor(vid.len) : 0;
  const t = vid ? `<i></i>Save now ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '⬇ Download video';
  if ($('rVid').innerHTML != t) $('rVid').innerHTML = t;
  $('rVid').classList.toggle('rec', !!vid);
}
const vidToast = (a, b) => {
  toast(a, b);
  const t = toastT;
  setTimeout(() => toastT == t && toast(''), 4500);
};
function vidStart() {
  if (vid || !rp || !vidType) return;
  const C = rn.domElement,
    k = Math.min(1, 1920 / Math.max(C.width, C.height)),
    c = document.createElement('canvas');
  c.width = Math.round((C.width * k) / 2) * 2; // video sizes are even
  c.height = Math.round((C.height * k) / 2) * 2;
  const st = c.captureStream(60);
  let ear = null;
  audio();
  if (au) {
    ear = au.createMediaStreamDestination();
    vol.connect(ear);
    st.addTrack(ear.stream.getAudioTracks()[0]);
  }
  let R;
  try {
    R = new MediaRecorder(st, { mimeType: vidType, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192e3 });
  } catch (e) {
    if (ear) vol.disconnect(ear);
    return vidToast('Video not possible', 'This browser cannot record the replay');
  }
  const v = (vid = { R, c, x: c.getContext('2d', { alpha: false }), ear, st, parts: [], len: 0, at: performance.now(), end: 0, name: `butter-landing-${plane.S.id}-${new Date().toLocaleString('sv').replace(/[ :]/g, '-')}`.toLowerCase() });
  R.ondataavailable = e => e.data.size && v.parts.push(e.data);
  R.onerror = () => vidStop();
  R.onstop = () => {
    if (ear) vol.disconnect(ear);
    st.getTracks().forEach(t => t.stop());
    if (vid == v) vid = null;
    vidLabel();
    const b = new Blob(v.parts, { type: vidType.split(';')[0] });
    if (!b.size) return vidToast('No video made', 'Play the replay while it records');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = v.name + (/mp4/.test(vidType) ? '.mp4' : '.webm');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    vidToast('Video ready', `${Math.round(v.len)} seconds, ${Math.max(1, Math.round(b.size / 1e6))} MB`);
  };
  // from where the slider stands; from the end it goes back to just before the touchdown
  if (rp.t >= rp.b - 0.05 && rp.dir > 0) rp.play = false;
  if (!rp.play) play();
  vidGrab();
  R.start(1000);
  vidLabel();
  vidToast('Recording the replay', 'It saves itself at the end. You can change camera and speed');
}
function vidStop() {
  if (vid && vid.R.state != 'inactive') vid.R.stop();
}
// called for every drawn frame, before the glass
function vidGrab() {
  const v = vid,
    now = performance.now();
  if (!v || v.R.state == 'inactive' && v.len) return;
  if (mode != 'replay') return vidStop();
  const end = rp.t >= rp.b && rp.dir > 0;
  if (v.R.state == 'recording') v.len += Math.min(now - v.at, 250) / 1000;
  v.at = now;
  if (end) {
    v.end = v.end || now;
    if (now - v.end > 700) return vidStop(); // the last picture stays for a moment
  } else v.end = 0;
  if (v.R.state == 'recording' && !rp.play && !end) v.R.pause();
  else if (v.R.state == 'paused' && (rp.play || end)) v.R.resume();
  const C = rn.domElement,
    k = Math.max(v.c.width / C.width, v.c.height / C.height); // fills the film when the window changes its shape
  v.x.drawImage(C, (v.c.width - C.width * k) / 2, (v.c.height - C.height * k) / 2, C.width * k, C.height * k);
  vidLabel();
}
$('rVid').onclick = () => (vid ? vidStop() : vidStart());
// a hidden window draws nothing: the film waits for it
document.addEventListener('visibilitychange', () => {
  if (document.hidden && vid && vid.R.state == 'recording') vid.R.pause();
});
vidLabel();
