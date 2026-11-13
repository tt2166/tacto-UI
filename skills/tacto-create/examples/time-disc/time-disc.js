(function () {
  var T = window.Tacto;
  var FIGURES = [0, 10, 20, 30, 40, 50];

  function createTimeDisc(options) {
    options = options || {};
    var max = options.max || 60;
    var el = T.h('div', undefined, { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': max });
    T.applyBase(el, 'tacto-time-disc', { label: options.label || 'Minutes', className: options.className });
    el.tabIndex = 0;
    var scale = T.svg('svg', { class: 'tacto-time-disc__scale', viewBox: '-100 -100 200 200', 'aria-hidden': 'true' }, el);
    for (var minute = 0; minute < max; minute += 1) {
      var angle = (minute / max) * Math.PI * 2;
      var major = minute % 5 === 0;
      var inner = major ? 76 : 79;
      T.svg('line', { class: major ? 'tacto-time-disc__tick tacto-time-disc__tick--major' : 'tacto-time-disc__tick', x1: (Math.sin(angle) * inner).toFixed(2), y1: (-Math.cos(angle) * inner).toFixed(2), x2: (Math.sin(angle) * 83).toFixed(2), y2: (-Math.cos(angle) * 83).toFixed(2) }, scale);
    }
    FIGURES.forEach(function (figure) {
      var angle = (figure / max) * Math.PI * 2;
      var text = T.svg('text', { class: 'tacto-time-disc__figure', x: (Math.sin(angle) * 92).toFixed(2), y: (-Math.cos(angle) * 92).toFixed(2) }, scale);
      text.textContent = String(figure);
    });
    el.append(T.span('tacto-time-disc__well', [T.span('tacto-time-disc__wedge')]), T.span('tacto-time-disc__hub'));

    var clamp = function (value) { return Math.max(0, Math.min(max, value)); };
    var core = T.createCore(el, clamp(options.value || 0), options.onChange);
    var sound = T.controlSound(options.sound, el);
    var travel = T.travelSound(sound, core.value / max, { notches: max + 1, voice: 'grain' });
    var render = function () {
      el.style.setProperty('--tacto-time-disc-p', (core.value / max).toFixed(4));
      el.setAttribute('aria-valuenow', String(Math.ceil(core.value)));
      el.setAttribute('aria-valuetext', Math.ceil(core.value) + ' minutes');
    };
    var move = function (value, source, committed) {
      var next = clamp(source === 'api' ? value : Math.round(value));
      var changed = next !== core.value;
      core.value = next;
      if (source === 'keyboard') travel.step(next / max);
      else travel.move(next / max, source !== 'api');
      render();
      if (changed || committed) core.emit(source, committed);
    };
    var valueAt = function (event) {
      var box = el.getBoundingClientRect();
      var angle = Math.atan2(event.clientX - (box.left + box.width / 2), (box.top + box.height / 2) - event.clientY);
      if (angle < 0) angle += Math.PI * 2;
      var minutes = (angle / (Math.PI * 2)) * max;
      if (core.value > max * 0.75 && minutes < max * 0.25) return max;
      if (core.value < max * 0.25 && minutes > max * 0.75) return 0;
      return minutes;
    };
    var stopDrag = T.onDrag(el, {
      canStart: function () { return !core.disabled; },
      start: function (event) { el.setAttribute('data-dragging', ''); el.focus({ preventScroll: true }); move(valueAt(event), 'pointer', false); },
      move: function (event) { move(valueAt(event), 'pointer', false); },
      end: function () { el.removeAttribute('data-dragging'); core.emit('pointer', true); },
    });
    var onKey = function (event) {
      if (core.disabled) return;
      var moves = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 };
      if (event.key === 'Home') { event.preventDefault(); move(0, 'keyboard', true); return; }
      if (event.key === 'End') { event.preventDefault(); move(max, 'keyboard', true); return; }
      if (moves[event.key] === undefined) return;
      event.preventDefault();
      move(Math.ceil(core.value) + moves[event.key], 'keyboard', true);
    };
    el.addEventListener('keydown', onKey);
    core.addCleanup(function () { stopDrag(); el.removeEventListener('keydown', onKey); });
    render();
    var control = T.exposeControl({
      el: el, core: core,
      render: function () { travel.move(core.value / max, false); render(); },
      normalise: clamp,
      applyDisabled: function (disabled) { el.tabIndex = disabled ? -1 : 0; },
    }, {});
    if (options.disabled) control.setDisabled(true);
    return control;
  }

  window.createTimeDisc = createTimeDisc;
  if (window.TactoPage && TactoPage.solo) {
    TactoPage.mount(createTimeDisc({ label: 'Minutes', value: 15 }), { read: function (m) { return Math.ceil(m) + ' min'; } });
  }
})();
