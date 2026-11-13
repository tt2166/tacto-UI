(function () {
  var T = window.Tacto;
  var TICK_MS = 250;
  var CHIMES = [0, 160, 320, 900, 1060, 1220];

  var device = T.createDevice({ columns: 3, width: 300, fit: true, finish: 'flat', label: 'Kid’s timer' });
  var disc = createTimeDisc({ label: 'Minutes', value: 10 });
  device.add(T.createPanel({ content: disc, inset: 2 }), { span: [3, 3], at: [1, 1] });
  var go = T.createKey({ variant: 'raised', mode: 'latching', icon: T.KEY_ICONS.play, label: 'Start' });
  var reset = T.createKey({ variant: 'raised', icon: T.KEY_ICONS.reset, label: 'Reset' });
  device.add(go, { at: [1, 4] });
  device.add(reset, { at: [2, 4] });
  device.add(T.createPanel({ content: T.createGrille({ holes: 5, fine: true }), inset: 8 }), { at: [3, 4] });

  var setMinutes = 10;
  var endsAt = 0;
  var timer = 0;
  var say = function (word) { TactoPage.say(word + ' ' + Math.ceil(disc.value) + ' min'); };
  var showRunning = function (running) { go.setIcon(running ? T.KEY_ICONS.pause : T.KEY_ICONS.play, running ? 'Pause' : 'Start'); };
  var stop = function () { window.clearInterval(timer); timer = 0; showRunning(false); };
  var chime = function () { CHIMES.forEach(function (delay, index) { T.playSound('latch-on', { pitch: index % 3 === 2 ? 1.6 : 1.3, delay: delay }); }); };
  var tick = function () {
    var left = Math.max(0, endsAt - performance.now()) / 60000;
    disc.set(left, { silent: true });
    if (left <= 0) {
      stop();
      go.set(false, { silent: true });
      chime();
      say('Done');
      return;
    }
    say('Run');
  };
  disc.onChange(function (minutes, detail) {
    if (detail.source === 'api') return;
    stop();
    go.set(false, { silent: true });
    setMinutes = Math.ceil(minutes);
    say('Set');
  });
  go.onChange(function (on, detail) {
    if (!detail.committed || detail.source === 'api') return;
    if (on && disc.value > 0) {
      endsAt = performance.now() + disc.value * 60000;
      stop();
      timer = window.setInterval(tick, TICK_MS);
      showRunning(true);
      say('Run');
    } else {
      stop();
      if (on) go.set(false, { silent: true });
      say(disc.value > 0 ? 'Pause' : 'Set');
    }
  });
  reset.onChange(function (down, detail) {
    if (!down || detail.source === 'api') return;
    stop();
    go.set(false, { silent: true });
    disc.set(setMinutes, { silent: true });
    say('Set');
  });
  TactoPage.mount(device);
  say('Set');
})();
