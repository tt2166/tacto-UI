(function () {
  var T = window.Tacto;
  var I = T.KEY_ICONS;
  var FEEDS = [{ value: 'foryou', label: 'For you' }, { value: 'following', label: 'Following' }, { value: 'tape', label: 'Tape' }, { value: 'diy', label: 'Synth DIY' }, { value: 'public', label: 'Build in public' }];
  var SORTS = [{ value: 'latest', label: 'Latest' }, { value: 'popular', label: 'Popular' }, { value: 'media', label: 'Media' }];
  var ZOOMS = [{ value: 'comfort', label: 'Comfort' }, { value: 'compact', label: 'Compact' }, { value: 'focus', label: 'Focus' }];
  var VIEW_TITLES = { explore: 'Explore', alerts: 'Notifications', chat: 'Chat', calls: 'Calls', assistant: 'Assistant', saved: 'Saved', studio: 'Studio', plus: 'Plus', profile: 'Profile', more: 'More', account: 'Accounts' };
  var IDEAS = ['today’s patch: one oscillator, too much reverb', 'what is the one piece of gear you would never sell?', 'small win: the loop finally lines up'];
  var DRAFT_NAMES = { image: 'Photo', gif: 'GIF', poll: 'Poll', schedule: 'Scheduled', place: 'Place', flag: 'Sensitive' };

  var posts = [
    { name: 'ren', handle: 'ren_tapes', verified: true, age: 960, note: 'Translated from Japanese', text: '“A good friend holds the umbrella while you coil the cables.”', original: '「良い友は、君がケーブルを巻く間、傘を持ってくれる。」', media: { kind: 1, badge: '1:11' }, replies: 555, reposts: 1300, likes: 9600, views: 959000, following: false, lists: ['tape'] },
    { name: 'sam', handle: 'samloops', verified: true, age: 1260, text: 'if the team is not building their own tools, the tools are building the team', quote: { title: 'jack', verified: true, meta: '@jackplug · Nov 14', glyph: 'j', text: 'I stopped using two samplers.\n\nBoth are great, but I wanted the one mental model that works for me' }, replies: 84, reposts: 212, likes: 3100, views: 181000, following: true, lists: ['public', 'diy'] },
    { name: 'moss', handle: 'moss_01', age: 120, text: 'new field recording pack is up: rain, trains, and a faulty radiator', media: { kind: 3 }, replies: 12, reposts: 64, likes: 487, views: 9200, following: true, lists: ['tape'] },
    { name: 'studio north', handle: 'studionorth', verified: true, age: 300, text: 'a small update to the sampler firmware. more details soon.', media: { kind: 0 }, replies: 53, reposts: 302, likes: 2400, views: 64000, following: true, lists: ['diy', 'public'] },
    { name: 'rhea', handle: 'rhea_4', age: 480, text: 'good coffee, better loops.', media: { kind: 2 }, replies: 9, reposts: 27, likes: 316, views: 5100, following: false, lists: ['tape'] },
    { name: 'tape club', handle: 'tapeclub', age: 35, text: 'tonight: four-track night. bring a cassette, leave with a song.', replies: 4, reposts: 18, likes: 96, views: 1900, following: true, lists: ['tape'] },
    { name: 'ines', handle: 'ines_draws', age: 720, text: 'drew every knob on my desk instead of finishing the mix', replies: 31, reposts: 88, likes: 1210, views: 22000, following: false, lists: ['public'] },
    { name: 'low tide', handle: 'lowtide_fm', age: 15, text: 'on air now. one hour of slow drum machines.', media: { kind: 3, badge: 'LIVE' }, replies: 2, reposts: 11, likes: 73, views: 840, following: true, lists: [] },
    { name: 'pat', handle: 'patchbay', age: 990, text: 'reminder that a patch cable is just a very short tour', replies: 18, reposts: 140, likes: 905, views: 31000, following: false, lists: ['diy'] },
  ];
  var topics = [
    { over: 'Music · Trending', title: 'Drum machines', word: 'drum machine' },
    { over: 'Food · Trending', title: 'Coffee', word: 'coffee' },
    { over: 'Hobbies · Trending', title: 'Patch cables', word: 'patch' },
    { over: 'Trending near you', title: 'Radiators', word: 'radiator' },
  ];
  var stories = [
    { title: 'Tape club’s four-track night sells out in an hour', stack: ['t', 'm', 'r'], meta: '2 hours ago · News · 2.3K posts', word: 'four-track' },
    { title: 'Sampler firmware 2.1 lands with slower drums', stack: ['s', 'j', 'p'], meta: '1 day ago · Gear · 112K posts', word: 'firmware' },
    { title: 'Field recordists are mapping the city’s radiators', stack: ['m', 'i', 'l'], meta: 'Trending now · News · 2.1K posts', word: 'field recording' },
  ];
  var alerts = [
    { title: 'rhea liked your post', meta: '4m', glyph: 'r', flag: true },
    { title: 'tape club followed you', meta: '1h', glyph: 't', flag: true },
    { title: 'moss reposted your post', meta: '3h', glyph: 'm' },
  ];
  var chats = [
    { title: 'ines', meta: '12m', text: 'send me the stems when you can', glyph: 'i', flag: true },
    { title: 'low tide', meta: '2h', text: 'you are on the list for friday', glyph: 'l' },
    { title: 'pat', meta: '1d', text: 'found your cable', glyph: 'p' },
  ];
  var calls = [
    { title: 'ines', meta: 'Yesterday · 12 min', text: 'Outgoing', glyph: 'i' },
    { title: 'studio north', meta: 'Monday · 3 min', text: 'Missed', glyph: 's' },
    { title: 'low tide', meta: '9 Nov · 41 min', text: 'Incoming', glyph: 'l' },
  ];
  var accounts = [{ name: 'you', handle: 'you' }, { name: 'night shift', handle: 'nightshift_fm' }];
  var answers = [{ title: 'Assistant', glyph: 'a', text: 'Ask about your feed. Try “what is popular?” or “what is new?”' }];

  var me = accounts[0];
  var view = 'home';
  var feed = 'foryou';
  var sort = 'latest';
  var query = '';
  var plus = false;
  var draft = {};
  var shown = [];
  var menu = null;

  var count = function (n) { return n >= 1000000 ? (Math.round(n / 100000) / 10) + 'M' : n >= 1000 ? (n >= 100000 ? Math.round(n / 1000) : Math.round(n / 100) / 10) + 'K' : String(n); };
  var ago = function (minutes) { return minutes < 1 ? 'now' : minutes < 60 ? minutes + 'm' : Math.round(minutes / 60) + 'h'; };
  var isFeed = function () { return view === 'home' || view === 'saved' || view === 'profile' || view === 'studio'; };
  var postItem = function (post) {
    return {
      title: post.name, verified: post.verified, meta: '@' + post.handle + ' · ' + ago(post.age), glyph: post.name.slice(0, 1),
      note: post.note, noteAction: post.original ? (post.showOriginal ? 'Show translation' : 'Show original') : undefined,
      text: post.showOriginal ? post.original : post.text,
      media: post.media ? { kind: post.media.kind, badge: post.media.badge, muted: !post.sounding } : undefined,
      quote: post.quote,
      stats: [
        { icon: 'reply', value: count(post.replies) }, { icon: 'repost', value: count(post.reposts), on: !!post.reposted }, { icon: 'like', value: count(post.likes), on: !!post.liked },
        { icon: 'view', value: count(post.views) }, { icon: 'save', on: !!post.saved }, { icon: 'share' }, { icon: 'more' },
      ],
    };
  };
  var mine = function () { return posts.filter(function (post) { return post.handle === me.handle; }); };
  var homePosts = function () {
    var list = posts.filter(function (post) {
      if (post.hidden) return false;
      if (query) return (post.text + ' ' + post.name + ' ' + post.handle).toLowerCase().indexOf(query) >= 0;
      return feed === 'foryou' || (feed === 'following' && post.following) || post.lists.indexOf(feed) >= 0;
    });
    if (sort === 'media') list = list.filter(function (post) { return post.media; });
    return list.slice().sort(function (a, b) { return sort === 'popular' ? b.likes - a.likes : a.age - b.age; });
  };
  var find = function (word) { query = word.toLowerCase(); go('home'); };
  var openMenu = function (target, items) {
    var box = target.getBoundingClientRect();
    var list = T.createMenuList(items, 'Actions', T.controlSound(true, screen.el), function () { if (menu) menu.close(); });
    menu = T.createFloating(list.el, { anchor: function () { return box; }, align: 'end', gap: 6, onClose: function () { list.destroy(); menu = null; } });
    menu.open();
    list.focusFirst();
  };

  var promo = function () {
    return { card: true, title: plus ? 'You have Plus' : 'Subscribe to Plus', text: plus ? 'No ads, post analytics and longer posts are on.' : 'Get rid of ads, see your analytics and unlock longer posts.', button: { label: plus ? 'Subscribed' : 'Subscribe', on: plus }, onButton: function () { setPlus(!plus); } };
  };
  var news = function () {
    return { card: true, title: 'Today’s news', close: true, items: stories.map(function (story) { return { title: story.title, stack: story.stack, meta: story.meta }; }), onPick: function (index) { find(stories[index].word); }, onClose: function () { screen.setAside(2, {}); } };
  };
  var trends = function () {
    return {
      card: true, title: 'What’s happening', items: topics.map(function (topic) { return { over: topic.over, title: topic.title, more: true }; }),
      onPick: function (index) { find(topics[index].word); },
      onMore: function (index, target) {
        var drop = function () { topics.splice(index, 1); screen.setAside(3, trends()); if (view === 'explore') show(0); };
        openMenu(target, [{ label: 'Not interested in this', onPick: drop }, { label: 'This trend is spam', onPick: drop }]);
      },
    };
  };
  var setPlus = function (on) {
    plus = on;
    screen.setAside(1, promo());
    T.notify(plus ? 'Subscribed to Plus' : 'Plus cancelled', { tone: plus ? 'success' : 'neutral' });
    if (view === 'plus') show(0);
  };
  var draftLine = function () { return Object.keys(DRAFT_NAMES).filter(function (key) { return draft[key]; }).map(function (key) { return DRAFT_NAMES[key]; }).join(' · '); };
  var attach = function (key) { return function () { draft[key] = !draft[key]; status(); }; };

  var screen = T.createListScreen({
    label: 'Feed', scale: 1.3, frame: true, brand: 'F—1', tabs: FEEDS.map(function (item) { return item.label; }), empty: 'Nothing here yet',
    tools: [{ icon: 'plus', label: 'Add a list', onPress: function () { go('explore'); } }],
    composer: {
      placeholder: 'What’s happening?', submit: 'Post', glyph: me.name.slice(0, 1),
      tools: [
        { icon: 'image', label: 'Add a photo', onPress: attach('image') }, { icon: 'gif', label: 'Add a GIF', onPress: attach('gif') },
        { icon: 'spark', label: 'Suggest a post', onPress: function () { screen.setComposeText(IDEAS[(IDEAS.indexOf(screen.composeText()) + 1) % IDEAS.length]); screen.focusComposer(); } },
        { icon: 'poll', label: 'Add a poll', onPress: attach('poll') },
        { icon: 'smile', label: 'Add a smile', onPress: function () { screen.setComposeText((screen.composeText() + ' :)').trim()); screen.focusComposer(); } },
        { icon: 'schedule', label: 'Schedule', onPress: attach('schedule') }, { icon: 'place', label: 'Add a place', onPress: attach('place') }, { icon: 'flag', label: 'Mark as sensitive', onPress: attach('flag') },
      ],
    },
    asides: [{ search: 'Search', onSearch: function (text) { if (text) find(text); } }, promo(), news(), trends()],
    onTab: function (tab) { feed = FEEDS[tab].value; feedKnob.set(feed, { silent: true }); query = ''; show(0); },
    onOpen: function (index) { open(index); },
    onSubmit: function () { ask(); },
    onPost: function (text) { publish(text); },
    onStat: function (index, icon, target) { tapStat(shown[index], icon, target); },
    onNote: function (index) { var post = shown[index]; post.showOriginal = !post.showOriginal; screen.patch(index, postItem(post)); },
    onMedia: function (index) { var post = shown[index]; post.sounding = !post.sounding; screen.patch(index, postItem(post)); },
    onChange: function () { status(); },
  });
  var status = function () {
    var filter = query && view === 'home' ? '“' + query + '”' : '';
    screen.setStatus(view === 'home' ? [filter, draftLine()].filter(Boolean).join(' · ') : '');
    TactoPage.say((view === 'home' ? FEEDS.filter(function (item) { return item.value === feed; })[0].label : VIEW_TITLES[view]) + ' · ' + shown.length);
  };
  var plusRows = function () {
    return [
      { title: 'Plus', meta: plus ? 'Subscribed' : 'Not subscribed', text: plus ? 'Open to cancel.' : 'Open to subscribe.', glyph: '+', flag: plus },
      { title: 'No ads', text: 'A feed with nothing between the posts.' }, { title: 'Analytics', text: 'Views for every post, in Studio.' }, { title: 'Longer posts', text: 'Room to finish the thought.' },
    ];
  };
  var moreRows = function () {
    return [
      { title: 'Zoom', meta: zoomKnob.value, text: 'Open to step through comfort, compact and focus.' },
      { title: 'Sort', meta: sort, text: 'Open to step through latest, popular and media.' },
      { title: 'Lists', meta: String(FEEDS.length - 2), text: 'Tape, Synth DIY and Build in public sit beside For you.' },
      { title: 'About', meta: 'Feed F-1', text: 'A desk console for a social feed. Mock data only.' },
    ];
  };
  var show = function (cursor) {
    screen.showComposer(view === 'home');
    if (view === 'home') shown = homePosts();
    else if (view === 'saved') shown = posts.filter(function (post) { return post.saved; });
    else if (view === 'profile' || view === 'studio') shown = mine();
    else if (view === 'explore') shown = topics;
    else shown = { alerts: alerts, chat: chats, calls: calls, assistant: answers, plus: plusRows(), more: moreRows(), account: accounts }[view];
    if (isFeed()) screen.setItems(shown.map(postItem), cursor);
    else if (view === 'explore') screen.setItems(shown.map(function (topic) { return { title: topic.title, meta: topic.over }; }), cursor);
    else if (view === 'account') screen.setItems(shown.map(function (account) { return { title: account.name, meta: '@' + account.handle, glyph: account.name.slice(0, 1), flag: account === me }; }), cursor);
    else screen.setItems(shown, cursor);
    var views = mine().reduce(function (sum, post) { return sum + post.views; }, 0);
    screen.setTitle(view === 'home' ? '' : view === 'profile' ? '@' + me.handle + ' · ' + shown.length + ' posts' : view === 'studio' ? 'Studio · ' + shown.length + ' posts · ' + count(views) + ' views' : VIEW_TITLES[view]);
    status();
  };
  var cycle = function (knob, list) { knob.set(list[(list.map(function (item) { return item.value; }).indexOf(knob.value) + 1) % list.length].value); };
  var open = function (index) {
    if (view === 'explore') { find(topics[index].word); return; }
    if (view === 'alerts' || view === 'chat') { shown[index].flag = false; screen.patch(index, { flag: false }); badges(); return; }
    if (view === 'calls') { T.notify('Calling ' + calls[index].title); return; }
    if (view === 'plus') { if (index === 0) setPlus(!plus); return; }
    if (view === 'more') { if (index === 0) cycle(zoomKnob, ZOOMS); else if (index === 1) cycle(sortKnob, SORTS); show(index); return; }
    if (view === 'account') { me = accounts[index]; navOf('account').setText(me.name.slice(0, 2)); go('home'); T.notify('Now posting as @' + me.handle); return; }
    if (view === 'assistant') { screen.edit('Ask anything'); return; }
    cycle(zoomKnob, [ZOOMS[0], ZOOMS[2]]);
  };
  var ask = function () {
    var text = screen.text();
    if (!text) return;
    var live = posts.filter(function (post) { return !post.hidden; });
    var top = live.slice().sort(function (a, b) { return b.likes - a.likes; })[0];
    var newest = live.slice().sort(function (a, b) { return a.age - b.age; })[0];
    var asked = text.toLowerCase();
    var reply = asked.indexOf('popular') >= 0 ? 'Most liked: ' + top.name + ', “' + top.text + '” (' + count(top.likes) + ' likes).'
      : asked.indexOf('new') >= 0 ? 'Newest: ' + newest.name + ', “' + newest.text + '” (' + ago(newest.age) + ').'
        : 'Your feed has ' + live.length + ' posts from ' + live.filter(function (post) { return post.following; }).length + ' accounts you follow.';
    answers.unshift({ title: me.name, glyph: me.name.slice(0, 1), text: text }, { title: 'Assistant', glyph: 'a', text: reply });
    screen.setText('');
    show(1);
  };
  var act = function (post, change) {
    if (!post) return;
    change(post);
    var index = shown.indexOf(post);
    if ((view === 'saved' && !post.saved) || post.hidden) show(Math.max(0, index));
    else screen.patch(index, postItem(post));
  };
  var toggles = {
    repost: function (post) { post.reposted = !post.reposted; post.reposts += post.reposted ? 1 : -1; },
    like: function (post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; },
    save: function (post) { post.saved = !post.saved; },
    hide: function (post) { post.hidden = true; },
  };
  var tapStat = function (post, icon, target) {
    if (!post) return;
    if (toggles[icon]) { act(post, toggles[icon]); return; }
    if (icon === 'reply') { if (view !== 'home') go('home'); screen.setComposeText('@' + post.handle + ' '); screen.focusComposer(); return; }
    if (icon === 'view') { T.notify(count(post.views) + ' views'); return; }
    if (icon === 'share') { T.notify('Link copied'); return; }
    var follows = post.following;
    openMenu(target, [
      { label: 'Not interested in this post', onPick: function () { act(post, toggles.hide); } },
      { label: (follows ? 'Unfollow @' : 'Follow @') + post.handle, onPick: function () { posts.forEach(function (other) { if (other.handle === post.handle) other.following = !follows; }); if (view === 'home') show(screen.value); T.notify((follows ? 'Unfollowed @' : 'Following @') + post.handle); } },
      { label: 'Mute @' + post.handle, rule: true, onPick: function () { posts.forEach(function (other) { if (other.handle === post.handle) other.hidden = true; }); show(0); T.notify('Muted @' + post.handle); } },
    ]);
  };
  var publish = function (text) {
    var extra = (draft.poll ? '\nPoll: yes / no' : '') + (draft.place ? ' · at the workbench' : '');
    posts.unshift({ name: me.name, handle: me.handle, age: 0, text: text + extra, note: draft.schedule ? 'Scheduled for 9:00' : draft.flag ? 'Marked as sensitive' : undefined, media: draft.image ? { kind: 2 } : draft.gif ? { kind: 0, badge: 'GIF' } : undefined, replies: 0, reposts: 0, likes: 0, views: 1, following: true, lists: [] });
    draft = {};
    feed = 'foryou'; sort = 'latest'; query = '';
    feedKnob.set(feed, { silent: true }); sortKnob.set(sort, { silent: true }); screen.setTab(0);
    go('home');
  };

  var navKey = function (id, label, icon) {
    var key = T.createKey(Object.assign({ variant: 'block', mode: 'latching', lamp: true, badge: true, bar: true, label: label, value: id === view }, icon ? { icon: icon } : { text: me.name.slice(0, 2) }));
    key.onChange(function (on, detail) { if (detail.source !== 'api' && (on || view === id)) { if (id === 'home') query = ''; go(id); } });
    return { id: id, key: key };
  };
  var nav = [
    navKey('home', 'Home', I.home), navKey('explore', 'Explore', I.search), navKey('alerts', 'Notifications', I.bell), navKey('chat', 'Chat', I.reply),
    navKey('calls', 'Calls', I.phone), navKey('assistant', 'Assistant', I.spark), navKey('saved', 'Saved', I.bookmark), navKey('studio', 'Studio', I.rocket),
    navKey('plus', 'Plus', I.verified), navKey('profile', 'Profile', I.user), navKey('more', 'More', I.more), navKey('account', 'Accounts'),
  ];
  var navOf = function (id) { return nav.filter(function (entry) { return entry.id === id; })[0].key; };
  var badges = function () {
    navOf('alerts').setCue(view !== 'alerts' && alerts.some(function (item) { return item.flag; }));
    navOf('chat').setCue(view !== 'chat' && chats.some(function (item) { return item.flag; }));
  };
  var go = function (next) {
    if (menu) menu.close();
    screen.closeEditor();
    view = next;
    nav.forEach(function (entry) { entry.key.set(entry.id === view, { silent: true }); });
    show(0);
    badges();
    if (view === 'assistant') screen.edit('Ask anything');
  };

  var feedKnob = T.createSelector({ title: 'Feed', items: FEEDS, value: feed, legend: 'lamps', index: 'line', size: 112, onChange: function (value) { feed = value; query = ''; screen.setTab(FEEDS.map(function (item) { return item.value; }).indexOf(value)); if (view !== 'home') go('home'); else show(0); } });
  var sortKnob = T.createSelector({ title: 'Sort', items: SORTS, value: sort, legend: 'lamps', index: 'line', size: 112, onChange: function (value) { sort = value; if (view === 'home') show(0); } });
  var zoomKnob = T.createSelector({ title: 'Zoom', items: ZOOMS, value: 'comfort', legend: 'lamps', index: 'line', size: 112, body: 'ink', onChange: function (value) { screen.setDensity(value); } });

  var current = function () { return isFeed() ? shown[screen.value] : undefined; };
  var block = function (icon, label, name) { return T.createKey({ variant: 'block', icon: icon, label: label, onPress: function () { act(current(), toggles[name]); } }); };
  var save = block(I.bookmark, 'Save', 'save');
  var repost = block(I.repost, 'Repost', 'repost');
  var like = block(I.heart, 'Like', 'like');
  var hide = block(I.more, 'Hide this post', 'hide');
  var compose = T.createKey({ variant: 'block', finish: 'accent', icon: I.compose, text: 'Post', label: 'Post', onPress: function () {
    if (view === 'home' && screen.composeText()) { screen.post(); return; }
    if (view !== 'home') go('home');
    screen.focusComposer();
  } });

  var device = T.createDevice({ columns: 30, rows: 18, unit: 2, width: 1060, fit: true, finish: 'flat', seams: false, label: 'Feed console' });
  device.el.dataset.tactoAccent = 'orange';
  var speaker = function () { return T.createPanel({ content: T.createGrille({ holes: 5, rows: 2, fine: true }), inset: 30 }); };
  device.add(T.createPanel({ text: 'Feed F-1' }), { span: [4, 2], at: [1, 2] });
  nav.forEach(function (entry, index) { device.add(entry.key, { span: [2, 2], at: [1 + (index % 2) * 2, 5 + Math.floor(index / 2) * 2] }); });
  device.add(speaker(), { span: [4, 2], at: [1, 17] });
  device.add(screen, { span: [22, 18], at: [5, 1] });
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
