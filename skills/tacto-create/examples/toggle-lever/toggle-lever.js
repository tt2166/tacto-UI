(function () {
  var T = window.Tacto;
  var LEVER_REACH = 1;
  var FLIP_MS = 260;

  function createToggleLever(options) {
    options = options || {};
    var el = T.h('button', undefined, { type: 'button', role: 'switch' });
    T.applyBase(el, 'tacto-toggle-lever', { label: options.label || 'Toggle', className: options.className });
    var shadow = T.span('tacto-toggle-lever__shadow');
    var stalk = T.span('tacto-toggle-lever__stalk');
    var ball = T.span('tacto-toggle-lever__ball');
    var lever = T.span('tacto-toggle-lever__lever', [shadow, stalk, ball]);
    var nut = T.span('tacto-toggle-lever__nut', [T.span('tacto-toggle-lever__thread')]);
    var onMark = T.span('tacto-toggle-lever__legend tacto-toggle-lever__legend--on', [options.onText || 'On']);
    var offMark = T.span('tacto-toggle-lever__legend tacto-toggle-lever__legend--off', [options.offText || 'Off']);
    el.append(onMark, T.span('tacto-toggle-lever__plate', [nut, lever]), offMark);

    var core = T.createCore(el, !!options.value, options.onChange);
    var sound = T.controlSound(options.sound, el);
    var tilt = core.value ? LEVER_REACH : -LEVER_REACH;
    var motion = null;
    var paint = function () {
      el.style.setProperty('--tacto-toggle-lever-tilt', tilt.toFixed(3));
      el.style.setProperty('--tacto-toggle-lever-near', (1 - Math.min(1, Math.abs(tilt))).toFixed(3));
      el.dataset.facing = Math.abs(tilt) < 0.12 ? 'out' : '';
    };
    var render = function (setOptions) {
      el.setAttribute('aria-checked', String(core.value));
      el.dataset.state = core.value ? 'on' : 'off';
      var target = core.value ? LEVER_REACH : -LEVER_REACH;
      if (motion) motion.cancel();
      if (setOptions && setOptions.instant) { tilt = target; paint(); return; }
      motion = T.tween(tilt, target, FLIP_MS, function (value) { tilt = value; paint(); }, function (t) {
        var c1 = 1.6;
        var c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      });
    };
    var flip = function (next, source) {
      if (core.disabled || next === core.value) return;
      core.value = next;
      sound.play('switch-leave');
      sound.play(next ? 'switch-on' : 'switch-off', { delay: Math.round(FLIP_MS * 0.45) });
      render();
      core.emit(source, true);
    };

    var startY = 0;
    var dragged = false;
    var stopDrag = T.onDrag(el, {
      canStart: function () { return !core.disabled; },
      start: function (event) { startY = event.clientY; dragged = false; el.setAttribute('data-held', ''); },
      move: function (event) {
        var dy = event.clientY - startY;
        if (Math.abs(dy) < 10) return;
        dragged = true;
        flip(dy < 0, 'pointer');
      },
      end: function () { el.removeAttribute('data-held'); },
    });
    var onClick = function (event) {
      if (dragged) { dragged = false; return; }
      flip(!core.value, event.detail === 0 ? 'keyboard' : 'pointer');
    };
    var onKey = function (event) {
      if (event.key === 'ArrowUp') { event.preventDefault(); flip(true, 'keyboard'); }
      if (event.key === 'ArrowDown') { event.preventDefault(); flip(false, 'keyboard'); }
    };
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    core.addCleanup(function () { stopDrag(); if (motion) motion.cancel(); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); });
    render({ instant: true });

    var control = T.exposeControl({
      el: el,
      core: core,
      render: function (setOptions) { render(setOptions); },
      normalise: function (value) { return !!value; },
      applyDisabled: function (disabled) { el.disabled = disabled; },
    }, { toggle: function () { flip(!core.value, 'api'); } });
    if (options.disabled) control.setDisabled(true);
    return control;
  }

  window.createToggleLever = createToggleLever;
  if (window.TactoPage) {
    TactoPage.mount(createToggleLever({ label: 'Power', value: true }), { read: function (on) { return on ? 'On' : 'Off'; } });
  }
})();
