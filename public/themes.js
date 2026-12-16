/* =====================================================================
   GAME THEMES  -  the ONLY file you edit to add a new game.

   HOW TO ADD A GAME
   1. Copy the whole "bgmi: { ... }," block below and paste it under the last game.
   2. Change the key (e.g. "pubg") and edit: name, emoji, desc, swatch, ink,
      vars (colors / fonts / shapes), types (alert texts + Tamil voice + sounds),
      big (full screen win / event), ticker, killFeed.
   3. Save. The new game appears as a tile on the dashboard automatically.

   - vars   : CSS variables (see the list in overlay.html :root). Only list what you change.
   - css    : optional extra CSS for special looks.
   - sfx    : one of  drop rank shot win siren booyah headshot ping spike credits chime pop cash wasted police rain
   - ta     : Tamil sentence read aloud (text). Placeholders: {name} {amount} {count} {message} {said}
              {said} = " அவர் சொன்னது: <the viewer's comment>." (empty if there is no comment)
              Streamers can also change these lines from the dashboard (Voice tab) without touching this file.
   - drop   : true = parachute crate falls.   fall: ['💵'] = those emojis rain down.
   ===================================================================== */
(function () {
  window.THEMES = {

    /* ---------------------------------------------------------------- BGMI */
    bgmi: {
      name: 'BGMI', emoji: '🪂', desc: 'Olive military, airdrop, chicken dinner',
      swatch: ['#2a3320', '#ffb300'], ink: '#fff',
      vars: {},
      css: '',
      types: {
        superchat: { tag: 'SUPPLY DROP INCOMING', icon: '📦', color: '#ffb300', sfx: 'drop', drop: true,
          ta: 'ஏர் டிராப் வந்துவிட்டது! {name} அவர்கள் {amount} அனுப்பியுள்ளார்.{said} மிக்க நன்றி!' },
        member: { tag: 'NEW SQUAD MEMBER', icon: '🎖️', color: '#46d36b', sfx: 'rank',
          ta: '{name} நம்ம அணியில் புதிய உறுப்பினராக இணைந்துள்ளார். வருக வருக!' },
        sub: { tag: 'NEW RECRUIT', icon: '⭐', color: '#35c4ff', sfx: 'rank',
          ta: '{name} சப்ஸ்கிரைப் செய்துள்ளார். போர்க்களத்துக்கு வரவேற்கிறோம்!' },
        kill: { tag: 'ENEMY ELIMINATED', icon: '💀', color: '#ff3b3b', sfx: 'shot',
          ta: 'எதிரி வீழ்ந்தான்! சூப்பர் ஷாட்!' },
        goal: { tag: 'MEMBER GOAL REACHED', icon: '🏆', color: '#46d36b', sfx: 'win',
          ta: 'இலக்கை அடைந்துவிட்டோம்! {count} உறுப்பினர்கள்! மிக்க நன்றி!' }
      },
      big: {
        dinner: { h1: 'WINNER WINNER', h2: 'CHICKEN DINNER', c1: '#ffd24a', glow: '#ff9d00', ray: 'rgba(255,179,0,.2)', vig: 'rgba(255,160,0,.35)', sfx: 'win',
          ta: 'வின்னர் வின்னர் சிக்கன் டின்னர்! மேட்ச் ஜெயிச்சாச்சு!' },
        zone: { h1: 'BLUE ZONE SHRINKING', h2: 'MOVE TO SAFE ZONE', c1: '#6fd0ff', glow: '#1a8cff', ray: 'rgba(40,140,255,.2)', vig: 'rgba(30,120,255,.45)', sfx: 'siren',
          ta: 'எச்சரிக்கை! ப்ளூ சோன் சுருங்குகிறது. பாதுகாப்பான இடத்துக்கு போங்க!' }
      },
      ticker: { label: 'MEMBERS', icon: '🎖️ ' },
      killFeed: { icon: '🔫', text: 'YOU eliminated ' }
    },

    /* ----------------------------------------------------------- FREE FIRE */
    freefire: {
      name: 'Free Fire', emoji: '🔥', desc: 'Fire orange, BOOYAH, headshots',
      swatch: ['#3a1050', '#ff7a00'], ink: '#fff',
      vars: {
        '--skew': '-10deg', '--unskew': '10deg',
        '--font-head': '"Russo One","Rajdhani",Impact,sans-serif', '--font-tag': '"Russo One",Impact,sans-serif',
        '--card1': 'rgba(28,10,40,.96)', '--card2': 'rgba(78,20,10,.94)', '--scan': '.02',
        '--tagtext': '#1a0a00', '--nameshadow': '0 0 14px rgba(255,120,0,.85),0 2px 0 #000',
        '--icon2': 'rgba(120,20,0,.75)', '--bl': '12px', '--br': '6px',
        '--tick': '#ff7a00', '--tick2': '#a02a00', '--goaltext': '#1a0a00',
        '--tickbg1': 'rgba(28,10,40,.95)', '--tickbg2': 'rgba(78,20,10,.92)', '--tickicon': '"🔥 "',
        '--killc': '#ff7a00'
      },
      css: `.bar{height:8px;background:linear-gradient(90deg,#ff2d00,#ff9d00,#ffe14d)}
            .card{box-shadow:0 0 36px rgba(255,110,0,.45)}
            .amount{text-shadow:0 0 18px var(--accent)}`,
      types: {
        superchat: { tag: 'AIRDROP INCOMING', icon: '📦', color: '#ffb000', sfx: 'drop', drop: true,
          ta: 'ஏர் டிராப் இறங்கிவிட்டது! {name} அவர்கள் {amount} அனுப்பியுள்ளார்.{said} மிக்க நன்றி!' },
        member: { tag: 'NEW SQUAD MEMBER', icon: '🔥', color: '#ff6a00', sfx: 'rank',
          ta: '{name} நம்ம ஸ்குவாடில் சேர்ந்துவிட்டார்! வெல்கம்!' },
        sub: { tag: 'NEW SURVIVOR', icon: '💥', color: '#ffd400', sfx: 'rank',
          ta: '{name} சப்ஸ்கிரைப் செய்துள்ளார். புதிய சர்வைவருக்கு வரவேற்பு!' },
        kill: { tag: 'HEADSHOT!', icon: '🎯', color: '#ff2d2d', sfx: 'headshot',
          ta: 'ஹெட்ஷாட்! சூப்பர்!' },
        goal: { tag: 'SQUAD GOAL REACHED', icon: '👑', color: '#ffd400', sfx: 'booyah',
          ta: 'இலக்கை அடைந்துவிட்டோம்! {count} உறுப்பினர்கள்! மிக்க நன்றி!' }
      },
      big: {
        dinner: { h1: 'BOOYAH!', h2: 'LAST SURVIVOR', c1: '#ffd400', glow: '#ff5a00', ray: 'rgba(255,120,0,.25)', vig: 'rgba(255,90,0,.4)', sfx: 'booyah',
          ta: 'பூயா! மேட்ச் ஜெயிச்சாச்சு!' },
        zone: { h1: 'ZONE SHRINKING', h2: 'GET INSIDE NOW', c1: '#ff8a3d', glow: '#ff2d00', ray: 'rgba(255,60,0,.18)', vig: 'rgba(255,40,0,.4)', sfx: 'siren',
          ta: 'ஜோன் சுருங்குகிறது! சீக்கிரம் உள்ளே போங்க!' }
      },
      ticker: { label: 'SQUAD', icon: '🔥 ' },
      killFeed: { icon: '🎯', text: 'HEADSHOT ' }
    },

    /* ------------------------------------------------------------ VALORANT */
    valorant: {
      name: 'Valorant', emoji: '🎯', desc: 'Sharp red and navy, spike, ace',
      swatch: ['#0f1923', '#ff4655'], ink: '#ece8e1',
      vars: {
        '--skew': '0deg', '--unskew': '0deg',
        '--font-head': '"Oswald","Rajdhani",Impact,sans-serif', '--font-tag': '"Oswald",Impact,sans-serif',
        '--card1': 'rgba(15,25,35,.97)', '--card2': 'rgba(24,36,48,.95)', '--scan': '0',
        '--text': '#ece8e1', '--sub': '#a9b4bf', '--tagtext': '#0f1923', '--nameshadow': 'none',
        '--iconclip': 'polygon(0 0,100% 0,100% 100%,0 100%)', '--tagclip': 'polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%)',
        '--icon2': 'rgba(15,25,35,.92)', '--bl': '0px', '--br': '0px',
        '--tick': '#ff4655', '--tick2': '#8c1f2a', '--goaltext': '#fff',
        '--tickbg1': 'rgba(15,25,35,.97)', '--tickbg2': 'rgba(24,36,48,.95)', '--tickicon': '"▸ "',
        '--killc': '#ff4655', '--killbg': 'rgba(15,25,35,.92)'
      },
      css: `.card{border-top:3px solid var(--accent);border-bottom:1px solid rgba(236,232,225,.25);
              clip-path:polygon(0 0,calc(100% - 26px) 0,100% 26px,100% 100%,26px 100%,0 calc(100% - 26px))}
            .name{letter-spacing:3px;font-weight:700}.tag{letter-spacing:4px;font-weight:700}.corner{display:none}`,
      types: {
        superchat: { tag: 'CREDITS INCOMING', icon: '💰', color: '#ff4655', sfx: 'credits',
          ta: 'கிரெடிட்ஸ் வந்துவிட்டது! {name} அவர்கள் {amount} அனுப்பியுள்ளார்.{said} மிக்க நன்றி!' },
        member: { tag: 'NEW AGENT', icon: '🛡️', color: '#4fe3c1', sfx: 'ping',
          ta: '{name} புதிய ஏஜென்ட்டாக நம்ம டீமில் சேர்ந்துள்ளார்! வெல்கம்!' },
        sub: { tag: 'AGENT JOINED', icon: '⚡', color: '#bd9bff', sfx: 'ping',
          ta: '{name} சப்ஸ்கிரைப் செய்துள்ளார். புதிய ஏஜென்ட்டுக்கு வரவேற்பு!' },
        kill: { tag: 'ELIMINATED', icon: '☠️', color: '#ff4655', sfx: 'headshot',
          ta: 'எதிரி காலி! சூப்பர் ஷாட்!' },
        goal: { tag: 'TEAM GOAL REACHED', icon: '🏆', color: '#ece8e1', sfx: 'win',
          ta: 'இலக்கை அடைந்துவிட்டோம்! {count} உறுப்பினர்கள்! மிக்க நன்றி!' }
      },
      big: {
        dinner: { h1: 'VICTORY', h2: 'ROUND WON', c1: '#ece8e1', glow: '#ff4655', ray: 'rgba(255,70,85,.2)', vig: 'rgba(255,70,85,.3)', sfx: 'win',
          ta: 'விக்டரி! ரவுண்ட் ஜெயிச்சாச்சு!' },
        zone: { h1: 'SPIKE PLANTED', h2: 'RETAKE THE SITE', c1: '#ff4655', glow: '#ff4655', ray: 'rgba(255,70,85,.15)', vig: 'rgba(255,70,85,.45)', sfx: 'spike',
          ta: 'ஸ்பைக் பிளான்ட் ஆகிவிட்டது! சைட்டை ரீடேக் பண்ணுங்க!' }
      },
      ticker: { label: 'AGENTS', icon: '▸ ' },
      killFeed: { icon: '☠️', text: 'ELIMINATED ' }
    },

    /* ------------------------------------------------------- FART TOGETHER */
    fart: {
      name: 'Fart Together', emoji: '🦛', desc: 'Splashy blue water, lime green, playful',
      swatch: ['#2aa8ec', '#8be31f'], ink: '#06324f',
      vars: {
        '--skew': '0deg', '--unskew': '0deg',
        '--font-head': '"Fredoka","Segoe UI",sans-serif', '--font-tag': '"Fredoka","Segoe UI",sans-serif', '--font-body': '"Fredoka","Segoe UI",sans-serif',
        '--card1': '#34b6f2', '--card2': '#1b8fd6', '--radius': '30px', '--scan': '0',
        '--text': '#ffffff', '--sub': '#e6f6ff', '--tagtext': '#143300', '--tt': 'uppercase',
        '--nameshadow': '0 4px 0 #06324f,3px 0 0 #06324f,-3px 0 0 #06324f,0 -2px 0 #06324f,3px 3px 0 #06324f,-3px 3px 0 #06324f',
        '--tagclip': 'none', '--iconclip': 'none', '--icon2': 'rgba(255,255,255,.35)', '--bl': '0px', '--br': '0px',
        '--tick': '#8be31f', '--tick2': '#3f8f00', '--goaltext': '#143300',
        '--tickbg1': '#1b8fd6', '--tickbg2': '#34b6f2', '--ticktext': '#ffffff', '--tickicon': '"💦 "',
        '--killc': '#8be31f', '--killbg': 'rgba(27,143,214,.92)'
      },
      css: `.card{border:6px solid #ffffff;border-radius:30px;box-shadow:0 0 0 4px #06324f}
            .card::before{background:radial-gradient(circle at 20% 120%,rgba(255,255,255,.35) 0 14px,transparent 15px),radial-gradient(circle at 60% 130%,rgba(255,255,255,.3) 0 22px,transparent 23px),radial-gradient(circle at 90% 115%,rgba(255,255,255,.3) 0 12px,transparent 13px)}
            .tag{border-radius:16px;letter-spacing:1px;font-weight:700;border:3px solid #06324f}
            .iconbox{border-radius:24px;margin:10px 0 10px 10px;width:100px}.corner{display:none}
            .amount{color:#ffe14d;text-shadow:0 3px 0 #06324f,2px 0 0 #06324f,-2px 0 0 #06324f}
            .kill{color:#fff;border-right-color:#8be31f}#mtrack span{text-shadow:0 2px 0 #06324f}
            #mbar{border-top:4px solid #fff}`,
      types: {
        superchat: { tag: 'SPLASH BONUS', icon: '💦', color: '#8be31f', sfx: 'bubbles', fall: ['🫧', '💦', '🦛'],
          ta: 'ஸ்பிளாஷ் போனஸ் வந்தாச்சு! {name} அவர்கள் {amount} அனுப்பியுள்ளார்.{said} மிக்க நன்றி!' },
        member: { tag: 'NEW CREWMATE', icon: '🛟', color: '#ff9f1c', sfx: 'bubbles',
          ta: '{name} நம்ம படகு குழுவில் புதிதாக சேர்ந்துள்ளார்! வாங்க வாங்க!' },
        sub: { tag: 'NEW PASSENGER', icon: '🦛', color: '#ff6fa8', sfx: 'bubbles',
          ta: '{name} சப்ஸ்கிரைப் செய்துள்ளார். புதிய பயணிக்கு வரவேற்பு!' },
        kill: { tag: 'BIG BLAST!', icon: '💨', color: '#8be31f', sfx: 'blast',
          ta: 'பெரிய ப்ளாஸ்ட்! சூப்பர்!' },
        goal: { tag: 'RAFT GOAL REACHED', icon: '🏆', color: '#ffd23f', sfx: 'win',
          ta: 'இலக்கை அடைந்துவிட்டோம்! {count} உறுப்பினர்கள்! மிக்க நன்றி!' }
      },
      big: {
        dinner: { h1: 'FINISH LINE!', h2: 'WHAT A BLAST', c1: '#ffffff', glow: '#8be31f', ray: 'rgba(139,227,31,.25)', vig: 'rgba(52,182,242,.4)', sfx: 'win',
          ta: 'ஃபினிஷ் லைன்! ஜெயிச்சாச்சு!' },
        zone: { h1: 'BIG WAVE INCOMING', h2: 'HOLD ON TIGHT', c1: '#d9f3ff', glow: '#1b8fd6', ray: 'rgba(100,190,255,.22)', vig: 'rgba(30,110,200,.45)', sfx: 'wave',
          ta: 'பெரிய அலை வருது! இறுக்கமா பிடிச்சுக்கோங்க!' }
      },
      ticker: { label: 'CREW', icon: '💦 ' },
      killFeed: { icon: '💨', text: 'BLASTED ' }
    },

    /* ----------------------------------------------------------------- GTA 5 */
    gta: {
      name: 'GTA 5', emoji: '💵', desc: 'Black, gold and money green',
      swatch: ['#111111', '#f5c400'], ink: '#fff',
      vars: {
        '--skew': '0deg', '--unskew': '0deg',
        '--font-head': '"Anton","Impact",sans-serif', '--font-tag': '"Anton","Impact",sans-serif',
        '--card1': 'rgba(0,0,0,.84)', '--card2': 'rgba(0,0,0,.7)', '--scan': '0',
        '--text': '#ffffff', '--sub': '#e0e0e0', '--tagtext': '#000000',
        '--nameshadow': '3px 3px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000',
        '--tagclip': 'none', '--iconclip': 'none', '--icon2': 'rgba(0,0,0,.6)', '--bl': '0px', '--br': '0px',
        '--tick': '#f5c400', '--tick2': '#8a6a00', '--goaltext': '#000000',
        '--tickbg1': 'rgba(0,0,0,.9)', '--tickbg2': 'rgba(0,0,0,.75)', '--tickicon': '"★ "',
        '--killc': '#d2222d'
      },
      css: `.card{border-bottom:6px solid var(--accent)}
            .name{letter-spacing:2px;font-weight:400}.tag{letter-spacing:3px}.corner{display:none}
            .amount{color:var(--accent);text-shadow:2px 2px 0 #000}`,
      types: {
        superchat: { tag: 'CASH DROP', icon: '💵', color: '#6fd05a', sfx: 'cash', fall: ['💵'],
          ta: 'பணம் வந்துவிட்டது! {name} அவர்கள் {amount} அனுப்பியுள்ளார்.{said} மிக்க நன்றி!' },
        member: { tag: 'NEW CREW MEMBER', icon: '🚗', color: '#f5c400', sfx: 'rank',
          ta: '{name} நம்ம க்ரூவில் புதிதாக சேர்ந்துள்ளார்! வெல்கம்!' },
        sub: { tag: 'NEW RECRUIT', icon: '🕶️', color: '#f5c400', sfx: 'rank',
          ta: '{name} சப்ஸ்கிரைப் செய்துள்ளார். புதிய உறுப்பினருக்கு வரவேற்பு!' },
        kill: { tag: 'WASTED', icon: '💀', color: '#d2222d', sfx: 'wasted',
          ta: 'வேஸ்டட்! எதிரி காலி!' },
        goal: { tag: 'CREW GOAL REACHED', icon: '⭐', color: '#f5c400', sfx: 'cash',
          ta: 'இலக்கை அடைந்துவிட்டோம்! {count} உறுப்பினர்கள்! மிக்க நன்றி!' }
      },
      big: {
        dinner: { h1: 'MISSION PASSED', h2: 'RESPECT +', c1: '#f5c400', glow: '#000000', ray: 'rgba(245,196,0,.15)', vig: 'rgba(0,0,0,.55)', sfx: 'win',
          ta: 'மிஷன் பாஸ்ட்! ரெஸ்பெக்ட்!' },
        zone: { h1: '★★★★★ WANTED', h2: 'LOSE THE COPS', c1: '#ffffff', glow: '#1a5cff', ray: 'rgba(30,90,255,.18)', vig: 'rgba(220,30,30,.45)', sfx: 'police',
          ta: 'போலீஸ் துரத்துது! தப்பிச்சு ஓடுங்க!' }
      },
      ticker: { label: 'CREW', icon: '★ ' },
      killFeed: { icon: '💀', text: 'WASTED ' }
    }

    /* ----- add your next game here: copy a block above, change the key and values ----- */
  };

  /* default spoken line for a game + alert type (used by the overlay and the dashboard Voice tab) */
  window.LINE_TYPES = [
    ['superchat', 'Super Chat'], ['member', 'New member'], ['sub', 'New subscriber'], ['kill', 'Kill (!kill)'],
    ['goal', 'Member goal reached'], ['dinner', 'Win screen (!dinner)'], ['zone', 'Event screen (!zone)']
  ];
  window.defaultLine = function (themeId, type) {
    const th = window.THEMES[themeId] || window.THEMES.bgmi;
    const d = (type === 'dinner' || type === 'zone') ? (th.big && th.big[type]) : (th.types && th.types[type]);
    return (d && d.ta) || '';
  };
})();
