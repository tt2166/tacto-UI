(function () {
  var T = window.Tacto;
  var MAX_MINUTES = 60;
  var TICK_MS = 200;
  var ALARM_RINGS = 6;
  var ALARM_GAP_MS = 420;

  var device = T.createDevice({ columns: 3, width: 300, fit: true, finish: 'flat', label: 'Kitchen timer' });
  var screen = T.createScreen({ label: 'Timer display', caption: 'Set', value: '05:00', note: 'Turn the knob' });
  device.add(screen, { span: [3, 1], at: [1, 1], fitHeight: true });

  var dial = T.createWellKnob({ label: 'Minutes', min: 0, max: MAX_MINUTES, value: 5, format: function (v) { return v + ' min'; } });
  device.add(T.createPanel({ content: dial, text: 'Minutes', textPlace: 'top', inset: 6 }), { span: [2, 2], at: [1, 2] });

  var start = T.createKey({ variant: 'raised', mode: 'latching', text: 'Start', label: 'Start', lamp: true, className: 'kitchen-timer__key' });
  var reset = T.createKey({ variant: 'raised', text: 'Reset', label: 'Reset', className: 'kitchen-timer__key' });
  device.add(start, { at: [3, 2] });
  device.add(reset, { at: [3, 3] });
  device.add(T.createPanel({ content: T.createGrille({ holes: 7, fine: true }), inset: 8 }), { span: [3, 1], at: [1, 4] });

  var remainingMs = 5 * 60000;
  var endsAt = 0;
  var timer = 0;
  var ringing = 0;
  var clock = function (ms) {
    var total = Math.ceil(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };
  var show = function (caption, note) { screen.show(caption, clock(remainingMs), note); TactoPage.say(caption + ' ' + clock(remainingMs)); };
  var stop = function () { window.clearInterval(timer); timer = 0; };
  var ring = function () {
    if (ringing >= ALARM_RINGS) { ringing = 0; show('Done', 'Reset to go again'); return; }
    ringing += 1;
    T.playSound('latch-on', { pitch: 1.4 });
    T.playSound('latch-on', { pitch: 1.4, delay: 120 });
    window.setTimeout(ring, ALARM_GAP_MS);
  };
  var tick = function () {
    remainingMs = Math.max(0, endsAt - performance.now());
    if (remainingMs <= 0) {
      stop();
      start.set(false, { silent: true });
      show('Time', 'Ringing');
      ring();
      return;
    }
    show('Running', 'Press Start to pause');
  };

  dial.onChange(function (minutes, detail) {
    if (detail.source === 'api') return;
    if (timer) { stop(); start.set(false, { silent: true }); }
    remainingMs = minutes * 60000;
    show('Set', 'Press Start');
  });
  start.onChange(function (on, detail) {
    if (!detail.committed || detail.source === 'api') return;
    if (on && remainingMs > 0) {
      endsAt = performance.now() + remainingMs;
      stop();
      timer = window.setInterval(tick, TICK_MS);
      show('Running', 'Press Start to pause');
    } else {
      stop();
      if (on) start.set(false, { silent: true });
      show(remainingMs > 0 ? 'Paused' : 'Set', remainingMs > 0 ? 'Press Start' : 'Turn the knob');
    }
  });
  reset.onChange(function (down, detail) {
    if (!down || detail.source === 'api') return;
    stop();
    ringing = ALARM_RINGS;
    start.set(false, { silent: true });
    remainingMs = dial.value * 60000;
    show('Set', 'Press Start');
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && timer) tick(); });

  show('Set', 'Press Start');
  TactoPage.mount(device);
})();
