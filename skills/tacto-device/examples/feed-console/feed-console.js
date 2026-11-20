(function () {
  var T = window.Tacto;
  var I = T.KEY_ICONS;
  var SOFT_KEYS = 6;
  var DETENT_DEGREES = 15;
  var FEEDS = [{ value: 'foryou', label: 'For you' }, { value: 'following', label: 'Following' }, { value: 'lists', label: 'Lists' }];
  var PLACES = { home: 'Home', search: 'Search', alerts: 'Alerts', messages: 'Messages', saved: 'Saved', profile: 'Profile' };

  var posts = [
    { name: 'low tide', handle: 'lowtide_fm', age: 15, text: 'on air now. one hour of slow drum machines.', replies: 2, reposts: 11, likes: 73, following: true, listed: false },
    { name: 'tape club', handle: 'tapeclub', age: 35, text: 'tonight: four-track night. bring a cassette, leave with a song.', replies: 4, reposts: 18, likes: 96, following: true, listed: true },
    { name: 'moss', handle: 'moss_01', age: 120, text: 'new field recording pack is up: rain, trains, and a faulty radiator', replies: 12, reposts: 64, likes: 487, thumb: 3, following: true, listed: true },
    { name: 'studio north', handle: 'studionorth', age: 300, text: 'a small update to the sampler firmware. more details soon.', replies: 53, reposts: 302, likes: 2400, thumb: 4, following: true, listed: false },
    { name: 'rhea', handle: 'rhea_4', age: 480, text: 'good coffee, better loops.', replies: 9, reposts: 27, likes: 316, thumb: 2, following: false, listed: true },
    { name: 'kazu', handle: 'kazu_', age: 700, text: 'mountains this weekend?', replies: 24, reposts: 11, likes: 89, thumb: 0, following: true, listed: false },
    { name: 'ines', handle: 'ines_draws', age: 720, text: 'drew every knob on my desk instead of finishing the mix', replies: 31, reposts: 88, likes: 1210, thumb: 5, following: false, listed: false },
    { name: 'pat', handle: 'patchbay', age: 960, text: 'reminder that a patch cable is just a very short tour', replies: 18, reposts: 140, likes: 905, following: false, listed: true },
  ];
  var incoming = [
    { name: 'rhea', handle: 'rhea_4', age: 1, text: 'second cup. second take.', replies: 0, reposts: 1, likes: 6, following: false, listed: true },
    { name: 'moss', handle: 'moss_01', age: 2, text: 'the radiator is in tune today', replies: 1, reposts: 3, likes: 21, following: true, listed: true },
    { name: 'tape club', handle: 'tapeclub', age: 1, text: 'doors at eight. the four-track is warm.', replies: 0, reposts: 2, likes: 9, following: true, listed: true },
  ];
  var topics = [
    { title: 'Field recording', meta: '2.1K posts', word: 'field recording' },
    { title: 'Drum machines', meta: '864 posts', word: 'drum machine' },
    { title: 'Four-track', meta: '412 posts', word: 'four-track' },
    { title: 'Coffee', meta: '9.8K posts', word: 'coffee' },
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
  var popular = false;
  var mediaOnly = false;
  var unreadOnly = false;
  var searchTab = 'topics';
  var profileTab = 'posts';
  var query = '';
  var line = '';
  var note = '';
  var shown = [];

  var count = function (n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : String(n); };
  var ago = function (minutes) { return minutes < 1 ? 'now' : minutes < 60 ? minutes + 'm' : Math.round(minutes / 60) + 'h'; };
  var postItem = function (post) {
    return {
      title: post.name, meta: '@' + post.handle + ' · ' + ago(post.age), text: post.text, glyph: post.name.slice(0, 1), thumb: post.thumb,
      stats: [{ icon: 'reply', value: count(post.replies) }, { icon: 'repost', value: count(post.reposts), on: !!post.reposted }, { icon: 'like', value: count(post.likes), on: !!post.liked }, { icon: 'save', on: !!post.saved }],
    };
  };
  var people = function () {
    var seen = {};
    return posts.filter(function (post) { if (post.mine || seen[post.handle]) return false; seen[post.handle] = true; return true; });
  };
  var listFor = function () {
    if (view === 'home') {
      var list = posts.filter(function (post) {
        if (mediaOnly && post.thumb === undefined) return false;
        if (query) return post.text.toLowerCase().indexOf(query) >= 0;
        return feed === 'foryou' || (feed === 'following' && post.following) || (feed === 'lists' && post.listed);
      });
      return list.slice().sort(function (a, b) { return popular ? b.likes - a.likes : a.age - b.age; });
    }
    if (view === 'saved') return posts.filter(function (post) { return post.saved; });
    if (view === 'profile') return posts.filter(function (post) { return profileTab === 'posts' ? post.mine : post.liked; });
    if (view === 'search') return searchTab === 'topics' ? topics : people();
    var inbox = view === 'alerts' ? alerts : messages;
    return unreadOnly ? inbox.filter(function (item) { return item.flag; }) : inbox;
  };
  var showsPosts = function () { return view === 'home' || view === 'saved' || view === 'profile'; };
  var itemFor = function (entry) {
    if (showsPosts()) return postItem(entry);
    if (view === 'search' && searchTab === 'people') return { title: entry.name, meta: entry.following ? 'Following' : 'Not following', text: '@' + entry.handle, glyph: entry.name.slice(0, 1), flag: entry.following };
    return entry;
  };

  var softKeys = function () {
    var blank = { label: '' };
    if (line) return [{ label: 'Cancel', run: closeLine }, blank, blank, blank, blank, { label: line === 'search' ? 'Find' : 'Send', run: submit }];
    if (view === 'home') {
      return FEEDS.map(function (item) { return { label: item.label, on: feed === item.value && !query, run: function () { feed = item.value; query = ''; show(0); } }; }).concat([
        { label: popular ? 'Popular' : 'Latest', run: function () { popular = !popular; show(0); } },
        { label: 'Media', on: mediaOnly, run: function () { mediaOnly = !mediaOnly; show(0); } },
        { label: 'Refresh', run: refresh },
      ]);
    }
    if (view === 'search') {
      return [
        { label: 'Topics', on: searchTab === 'topics', run: function () { searchTab = 'topics'; show(0); } },
        { label: 'People', on: searchTab === 'people', run: function () { searchTab = 'people'; show(0); } },
        blank, blank, blank, { label: 'Find', run: function () { openLine('search'); } },
      ];
    }
    if (view === 'alerts' || view === 'messages') {
      return [
        { label: 'All', on: !unreadOnly, run: function () { unreadOnly = false; show(0); } },
        { label: 'Unread', on: unreadOnly, run: function () { unreadOnly = true; show(0); } },
        blank, blank, blank, { label: 'Read all', run: function () { (view === 'alerts' ? alerts : messages).forEach(function (item) { item.flag = false; }); show(0); badges(); } },
      ];
    }
    if (view === 'saved') return [blank, blank, blank, blank, blank, { label: 'Clear', run: function () { posts.forEach(function (post) { post.saved = false; }); show(0); } }];
    return [
      { label: 'Posts', on: profileTab === 'posts', run: function () { profileTab = 'posts'; show(0); } },
      { label: 'Liked', on: profileTab === 'liked', run: function () { profileTab = 'liked'; show(0); } },
      blank, blank, blank, blank,
    ];
  };

  var screen = T.createListScreen({
    label: 'Feed', scale: 1.25, frame: true, title: PLACES.home, gauge: true, softkeys: [], empty: 'Nothing here yet',
    onOpen: function () { open(); },
    onSubmit: function () { submit(); },
    onChange: function () { status(); },
  });
  var softParts = [];
  var paint = function () {
    var keys = softKeys();
    screen.setSoftkeys(keys.map(function (key) { return key.label; }), keys.map(function (key, index) { return key.on ? index : -1; }).filter(function (index) { return index >= 0; }));
    softParts.forEach(function (part, index) { part.button.setAttribute('aria-label', keys[index].label || 'Soft key ' + (index + 1)); part.setDisabled(!keys[index].run); });
  };
  var status = function () {
    var place = view === 'home' && query ? '“' + query + '”' : PLACES[view];
    var position = shown.length ? (screen.value + 1) + ' / ' + shown.length : '0';
    screen.setTitle(place);
    screen.setStatus(note ? note + ' · ' + position : position);
    TactoPage.say(PLACES[view] + ' · ' + shown.length);
  };
  var show = function (cursor) {
    shown = listFor();
    screen.setItems(shown.map(itemFor), cursor);
    paint();
    status();
  };
  var say = function (text) { note = text; status(); };
  var current = function () { return showsPosts() ? shown[screen.value] : undefined; };
  var act = function (change) {
    var post = current();
    if (!post) return;
    change(post);
    if ((view === 'saved' && !post.saved) || (view === 'profile' && profileTab === 'liked' && !post.liked)) show(screen.value);
    else screen.patch(screen.value, postItem(post));
  };
  var open = function () {
    var entry = shown[screen.value];
    if (!entry || line) return;
    if (showsPosts()) { screen.setDensity(focused ? 'comfort' : 'focus'); focused = !focused; return; }
    if (view === 'search' && searchTab === 'topics') { query = entry.word; go('home'); return; }
    if (view === 'search') { posts.forEach(function (post) { if (post.handle === entry.handle) post.following = !entry.following; }); show(screen.value); return; }
    entry.flag = !entry.flag;
    show(Math.min(screen.value, Math.max(0, listFor().length - 1)));
    badges();
  };
  var focused = false;
  var unfocus = function () { if (focused) { focused = false; screen.setDensity('comfort'); } };
  var refresh = function () {
    var next = incoming.shift();
    if (!next) { say('Up to date'); return; }
    posts.forEach(function (post) { post.age += 3; });
    posts.unshift(next);
    feed = 'foryou'; popular = false; mediaOnly = false; query = '';
    note = '1 new';
    show(0);
  };

  var navKey = function (id, icon) {
    var key = T.createKey({ variant: 'block', mode: 'latching', lamp: true, badge: true, bar: true, icon: icon, label: PLACES[id], value: id === view });
    key.onChange(function (on, detail) { if (detail.source !== 'api' && (on || view === id)) { if (id === 'home') query = ''; go(id); } });
    return { id: id, key: key };
  };
  var nav = [navKey('home', I.home), navKey('search', I.search), navKey('alerts', I.bell), navKey('messages', I.mail), navKey('saved', I.bookmark), navKey('profile', I.user)];
  var navOf = function (id) { return nav.filter(function (entry) { return entry.id === id; })[0].key; };
  var badges = function () {
    navOf('alerts').setCue(view !== 'alerts' && alerts.some(function (item) { return item.flag; }));
    navOf('messages').setCue(view !== 'messages' && messages.some(function (item) { return item.flag; }));
  };
  var go = function (next) {
    closeLine();
    unfocus();
    view = next;
    note = '';
    unreadOnly = false;
    nav.forEach(function (entry) { entry.key.set(entry.id === view, { silent: true }); });
    show(0);
    badges();
  };

  var openLine = function (kind, text) {
    unfocus();
    line = kind;
    screen.edit(kind === 'search' ? 'Search posts' : 'What is happening?');
    screen.setText(text || '');
    paint();
  };
  function closeLine() {
    if (!line) return;
    screen.closeEditor();
    line = '';
    paint();
  }
  function submit() {
    var text = screen.text();
    var kind = line;
    if (!text) { closeLine(); return; }
    if (kind === 'search') { query = text.toLowerCase(); go('home'); return; }
    posts.forEach(function (post) { post.age += 1; });
    posts.unshift({ name: 'you', handle: 'you', age: 0, text: text, replies: 0, reposts: 0, likes: 0, following: true, listed: false, mine: true });
    feed = 'foryou'; popular = false; mediaOnly = false; query = '';
    go('home');
    say('Posted');
  }
  var back = function () {
    if (line) { closeLine(); return; }
    if (focused) { unfocus(); return; }
    if (view === 'home' && query) { query = ''; show(0); return; }
    if (view !== 'home') go('home');
  };

  var wheel = T.createEncoder({
    label: 'Scroll wheel', min: -100000, max: 100000, value: 0, degreesPerStep: DETENT_DEGREES, keyDegrees: DETENT_DEGREES, wheelDegrees: DETENT_DEGREES, sound: false,
    format: function () { return shown.length ? 'Item ' + (screen.value + 1) + ' of ' + shown.length : 'Empty'; },
    onTurn: function (steps, source) { if (!line) screen.step(steps, source === 'api' ? 'api' : 'pointer'); },
    onPress: open,
  });

  var block = function (icon, label, press) { return T.createKey({ variant: 'block', icon: icon, label: label, onPress: press }); };
  var reply = block(I.reply, 'Reply', function () { var post = current(); if (post) openLine('post', '@' + post.handle + ' '); });
  var repost = block(I.repost, 'Repost', function () { act(function (post) { post.reposted = !post.reposted; post.reposts += post.reposted ? 1 : -1; }); });
  var like = block(I.heart, 'Like', function () { act(function (post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; }); });
  var save = block(I.bookmark, 'Save', function () { act(function (post) { post.saved = !post.saved; }); });
  var backKey = block(I.back, 'Back', back);
  var compose = T.createKey({ variant: 'block', finish: 'accent', icon: I.compose, label: 'Post', onPress: function () { if (line === 'post') submit(); else { closeLine(); openLine('post'); } } });
  for (var index = 0; index < SOFT_KEYS; index += 1) softParts.push(T.createKey({ variant: 'block', label: 'Soft key ' + (index + 1), onPress: (function (at) { return function () { var key = softKeys()[at]; if (key.run) key.run(); }; })(index) }));

  var device = T.createDevice({ columns: 26, rows: 13, unit: 2, width: 1060, fit: true, finish: 'flat', seams: false, label: 'Feed console' });
  device.el.dataset.tactoAccent = 'orange';
  nav.forEach(function (entry, row) { device.add(entry.key, { span: [2, 2], at: [1, 1 + row * 2] }); });
  device.add(screen, { span: [18, 12], at: [3, 1] });
  softParts.forEach(function (part, column) { device.add(part, { span: [3, 1], at: [3 + column * 3, 13] }); });
  device.add(T.createPanel({ content: wheel, fit: 2, text: 'Scroll · Push', label: 'Scroll' }), { span: [6, 6], at: [21, 1] });
  [reply, repost, like, save, backKey, compose].forEach(function (key, at) { device.add(key, { span: [2, 2], at: [21 + (at % 3) * 2, 7 + Math.floor(at / 3) * 2] }); });
  device.add(T.createPanel({ content: T.createGrille({ holes: 21, rows: 5, fine: true }), inset: 10 }), { span: [6, 2], at: [21, 11] });
  device.add(T.createPanel({ text: 'Feed F-1' }), { span: [6, 1], at: [21, 13] });

  show(0);
  badges();
  TactoPage.mount(device);
})();
