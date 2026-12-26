// English strings (PRD section 19).
// The type comes from `zh.ts`: a missing key, an extra key or a mismatched
// parameter list breaks the build, not the app.
// Copy rules follow 6.3 / 19.2: plain spoken English, no exclamation marks in
// the card copy, never judges anyone's diet.

import type { Dict } from './zh'

export const en: Dict = {
  /* ---------- shared ---------- */
  'app.brand': 'Knock Knock',
  'app.description': 'Swipe food cards on your own, and match with whatever you feel like eating.',
  'app.loading': 'Loading…',
  'app.preparing': 'Getting ready…',
  'app.restart': 'Start over',
  'app.cardGone': 'That card is gone.',
  'app.ok': 'Done',
  'app.cancel': 'Never mind',
  'app.close': 'Hide',
  'app.colon': ': ',
  'app.listSep': ', ',
  'app.slash': ' / ',

  /* ---------- bottom nav ---------- */
  'nav.aria': 'Main navigation',
  'nav.swipe': 'Swipe',
  'nav.records': 'History',
  'nav.report': 'Taste',
  'nav.settings': 'Settings',

  /* ---------- meals ---------- */
  'meal.breakfast': 'Breakfast',
  'meal.lunch': 'Lunch',
  'meal.dinner': 'Dinner',
  'meal.latenight': 'Late night',

  /* ---------- characters ---------- */
  'char.sheep': 'Mochi',
  'char.hippo': 'Dozy',
  'char.sheepAria': 'Mochi the sheep',
  'char.hippoAria': 'Dozy the hippo',

  /* ---------- swiping ---------- */
  'swipe.hint': 'Right to eat it, left to skip, or knock to decide now',
  'swipe.emptyTitle': 'No cards left',
  'swipe.emptyLead': 'Your filters are blocking every card right now.',
  'swipe.emptyFix': 'Open settings',
  'swipe.mealManual': ' (manual)',
  'swipe.mealAria': (label: string) => `Counting ${label} cards. Tap to change`,
  'swipe.countAria': (idx: number, total: number) => `Card ${idx} of ${total}`,
  'swipe.mealAsk': 'Which meal? Changing it deals a new round.',
  'swipe.mealAuto': 'Let the clock decide',
  'swipe.no': 'Skip',
  'swipe.knock': 'Knock',
  'swipe.yes': "I'd eat it",
  'swipe.noAria': 'Not today',
  'swipe.knockAria': 'Knock the bowl, eat this',
  'swipe.yesAria': "I'd eat it",
  'swipe.back': 'Back one card',

  /* ---------- alt text for the food illustrations (screen readers) ---------- */
  /** 74 hand-written picture descriptions exist in Chinese only, so English gets
   *  one generic line rather than a machine-translated one. The dish name sits
   *  right next to the image anyway. */
  'art.alt': (_drawing: string) => 'Food illustration',

  /* ---------- card face ---------- */
  'card.explore': 'New to you',
  'card.stampYes': "I'd eat it",
  'card.stampNo': 'Not today',

  /* ---------- knock animation ---------- */
  'knock.aria': 'Knocking the bowl',
  'knock.word': 'Knock!',

  /* ---------- character lines ---------- */
  'say.yes': 'Noted.',
  'say.no': 'Maybe another day.',
  'say.again': 'Sure, take another look',
  'say.swap': 'Fine, this one instead',
  'say.rescue': 'Picky today. Let Dozy try.',
  'say.finals': 'These are left. Pick one',

  /* ---------- finals and rescue ---------- */
  'finals.title': 'Final three',
  'finals.lead': 'Want them all? Just pick one.',
  'rescue.title': 'Dozy to the rescue',
  'rescue.lead': 'Picky today. Let Dozy try.',

  /* ---------- match ---------- */
  'match.title': "It's a match",
  'match.lead': (name: string) => `You and ${name} were meant for today.`,
  'match.rescueTitle': 'Dozy set you up',
  'match.rescueLead': "Don't swipe left yet. Give it one chance.",
  'match.lastShop': (shop: string) => `Last time you went to ${shop}. You can head straight there.`,
  'match.accept': "Let's eat this",
  'match.rethink': 'Think again',
  'match.swap': 'Swap it',
  'match.askOpen': 'Ask someone if they want it',
  'match.askClose': "Don't ask",
  'match.shareHeading': 'Craving this today',

  /* ---------- incoming proposal ---------- */
  'proposal.title': (name: string) => `Someone wants ${name} with you`,
  'proposal.accept': "Sure, let's eat this",
  'proposal.own': 'Think of something else',
  'proposal.note': "This link carries one food code only, no name, no history and nobody's settings.",
  'proposal.text': (name: string) => `I feel like ${name}. You in?`,

  /* ---------- next step (open the map) ---------- */
  'accepted.title': (name: string) => `${name} it is`,
  'accepted.lead': 'A date with food first.',
  'accepted.askDislikes': "Anything you don't eat? It stops showing up once you tap it.",
  'accepted.askShop': (name: string) => `Which place? Fill it in once and ${name} brings it back next time.`,
  'accepted.shopPlaceholder': 'e.g. the noodle place on the corner',
  'accepted.shopSave': 'Remember it',
  'accepted.shopSkip': 'No thanks',
  'accepted.shopNote':
    'You name the place yourself. It stays on this device, never gets uploaded, and nothing is looked up online.',
  'accepted.been': (shop: string) => `Last time: ${shop}`,
  'accepted.openShopMap': (shop: string) => `Open the map for ${shop}`,
  'accepted.mapNote': (query: string) =>
    `Opens a Google Maps search for "${query}". Your location is never used; check opening hours with the shop itself.`,
  'accepted.otherShop': 'Try somewhere else',
  'accepted.openMap': 'Open the map',
  'accepted.copyQuery': 'Copy the search text',
  'accepted.shareOpen': 'Share this meal',
  'accepted.shareClose': 'Hide the share image',
  'accepted.newRound': 'Swipe another round',
  'accepted.shareHeading': 'Eating this today',
  'accepted.copied': 'Search text copied',
  'accepted.copyFailed': (query: string) => "Couldn't copy. Type it in: " + query,

  /* ---------- diet filters ---------- */
  'diet.noBeef': 'No beef',
  'diet.noPork': 'No pork',
  'diet.noSeafood': 'No seafood',
  'diet.noSpicy': 'No spice',

  /* ---------- history ---------- */
  'records.title': 'History',
  'records.empty': 'Nothing yet. Tap "Let\'s eat this" after a match and it shows up here.',
  'records.sep': ' · ',
  'records.undone': "Didn't eat it",
  'records.undoneTag': " · didn't eat it",
  'records.redo': 'I did eat it',
  'records.again': 'Again',
  'records.note':
    'History lives in this browser on this device only. Clearing your browser data clears it too.',

  /* ---------- taste report ---------- */
  'report.title': 'Taste',
  'report.notReady': (count: number, need: number) =>
    `You've decided ${count} times this month. ${need} more and the report shows up.`,
  'report.notReadyNote': (min: number) => `Recalculated every month, unlocked at ${min} decisions.`,
  'report.badgeLead': 'This month you are',
  'report.mostPicked': 'Picked most',
  'report.kinds': 'Different dishes',
  'report.kindsUnit': (n: number) => `${n}`,
  'report.decided': 'Decisions this month',
  'report.decidedUnit': (n: number) => `${n}`,
  'report.times': (n: number | string) => `×${n}`,
  'report.comment': (text: string) => `"${text}" — Dozy`,
  'report.againWith': (name: string) => `Have ${name} again`,
  'report.shareSection': 'Share the report',
  'report.shareHeading': 'Taste report',
  'report.shareLabel': 'Make a report image',
  'report.shareFilename': (title: string) => `taste-report-${title}`,
  'report.shareText': (title: string) => `My taste title this month is "${title}".`,
  'report.note':
    'Counts this month only and skips anything marked as not eaten. Ties stand. No calories, no comment on health.',

  /* ---------- taste titles and remarks (lib/report.ts) ---------- */
  'report.titleFan': (name: string) => `${name} superfan`,
  'report.titleOmnivore': 'Omnivore explorer',
  'report.titleNight': 'Certified night eater',
  'report.titleSweet': 'Dessert does not count',
  'report.titleCuisine': (cuisine: string) => `Team ${cuisine}`,
  'report.titleEasy': 'Easy to please',
  'report.commentFan': (name: string, n: number) =>
    `You matched with ${name} ${n} times this month. Serious?`,
  'report.commentTie': (a: string, b: string) => `${a} and ${b} tied. Even you could not choose.`,
  'report.commentKinds': (n: number) => `${n} different dishes this month. A new one every day.`,

  /* ---------- the 10 cuisines ---------- */
  'cuisine.tw': 'Taiwanese',
  'cuisine.cn': 'Chinese',
  'cuisine.jp': 'Japanese',
  'cuisine.kr': 'Korean',
  'cuisine.west': 'Western',
  'cuisine.sea': 'Southeast Asian',
  'cuisine.hk': 'Hong Kong',
  'cuisine.breakfast': 'Breakfast shop',
  'cuisine.dessert': 'Dessert',
  'cuisine.other': 'Other',

  /* ---------- learning ---------- */
  'learn.title': 'It learns as you swipe',
  'learn.on': 'Learning',
  'learn.off': 'Off',
  'learn.reset': 'Reset learning',
  'learn.resetWarn': 'Preferences start over. Your meal history is untouched.',
  'learn.resetYes': 'Yes, clear it',
  'learn.top': 'Coming up more',
  'learn.low': 'Coming up less',
  'learn.noData': 'Nothing yet. Swipe a few more rounds',
  'learn.explainTitle': 'What ×1.00 means',
  'learn.explainHow': (min: string, max: string) =>
    `Every card starts at ×1.00. A right swipe adds a little, "Let's eat this" adds more, a left swipe takes a little away. Last 60 days only, capped at ×${min}–×${max}.`,
  'learn.explainHowLabel': 'How it adds up',
  'learn.explainUseLabel': 'What it does',
  'learn.explainUse':
    'A higher score is drawn more often, never guaranteed. Low ones never vanish: every round keeps 2 cards you rarely see. Cards that fit the current meal get another ×1.5.',
  'learn.explainTuneLabel': 'Tuning it',
  'learn.explainTune':
    'Turn learning off to treat every card equally, or reset it to put every score back to 1. To hide a few dishes, dim them under Settings → Dishes.',

  /* ---------- settings ---------- */
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.langZh': '中文',
  'settings.langEn': 'English',
  'settings.taste': 'Taste filters',
  'settings.tasteNote': (live: number, total: number) => `${live}/${total} cards`,
  'settings.dislikes': "Things you don't eat",
  'settings.dislikesNote':
    'Only blocks dishes that always contain it. Bento, hot pot and barbecue stay, because you can order around it.',
  'settings.vegTitle': 'Vegetarian only',
  'settings.vegOn': 'Vegetarian only: on',
  'settings.vegOff': "I'm vegetarian",
  'settings.vegNoteOn': (n: number) => `Vegetarian cards only. ${n} right now.`,
  'settings.vegNoteOff': (n: number) => `Vegetarian cards only. Turning this on leaves ${n}.`,
  'settings.items': (live: number, total: number) => `Dishes (${live}/${total})`,
  'settings.itemsNoteBlue': 'Blue',
  'settings.itemsNoteWhite': 'white',
  'settings.itemsNote': (blue: string, white: string) => `${blue} shows up, ${white} does not. Tap to switch.`,
  'settings.itemsEmpty': 'Everything is blocked. Loosen a filter or light a few dishes back up.',
  'settings.allergyWarn': 'This is a preference filter, not an allergy tool. Please check with the shop directly.',
  'settings.pocket': 'Your places',
  'settings.pocketNote': (n: number, limit: number) => `${n}/${limit} saved`,
  'settings.pocketEmpty':
    'Empty for now. After you decide, it asks which place you went to; fill it in once and it takes you straight back.',
  'settings.pocketDrop': 'Remove',
  'settings.pocketDropAria': (shop: string) => `Remove ${shop}`,
  'settings.pocketFoot': (limit: number) =>
    `You name the places yourself. They stay on this device. The free version holds ${limit}; remove one to add another.`,
  'settings.sound': 'Sound & buzz',
  'settings.soundNote': (sound: string, haptics: string) => `${sound} / ${haptics}`,
  'settings.soundOnShort': 'sound on',
  'settings.soundOffShort': 'sound off',
  'settings.hapticsOnShort': 'buzz on',
  'settings.hapticsOffShort': 'buzz off',
  'settings.soundOn': 'Sound: on',
  'settings.soundOff': 'Sound: off',
  'settings.hapticsOn': 'Vibration: on',
  'settings.hapticsOff': 'Vibration: off',
  'settings.soundFoot': 'Silent mode keeps it quiet. Vibration is Android only; iPhone browsers ignore it.',
  'settings.data': 'Your data',
  'settings.dataNote':
    'Everything stays in this browser and is never uploaded. Clearing browser data wipes it, so export a backup now and then.',
  'settings.degraded': " This browser won't allow local storage, so nothing is kept after you close the page.",
  'settings.export': 'Export a backup',
  'settings.import': 'Import a backup',
  'settings.wipe': 'Delete everything',
  'settings.wipeYes': "Delete it all, can't be undone",
  'settings.privacy': 'Privacy',
  'settings.privacyLink': 'Read the privacy notice',
  'settings.foot': 'Opening hours and taste are never guaranteed. Go by what the shop actually says.',

  /* ---------- share image ---------- */
  'share.make': 'Make a share image',
  'share.making': 'Drawing…',
  'share.alt': (heading: string, badge: string) => `Share image: ${heading} ${badge}`,
  'share.imgNote': "A 1080×1350 image. Long-press it to save to your photos, which works everywhere.",
  'share.send': 'Share or save the image',
  'share.copyLink': 'Copy the link',
  'share.filename': (name: string) => `knock-knock-${name}`,
  'share.noCanvas': "This browser can't draw the image. Copy the link instead",
  'share.failed': "The image didn't come out. Copy the link instead",
  'share.saved': 'Image saved',
  'share.cancelled': 'Cancelled, nothing saved',
  'share.cannot': "Sharing and downloading are blocked here. Long-press the image above to save it",
  'share.copied': 'Text and link copied',
  'share.copyFailed': "Couldn't copy. Long-press the link to copy it yourself",
  'share.previewNote':
    'The link points at the page you have open right now, so sending it only brings people back to this same preview. Once there is a public address or an app, it switches over on its own.',

  /* ---------- add to home screen ---------- */
  'install.can': 'Install it to your home screen: easy to find, and it works offline.',
  'install.cannot': 'Open it in a browser, then add it to your home screen, so your history stays in one place.',
  'install.do': 'Add to home screen',
  'install.done': 'Got it',
  'install.doneAria': "Got it, don't show this again",

  /* ---------- maps ---------- */
  'maps.near': (name: string) => `${name} near me`,

  /* ---------- toasts ---------- */
  'toast.pocketFull': (limit: number) =>
    `Your places are full at ${limit}. Saved to this meal only. Remove one in Settings to add more`,
  'toast.shopSaved': (shop: string) => 'Saved: ' + shop,
  'toast.shopDropped': (shop: string) => 'Removed: ' + shop,
  'toast.backupSaved': 'Backup saved',
  'toast.backupCancelled': 'Cancelled, nothing saved',
  'toast.backupFallback': "Couldn't save, downloading instead",
  'toast.backupDownloaded': 'Backup downloaded',
  'toast.importFailed': (why: string) => 'Import failed: ' + why,
  'toast.imported': 'Import complete',
  'toast.learningReset': 'Reset. Both lists are empty',
  'toast.wiped': 'All data deleted',
  'backup.filename': (date: string) => `knock-knock-backup-${date}.json`,

  /* ---------- import checks ---------- */
  'import.notJson': 'That is not a valid JSON file.',
  'import.badShape': 'Wrong file format.',
  'import.badSwipes': 'The swipe history is the wrong shape.',
  'import.badMeals': 'The meal history is the wrong shape.',
  'import.badPocket': 'Your places are the wrong shape.',
  'import.badSettings': 'The settings are the wrong shape.',
  'import.brokenSwipes': 'The swipe history contains broken entries.',
  'import.brokenMeals': 'The meal history contains broken entries.',
  'import.brokenPocket': 'Your places contain broken entries.',

  /* ---------- privacy notice ---------- */
  'privacy.title': 'Privacy notice',
  'privacy.updated': (date: string) => `Last updated: ${date}`,
  'privacy.lead': 'This app never sends your data to a server, because it has no server at all. Point by point:',
  'privacy.keepTitle': 'What is kept, and where',
  'privacy.keep1Label': 'Meal history, swipe history, preferences and your saved places',
  'privacy.keep1':
    ' all live in local storage (IndexedDB) in this browser on this device. Nothing is uploaded and nothing syncs to other devices.',
  'privacy.keep2Label': 'Clearing your browser data clears all of it',
  'privacy.keep2':
    ', which also means nobody, the developer included, can restore it for you. Export a backup now and then under Settings → Your data.',
  'privacy.keep3Label': 'Swipe history older than 60 days is deleted automatically',
  'privacy.keep3': '. Meal history is never auto-deleted; you decide when it goes.',
  'privacy.noneTitle': 'What is never collected',
  'privacy.none1':
    'No location. Opening the map searches for the dish name plus "near me"; the map works out where you are, not this app.',
  'privacy.none2': 'No contacts, photos, camera or microphone.',
  'privacy.none3': 'No name, phone number or email, and there is no sign-up or login.',
  'privacy.none4': 'No cookies, no analytics or traffic stats, no cross-site tracking.',
  'privacy.none5':
    'Your opening times are not logged for behaviour analysis. Every number on screen is counted from the records on this device.',
  'privacy.outTitle': 'Three things that reach outside',
  'privacy.out1Label': 'Google Fonts',
  'privacy.out1':
    ': the typeface (Huninn) loads from Google Fonts, which lets Google see your IP address. Blocked or offline, it falls back to a system font and nothing else changes.',
  'privacy.out2Label': 'Google Maps',
  'privacy.out2':
    ': tapping "Open the map" leaves this app for Google Maps, and from that moment Google\'s own privacy policy applies. All that is handed over is the search text.',
  'privacy.out3Label': 'Share links',
  'privacy.out3':
    ': when you choose to share, the link holds one food code (ramen, for example) and no name, history, preferences or anything that identifies you. The share image holds only the dish, the characters and the product name.',
  'privacy.shopTitle': 'You name the places yourself',
  'privacy.shop':
    'Every saved place is named by you: a sign, a nickname, or a shorthand only you understand. The app never checks online whether the place exists, and never logs where you have been. Go by what the shop actually says about hours and menu.',
  'privacy.allergyTitle': 'Not medical or allergy advice',
  'privacy.allergyA': '"No beef / pork / seafood / spice" and "Vegetarian only" are preference filters,',
  'privacy.allergyB': 'not allergen labelling',
  'privacy.allergyC':
    ', and they do not guarantee a dish meets any dietary rule. For allergies or religious requirements, check with the shop directly. The taste report counts no calories and comments on nobody\'s health, body or food choices.',
  'privacy.ageTitle': 'Age',
  'privacy.age': 'This app is for users aged 18 and over.',
  'privacy.deleteTitle': 'How to delete everything',
  'privacy.delete':
    'Settings → Delete everything, with two confirmations, or clear this browser\'s site data. Both are immediate and irreversible, and neither needs to notify anyone.',
  'privacy.contactTitle': 'Who to ask',
  'privacy.contact': 'Email: ',
  'privacy.contactNone': 'No contact email yet. One goes in before launch.',
  'privacy.changeTitle': 'If this notice changes',
  'privacy.change':
    'Any change moves the "last updated" date above. Since no account or email is collected, nobody can be notified directly, so anything significant is shown inside the app.',
  'privacy.back': 'Back to settings',
}
