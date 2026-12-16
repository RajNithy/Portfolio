/* YouTube logic, run inside /api/poll on behalf of the open overlay.
   State lives in Redis doc "st:<uid>" so any serverless instance can continue where the last one stopped. */
const { getJSON, setJSON } = require('./kv');
const C = require('./common');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const TIERS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
const targetFor = n => TIERS.find(t => t > n) || (Math.floor(n / 1000) + 1) * 1000;

function freshState() {
  return { seq: 0, queue: [], chatId: '', pageToken: '', firstChat: true, nextChat: 0, nextSub: 0, nextMem: 0, nextSc: 0,
    subSeen: null, chatAdded: [], lastTarget: null, memV: '', at: '', exp: 0, notes: { live: 'Overlay not started yet.', members: '', subs: '' },
    dead: false, lastPing: 0, lastWorkAt: 0 };
}
function statusText(st) {
  const n = st.notes || {};
  return [n.live, n.members, n.subs, n.sc].filter(Boolean).join('\n');
}
/* Super Chat amount: show Indian rupees as ₹100, any other currency as YouTube shows it */
function fmtAmount(d) {
  if (!d) return '';
  if (d.currency === 'INR' && d.amountMicros) { const n = Number(d.amountMicros) / 1e6; return '₹' + (Number.isInteger(n) ? n : n.toFixed(2)); }
  return d.amountDisplayString || '';
}
function pushAlert(st, type, data) {
  data = data || {};
  /* dashboard test alerts (data.test) must never change the real "recent" badges */
  if (!data.test && type === 'superchat' && data.name) { st.recent = st.recent || {}; st.recent.sc = { name: data.name, amount: data.amount || '', at: Date.now() }; }
  if (!data.test && type === 'sub' && data.name) { st.recent = st.recent || {}; st.recent.sub = { name: data.name }; }
  st.seq++; st.queue.push({ id: st.seq, type, data, at: Date.now() });
  if (st.queue.length > 50) st.queue = st.queue.slice(-50);
}

async function accessToken(user, st) {
  if (st.at && Date.now() < st.exp - 60000) return st.at;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, refresh_token: C.decrypt(user.rt), grant_type: 'refresh_token' })
  });
  const j = await res.json();
  if (!res.ok) { const e = new Error(j.error_description || j.error || 'token error'); e.fatal = j.error === 'invalid_grant'; throw e; }
  st.at = j.access_token; st.exp = Date.now() + j.expires_in * 1000;
  return st.at;
}
async function yt(user, st, endpoint, params) {
  const at = await accessToken(user, st);
  const res = await fetch(`https://www.googleapis.com/youtube/v3/${endpoint}?` + new URLSearchParams(params), { headers: { Authorization: `Bearer ${at}` } });
  const j = await res.json();
  if (!res.ok) { const e = new Error(j.error?.message || 'YouTube API error'); e.status = res.status; e.reason = j.error?.errors?.[0]?.reason || ''; throw e; }
  return j;
}

/* ---- members + goal ---- */
/* apiNames = from YouTube (members list + new members seen in chat).
   user.manual = names typed in the Members tab, user.hidden = YouTube names the streamer removed, user.rename = {YouTube name: edited name}. */
function finalNames(apiNames, user) {
  user = user || {};
  const hidden = user.hidden || [], rename = user.rename || {}, out = [];
  for (const n of apiNames) { if (hidden.includes(n)) continue; const f = rename[n] || n; if (!out.includes(f)) out.push(f); }
  for (const n of user.manual || []) if (!out.includes(n)) out.push(n);
  return out;
}
async function saveMembers(uid, st, apiNames, announce, user) {
  const names = finalNames(apiNames, user);
  const count = names.length, target = targetFor(count), v = C.hash(names.join('|') + '#' + count);
  await setJSON('mem:' + uid, { names, count, target, v, api: apiNames });
  st.memV = v;
  if (announce && st.lastTarget !== null && target > st.lastTarget) pushAlert(st, 'goal', { name: 'GOAL REACHED', message: `${count} MEMBERS`, count });
  st.lastTarget = target;
}
async function addMembers(uid, st, list, announce, user) {
  const m = (await getJSON('mem:' + uid)) || { names: [] };
  const api = m.api || m.names || [];
  const fresh = [];
  for (const name of list) {
    if (!st.chatAdded.includes(name)) st.chatAdded.push(name);
    if (!api.includes(name) && !m.names.includes(name) && !fresh.includes(name)) fresh.push(name);
  }
  st.chatAdded = st.chatAdded.slice(-300);
  if (fresh.length) await saveMembers(uid, st, [...fresh, ...api], announce, user);
}

/* ---- the work done on each due poll ---- */
async function work(uid, user, st) {
  if (st.dead) return;
  if (!st.notes) st.notes = { live: '', members: '', subs: '' }; // older saved state
  const now = Date.now();
  if (now - (st.lastWorkAt || 0) > 90000) { st.pageToken = ''; st.firstChat = true; st.subSeen = null; } // overlay was closed: don't replay old events
  if (now - (st.lastWorkAt || 0) > 90000) { st.nextSc = 0; if (st.recent && st.recent.sc && !st.recent.sc.at) delete st.recent.sc; } // fresh start: re-read history, drop old test data
  st.lastWorkAt = now;

  /* chat: find live automatically, then read chat */
  if (now >= st.nextChat) {
    let wait = 10000;
    try {
      if (!st.chatId) {
        const j = await yt(user, st, 'liveBroadcasts', { part: 'snippet,status', broadcastStatus: 'active', maxResults: '5' } /* filters are exclusive: do NOT add mine=true */);
        const b = (j.items || []).find(x => x.snippet && x.snippet.liveChatId);
        if (b) {
          st.chatId = b.snippet.liveChatId; st.pageToken = ''; st.firstChat = true;
          st.notes.live = `Live detected: "${b.snippet.title}" - overlay active`;
        } else { st.notes.live = 'Logged in. Waiting for you to go live...'; wait = 45000; }
      }
      if (st.chatId) {
        const p = { liveChatId: st.chatId, part: 'snippet,authorDetails', maxResults: '200' };
        if (st.pageToken) p.pageToken = st.pageToken;
        const j = await yt(user, st, 'liveChat/messages', p);
        st.pageToken = j.nextPageToken || st.pageToken;
        wait = Math.max(10000, j.pollingIntervalMillis || 0);
        if (st.firstChat) { /* old chat is not replayed as alerts, but the latest Super Chat is remembered for the corner badge */
          for (const m of j.items || []) { const s = m.snippet; const d = s.type === 'superChatEvent' ? s.superChatDetails : s.type === 'superStickerEvent' ? s.superStickerDetails : null; if (d) st.recent = Object.assign(st.recent || {}, { sc: { name: m.authorDetails.displayName, amount: fmtAmount(d), at: Date.parse(s.publishedAt) || Date.now() } }); }
        }
        if (!st.firstChat) for (const m of j.items || []) {
          const s = m.snippet, n = m.authorDetails.displayName;
          if (s.type === 'superChatEvent') pushAlert(st, 'superchat', { name: n, amount: fmtAmount(s.superChatDetails), message: s.superChatDetails.userComment || '' });
          else if (s.type === 'superStickerEvent') pushAlert(st, 'superchat', { name: n, amount: fmtAmount(s.superStickerDetails) });
          else if (s.type === 'newSponsorEvent') { pushAlert(st, 'member', { name: n }); await addMembers(uid, st, [n], true, user); }
          else if (s.type === 'memberMilestoneChatEvent') pushAlert(st, 'member', { name: n, message: s.memberMilestoneChatDetails?.userComment || '' });
          else if (s.type === 'textMessageEvent' && (m.authorDetails.isChatOwner || m.authorDetails.isChatModerator)) {
            const t = (s.textMessageDetails.messageText || '').trim().toLowerCase();
            if (t.startsWith('!kill')) pushAlert(st, 'kill', { name: t.slice(5).trim() || 'ENEMY' });
            else if (t === '!dinner') pushAlert(st, 'dinner');
            else if (t === '!zone') pushAlert(st, 'zone');
          }
        }
        st.firstChat = false;
      }
    } catch (e) {
      if (e.fatal) { st.dead = true; st.notes.live = 'Google login expired. Open the dashboard and log in again.'; return; }
      if (e.reason === 'liveChatEnded' || e.reason === 'liveChatNotFound' || e.status === 404) { st.chatId = ''; st.notes.live = 'Live ended. Waiting for next live...'; wait = 30000; }
      else if (e.reason === 'quotaExceeded' || e.reason === 'rateLimitExceeded') { st.notes.live = 'YouTube API quota reached for today. Alerts resume when it resets.'; wait = 10 * 60000; }
      else { st.notes.live = 'YouTube error: ' + e.message; wait = 30000; }
    }
    st.nextChat = Date.now() + wait;
  }

  /* latest Super Chat of the channel from the last 30 days (works even when you are not live). The API does not say how it sorts, so we pick the newest ourselves. */
  if (now >= (st.nextSc || 0)) {
    let wait = 10 * 60000;
    try {
      let best = null, pt = '', pages = 0;
      do {
        const p = { part: 'snippet', maxResults: '50', hl: 'en' }; if (pt) p.pageToken = pt;
        const j = await yt(user, st, 'superChatEvents', p);
        for (const e of j.items || []) { const sn = e.snippet || {}, at = Date.parse(sn.createdAt) || 0; if (!best || at > best.at) best = { at, sn }; }
        pt = j.nextPageToken || ''; pages++;
      } while (pt && pages < 3);
      if (best) {
        const sn = best.sn; st.recent = st.recent || {};
        if (!st.recent.sc || !st.recent.sc.at || st.recent.sc.at < best.at) st.recent.sc = { name: (sn.supporterDetails && sn.supporterDetails.displayName) || 'Viewer', amount: fmtAmount({ currency: sn.currency, amountMicros: sn.amountMicros, amountDisplayString: sn.displayString }), at: best.at };
      }
      st.notes.sc = '';
    } catch (e) { st.notes.sc = 'Recent Super Chat history not available (' + e.message + ')'; wait = 30 * 60000; }
    st.nextSc = Date.now() + wait;
  }

  /* new subscribers (public ones) */
  if (now >= st.nextSub) {
    let wait = 30000;
    try {
      const j = await yt(user, st, 'subscriptions', { part: 'subscriberSnippet', myRecentSubscribers: 'true', maxResults: '10' } /* newest first. 'order=recent' is NOT valid for subscriptions.list */);
      const items = (j.items || []).map(i => ({ id: i.id, name: i.subscriberSnippet?.title || 'New Subscriber' }));
      if (items[0]) { st.recent = st.recent || {}; st.recent.sub = { name: items[0].name }; }   // newest public subscriber, straight from YouTube
      if (st.subSeen === null) st.subSeen = items.map(i => i.id);
      else for (const s of items.reverse()) if (!st.subSeen.includes(s.id)) { st.subSeen.push(s.id); pushAlert(st, 'sub', { name: s.name }); }
      st.subSeen = st.subSeen.slice(-100);
      st.notes.subs = 'Subscribers: watching (only public subscribers can be shown)';
    } catch (e) {
      if (e.status === 403 || e.status === 400) wait = 120000;
      st.notes.subs = 'Subscribers: not available (' + e.message + ')';
    }
    st.nextSub = Date.now() + wait;
  }

  /* all members + goal */
  if (now >= st.nextMem) {
    let wait = 5 * 60000;
    try {
      const names = []; let pt = '', pages = 0;
      do {
        const p = { part: 'snippet', mode: 'all_current', maxResults: '1000' }; if (pt) p.pageToken = pt;
        const j = await yt(user, st, 'members', p);
        for (const i of j.items || []) names.push(i.snippet?.memberDetails?.displayName || 'Member');
        pt = j.nextPageToken || ''; pages++;
      } while (pt && pages < 5);
      const old = (await getJSON('mem:' + uid)) || { names: [] };
      const extra = (old.api || old.names).filter(n => st.chatAdded.includes(n) && !names.includes(n));
      await saveMembers(uid, st, [...extra, ...names], true, user);
      st.notes.members = `Members: ${names.length + extra.length} loaded from your channel` + ((user.manual || []).length ? ` + ${user.manual.length} added by you` : '');
    } catch (e) {
      wait = 30 * 60000;
      st.notes.members = 'Members list not available (' + e.message + '). Type your old members in the Members tab. New members from live chat still appear automatically.';
    }
    st.nextMem = Date.now() + wait;
  }
}

module.exports = { finalNames, freshState, statusText, pushAlert, work, saveMembers, CLIENT_ID, CLIENT_SECRET };
