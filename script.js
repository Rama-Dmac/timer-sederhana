(function () {
  var CIRCUMFERENCE = 565.49;
  var display = document.getElementById('display');
  var bar = document.getElementById('bar');
  var statusEl = document.getElementById('status');
  var startBtn = document.getElementById('start');
  var resetBtn = document.getElementById('reset');
  var presets = document.querySelectorAll('#presets button');
  var minutesInput = document.getElementById('minutes');
  var setBtn = document.getElementById('set');

  var totalMs = 5 * 60 * 1000;
  var remainingMs = totalMs;
  var endAt = 0;
  var tick = null;
  var running = false;

  function format(ms) {
    var s = Math.ceil(ms / 1000);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function render() {
    var text = format(remainingMs);
    display.textContent = text;
    document.title = running ? text + ' · Timer Sederhana' : 'Timer Sederhana';
    var progress = totalMs > 0 ? remainingMs / totalMs : 0;
    bar.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));
  }

  function setStatus(msg) { statusEl.textContent = msg; }

  function beep() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx();
      [0, 0.35, 0.7].forEach(function (delay) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.frequency.value = 880;
        o.connect(g); g.connect(ctx.destination);
        var t = ctx.currentTime + delay;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.start(t); o.stop(t + 0.28);
      });
    } catch (e) { /* suara tidak didukung */ }
  }

  function finish() {
    clearInterval(tick);
    running = false;
    remainingMs = 0;
    document.body.classList.add('done');
    startBtn.textContent = 'Mulai';
    setStatus('Waktu habis!');
    render();
    beep();
  }

  function loop() {
    remainingMs = endAt - Date.now();
    if (remainingMs <= 0) { finish(); return; }
    render();
  }

  function start() {
    if (remainingMs <= 0) remainingMs = totalMs;
    document.body.classList.remove('done');
    endAt = Date.now() + remainingMs;
    running = true;
    tick = setInterval(loop, 200);
    startBtn.textContent = 'Jeda';
    setStatus('Timer berjalan.');
    render();
  }

  function pause() {
    clearInterval(tick);
    remainingMs = Math.max(0, endAt - Date.now());
    running = false;
    startBtn.textContent = 'Lanjut';
    setStatus('Dijeda.');
    render();
  }

  function reset() {
    clearInterval(tick);
    running = false;
    remainingMs = totalMs;
    document.body.classList.remove('done');
    startBtn.textContent = 'Mulai';
    setStatus('Pilih durasi, lalu tekan Mulai.');
    render();
  }

  function setDuration(min) {
    totalMs = min * 60 * 1000;
    reset();
  }

  startBtn.addEventListener('click', function () { running ? pause() : start(); });
  resetBtn.addEventListener('click', reset);

  presets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      presets.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      minutesInput.value = '';
      setDuration(Number(btn.dataset.min));
    });
  });

  function applyCustom() {
    var min = Number(minutesInput.value);
    if (!min || min < 1 || min > 999) {
      setStatus('Masukkan angka 1 sampai 999 menit.');
      return;
    }
    presets.forEach(function (b) { b.classList.remove('active'); });
    setDuration(Math.floor(min));
  }
  setBtn.addEventListener('click', applyCustom);
  minutesInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') applyCustom();
  });

  render();
})();
