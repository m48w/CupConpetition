/**
 * 画面の文（英語とミャンマー語）。
 *
 * 翻訳の確認・修正はこのファイルだけで行う。
 * - `en` は必須。`my` が無い・空のときは英語を表示する。
 * - `{count}` のような部分はプログラムが値を入れる。訳でも `{...}` はそのまま残す。
 * - 数字（時刻、スコア、日付）は 0〜9 で書く。
 * - 管理画面の文はここに入れない（管理画面は英語のみ）。
 */
export const messages = {
  // ===== 共通 =====
  "app.testSite": {
    en: "TEST SITE — for testing only. Data will be deleted.",
    my: "စမ်းသပ်ရန် ဆိုက် — စမ်းသပ်ရန်အတွက်သာ။ အချက်အလက်များကို ဖျက်ပါမည်။",
  },
  "menu.open": { en: "Open menu", my: "မီနူး ဖွင့်ရန်" },
  "menu.close": { en: "Close menu", my: "မီနူး ပိတ်ရန်" },
  "menu.title": { en: "Menu", my: "မီနူး" },
  "install.button": { en: "Add to home screen", my: "ပင်မစာမျက်နှာသို့ ထည့်ရန်" },
  "install.hint": {
    en: "Open the tournament app from your home screen, like other apps.",
    my: "အခြားအက်ပ်များကဲ့သို့ ပင်မစာမျက်နှာမှ ပြိုင်ပွဲအက်ပ်ကို ဖွင့်နိုင်ပါသည်။",
  },
  "install.ios": {
    en: "On iPhone or iPad: tap the Share button (□↑) in Safari, then tap “Add to Home Screen”.",
    my: "iPhone သို့မဟုတ် iPad တွင်: Safari ရှိ Share ခလုတ် (□↑) ကို နှိပ်ပြီး “Add to Home Screen” ကို နှိပ်ပါ။",
  },
  "install.other": {
    en: "Open your browser menu and choose “Install app” or “Add to Home screen”.",
    my: "ဘရောက်ဇာ မီနူးကို ဖွင့်ပြီး “Install app” သို့မဟုတ် “Add to Home screen” ကို ရွေးပါ။",
  },
  "install.done": {
    en: "The app is on your home screen.",
    my: "အက်ပ်ကို ပင်မစာမျက်နှာသို့ ထည့်ပြီးပါပြီ။",
  },
  "app.register": { en: "Register", my: "စာရင်းသွင်းရန်" },
  "lang.label": { en: "Language", my: "ဘာသာစကား" },
  "common.group": { en: "Group {id}", my: "အုပ်စု {id}" },
  "common.court": { en: "Court {court}", my: "ကွင်း {court}" },
  "common.teams": { en: "{count} teams", my: "အသင်း {count} သင်း" },
  "app.matchCount": { en: "{count} matches", my: "ပွဲ {count} ပွဲ" },
  "common.close": { en: "Close", my: "ပိတ်ရန်" },
  "common.logoAlt": { en: "{name} logo", my: "{name} လိုဂို" },
  "common.backToTournament": { en: "Back to tournament", my: "ပြိုင်ပွဲ စာမျက်နှာသို့" },

  // ===== メニュー =====
  "nav.home": { en: "Home", my: "ပင်မ" },
  "nav.matches": { en: "Matches", my: "ပွဲစဉ်များ" },
  "nav.groups": { en: "Groups", my: "အုပ်စုများ" },
  "nav.knockout": { en: "Knockout", my: "ရှုံးထွက်" },
  "nav.teams": { en: "Teams", my: "အသင်းများ" },
  "nav.live": { en: "Live", my: "တိုက်ရိုက်" },

  // ===== 接続 =====
  "conn.connecting": {
    en: "Connecting to the match server…",
    my: "ပွဲစဉ်ဆာဗာနှင့် ချိတ်ဆက်နေသည်…",
  },
  "conn.offline": {
    en: "Connection lost — showing the last data we received",
    my: "ချိတ်ဆက်မှု ပြတ်နေသည် — နောက်ဆုံးရရှိထားသော အချက်အလက်ကို ပြသနေသည်",
  },

  // ===== Home =====
  "home.live.eyebrow": { en: "LIVE NOW", my: "ယခု တိုက်ရိုက်" },
  "home.live.title": { en: "Matches on the pitch", my: "ကစားနေသော ပွဲများ" },
  "home.live.all": { en: "All live matches", my: "တိုက်ရိုက်ပွဲ အားလုံး" },
  "home.countdown.title": { en: "Countdown to kick-off", my: "ပြိုင်ပွဲရောက်ရန်" },
  "home.countdown.date": {
    en: "Sunday, 20 December 2026 · first match at 9:00",
    my: "2026 ဒီဇင်ဘာလ 20 ရက် (တနင်္ဂနွေနေ့) · ပထမပွဲ 9:00",
  },
  "home.countdown.aria": { en: "Time until tournament day", my: "ပြိုင်ပွဲနေ့အထိ ကျန်ချိန်" },
  "home.countdown.days": { en: "Days", my: "ရက်" },
  "home.countdown.hours": { en: "Hours", my: "နာရီ" },
  "home.countdown.minutes": { en: "Minutes", my: "မိနစ်" },
  "home.countdown.seconds": { en: "Seconds", my: "စက္ကန့်" },
  "home.teams.title": { en: "Teams", my: "ပါဝင်သော အသင်းများ" },
  "home.teams.viewAll": { en: "View all teams", my: "အသင်းအားလုံး ကြည့်ရန်" },
  "home.teams.empty": {
    en: "Teams will appear here after the groups are decided.",
    my: "အုပ်စုများ သတ်မှတ်ပြီးနောက် အသင်းများကို ဤနေရာတွင် ပြသပါမည်။",
  },
  "home.matchRules.title": {
    en: "Match Duration and Group Standings Rules",
    my: "ပွဲချိန်နှင့် အုပ်စု အဆင့်သတ်မှတ်ပုံ",
  },
  "home.matchRules.duration": { en: "Match duration", my: "ပွဲချိန်" },
  "home.matchRules.group": { en: "Group stage", my: "အုပ်စုအဆင့်" },
  "home.matchRules.groupTime": { en: "12 minutes", my: "12 မိနစ်" },
  "home.matchRules.r16ToSf": {
    en: "Round of 16 – Semi-finals",
    my: "16 သင်းအဆင့် – အကြိုဗိုလ်လုပွဲ",
  },
  "home.matchRules.r16ToSfTime": {
    en: "7-minute halves · 1-minute break",
    my: "ပိုင်းတစ်ပိုင်း 7 မိနစ် · နားချိန် 1 မိနစ်",
  },
  "home.matchRules.final": { en: "Final", my: "ဗိုလ်လုပွဲ" },
  "home.matchRules.finalTime": {
    en: "10-minute halves · 3-minute break",
    my: "ပိုင်းတစ်ပိုင်း 10 မိနစ် · နားချိန် 3 မိနစ်",
  },
  "home.matchRules.standings": { en: "Group standings", my: "အုပ်စု အဆင့်" },
  "home.matchRules.points": {
    en: "Win 3 points · Draw 1 point · Loss 0 points. Teams are ranked by:",
    my: "နိုင် 3 မှတ် · သရေ 1 မှတ် · ရှုံး 0 မှတ်။ အဆင့်ကို အောက်ပါအတိုင်း သတ်မှတ်သည်:",
  },
  "home.matchRules.order1": { en: "Points", my: "ရမှတ်" },
  "home.matchRules.order2": { en: "Goal difference", my: "ဂိုးကွာခြားချက်" },
  "home.matchRules.order3": { en: "Goals scored", my: "သွင်းဂိုး" },
  "home.matchRules.order4": {
    en: "Head-to-head (points, goal difference, goals scored between the tied teams)",
    my: "တိုက်ရိုက်ယှဉ်ပြိုင်မှု (တူညီနေသော အသင်းများကြားရှိ ရမှတ်၊ ဂိုးကွာခြားချက်၊ သွင်းဂိုး)",
  },
  "home.matchRules.order5": {
    en: "If teams are still level, a penalty shoot-out decides the order.",
    my: "ထိုသို့ပင် တူနေပါက ပင်နယ်တီ ကန်ခြင်းဖြင့် အဆင့်ကို ဆုံးဖြတ်သည်။",
  },
  "home.matchRules.qualify": {
    en: "The top 2 teams of each group go to the Round of 16.",
    my: "အုပ်စုတစ်ခုစီမှ ထိပ်ဆုံး 2 သင်း 16 သင်းအဆင့်သို့ တက်မည်။",
  },
  "home.rules.title": { en: "Competition rules", my: "ပြိုင်ပွဲ စည်းမျဉ်းများ" },
  "home.rules.soon": {
    en: "The Competition rules will be announced soon.",
    my: "ပြိုင်ပွဲ စည်းမျဉ်းများကို မကြာမီ ကြေညာပါမည်။",
  },

  // ===== Teams =====
  "teams.eyebrow": { en: "THE CLUBS", my: "အသင်းများ" },
  "teams.title": { en: "Teams", my: "ပါဝင်သော အသင်းများ" },
  "teams.registered.title": { en: "Registered teams", my: "စာရင်းသွင်းထားသော အသင်းများ" },
  "teams.loadError": {
    en: "Could not load the registered teams.",
    my: "စာရင်းသွင်းထားသော အသင်းများကို ဖွင့်၍ မရပါ။",
  },
  "teams.view": {
    en: "View {team} and its players",
    my: "{team} နှင့် ကစားသမားများကို ကြည့်ရန်",
  },
  "teams.none": { en: "No teams have registered yet.", my: "စာရင်းသွင်းထားသော အသင်း မရှိသေးပါ။" },
  "teams.members.title": { en: "Registered players", my: "စာရင်းသွင်းထားသော ကစားသမားများ" },
  "teams.members.none": {
    en: "No players have registered yet.",
    my: "စာရင်းသွင်းထားသော ကစားသမား မရှိသေးပါ။",
  },
  "teams.closeDetails": { en: "Close team details", my: "အသင်း အသေးစိတ်ကို ပိတ်ရန်" },
  "teams.all": { en: "All teams", my: "အသင်းအားလုံး" },
  "teams.matches": { en: "Matches", my: "ပွဲစဉ်များ" },

  // ===== 試合 =====
  "stage.GROUP": { en: "Group stage", my: "အုပ်စုအဆင့်" },
  "stage.R16": { en: "Round of 16", my: "16 သင်းအဆင့်" },
  "stage.QF": { en: "Quarter-final", my: "ကွာတားဖိုင်နယ်" },
  "stage.SF": { en: "Semi-final", my: "ဆီမီးဖိုင်နယ်" },
  "stage.FINAL": { en: "Final", my: "ဗိုလ်လုပွဲ" },
  "match.live": { en: "LIVE", my: "တိုက်ရိုက်" },
  "match.paused": { en: "PAUSED", my: "ခဏရပ်" },
  "match.finished": { en: "Finished", my: "ပွဲပြီး" },
  "match.footer": { en: "Match {id} · Court {court}", my: "ပွဲစဉ် {id} · ကွင်း {court}" },
  "match.penalties": { en: "PK {home}–{away}", my: "PK {home}–{away}" },
  "match.cards": { en: "Cards", my: "ကတ်များ" },
  "match.card.yellow": { en: "Yellow card", my: "အဝါကတ်" },
  "match.card.red": { en: "Red card", my: "အနီကတ်" },
  "match.card.secondYellow": { en: "Second yellow card", my: "ဒုတိယ အဝါကတ်" },
  "match.unknownPlayer": { en: "Unknown player", my: "အမည်မသိ ကစားသမား" },
  "match.scorers": { en: "Goal scorers", my: "ဂိုးသွင်းသူများ" },
  "scorers.title": { en: "Top scorers", my: "ဂိုးသွင်းသူ ထိပ်ဆုံးများ" },
  "scorers.note": {
    en: "Goals from the quarter-finals onward. Penalty shoot-outs are not counted.",
    my: "ကွာတားဖိုင်နယ်မှစ၍ သွင်းသော ဂိုးများ။ ပင်နယ်တီ ဖြေရှင်းပွဲ ဂိုးများ မပါဝင်ပါ။",
  },
  "scorers.empty": { en: "No goals yet.", my: "ဂိုး မရှိသေးပါ။" },
  "scorers.player": { en: "Player", my: "ကစားသမား" },
  "scorers.team": { en: "Team", my: "အသင်း" },
  "scorers.goals": { en: "Goals", my: "ဂိုး" },
  "match.tbd": { en: "TBD", my: "မသတ်မှတ်ရသေး" },
  "matches.eyebrow": { en: "FULL TOURNAMENT SCHEDULE", my: "ပြိုင်ပွဲ အချိန်ဇယား" },
  "matches.title": { en: "All matches", my: "ပွဲစဉ်အားလုံး" },
  "matches.scope.all": { en: "All matches", my: "ပွဲစဉ်အားလုံး" },
  "matches.noUpcoming": {
    en: "No upcoming matches. Choose All matches to see results.",
    my: "လာမည့်ပွဲ မရှိပါ။ ရလဒ်များကြည့်ရန် ပွဲစဉ်အားလုံး ကို ရွေးပါ။",
  },
  "matches.noMatches": { en: "No matches for this team.", my: "ဤအသင်းအတွက် ပွဲစဉ် မရှိပါ။" },
  "matches.team": { en: "Team", my: "အသင်း" },
  "matches.allTeams": { en: "All teams", my: "အသင်းအားလုံး" },
  "matches.players": { en: "{count} players", my: "ကစားသမား {count} ဦး" },
  "matches.noPlayers": {
    en: "No players registered.",
    my: "စာရင်းသွင်းထားသော ကစားသမား မရှိသေးပါ။",
  },
  "matches.goals": { en: "{count} goals", my: "ဂိုး {count}" },
  "matches.openMatch": { en: "Match details", my: "ပွဲစဉ် အသေးစိတ်" },
  "matches.empty": {
    en: "The match schedule will be published soon.",
    my: "ပွဲစဉ်ဇယားကို မကြာမီ ထုတ်ပြန်ပါမည်။",
  },
  "matchDetail.eyebrow": { en: "MATCH CENTRE", my: "ပွဲစဉ် အသေးစိတ်" },
  "matchDetail.title": { en: "Match {id}", my: "ပွဲစဉ် {id}" },
  "matchDetail.all": { en: "All matches", my: "ပွဲစဉ်အားလုံး" },

  // ===== Groups =====
  "groups.eyebrow": { en: "GROUP STAGE", my: "အုပ်စုအဆင့်" },
  "groups.title": { en: "Groups", my: "အုပ်စုများ" },
  "groups.tab.label": { en: "Groups and top scorers", my: "အုပ်စုများနှင့် ဂိုးသွင်းသူများ" },
  "groups.tab.groups": { en: "Groups", my: "အုပ်စုများ" },
  "groups.tab.scorers": { en: "Top Scorers", my: "ဂိုးသွင်းသူ ထိပ်ဆုံးများ" },
  "groups.empty": {
    en: "Groups will be announced after registration closes.",
    my: "စာရင်းသွင်းချိန် ပြီးဆုံးပြီးနောက် အုပ်စုများကို ကြေညာပါမည်။",
  },
  "groups.all": { en: "All groups", my: "အုပ်စုအားလုံး" },
  "groups.matches": { en: "Group {id} matches", my: "အုပ်စု {id} ပွဲစဉ်များ" },
  "standings.team": { en: "Team", my: "အသင်း" },
  "standings.played": { en: "Played", my: "ကစား" },
  "standings.won": { en: "Won", my: "နိုင်" },
  "standings.drawn": { en: "Drawn", my: "သရေ" },
  "standings.lost": { en: "Lost", my: "ရှုံး" },
  "standings.goalDiff": { en: "Goal diff.", my: "ဂိုးကွာ" },
  "standings.points": { en: "Points", my: "အမှတ်" },
  "standings.playedHint": { en: "Matches played", my: "ကစားပြီးသော ပွဲအရေအတွက်" },
  "standings.goalDiffHint": {
    en: "Goals scored minus goals conceded",
    my: "သွင်းဂိုး နုတ် ပေးဂိုး",
  },

  // ===== Live =====
  "live.eyebrow": { en: "REAL-TIME CENTRE", my: "တိုက်ရိုက် ရလဒ်များ" },
  "live.title": { en: "Live matches", my: "တိုက်ရိုက် ပွဲစဉ်များ" },
  "live.realtime": { en: "Updates in real time", my: "အချိန်နှင့်တပြေးညီ ပြောင်းလဲပါသည်" },
  "live.onPitch": { en: "On the pitch", my: "ကစားနေသော ပွဲများ" },
  "live.active": { en: "{count} playing", my: "{count} ပွဲ ကစားနေသည်" },
  "live.empty": {
    en: "No matches are being played right now.",
    my: "ယခု ကစားနေသော ပွဲ မရှိပါ။",
  },
  "live.next.eyebrow": {
    en: "NEXT MATCHES · ONE PER COURT",
    my: "နောက်ပွဲများ · ကွင်းတစ်ခုလျှင် တစ်ပွဲ",
  },
  "live.next.title": { en: "Coming up", my: "လာမည့်ပွဲများ" },
  "live.next.empty": {
    en: "The next matches will appear here.",
    my: "နောက်ပွဲများကို ဤနေရာတွင် ပြသပါမည်။",
  },

  // ===== Knockout =====
  "bracket.eyebrow": { en: "KNOCKOUT STAGE", my: "အပိုင်းထွက်အဆင့်" },
  "bracket.title": { en: "Road to the final", my: "ဗိုလ်လုပွဲဆီသို့" },
  "bracket.round.R16": { en: "Round of 16", my: "16 သင်းအဆင့်" },
  "bracket.round.QF": { en: "Quarter-finals", my: "ကွာတားဖိုင်နယ်" },
  "bracket.round.SF": { en: "Semi-finals", my: "ဆီမီးဖိုင်နယ်" },
  "bracket.round.FINAL": { en: "Final", my: "ဗိုလ်လုပွဲ" },
  "bracket.winner": { en: "Winner {match}", my: "{match} နိုင်သူ" },
  "bracket.when": { en: "{time} · Court {court}", my: "{time} · ကွင်း {court}" },

  // ===== Info =====
  "info.title": { en: "Tournament information", my: "ပြိုင်ပွဲ သတင်းအချက်အလက်" },
  "info.date": { en: "Date", my: "ရက်စွဲ" },
  "info.time": { en: "Time", my: "အချိန်" },
  "info.venue": { en: "Venue", my: "ပြိုင်ပွဲ နေရာ" },
  "info.address": { en: "Address", my: "လိပ်စာ" },
  "info.addressJa": { en: "Address in Japanese", my: "ဂျပန်ဘာသာ လိပ်စာ" },
  "info.map": { en: "Open in Google Maps", my: "Google Maps တွင် ဖွင့်ရန်" },
  "info.contact": { en: "Contact", my: "ဆက်သွယ်ရန်" },

  // ===== 登録状況 =====
  "status.full": {
    en: "Registration is full. We cannot accept more teams.",
    my: "စာရင်းသွင်းမှု ပြည့်သွားပါပြီ။ အသင်းများ ထပ်မံ လက်မခံနိုင်ပါ။",
  },
  "status.closed": {
    en: "Team registration is closed.",
    my: "အသင်း စာရင်းသွင်းချိန် ပြီးဆုံးပါပြီ။",
  },

  // ===== お知らせ =====
  "announce.close": { en: "Close this notice", my: "ဤကြေညာချက်ကို ပိတ်ရန်" },
  "announce.label": { en: "Notice", my: "ကြေညာချက်" },

  // ===== マイチーム =====
  "myTeam.eyebrow": { en: "Favorite Team", my: "အကြိုက်ဆုံးအသင်း" },
  "myTeam.choose": { en: "Choose my team", my: "ကျွန်ုပ်၏ အသင်းကို ရွေးရန်" },
  "myTeam.change": { en: "Change", my: "ပြောင်းရန်" },
  "myTeam.clear": { en: "Remove my team", my: "ကျွန်ုပ်၏ အသင်းကို ဖယ်ရှားရန်" },
  "myTeam.pickerTitle": { en: "Choose your team", my: "သင့်အသင်းကို ရွေးပါ" },
  "myTeam.next": { en: "Next match", my: "နောက်ပွဲ" },
  "myTeam.now": { en: "Playing now", my: "ယခု ကစားနေသည်" },
  "myTeam.noNext": { en: "No more matches scheduled.", my: "စီစဉ်ထားသော ပွဲ မရှိတော့ပါ။" },
  "myTeam.vs": { en: "vs {team}", my: "{team} နှင့်" },
  "myTeam.when": { en: "{time} · Court {court}", my: "{time} · ကွင်း {court}" },
  "myTeam.position": {
    en: "Group {group} · Position {position} of {total}",
    my: "အုပ်စု {group} · {total} သင်းအနက် အဆင့် {position}",
  },
  "myTeam.points": { en: "{points} points", my: "{points} မှတ်" },

  // ===== 404 =====
  "notFound.title": { en: "Page not found", my: "စာမျက်နှာ မတွေ့ပါ" },

  // ===== 空ページ =====
  "empty.default": { en: "Nothing to show yet.", my: "ပြသရန် မရှိသေးပါ။" },

  // ===== 登録: 共通 =====
  "reg.header.sub": { en: "TEAM REGISTRATION", my: "အသင်း စာရင်းသွင်းခြင်း" },
  "reg.back": { en: "← Back to tournament", my: "← ပြိုင်ပွဲ စာမျက်နှာသို့" },
  "reg.email": { en: "Email address", my: "အီးမေးလ်" },
  "reg.phone": { en: "Phone number", my: "ဖုန်းနံပါတ်" },

  // ===== 登録: チーム登録フォーム =====
  "reg.form.title": { en: "Team registration", my: "အသင်း စာရင်းသွင်းခြင်း" },
  "reg.clubName": { en: "Club name", my: "ကလပ်အမည်" },
  "reg.multiTeam": { en: "More than one team", my: "အသင်း တစ်သင်းထက် ပို၍" },
  "reg.multiLogo": { en: "A logo for each team", my: "အသင်းတိုင်းအတွက် လိုဂို" },
  "reg.teamLogo": { en: "Logo for team {n}", my: "အသင်း {n} ၏ လိုဂို" },
  "reg.teamName": { en: "Team name", my: "အသင်းအမည်" },
  "reg.teamNameN": { en: "Team name {n}", my: "အသင်းအမည် {n}" },
  "reg.addTeam": { en: "Add another team name", my: "အသင်းအမည် ထပ်ထည့်ရန်" },
  "reg.removeTeam": { en: "Remove team name {n}", my: "အသင်းအမည် {n} ကို ဖယ်ရှားရန်" },
  "reg.repName": { en: "Leader name", my: "ခေါင်းဆောင် အမည်" },
  "reg.logo": { en: "Club logo", my: "ကလပ် လိုဂို" },
  "reg.required": { en: "REQUIRED", my: "မဖြစ်မနေ" },
  "reg.logo.previewAlt": { en: "Selected club logo", my: "ရွေးထားသော ကလပ် လိုဂို" },
  "reg.logo.add": { en: "Add your club logo", my: "ကလပ် လိုဂို ထည့်ရန်" },
  "reg.logo.hint": {
    en: "Required · PNG, JPEG or WebP · up to 1 MB · used by all teams in this club",
    my: "မဖြစ်မနေ · PNG, JPEG သို့မဟုတ် WebP · 1 MB အထိ · ကလပ်ရှိ အသင်းအားလုံး အတူသုံးမည်",
  },
  "reg.logo.size": {
    en: "{size} KB · used by all teams in this club",
    my: "{size} KB · ကလပ်ရှိ အသင်းအားလုံး အတူသုံးမည်",
  },
  "reg.logo.change": { en: "Change logo", my: "လိုဂို ပြောင်းရန်" },
  "reg.logo.choose": { en: "Choose file", my: "ဖိုင် ရွေးရန်" },
  "reg.logo.remove": { en: "Remove selected logo", my: "ရွေးထားသော လိုဂိုကို ဖယ်ရှားရန်" },
  "reg.submitting": { en: "Sending…", my: "ပို့နေသည်…" },
  "reg.submitMany": { en: "Register teams", my: "အသင်းများ စာရင်းသွင်းရန်" },
  "reg.submitOne": { en: "Register team", my: "အသင်း စာရင်းသွင်းရန်" },
  "reg.err.noLogo": { en: "Please choose a club logo.", my: "ကလပ် လိုဂို ရွေးပါ။" },
  "reg.err.noTeamLogo": {
    en: "Please choose a logo for every team.",
    my: "အသင်းတိုင်းအတွက် လိုဂို ရွေးပါ။",
  },
  "reg.err.logoType": {
    en: "Choose a PNG, JPEG, or WebP logo.",
    my: "PNG, JPEG သို့မဟုတ် WebP လိုဂိုကို ရွေးပါ။",
  },
  "reg.err.logoSize": {
    en: "The logo file must be 1 MB or smaller.",
    my: "လိုဂိုဖိုင်သည် 1 MB ထက် မကြီးရပါ။",
  },
  "reg.err.noTeams": {
    en: "No teams were saved. Please try again.",
    my: "အသင်း မသိမ်းရသေးပါ။ ပြန်ကြိုးစားပါ။",
  },
  "reg.err.save": {
    en: "Registration could not be saved. Please try again.",
    my: "စာရင်းသွင်း၍ မရပါ။ ပြန်ကြိုးစားပါ။",
  },

  // ===== 登録: 完了 =====
  "reg.done.eyebrow": { en: "REGISTRATION RECEIVED", my: "စာရင်းသွင်းမှု လက်ခံရရှိပြီး" },
  "reg.done.teamTitle": { en: "You’re registered", my: "စာရင်းသွင်းပြီးပါပြီ" },
  "reg.done.club": { en: "Club", my: "ကလပ်" },
  "reg.done.team": { en: "Team", my: "အသင်း" },
  "reg.done.teams": { en: "Teams", my: "အသင်းများ" },
  "reg.done.rep": { en: "Leader", my: "ခေါင်းဆောင်" },
  "reg.done.another": {
    en: "Register another team for this club",
    my: "ဤကလပ်အတွက် အခြားအသင်း စာရင်းသွင်းရန်",
  },

  // ===== サーバーのエラー（code ごと） =====
  "err.generic": {
    en: "Something went wrong. Please try again.",
    my: "တစ်ခုခု မှားယွင်းနေပါသည်။ ပြန်ကြိုးစားပါ။",
  },
  "err.network": {
    en: "Could not reach the server. Check your connection and try again.",
    my: "ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။ အင်တာနက်ကို စစ်ဆေးပြီး ပြန်ကြိုးစားပါ။",
  },
  "err.INVALID_INPUT": {
    en: "Some details are not valid. Please check and try again.",
    my: "အချက်အလက် အချို့ မမှန်ကန်ပါ။ စစ်ဆေးပြီး ပြန်ကြိုးစားပါ။",
  },
  "err.REQUIRED_FIELD": {
    en: "Please fill in all required fields.",
    my: "လိုအပ်သော အကွက်အားလုံး ဖြည့်ပါ။",
  },
  "err.INVALID_EMAIL": { en: "Enter a valid email address.", my: "မှန်ကန်သော အီးမေးလ် ထည့်ပါ။" },
  "err.INVALID_PHONE": { en: "Enter a valid phone number.", my: "မှန်ကန်သော ဖုန်းနံပါတ် ထည့်ပါ။" },
  "err.INVALID_TEAM_COUNT": {
    en: "Enter between 1 and 40 team names.",
    my: "အသင်းအမည် 1 မှ 40 အထိ ထည့်ပါ။",
  },
  "err.REQUIRED_LOGO": { en: "A club logo is required.", my: "ကလပ် လိုဂို လိုအပ်ပါသည်။" },
  "err.INVALID_LOGO_TYPE": {
    en: "The logo must be PNG, JPEG, or WebP.",
    my: "အသင်း Logo Fileသည် PNG, JPEG သို့မဟုတ် WebP ဖြစ်ရပါမည်။",
  },
  "err.INVALID_LOGO": {
    en: "The logo file is not valid or is larger than 1 MB.",
    my: "အသင်း Logo File မမှန်ကန်ပါ သို့မဟုတ် 1 MB ထက် ကြီးနေပါသည်။",
  },
  "err.DUPLICATE_TEAM": {
    en: "A team with this name is already registered. Please use a different name.",
    my: "ဤအမည်ဖြင့် အသင်း စာရင်းသွင်းပြီးဖြစ်သည်။ အခြားအမည် သုံးပါ။",
  },
  "err.DUPLICATE_CLUB": {
    en: "A club with this name is already registered.",
    my: "ဤအမည်ဖြင့် ကလပ် စာရင်းသွင်းပြီးဖြစ်သည်။",
  },
  "err.TOO_MANY_ATTEMPTS": {
    en: "Too many tries. Please wait 15 minutes and try again.",
    my: "သတ်မှတ်ထားသည့် အကြိမ်အရေအတွက်ထက်ကျော်လွန်သွားပါသဖြင့် နောက် ၁၅ မိနစ် စောင့်ပြီး ပြန်ကြိုးစားပါ။",
  },
  "err.FORBIDDEN": {
    en: "You cannot change this team. Please verify again.",
    my: "ဤအသင်းကို ပြောင်းလဲ၍ မရပါ။ ထပ်မံ အတည်ပြုပါ။",
  },
  "err.TEAM_NOT_FOUND": { en: "The team was not found.", my: "အသင်း မတွေ့ပါ။" },
  "err.CLUB_NOT_FOUND": { en: "The club was not found.", my: "ကလပ် မတွေ့ပါ။" },
  "err.TEAM_FULL": {
    en: "A team can have up to 11 players.",
    my: "အသင်းတစ်သင်းတွင် ကစားသမား 11 ဦးအထိသာ ရှိနိုင်သည်။",
  },
  "err.DUPLICATE_BACK_NUMBER": {
    en: "Each player needs a different shirt number.",
    my: "ကစားသမားတိုင်း အင်္ကျီနံပါတ် မတူညီရပါ။",
  },
  "err.REGISTRATION_FULL": {
    en: "Registration is full, or there are not enough places for all your teams.",
    my: "စာရင်းသွင်းမှု ပြည့်နေပါသည်",
  },
  "err.REGISTRATION_CLOSED": {
    en: "Team registration closed on 6 December 2026 at 23:59.",
    my: "2026 ဒီဇင်ဘာ 6 · 23:59 အထိသာ အသင်းစာရင်ပေးသွင်းနိုင်မည်ဖြစ်ပါသည်",
  },
} as const satisfies Record<string, { en: string; my?: string }>;

export type MessageKey = keyof typeof messages;
