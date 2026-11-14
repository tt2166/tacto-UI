(function () {
  var T = window.Tacto;
  var I = T.KEY_ICONS;
  var BARS = 30;
  var DAY = 1000;
  var FEEDS = [{ value: 'foryou', label: 'For you' }, { value: 'following', label: 'Following' }, { value: 'lists', label: 'Lists' }];
  var SORTS = [{ value: 'latest', label: 'Latest' }, { value: 'popular', label: 'Popular' }, { value: 'media', label: 'Media' }];
  var ZOOMS = [{ value: 'comfort', label: 'Comfort' }, { value: 'compact', label: 'Compact' }, { value: 'focus', label: 'Focus' }];
  var VIEW_TITLES = { search: 'Search', alerts: 'Alerts', messages: 'Messages', saved: 'Saved', profile: 'Profile' };

  var posts = [
    { name: 'moss', handle: 'moss_01', age: 120, text: 'new field recording pack is up: rain, trains, and a faulty radiator', replies: 12, reposts: 64, likes: 487, thumb: 3, following: true, listed: true },
    { name: 'studio north', handle: 'studionorth', age: 300, text: 'a small update to the sampler firmware. more details soon.', replies: 53, reposts: 302, likes: 2400, thumb: 4, following: true, listed: false },
    { name: 'rhea', handle: 'rhea_4', age: 480, text: 'good coffee, better loops.', replies: 9, reposts: 27, likes: 316, thumb: 2, following: false, listed: true },
    { name: 'tape club', handle: 'tapeclub', age: 35, text: 'tonight: four-track night. bring a cassette, leave with a song.', replies: 4, reposts: 18, likes: 96, following: true, listed: true },
    { name: 'ines', handle: 'ines_draws', age: 720, text: 'drew every knob on my desk instead of finishing the mix', replies: 31, reposts: 88, likes: 1210, thumb: 5, following: false, listed: false },
    { name: 'low tide', handle: 'lowtide_fm', age: 15, text: 'on air now. one hour of slow drum machines.', replies: 2, reposts: 11, likes: 73, following: true, listed: false },
    { name: 'pat', handle: 'patchbay', age: 960, text: 'reminder that a patch cable is just a very short tour', replies: 18, reposts: 140, likes: 905, following: false, listed: true },
    { name: 'kazu', handle: 'kazu_', age: 700, text: 'mountains this weekend?', replies: 24, reposts: 11, likes: 89, thumb: 0, following: true, listed: false },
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
  var line = '';
  var shown = [];

  var count = function (n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : String(n); };
  var ago = function (minutes) { return minutes < 60 ? minutes + 'm' : Math.round(minutes / 60) + 'h'; };
  var postItem = function (post) {
    return {
      title: post.name, meta: '@' + post.handle + ' · ' + ago(post.age), text: post.text, glyph: post.name.slice(0, 1), thumb: post.thumb,
      stats: [{ icon: 'reply', value: count(post.replies) }, { icon: 'repost', value: count(post.reposts), on: !!post.reposted }, { icon: 'like', value: count(post.likes), on: !!post.liked }, { icon: 'save', on: !!post.saved }, { icon: 'more' }],
    };
  };
  var homePosts = function () {
    var list = posts.filter(function (post) {
      if (post.hidden) return false;
      if (query) return post.text.toLowerCase().indexOf(query) >= 0;
      return feed === 'foryou' || (feed === 'following' && post.following) || (feed === 'lists' && post.listed);
    });
    if (sort === 'media') list = list.filter(function (post) { return post.thumb !== undefined; });
    return list.slice().sort(function (a, b) { return sort === 'popular' ? b.likes - a.likes : a.age - b.age; });
  };
  var activity = function () {
    var bars = [];
    var peak = 1;
    for (var bar = 0; bar < BARS; bar += 1) {
      var at = DAY - (bar / (BARS - 1)) * DAY;
      var sum = 0;
      posts.forEach(function (post) { if (!post.hidden) { var away = (post.age - at) / 110; sum += Math.sqrt(post.likes + 20) * Math.exp(-away * away); } });
      bars.push(sum);
      peak = Math.max(peak, sum);
    }
    return { meter: bars.map(function (value) { return value / peak; }) };
  };
  var strangers = function () {
    var seen = {};
    return posts.filter(function (post) { if (post.mine || seen[post.handle] || !post.suggested) return false; seen[post.handle] = true; return true; });
  };
  var people = function () {
    var list = strangers();
    return {
      title: 'Who to follow',
      items: list.map(function (post) { return { title: post.name, meta: '@' + post.handle, glyph: post.name.slice(0, 1), action: post.following ? 'Following' : 'Follow', on: post.following }; }),
      onAction: function (index) {
        var handle = list[index].handle;
        var following = !list[index].following;
        posts.forEach(function (post) { if (post.handle === handle) post.following = following; });
        screen.setAside(2, people());
        if (view === 'home' && feed === 'following') show(0);
      },
    };
  };
  posts.forEach(function (post) { post.suggested = !post.following; });

  var screen = T.createListScreen({
    label: 'Feed', scale: 1.3, frame: true, brand: 'F—1', tabs: FEEDS.map(function (item) { return item.label; }), empty: 'Nothing here yet',
    tools: [
      { icon: 'search', label: 'Search posts', onPress: function () { go('search'); openLine('search'); } },
      { icon: 'plus', label: 'New post', onPress: function () { closeLine(); openLine('post'); } },
      { icon: 'more', label: 'Change zoom', onPress: function () { zoomKnob.set(ZOOMS[(ZOOMS.map(function (item) { return item.value; }).indexOf(zoomKnob.value) + 1) % ZOOMS.length].value); } },
    ],
    asides: [
      activity(),
      { title: 'What’s happening', items: topics.map(function (topic) { return { title: topic.title, meta: topic.meta }; }), onPick: function (index) { query = topics[index].word; go('home'); } },
      people(),
    ],
    onTab: function (tab) { feed = FEEDS[tab].value; feedKnob.set(feed, { silent: true }); query = ''; show(0); },
    onOpen: function (index) { open(index); },
    onSubmit: function () { submit(); },
    onChange: function () { status(); },
  });
  var status = function () {
    var total = shown.length;
    screen.setStatus(query && view === 'home' ? '#' + query.replace(/[\s-]/g, '') : '');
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
    screen.setAside(0, activity());
  };

  var navKey = function (id, icon, text) {
    var key = T.createKey({ variant: 'block', mode: 'latching', lamp: true, badge: true, bar: true, icon: icon, label: text, value: id === view });
    key.onChange(function (on, detail) { if (detail.source !== 'api') { if (on || view === id) { if (id === 'home') query = ''; go(id); } } });
    return { id: id, key: key };
  };
  var nav = [navKey('home', I.home, 'Home'), navKey('search', I.search, 'Search'), navKey('alerts', I.bell, 'Alerts'), navKey('messages', I.mail, 'Messages'), navKey('profile', I.user, 'Profile'), navKey('saved', I.more, 'Saved')];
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

  var feedKnob = T.createSelector({ title: 'Feed', items: FEEDS, value: feed, legend: 'lamps', index: 'line', size: 112, onChange: function (value) { feed = value; query = ''; screen.setTab(FEEDS.map(function (item) { return item.value; }).indexOf(value)); if (view !== 'home') go('home'); else show(0); } });
  var sortKnob = T.createSelector({ title: 'Sort', items: SORTS, value: sort, legend: 'lamps', index: 'line', size: 112, onChange: function (value) { sort = value; if (view === 'home') show(0); } });
  var zoomKnob = T.createSelector({ title: 'Zoom', items: ZOOMS, value: 'comfort', legend: 'lamps', index: 'line', size: 112, body: 'ink', onChange: function (value) { screen.setDensity(value); } });

  var block = function (icon, label, press) { return T.createKey({ variant: 'block', icon: icon, label: label, onPress: press }); };
  var save = block(I.bookmark, 'Save', function () { act(function (post) { post.saved = !post.saved; }); });
  var repost = block(I.repost, 'Repost', function () { act(function (post) { post.reposted = !post.reposted; post.reposts += post.reposted ? 1 : -1; }); });
  var like = block(I.heart, 'Like', function () { act(function (post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; }); });
  var hide = block(I.more, 'Hide this post', function () { act(function (post) { post.hidden = true; }); if (view === 'home') show(screen.value); });

  var compose = T.createKey({ variant: 'block', finish: 'accent', icon: I.compose, text: 'Post', label: 'Post' });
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

  var device = T.createDevice({ columns: 30, rows: 18, unit: 2, width: 1060, fit: true, finish: 'flat', seams: false, label: 'Feed console' });
  device.el.dataset.tactoAccent = 'orange';
  var speaker = function () { return T.createPanel({ content: T.createGrille({ holes: 5, rows: 2, fine: true }), inset: 30 }); };
  device.add(T.createPanel({ text: 'Feed F-1' }), { span: [3, 2], at: [1, 2] });
  nav.forEach(function (entry, row) { device.add(entry.key, { span: [3, 2], at: [1, 5 + row * 2] }); });
  device.add(speaker(), { span: [3, 2], at: [1, 17] });
  device.add(screen, { span: [23, 18], at: [4, 1] });
  [feedKnob, sortKnob, zoomKnob].forEach(function (knob, index) { device.add(T.createPanel({ content: knob, inset: 6 }), { span: [4, 3], at: [27, 2 + index * 3] }); });
  device.add(save, { span: [2, 2], at: [27, 11] });
  device.add(repost, { span: [2, 2], at: [29, 11] });
  device.add(like, { span: [2, 2], at: [27, 13] });
  device.add(hide, { span: [2, 2], at: [29, 13] });
  device.add(compose, { span: [4, 2], at: [27, 15] });
  device.add(speaker(), { span: [4, 2], at: [27, 17] });

  show(0);
  badges();
  TactoPage.mount(device);
})();
