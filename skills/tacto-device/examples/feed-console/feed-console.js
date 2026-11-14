(function () {
  var T = window.Tacto;
  var I = T.KEY_ICONS;
  var AUTO_MS = 2400;
  var FEEDS = [{ value: 'foryou', label: 'For you' }, { value: 'following', label: 'Following' }, { value: 'lists', label: 'Lists' }];
  var SORTS = [{ value: 'latest', label: 'Latest' }, { value: 'popular', label: 'Popular' }, { value: 'media', label: 'Media' }];
  var ZOOMS = [{ value: 'comfort', label: 'Comfort' }, { value: 'compact', label: 'Compact' }, { value: 'focus', label: 'Focus' }];
  var VIEW_TITLES = { search: 'Search', alerts: 'Alerts', messages: 'Messages', saved: 'Saved', profile: 'Profile' };

  var posts = [
    { name: 'moss', handle: 'moss_01', age: 120, text: 'new field recording pack is up: rain, trains, and a faulty radiator', replies: 12, reposts: 64, likes: 487, thumb: 1, following: true, listed: true },
    { name: 'studio north', handle: 'studionorth', age: 300, text: 'a small update to the sampler firmware. more details soon.', replies: 53, reposts: 302, likes: 2400, thumb: 4, following: true, listed: false },
    { name: 'rhea', handle: 'rhea_4', age: 480, text: 'good coffee, better loops.', replies: 9, reposts: 27, likes: 316, thumb: 2, following: false, listed: true },
    { name: 'tape club', handle: 'tapeclub', age: 35, text: 'tonight: four-track night. bring a cassette, leave with a song.', replies: 4, reposts: 18, likes: 96, following: true, listed: true },
    { name: 'ines', handle: 'ines_draws', age: 720, text: 'drew every knob on my desk instead of finishing the mix', replies: 31, reposts: 88, likes: 1210, thumb: 5, following: false, listed: false },
    { name: 'low tide', handle: 'lowtide_fm', age: 15, text: 'on air now. one hour of slow drum machines.', replies: 2, reposts: 11, likes: 73, following: true, listed: false },
    { name: 'pat', handle: 'patchbay', age: 960, text: 'reminder that a patch cable is just a very short tour', replies: 18, reposts: 140, likes: 905, following: false, listed: true },
  ];
  var topics = [
    { title: '#fieldrecording', meta: '2.1K posts', word: 'field recording' },
    { title: '#drummachine', meta: '864 posts', word: 'drum machine' },
    { title: '#fourtrack', meta: '412 posts', word: 'four-track' },
    { title: '#coffee', meta: '9.8K posts', word: 'coffee' },
  ];
  var alerts = [
    { title: 'rhea liked your post', meta: '4m', glyph: 'r', flag: true },
    { title: 'tape club followed you', meta: '1h', glyph: 't', flag: true },
    { title: 'moss reposted your post', meta: '3h', glyph: 'm' },
  ];
  var messages = [
    { title: 'ines', meta: '12m', text: 'send me the stems when you can', glyph: 'i', flag: true },
    { title: 'low tide', meta: '2h', text: 'you are on the list for friday', glyph: 'l' },
    { title: 'pat', meta: '1d', text: 'found your cable', glyph: 'p' },
  ];

  var view = 'home';
  var feed = 'foryou';
  var sort = 'latest';
  var query = '';
  var shown = [];
  var autoTimer = 0;

  var count = function (n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : String(n); };
  var ago = function (minutes) { return minutes < 60 ? minutes + 'm' : Math.round(minutes / 60) + 'h'; };
  var postItem = function (post) {
    return {
      title: post.name, meta: '@' + post.handle + ' · ' + ago(post.age), text: post.text, glyph: post.name.slice(0, 1), thumb: post.thumb,
      stats: [{ icon: 'reply', value: count(post.replies) }, { icon: 'repost', value: count(post.reposts), on: !!post.reposted }, { icon: 'like', value: count(post.likes), on: !!post.liked }, { icon: 'save', on: !!post.saved }],
    };
  };
  var homePosts = function () {
    var list = posts.filter(function (post) {
      if (post.hidden) return false;
      if (query) return post.text.indexOf(query) >= 0;
      return feed === 'foryou' || (feed === 'following' && post.following) || (feed === 'lists' && post.listed);
    });
    if (sort === 'media') list = list.filter(function (post) { return post.thumb !== undefined; });
    return list.slice().sort(function (a, b) { return sort === 'popular' ? b.likes - a.likes : a.age - b.age; });
  };

  var screen = T.createListScreen({
    label: 'Feed', tabs: FEEDS.map(function (item) { return item.label; }), empty: 'Nothing here yet',
    onTab: function (tab) { feed = FEEDS[tab].value; feedKnob.set(feed, { silent: true }); query = ''; show(0); },
    onOpen: function (index) { open(index); },
    onSubmit: function () { submit(); },
    onChange: function () { status(); wheel.set(screen.value, { silent: true }); },
  });
  var status = function () {
    var total = shown.length;
    screen.setStatus(query && view === 'home' ? '#' + query.replace(/[\s-]/g, '') : total ? (screen.value + 1) + ' / ' + total : '');
    TactoPage.say((view === 'home' ? FEEDS.filter(function (item) { return item.value === feed; })[0].label : VIEW_TITLES[view]) + ' · ' + total);
  };
  var show = function (cursor) {
    if (view === 'home') { shown = homePosts(); screen.setTitle(''); screen.setItems(shown.map(postItem), cursor); }
    else if (view === 'saved') { shown = posts.filter(function (post) { return post.saved; }); screen.setItems(shown.map(postItem), cursor); }
    else if (view === 'profile') { shown = posts.filter(function (post) { return post.mine; }); screen.setItems(shown.map(postItem), cursor); }
    else { shown = view === 'search' ? topics : view === 'alerts' ? alerts : messages; screen.setItems(shown, cursor); }
    if (view !== 'home') screen.setTitle(view === 'profile' ? 'You · ' + shown.length + ' posts' : VIEW_TITLES[view]);
    status();
  };
  var open = function (index) {
    if (view === 'search') { query = topics[index].word; go('home'); return; }
    if (view === 'alerts' || view === 'messages') { shown[index].flag = false; screen.patch(index, { flag: false }); badges(); return; }
    zoomKnob.set(zoomKnob.value === 'focus' ? 'comfort' : 'focus');
  };
  var current = function () { return view === 'home' || view === 'saved' || view === 'profile' ? shown[screen.value] : undefined; };
  var act = function (change) {
    var post = current();
    if (!post) return;
    change(post);
    if (view === 'saved' && !post.saved) show(screen.value);
    else screen.patch(screen.value, postItem(post));
  };

  var navKey = function (id, icon, text) {
    var key = T.createKey({ variant: 'block', mode: 'latching', lamp: true, badge: true, icon: icon, label: text, value: id === view });
    key.onChange(function (on, detail) { if (detail.source !== 'api') { if (on || view === id) { if (id === 'home') query = ''; go(id); } } });
    return { id: id, key: key };
  };
  var nav = [navKey('home', I.home, 'Home'), navKey('search', I.search, 'Search'), navKey('alerts', I.bell, 'Alerts'), navKey('messages', I.mail, 'Messages'), navKey('saved', I.bookmark, 'Saved'), navKey('profile', I.user, 'Profile')];
  var navOf = function (id) { return nav.filter(function (entry) { return entry.id === id; })[0].key; };
  var badges = function () {
    navOf('alerts').setCue(view !== 'alerts' && alerts.some(function (item) { return item.flag; }));
    navOf('messages').setCue(view !== 'messages' && messages.some(function (item) { return item.flag; }));
  };
  var go = function (next) {
    closeLine();
    view = next;
    nav.forEach(function (entry) { entry.key.set(entry.id === view, { silent: true }); });
    show(0);
    badges();
  };

  var KNOB = 84;
  var feedKnob = T.createSelector({ title: 'Feed', items: FEEDS, value: feed, size: KNOB, onChange: function (value) { feed = value; query = ''; screen.setTab(FEEDS.map(function (item) { return item.value; }).indexOf(value)); if (view !== 'home') go('home'); else show(0); } });
  var sortKnob = T.createSelector({ title: 'Sort', items: SORTS, value: sort, size: KNOB, body: 'ink', onChange: function (value) { sort = value; if (view === 'home') show(0); } });
  var zoomKnob = T.createSelector({ title: 'Zoom', items: ZOOMS, value: 'comfort', size: KNOB, body: 'ink', onChange: function (value) { screen.setDensity(value); } });

  var block = function (icon, label, press) { return T.createKey({ variant: 'block', icon: icon, label: label, onPress: press }); };
  var hide = block(I.more, 'Hide this post', function () { act(function (post) { post.hidden = true; }); if (view === 'home') show(screen.value); });
  var previous = block(I.previous, 'Previous', function () { screen.step(-1, 'pointer'); });
  var next = block(I.next, 'Next', function () { screen.step(1, 'pointer'); });
  var auto = T.createKey({ variant: 'block', mode: 'latching', icon: I.play, label: 'Play through the feed' });
  auto.onChange(function (on) {
    window.clearInterval(autoTimer);
    auto.setIcon(on ? I.pause : I.play, on ? 'Pause' : 'Play through the feed');
    if (on) autoTimer = window.setInterval(function () { if (shown.length) screen.set((screen.value + 1) % shown.length); }, AUTO_MS);
  });
  var save = block(I.bookmark, 'Save', function () { act(function (post) { post.saved = !post.saved; }); });
  var repost = block(I.repost, 'Repost', function () { act(function (post) { post.reposted = !post.reposted; post.reposts += post.reposted ? 1 : -1; }); });
  var like = block(I.heart, 'Like', function () { act(function (post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; }); });

  var wheel = T.createThumbwheel({ orientation: 'horizontal', label: 'Scroll the feed', min: 0, max: 30, value: 0, onChange: function (value) { screen.set(Math.min(Math.max(0, shown.length - 1), Math.round(value))); } });

  var compose = T.createKey({ variant: 'block', finish: 'accent', icon: I.compose, text: 'Post', label: 'Post' });
  var line = '';
  var openLine = function (kind) {
    line = kind;
    screen.edit(kind === 'search' ? 'Search posts' : 'What is happening?');
    if (kind === 'post') { compose.setIcon(I.send, 'Send'); compose.setText('Send'); }
  };
  var closeLine = function () {
    if (!screen.editing) return;
    screen.closeEditor();
    line = '';
    compose.setIcon(I.compose, 'Post');
    compose.setText('Post');
  };
  var submit = function () {
    var text = screen.text();
    var kind = line;
    if (!text) { closeLine(); return; }
    if (kind === 'search') { query = text.toLowerCase(); go('home'); return; }
    posts.unshift({ name: 'you', handle: 'you', age: 0, text: text, replies: 0, reposts: 0, likes: 0, following: true, listed: false, mine: true });
    feed = 'foryou'; sort = 'latest'; query = '';
    feedKnob.set(feed, { silent: true }); sortKnob.set(sort, { silent: true }); screen.setTab(0);
    go('home');
  };
  compose.onChange(function (down, detail) {
    if (down || !detail.committed) return;
    if (screen.editing && line === 'post') submit();
    else { closeLine(); openLine('post'); }
  });

  var shift = T.createKey({ variant: 'block', mode: 'latching', text: 'Shift', label: 'Shift' });
  var spaced = false;
  var letter = function (character) {
    return T.createKey({ variant: 'block', text: character, label: character === ' ' ? 'Space' : character, onPress: function () {
      if (character === ' ') { if (screen.editing) spaced = true; return; }
      if (!screen.editing) openLine(view === 'search' ? 'search' : 'post');
      screen.setText(screen.text() + (spaced ? ' ' : '') + (shift.value ? character.toUpperCase() : character));
      spaced = false;
    } });
  };
  var erase = block(I.back, 'Delete', function () { spaced = false; screen.setText(screen.text().slice(0, -1)); });
  var enter = T.createKey({ variant: 'block', finish: 'ink', text: 'Enter', label: 'Enter', onPress: function () { if (screen.editing) submit(); else open(screen.value); } });
  var escape = T.createKey({ variant: 'block', text: 'Esc', label: 'Escape', onPress: function () { closeLine(); } });
  var arrow = function (icon, label, press) { return T.createKey({ variant: 'block', icon: icon, label: label, onPress: press }); };
  var turnTab = function (delta) {
    var index = (FEEDS.map(function (item) { return item.value; }).indexOf(feed) + delta + FEEDS.length) % FEEDS.length;
    feedKnob.set(FEEDS[index].value);
  };
  var ARROW = function (rotation) { return '<path class="tacto-key__ink tacto-key__solid" transform="rotate(' + rotation + ' 13 13)" d="M13 8l5.5 9h-11z"/>'; };

  var device = T.createDevice({ columns: 15, rows: 11, width: 1040, fit: true, finish: 'flat', label: 'Feed console' });
  nav.forEach(function (entry, row) { device.add(entry.key, { at: [1, row + 1] }); });
  device.add(screen, { span: [11, 6], at: [2, 1] });
  [feedKnob, sortKnob, zoomKnob].forEach(function (knob, index) { device.add(T.createPanel({ content: knob, inset: 10 }), { span: [3, 2], at: [13, 1 + index * 2] }); });

  [previous, auto, next].forEach(function (key, column) { device.add(key, { at: [column + 1, 7] }); });
  device.add(T.createPanel({ content: wheel, fit: 'fill', inset: 11 }), { span: [4, 1], at: [4, 7] });
  [hide, save, repost, like].forEach(function (key, column) { device.add(key, { at: [column + 8, 7] }); });
  device.add(compose, { span: [4, 1], at: [12, 7] });

  var place = function (keys, row, column) { keys.forEach(function (entry) { device.add(entry.key, { span: [entry.wide || 1, 1], at: [column, row] }); column += entry.wide || 1; }); };
  var letters = function (text) { return text.split('').map(function (character) { return { key: letter(character) }; }); };
  place([{ key: escape }].concat(letters('qwertyuiop@#'), [{ key: erase, wide: 2 }]), 8, 1);
  place([{ key: shift, wide: 2 }].concat(letters('asdfghjkl,.'), [{ key: enter, wide: 2 }]), 9, 1);
  place(letters('!zxcvbnm?\'-').concat([
    { key: arrow(ARROW(-90), 'Previous feed', function () { turnTab(-1); }) },
    { key: arrow(ARROW(0), 'Up', function () { screen.step(-1, 'pointer'); }) },
    { key: arrow(ARROW(180), 'Down', function () { screen.step(1, 'pointer'); }) },
    { key: arrow(ARROW(90), 'Next feed', function () { turnTab(1); }) },
  ]), 10, 1);
  device.add(T.createPanel({ text: 'Feed F-1', textStyle: 'title' }), { span: [3, 1], at: [1, 11] });
  device.add(letter(' '), { span: [9, 1], at: [4, 11] });
  device.add(T.createPanel({ content: T.createGrille({ holes: 9, fine: true }), inset: 12 }), { span: [3, 1], at: [13, 11] });

  show(0);
  badges();
  TactoPage.mount(device);
})();
