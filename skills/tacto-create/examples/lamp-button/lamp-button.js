(function () {
  var T = window.Tacto;
  var SUN = '<circle cx="13" cy="13" r="3.6"/><path d="M13 4.5v2.4M13 19.1v2.4M4.5 13h2.4M19.1 13h2.4M7 7l1.7 1.7M17.3 17.3 19 19M7 19l1.7-1.7M17.3 8.7 19 7"/>';

  function createLampButton(options) {
    options = options || {};
    var el = T.h('span');
    T.applyBase(el, 'tacto-lamp-button', { className: options.className });
    var button = T.h('button', 'tacto-lamp-button__button', { type: 'button', 'aria-label': options.label || 'Lamp' }, [
      T.span('tacto-lamp-button__cap', [T.svgFromMarkup('0 0 26 26', options.icon || SUN, 'tacto-lamp-button__icon')]),
    ]);
    el.append(T.span('tacto-lamp-button__ring'), button);
    var core = T.createCore(el, !!options.value, options.onChange);
    var press = T.attachKeyPress(el, button, core, { mode: 'latching', sound: options.sound });
    var control = T.exposeControl({
      el: el, core: core, render: press.render, normalise: Boolean,
      applyDisabled: function (disabled) { button.disabled = disabled; },
    }, { button: button });
    if (options.disabled) control.setDisabled(true);
    return control;
  }

  window.createLampButton = createLampButton;
  if (window.TactoPage && TactoPage.solo) {
    TactoPage.mount(createLampButton({ label: 'Night light' }), { read: function (on) { return on ? 'On' : 'Off'; } });
  }
})();
