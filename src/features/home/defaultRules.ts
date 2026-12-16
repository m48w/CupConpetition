/**
 * 大会ルール（2026-12-16 ココさんからもらった 1〜33）。Competition rules の最初の中身。
 * 番号は画面が付けるので入れない。ルール1 の英語は「twelve (11)」→「eleven (11)」に直した（ココさんの確認済み）。
 */
export const DEFAULT_RULES: { en: string; my: string }[] = [
  {
    en: "Each team may register up to a total of eleven (11) players. The team roster must be submitted by the designated deadline prior to the start of the tournament.",
    my: "အသင်းတစ်သင်းလျှင် စုစုပေါင်(၁၁)ဦးအထိမှတ်ပုံတင်နိုင်သည်။ အသင်းဝင်စာရင်းကိုပြိုင်ပွဲမစမီ သတ်မှတ် ရက်အထိတင်သွင်းရမည်။",
  },
  {
    en: "Each player may play for only the single team with which they are registered throughout the entire tournament. Transferring from one team to another is not permitted. If a player fraudulently plays for another team, that player will be disqualified from the tournament, and the team they played for will forfeit the match with a 3–0 loss. To allow for immediate action, teams are kindly requested to report any irregularities to the Information Counter as soon as they are discovered.",
    my: "ကစားသမားတစ်ဦးသည် ပြိုင်ပွဲတစ်လျှောက်လုံးတွင် စာရင်းပေးသွင်းထားသည့် အသင်းတစ်သင်းတည်း ၌သာ ပါဝင်ကစားရမည်။ အသင်းတစ်သင်းမှတစ်သင်းသို့ပြောင်းရွှေ့ခွင့်မပြုပါ။အခြားအသင်းတွင် မသမာသော နည်းဖြင့် ပါဝင်ကစားပါကထိုကစားသမားကို ပြိုင်ပွဲမှပယ်ဖျက်မည်ဖြစ်ပြီး၊ထိုကစားသမားပါဝင်ကစားပေခဲ့သည့် အသင်း အား ၃-၀ ဖြင့် ရှုံးနိမ့်ကြောင်း သတ်မှတ်မည်။ ချက်ချင်းအရေးယူဆောင်ရွက်နိုင်ရန်အတွက် အသင်းမျာ းအနေဖြင့် မသမာမှုများကို တွေ့ရှိသည်နှင့်တစ်ပြိုင်နက် Information Counter သို့ ချက်ခြင်းအကြောင်းကြား ပေးရန် မေတ္တာရပ်ခံပါသည်။",
  },
  {
    en: "Players must wear matching team uniforms (jerseys and shorts). The goalkeeper must wear a uniform that is distinct from all other players.",
    my: "ကစားသမားများသည် တူညီသော အသင်းဝတ်စုံ (အင်္ကျီ၊ ဘောင်းဘီ) ကို ဝတ်ဆင်ရမည်။ ဂိုးသမားသည် အခြားကစားသမားများနှင့် ခွဲခြားနိုင်သော ဝတ်စုံကို ဝတ်ဆင်ရမည်။",
  },
  {
    en: "Because this fundraising tournament for war-displaced persons (IDPs), organized by Velocity FC, will be held on an artificial turf pitch, only futsal shoes (Indoor/Outdoor Futsal Shoes / Turf shoes) are permitted. Soccer cleats (spike boots) are strictly prohibited.",
    my: "Velocity Fc အသင်းမှဦးစီးကျင်းပမည့် စစ်ဘေးရှောင်ရန်ပုံငွေပြိုင်ပွဲသည်မြက်ခင်းတုကွင်းတွင်ကျင်းပမည် ဖြစ်သောကြောင့်ဖူဆယ်ဖိနပ် (Indoor/Outdoor Futsal Shoes(turf)) ဖိနပ်များသာ ဝတ်ဆင်ရမည်။ Soccer ဖိနပ် (Spike Boots) လုံးဝ ခွင့်မပြုပါ။",
  },
  {
    en: "For safety reasons, wearing jewelry (rings, earrings, necklaces) during matches is prohibited. Players are solely responsible for the safety and security of their own uniforms and personal belongings.",
    my: "လုံခြုံရေးအရ ပြိုင်ပွဲကစားနေစဉ်တွင် လက်ဝတ်ရတနာ (လက်စွပ်၊ နားကပ်၊ လည်ဆွဲ) များ ဝတ်ဆင်ခွင့်မပြုပ ါ။ကစားသမားများသည်မိမိတို့၏ဝတ်စုံနှင့်ပစ္စည်းများ၏ဘေးကင်းလုံခြုံရေးအတွက် ကိုယ်တိုင် တာဝန်ရှိသည်။",
  },
  {
    en: "Teams must check in at the tournament Information Counter at least ten (10) minutes before their first match. Any team arriving more than five (5) minutes after the scheduled kickoff time will not be permitted to play and will forfeit the match with a 3–0 loss.",
    my: "အသင်းများသည် မိမိတို့၏ ပထမပွဲစဉ်မစမီ (၁၀) မိနစ် အလိုတွင် ပြိုင်ပွဲကျင်းပရေး ကောင်တာ (Information Counter) သို့ ရောက်ရှိ သတင်းပို့ရမည်။ သတ်မှတ်ပွဲစတင်ချိန်ထက် (၅) မိနစ် နောက်ကျပါက တရားဝင် ပွဲထွက်ခွင့် မရှိတော့ဘဲ (၃-၀) ဖြင့် ရှုံးနိမ့်ကြောင်း သတ်မှတ်မည်။",
  },
  {
    en: "Unlimited rolling substitutions may be made freely through the designated Substitution Zone without stopping play.",
    my: "လူစားလဲခြင်းကို သတ်မှတ်ထားသော Substitution Zone မှတစ်ဆင့် ပွဲမရပ်နားဘဲ လွတ်လပ်စွာ အကြိမ်ရေ အကန့်အသတ်မရှိ ပြုလုပ်နိုင်သည်။",
  },
  {
    en: "Each group-stage match will last twelve (12) minutes (with no halftime break and no switching of ends).",
    my: "အုပ်စုပွဲစဉ်တစ်ပွဲလျှင် အချိန် (၁၂) မိနစ် ကစားမည်။ (ကွင်းချိန်းခြင်း နှင့် နားချိန်မရှိပါ။)",
  },
  {
    en: "Knockout / Quarter-final matches will last a total of fourteen (14) minutes (two 7-minute halves).",
    my: "ရှုံးထွက်/ကွာတားအဆင့်တွင် စုစုပေါင်း (၁၄) မိနစ် ၊ (၇ မိနစ် နှစ်ပိုင်း) ကစားမည်။",
  },
  {
    en: "Semi-final and Final matches will last a total of twenty (20) minutes (two 10-minute halves).",
    my: "Semi-final နဲ့ Final ပွဲစဉ်ကို စုစုပေါင်း (၂၀) မိနစ် ၊ (၁၀ မိနစ် နှစ်ပိုင်း) ကစားမည်။",
  },
  {
    en: "A four (4)-second rule will apply to all goal clearances, kick-ins, and corner kicks during the tournament. If the 4-second limit is exceeded, a kick-in will be awarded to the opposing team.",
    my: "ပြိုင်ပွဲအတွင်း ဂိုးလွန်ဘော / ဘေးထွက်ဘော / ထောင့်ကန်ဘော များအား (၄) စက္ကန့်စည်းမျဉ်း ကိုသာ အသုံးပြုပါမည်။ (၄) စက္ကန့်ကျော်လျှင် ပြိုင်ဖက်အသင်းအား ဘေးထွက်ဘောအဖြစ် ကန်ခွင့်ပြုမည်။",
  },
  {
    en: "When putting the ball into play, the goalkeeper is permitted to join the attack freely (5-man play / power play). When doing so, the goalkeeper may not control or hold the ball in their own half for more than four (4) seconds.",
    my: "ဂိုးသမားမှစတင်ဘောပေးရာတွင် စိတ်ကြိုက် (5 Play) ကစားခွင့်ရှိသည်။ ထိုသို့ကစားရာတွင် ထိုဂိုးသမား သည် မိမိကွင်းဘက်ခြမ်းတွင် ဘောလုံးကို (၄) စက္ကန့်ထက်ပို၍ ထိန်းချုပ်ကစားခွင့်မရှိပါ။",
  },
  {
    en: "Goal clearances must be restarted by the goalkeeper throwing the ball by hand only. The ball may not be thrown directly across the halfway line; otherwise, a kick-in will be awarded to the opposing team. However, if the ball bounces once before crossing into the opponent's half, it is permitted.",
    my: "ဂိုးလွန်ဘောပြန်စရာတွင် ဂိုးသမားမှ လက်ဖြင့်သာပေးရမည်။ ဘောလုံးပေးရာတွင်လည်း ကွင်းလယ်စည်း ကျော်၍ပေးခွင့်မရှိပါ။ ထိုသို့မဟုတ်ပါက ပြိုင်ဖက်အသင်းအား ဘေးထွက်ဘောအဖြစ်ပေးကန်မည်။ အကယ်၍ ဘောလုံးတစ်ချက်ထောက်ပြီး ပြိုင်ဖက်အသင်းကွင်းဘက်ခြမ်းသို့ ရောက်သွားလျှင် ခွင့်ပြုမည်။",
  },
  {
    en: "When a goalkeeper distributes a ball caught during open play, a goal scored directly into the opponent's net will count. (Scoring directly by throwing the ball with the hand is not allowed.)",
    my: "ဂိုးသမားမှ ဖမ်းမိသောဘောလုံးကို စတင်ဘောပြန်ပေးရာတွင် တစ်ဖက်အသင်းဂိုးထဲသို့ တိုက်ရိုက်ဂိုးလျှင် ဂိုးအဖြစ် ခွင့်ပြုမည်။ (လက်ဖြင့် ပစ်သွင်း၍ ဂိုးသွင်းခြင်း မရပါ။)",
  },
  {
    en: "Once a team accumulates five (5) fouls in a match, a second penalty kick (long-range penalty) will be awarded to the opposing team starting from the sixth (6th) foul. Every subsequent foul from the 6th foul onward will also result in a second penalty kick.",
    my: "ပွဲတစ်ပွဲအတွင်း ပြစ်ဒဏ်ဘော (၅) ကြိမ်ပြည့်လျှင် (၆) ကြိမ်မြောက်မှစ၍ အဝေးပင်နယ်တီပြစ်ဒဏ်ဘော ပေးမည်ဖြစ်သည်။ (၆) ကြိမ်မြောက် ပြစ်ဒဏ်ဘောမှစပြီး နောက်ပိုင်း တစ်ကြိမ်ချင်းစီ FOUL များအတွက် အဝေး ပင်နယ်တီပြစ်ဒဏ်ဘော ထပ်ပေးမည်ဖြစ်သည်။",
  },
  {
    en: "A fine of ¥1,000 will be charged for a yellow card and ¥3,000 for a red card. Participation in the next match will only be permitted once the fine has been paid.",
    my: "အဝါကတ်ထိလျှင် (၁၀၀၀) ယန်း၊ အနီကတ်ထိလျှင် (၃၀၀၀)ယန်းပေးဆောင်ရမည်ဖြစ်ပြီး ဒဏ်ကြေး ပေးဆောင် ပြီးမှသာ နောက်ပြိုင်ပွဲအား ဆက်လက်ကစားခွင့်ပြုမည်။",
  },
  {
    en: "All on-pitch decisions made by the referee are final and cannot be protested. Players and team officials must respect the referee's decisions. Protesting, insulting, or acting aggressively toward the referee's decisions will result in a yellow or red card. The referee will record incidents occurring during the match and may suspend or abandon the match if necessary; in such cases, the Tournament Organizing Committee will make the final decision.",
    my: "ဒိုင်၏ ကွင်းအတွင်း ဆုံးဖြတ်ချက်များသည် အပြီးအပိုင် အတည်ဖြစ်သည်။ ကန့်ကွက်ခွင့်မရှိပါ။ ကစားသမားများနှင့် အသင်းတာဝန်ရှိသူများသည် ဒိုင်၏ ဆုံးဖြတ်ချက်ကို လေးစားရမည်။ ဒိုင်၏ ဆုံးဖြတ်ချက် ကို ကန့်ကွက်ခြင်း၊ စော်ကားခြင်း၊ ရန်လိုခြင်းများ ပြုလုပ်ပါက အဝါကတ် (သို့မဟုတ်) အနီကတ် ချမှတ်ခံရမည်။ ပွဲစဉ် အတွင်းဖြစ်ပွားသောအဖြစ်အပျက်များကို ဒိုင်ကမှတ်တမ်းတင်မည်ဖြစ်ပြီး၊ ဒိုင်သည်လိုအပ်ပါကပွဲစဉ်ကို ရပ်ဆိုင်း နိုင်သည် (သို့မဟုတ်) ဖျက်သိမ်းနိုင်သည်။ ထိုသို့ဖြစ်ပါကပြိုင်ပွဲစီစဉ်ရေးကော်မတီမှ နောက်ဆုံးဆုံးဖြတ် ချက်ချမှတ်မည်။",
  },
  {
    en: "To prevent unnecessary injuries, a first slide tackle will result in a yellow card warning. Illegal slide tackles or slide tackles made with intent to injure will result in a straight red card.",
    my: "မလိုလားအပ်သော ထိခိုက်ဒဏ်ရာများ မဖြစ်ပွားစေရန်အတွက်ပထမအကြိမ် ဆလိုက်လျှောထိုးခြင်းကို အဝါကတ်ပြ သတိပေးမည်ဖြစ်ပြီး၊ ဥပဒေပြင်ပလျှောထိုးခြင်း၊ နာကျင်စေလိုသောရည်ရွယ်ချက်ပေါ်ပေါက်စေ သော လျှောထိုးခြင်းများကို တိုက်ရိုက် အနီကတ်တန်းပြမည်။",
  },
  {
    en: "If a physical fight breaks out, both teams involved will be immediately disqualified from the tournament without exception.",
    my: "ကိုယ်ထိလက်ရောက် ခိုက်ရန်ဖြစ်ပွားပါက ပါဝင်သောအသင်း (၂) သင်းလုံးအား (အကြောင်းပြချက်မလို) ပြိုင်ပွဲမှ ချက်ချင်း ထုတ်ပယ်ပါမည်။",
  },
  {
    en: "If a match must be stopped due to players or supporters of a team using profane/abusive language toward or provoking another team, that team will forfeit the match with a 3–0 loss. Additional penalties may also be imposed by the Committee.",
    my: "အသင်းတစ်သင်းမှ ကစားသမားများသော်လည်းကောင်း ၊ အားပေးသူများမှသော်လည်းကောင်း အခြားအသင်း သို့ ညစ်ညမ်းစွာဆဲရေးတိုင်းထွာခြင်း၊ ရန်လိုရန်စခြင်းများရှိ၍ ပွဲစဉ်ရပ်ဆိုင်းခဲ့ရပါက ထိုအသင်း သည် ၃-၀ ဖြင့် ရှုံးနိမ့်သည်ဟု သတ်မှတ်ခံရမည်။ ထပ်မံ၍ ကော်မတီမှ ပြစ်ဒဏ်များ ချမှတ်နိုင်သည်။",
  },
  {
    en: "A player who receives a red card will automatically be suspended for the next match. Accumulating two (2) yellow cards during the tournament will also result in a one-match suspension for the next match. For severe offenses, the Committee may increase the number of suspended matches.",
    my: "အနီကတ် ရရှိပါက နောက်တစ်ပွဲကစားခွင့်မရှိပဲ အလိုအလျောက်ထုတ်ပယ်ခံရမည်။ ပြိုင်ပွဲပွဲစဉ်များအတွင်း အဝါကတ် (၂) ကတ် စုပေါင်းရရှိပါက နောက်တစ်ပွဲ ထုတ်ပယ်ခံရမည်။ ပြင်းထန်သော ဖောက်ဖျက်မှုများအတွက် ကော်မတီမှ ပွဲအရေအတွက် တိုးမြှင့် ချမှတ်နိုင်သည်။",
  },
  {
    en: "A team that receives a red card must play one player short for two (2) minutes. If the opposing team scores a goal within those two (2) minutes, another player may immediately enter the pitch to replace the sent-off player.",
    my: "အနီကတ်ထိသောအသင်းသည် တစ်ယောက်လျော့ (၂) မိနစ် ကစားရမည်ဖြစ်ပြီး ထို (၂) မိနစ်အတွင်း ပြိုင်ဖက်အသင်းမှ ဂိုးသွင်းခဲ့လျှင်လျော့နေသောကစားသမားနေရာတွင် အခြားကစားသမားတစ်ဦး ချက်ချင်းဝင် ကစားနိုင်သည်။",
  },
  {
    en: "Starting from the knockout stage, spectators are not permitted inside the pitch area. Only eleven (11) team members (including players and coaches) are allowed inside. One (1) additional person per team will be permitted throughout the tournament for recording or livestreaming purposes.",
    my: "ရှုံးထွက်အဆင့်မှစ၍ ပရိသတ်များကွင်းအတွင်းသို့ဝင်ရောက်ခွင့်မပြုပါ။ ကစားသမား၊ နည်းပြအပါအ၀င် (၁၁)ယောက်သာဝင်ခွင့်ပြုပါမည်။ မှတ်တမ်းတင်/Liveရိုက်ကူးနိုင်ရန်အတွက်ပြိုင်ပွဲတစ်လျှောက် ထပ်တိုးတစ် ယောက်ခွင့်ပြုပါမည်။",
  },
  {
    en: "Group-stage standings will be determined using the following point system: Win = 3 points, Draw = 1 point, Loss = 0 points.",
    my: "အုပ်စုပွဲစဉ်များတွင် နိုင် (၃) မှတ် ၊ သရေ (၁) မှတ် ၊ ရှုံး (၀) မှတ် စည်းမျဉ်းအတိုင်း သတ်မှတ်သွားမည် ဖြစ်သည်။",
  },
  {
    en: "If teams are tied on points in the group stage, rankings will be decided by goal difference. If goal difference is tied, rankings will be decided by goals scored and goals conceded, followed by head-to-head result. If all criteria remain equal, the winner will be decided by a penalty shootout (3–1–1 format). If still tied after the 3–1–1 shootout, players from each team will take kicks one by one until a winner is decided. Players who have been sent off with a red card are not permitted to take penalties. (In practice, since team roster sizes may differ, once all eligible kickers on the team with fewer players have taken a turn during alternating kicks, both teams may restart and allow any eligible player to take kicks freely.)",
    my: "အုပ်စုအတွင်း ရမှတ်တူနေပါက ဂိုးကွာခြားချက် ဖြင့်ဆုံးဖြတ်မည်။ ဂိုးကွာခြားချက်တူနေပါက ရဂိုး၊ ပေးဂိုး ဖြင့်ဆုံးဖြတ်မည်။ တူနေပါက ထိပ်တိုက်တွေ့ဆုံမှုဖြင့် ဆုံးဖြတ်မည်။ အားလုံးတူနေပါက ပင်နယ်တီ (၃-၁-၁) ဖြင့် အနိုင်အရှုံးဆုံးဖြတ်မည်။ (၃-၁-၁) ကန်ပြီး သရေထပ်ဖြစ်နေပါက အသင်းကစားသမားတစ်ယောက်ချင်းစီ အနိုင်အရှုံးပေါ်သည်အထိ ကန်ရမည်။ အနီကတ်ထိ၍ ပြိုင်ပွဲမှ ထုတ်ပယ်ခံထားရသော ကစားသမားများအား ကန်ခွင့်ပြုမည်မဟုတ်ပါ။ (လက်တွေ့တွင် အသင်းလူစာရင်းအရေအတွက် မတူညီမှုများရှိနိုင်သဖြင့် မတူအောင် တစ်လှည့်စီကန်နေစဉ်အတောအတွင်း လူနည်းသည့်အသင်း၏ ကန်သွင်းသူဦးရေ ပြည့်သည်နှင့် တစ်ပြိုင်နက် နှစ်သင်းစလုံး အစမှစ၍ မည်သူမဆို စိတ်ကြိုက်ကန်သွင်းနိုင်သည်။)",
  },
  {
    en: "In all knockout-stage matches, if the match ends in a draw within regulation time, the winner will likewise be decided by a penalty shootout (3–1–1 format).",
    my: "ရှုံးထွက်ပွဲစဉ်များအားလုံးတွင်လည်း ပွဲချိန်အတွင်းသရေဖြစ်ပါက ပင်နယ်တီ (၃-၁-၁) ဖြင့်အလားတူ အနိုင် အရှုံ ဆုံးဖြတ်မည်။",
  },
  {
    en: "Players must maintain cleanliness inside the venue and dispose of their trash only in designated areas.",
    my: "ကစားသမားများသည် ကွင်းအတွင်း သန့်ရှင်းရေးကို ထိန်းသိမ်းရမည်။ မိမိအမှိုက်များကို သတ်မှတ်ထား သောနေရာတွင်သာ စွန့်ပစ်ရမည်။",
  },
  {
    en: "Trophies and medals will be awarded to the winning teams. (No cash prizes will be awarded.)",
    my: "ပြိုင်ပွဲတွင် အနိုင်ရ အောင်မြင်သော အသင်းများအတွက် ဆုဖလား၊ ဆုတံဆိပ်များ ချီးမြှင့်မည်။ (ငွေသားဆု ကြေးငွေ မချီးမြှင့်ပါ။)",
  },
  {
    en: "Funds raised from the tournament and card fines will be used for tournament organizing expenses, revolutionary funds, and social welfare initiatives.",
    my: "ပြိုင်ပွဲမှ ရရှိသော ရန်ပုံငွေများ ၊ ငွေဒဏ်များမှ ရရှိသော ရန်ပုံငွေများကို ပြိုင်ပွဲစီစဉ်ရေး ကုန်ကျစရိတ်၊ တော်လှန်ရေးရန်ပုံငွေများ နှင့် လူမှုရေး လုပ်ငန်းများအတွက် အသုံးပြုမည်။",
  },
  {
    en: "For any matters not covered in these rules, the decision of the Tournament Organizing Committee shall be final.",
    my: "ဤစည်းမျဉ်းများတွင် မပါဝင်သော ကိစ္စရပ်များအတွက် ပြိုင်ပွဲစီစဉ်ရေးကော်မတီ၏ ဆုံးဖြတ်ချက်သည် အပြီးအပိုင် အတည်ဖြစ်သည်။",
  },
  {
    en: "If any player sustains a severe injury during the tournament requiring months of rest/recovery, the Committee will manage and allocate funds from the tournament proceeds to assist as much as possible. (The severely injured player will be required to present medical documentation.)",
    my: "ပြိုင်ပွဲယှဉ်ပြိုင်စဉ်အတွင်း လနဲ့ချီအနားယူရလောက်သော ပြင်းထန်ဒဏ်ရာရရှိခဲ့သော ကစားသမားများ ရှိပါက ကော်မတီအနေဖြင့် ပြိုင်ပွဲမှ ရရှိသော ရန်ပုံငွေများမှ စီမံခန့်ခွဲ၍ နိုင်သလောက် ကူညီပေးပါမည်။ (ပြင်းထန် ဒဏ်ရာရကစားသမားအနေဖြင့် ဆေးမှတ်တမ်း ပြသရန်လိုအပ်ပါသည်။)",
  },
  {
    en: "In the event of any problems or disputes, the Committee will discuss and resolve them in accordance with the tournament rules only on the day of and during the operating hours of the tournament. The Committee will not take responsibility for resolving any subsequent issues arising after the tournament has concluded.",
    my: "ပြဿနာများ၊ အငြင်းပွားမှုကိစ္စများဖြစ်ပွားပါက ကော်မတီအနေဖြင့် ပြိုင်ပွဲကျင်းပသည့်နေ့ ၊ အချိန်အတွင်း သာပြိုင်ပွဲစည်းမျဉ်းစည်းကမ်းအရ ဆွေးနွေးပြီး ဖြေရှင်းပေးမည်ဖြစ်ပါသည်။ ပြိုင်ပွဲပြီးဆုံးပြီး နောက်ပိုင်း ဖြစ်ပွား သော အခြားနောက်ဆက်တွဲကိစ္စများအား တာဝန်ခံဖြေရှင်းပေးမည်မဟုတ်ပါ။",
  },
  {
    en: "By signing these published rules, teams are deemed to have thoroughly read, understood, and agreed to accept them",
    my: "အသင်းများသည်ယခုထုတ်ပြန်ထားသောစည်းမျဉ်းများကို လက်မှတ်ထိုးခြင်းဖြင့် ကောင်းစွာဖတ်ရှု၊ နားလည် သဘောတူလက်ခံသည်ဟု မှတ်ယူပါမည်။",
  },
];
