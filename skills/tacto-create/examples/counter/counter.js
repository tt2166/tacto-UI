(function () {
  var T = window.Tacto;
  var PIXELS_PER_COUNT = 9;

  function createCounter(options) {
    options = options || {};
    var digits = Math.max(1, Math.min(6, options.digits || 3));
    var max = Math.pow(10, digits) - 1;
    var el = T.h('div', undefined, { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': max });
    T.applyBase(el, 'tacto-counter', { label: options.label || 'Counter', className: options.className });
    el.tabIndex = 0;
    var window_ = T.span('tacto-counter__window');
    var strips = [];
    for (var place = digits - 1; place >= 0; place -= 1) {
      var strip = T.span('tacto-counter__strip');
      for (var figure = 0; figure <= 10; figure += 1) strip.append(T.span('tacto-counter__figure', [String(figure % 10)]));
      var drum = T.span('tacto-counter__drum', [strip, T.span('tacto-counter__curve')]);
      if (place === 0) drum.dataset.variant = 'units';
      window_.append(drum);
      strips.push({ place: place, strip: strip, shown: 0 });
    }
    el.append(window_);

    var clamp = function (value) { return Math.max(0, Math.min(max, Math.round(value))); };
    var core = T.createCore(el, clamp(options.value || 0), options.onChange);
    var sound = T.controlSound(options.sound, el);
    var travel = T.travelSound(sound, core.value / max, { notches: max + 1, voice: 'wheel' });

    var roll = function (item, figure) {
      var from = item.shown;
      if (figure === from) return;
      var wraps = from === 9 && figure === 0;
      item.strip.style.transition = '';
      item.strip.style.setProperty('--tacto-counter-at', String(wraps ? 10 : figure));
      item.shown = figure;
      if (wraps) {
        window.setTimeout(function () {
          item.strip.style.transition = 'none';
          item.strip.style.setProperty('--tacto-counter-at', '0');
        }, 200);
      }
    };
    var render = function () {
      strips.forEach(function (item) { roll(item, Math.floor(core.value / Math.pow(10, item.place)) % 10); });
      el.setAttribute('aria-valuenow', String(core.value));
      el.setAttribute('aria-valuetext', String(core.value).padStart(digits, '0'));
    };
    var move = function (value, source, committed) {
      var next = clamp(value);
      var changed = next !== core.value;
      core.value = next;
      if (source === 'keyboard') travel.step(next / max);
      else travel.move(next / max, source !== 'api');
      render();
      if (changed || committed) core.emit(source, committed);
    };

    var startY = 0;
    var startValue = 0;
    var stopDrag = T.onDrag(el, {
      canStart: function () { return !core.disabled; },
      start: function (event) { startY = event.clientY; startValue = core.value; el.setAttribute('data-dragging', ''); el.focus({ preventScroll: true }); },
      move: function (event) { move(startValue + (startY - event.clientY) / PIXELS_PER_COUNT, 'pointer', false); },
      end: function () { el.removeAttribute('data-dragging'); core.emit('pointer', true); },
    });
    var onWheel = function (event) {
      if (core.disabled) return;
      event.preventDefault();
      move(core.value + (event.deltaY < 0 ? 1 : -1), 'wheel', true);
    };
    var onKey = function (event) {
      if (core.disabled) return;
      var moves = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
      if (event.key === 'Home') { event.preventDefault(); move(0, 'keyboard', true); return; }
      if (event.key === 'End') { event.preventDefault(); move(max, 'keyboard', true); return; }
      if (moves[event.key] === undefined) return;
      event.preventDefault();
      move(core.value + moves[event.key], 'keyboard', true);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('keydown', onKey);
    core.addCleanup(function () { stopDrag(); el.removeEventListener('wheel', onWheel); el.removeEventListener('keydown', onKey); });
    render();

    var control = T.exposeControl({
      el: el,
      core: core,
      render: function () { travel.move(core.value / max, false); render(); },
      normalise: clamp,
      applyDisabled: function (disabled) { el.tabIndex = disabled ? -1 : 0; },
    }, { reset: function () { move(0, 'api', true); } });
    if (options.disabled) control.setDisabled(true);
    return control;
  }

  window.createCounter = createCounter;
  if (window.TactoPage) {
    var counter = createCounter({ label: 'Tape counter', value: 128 });
    var zero = Tacto.createKey({ variant: 'round', text: '0', label: 'Reset the counter', size: 60 });
    zero.onChange(function (down, detail) { if (down && detail.source !== 'api') counter.reset(); });
    TactoPage.mount(counter, { read: function (value) { return String(value).padStart(3, '0'); } });
    TactoPage.mount(zero);
  }
})();
