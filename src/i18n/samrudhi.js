// Lottery-specific copy for the Samrudhi edition of the app. These keys
// are deep-merged over the generic strings in translations.js (arrays are
// replaced whole), so this file is the only copy that needs to change when
// re-branding for another lottery. Keys under `dl` are new UI strings.
export const lotteryCopy = {
  en: {
    appTitle: "Samrudhi Lottery Result",
    home: {
      loadingResult: "Loading latest Samrudhi result…",
      quickResults: "Past results",
      recentResults: "Previous draws",
      noResultsSubtitle: "The next Samrudhi result will appear here.",
    },
    results: {
      title: "Past results",
      subtitle: "Every Samrudhi draw",
      resultsOn: "Result on {date}",
      noResultForDate: "No Samrudhi draw on this date.",
      noResults: "No results available.",
    },
    check: {
      subtitle: "Match your ticket with Samrudhi results",
      placeholder: "MX 703439",
      shareLostMessage:
        "Checked ticket {number} on the Samrudhi Lottery Result app — no prize this time.",
    },
    checkScopes: { latest: "Latest draw", last5: "Last 5 draws", all: "All draws" },
    about: {
      tagline:
        "Live Samrudhi lottery results every Sunday, ticket checking, and the full results history — all in one place.",
      features: [
        "Watch the Samrudhi draw live — numbers appear as they're announced.",
        "Countdown to the next draw (every Sunday, 3:00 PM).",
        "Check any ticket number against the latest or all past draws.",
        "Save ticket numbers on this device and get their status automatically.",
        "Browse every past Samrudhi result by date.",
      ],
      sourceBody:
        "Results are fetched live from keralalottery.com.co and are not modified by this app. Always verify large wins against the official Kerala State Lotteries department gazette before making any claim.",
    },
    share: { message: "Check out the Samrudhi Lottery Result app — live results every Sunday!" },
    dl: {
      headerSubtitle: "Every Sunday · 3:00 PM",
      latestResult: "Latest result",
      nextDraw: "Next draw",
      drawToday: "Draw today at 3:00 PM",
      drawSoon: "Draw starting soon",
      announcing: "Results are being announced",
      autoUpdate: "Numbers will appear here automatically",
      days: "Days",
      hours: "Hours",
      mins: "Mins",
      quickCheckTitle: "Check your ticket",
      quickCheckHint: "Enter your Samrudhi ticket number",
      check: "Check",
      share: "Share",
      shareResult:
        "Samrudhi Lottery result – {date}\n1st Prize {amount}: {number}{district}\n\nSee all prize numbers in the Samrudhi Lottery Result app.",
      totalDraws: "{n} draws",
      pickDate: "Pick a date",
      showAll: "Show all",
      notDrawDay: "Samrudhi draws are held every Sunday.",
      loadMore: "Load more",
    },
  },

  ml: {
    appTitle: "സമൃദ്ധി ലോട്ടറി ഫലം",
    home: {
      loadingResult: "ഏറ്റവും പുതിയ സമൃദ്ധി ഫലം ലോഡ് ചെയ്യുന്നു…",
      quickResults: "മുൻ ഫലങ്ങൾ",
      recentResults: "മുൻ നറുക്കെടുപ്പുകൾ",
      noResultsSubtitle: "അടുത്ത സമൃദ്ധി ഫലം ഇവിടെ കാണാം.",
    },
    results: {
      title: "മുൻ ഫലങ്ങൾ",
      subtitle: "എല്ലാ സമൃദ്ധി നറുക്കെടുപ്പുകളും",
      resultsOn: "{date} ലെ ഫലം",
      noResultForDate: "ഈ തീയതിയിൽ സമൃദ്ധി നറുക്കെടുപ്പ് ഇല്ല.",
    },
    check: {
      subtitle: "നിങ്ങളുടെ ടിക്കറ്റ് സമൃദ്ധി ഫലവുമായി ഒത്തുനോക്കുക",
      placeholder: "MX 703439",
      shareLostMessage:
        "സമൃദ്ധി ലോട്ടറി ഫലം ആപ്പിൽ {number} ടിക്കറ്റ് പരിശോധിച്ചു — ഇത്തവണ സമ്മാനമില്ല.",
    },
    checkScopes: {
      latest: "അവസാന നറുക്കെടുപ്പ്",
      last5: "അവസാന 5 എണ്ണം",
      all: "എല്ലാം",
    },
    about: {
      tagline:
        "എല്ലാ ഞായറാഴ്ചയും തത്സമയ സമൃദ്ധി ലോട്ടറി ഫലങ്ങൾ, ടിക്കറ്റ് പരിശോധന, മുഴുവൻ ഫല ചരിത്രം — എല്ലാം ഒരിടത്ത്.",
      features: [
        "സമൃദ്ധി നറുക്കെടുപ്പ് തത്സമയം കാണുക — പ്രഖ്യാപിക്കുന്നതനുസരിച്ച് നമ്പറുകൾ വരും.",
        "അടുത്ത നറുക്കെടുപ്പിലേക്കുള്ള കൗണ്ട്ഡൗൺ (എല്ലാ ഞായറാഴ്ചയും ഉച്ചയ്ക്ക് 3:00).",
        "ഏത് ടിക്കറ്റ് നമ്പറും അവസാനത്തെയോ എല്ലാ മുൻ നറുക്കെടുപ്പുകളുമായോ പരിശോധിക്കുക.",
        "ടിക്കറ്റ് നമ്പറുകൾ ഫോണിൽ സേവ് ചെയ്ത് അവയുടെ നില സ്വയം അറിയുക.",
        "എല്ലാ മുൻ സമൃദ്ധി ഫലങ്ങളും തീയതി പ്രകാരം കാണുക.",
      ],
    },
    share: { message: "സമൃദ്ധി ലോട്ടറി ഫലം ആപ്പ് കാണൂ — എല്ലാ ഞായറാഴ്ചയും തത്സമയ ഫലം!" },
    dl: {
      headerSubtitle: "എല്ലാ ഞായറാഴ്ചയും · ഉച്ചയ്ക്ക് 3:00",
      latestResult: "ഏറ്റവും പുതിയ ഫലം",
      nextDraw: "അടുത്ത നറുക്കെടുപ്പ്",
      drawToday: "ഇന്ന് ഉച്ചയ്ക്ക് 3:00ന് നറുക്കെടുപ്പ്",
      drawSoon: "നറുക്കെടുപ്പ് ഉടൻ ആരംഭിക്കും",
      announcing: "ഫലങ്ങൾ പ്രഖ്യാപിക്കുന്നു",
      autoUpdate: "നമ്പറുകൾ ഇവിടെ സ്വയം വരും",
      days: "ദിവസം",
      hours: "മണിക്കൂർ",
      mins: "മിനിറ്റ്",
      quickCheckTitle: "നിങ്ങളുടെ ടിക്കറ്റ് പരിശോധിക്കുക",
      quickCheckHint: "സമൃദ്ധി ടിക്കറ്റ് നമ്പർ നൽകുക",
      check: "പരിശോധിക്കുക",
      share: "ഷെയർ",
      shareResult:
        "സമൃദ്ധി ലോട്ടറി ഫലം – {date}\nഒന്നാം സമ്മാനം {amount}: {number}{district}\n\nഎല്ലാ സമ്മാന നമ്പറുകളും സമൃദ്ധി ലോട്ടറി ഫലം ആപ്പിൽ കാണുക.",
      totalDraws: "{n} നറുക്കെടുപ്പുകൾ",
      pickDate: "തീയതി തിരഞ്ഞെടുക്കുക",
      showAll: "എല്ലാം കാണിക്കുക",
      notDrawDay: "സമൃദ്ധി നറുക്കെടുപ്പ് എല്ലാ ഞായറാഴ്ചയുമാണ്.",
      loadMore: "കൂടുതൽ കാണിക്കുക",
    },
  },

  ta: {
    appTitle: "சம்ருத்தி லாட்டரி முடிவு",
    home: {
      loadingResult: "சமீபத்திய சம்ருத்தி முடிவு ஏற்றப்படுகிறது…",
      quickResults: "முந்தைய முடிவுகள்",
      recentResults: "முந்தைய குலுக்கல்கள்",
      noResultsSubtitle: "அடுத்த சம்ருத்தி முடிவு இங்கே தோன்றும்.",
    },
    results: {
      title: "முந்தைய முடிவுகள்",
      subtitle: "அனைத்து சம்ருத்தி குலுக்கல்களும்",
      resultsOn: "{date} முடிவு",
      noResultForDate: "இந்த தேதியில் சம்ருத்தி குலுக்கல் இல்லை.",
    },
    check: {
      subtitle: "உங்கள் டிக்கெட்டை சம்ருத்தி முடிவுகளுடன் ஒப்பிடுங்கள்",
      placeholder: "MX 703439",
      shareLostMessage:
        "சம்ருத்தி லாட்டரி முடிவு ஆப்பில் {number} டிக்கெட்டை சரிபார்த்தேன் — இம்முறை பரிசு இல்லை.",
    },
    checkScopes: { latest: "சமீபத்திய குலுக்கல்", last5: "கடைசி 5", all: "அனைத்தும்" },
    about: {
      tagline:
        "ஒவ்வொரு ஞாயிற்றுக்கிழமையும் நேரடி சம்ருத்தி லாட்டரி முடிவுகள், டிக்கெட் சரிபார்ப்பு, முழு முடிவு வரலாறு — அனைத்தும் ஒரே இடத்தில்.",
      features: [
        "சம்ருத்தி குலுக்கலை நேரலையில் பாருங்கள் — அறிவிக்கப்படும்போதே எண்கள் தோன்றும்.",
        "அடுத்த குலுக்கலுக்கான கவுண்ட்டவுன் (ஒவ்வொரு ஞாயிற்றுக்கிழமையும் மதியம் 3:00).",
        "எந்த டிக்கெட் எண்ணையும் சமீபத்திய அல்லது அனைத்து முந்தைய குலுக்கல்களுடன் சரிபார்க்கவும்.",
        "டிக்கெட் எண்களை சாதனத்தில் சேமித்து அவற்றின் நிலையை தானாக அறியுங்கள்.",
        "அனைத்து முந்தைய சம்ருத்தி முடிவுகளையும் தேதி வாரியாக பாருங்கள்.",
      ],
    },
    share: { message: "சம்ருத்தி லாட்டரி முடிவு ஆப்பை பாருங்கள் — ஒவ்வொரு ஞாயிற்றுக்கிழமையும் நேரடி முடிவுகள்!" },
    dl: {
      headerSubtitle: "ஒவ்வொரு ஞாயிறும் · மதியம் 3:00",
      latestResult: "சமீபத்திய முடிவு",
      nextDraw: "அடுத்த குலுக்கல்",
      drawToday: "இன்று மதியம் 3:00 மணிக்கு குலுக்கல்",
      drawSoon: "குலுக்கல் விரைவில் தொடங்கும்",
      announcing: "முடிவுகள் அறிவிக்கப்படுகின்றன",
      autoUpdate: "எண்கள் இங்கே தானாக தோன்றும்",
      days: "நாள்",
      hours: "மணி",
      mins: "நிமிடம்",
      quickCheckTitle: "உங்கள் டிக்கெட்டை சரிபார்க்கவும்",
      quickCheckHint: "சம்ருத்தி டிக்கெட் எண்ணை உள்ளிடவும்",
      check: "சரிபார்",
      share: "பகிர்",
      shareResult:
        "சம்ருத்தி லாட்டரி முடிவு – {date}\nமுதல் பரிசு {amount}: {number}{district}\n\nஅனைத்து பரிசு எண்களையும் சம்ருத்தி லாட்டரி முடிவு ஆப்பில் பாருங்கள்.",
      totalDraws: "{n} குலுக்கல்கள்",
      pickDate: "தேதியைத் தேர்ந்தெடுக்கவும்",
      showAll: "அனைத்தையும் காட்டு",
      notDrawDay: "சம்ருத்தி குலுக்கல் ஒவ்வொரு ஞாயிற்றுக்கிழமையும் நடைபெறும்.",
      loadMore: "மேலும் காட்டு",
    },
  },

  hi: {
    appTitle: "समृद्धि लॉटरी रिज़ल्ट",
    home: {
      loadingResult: "नवीनतम समृद्धि परिणाम लोड हो रहा है…",
      quickResults: "पिछले परिणाम",
      recentResults: "पिछले ड्रॉ",
      noResultsSubtitle: "अगला समृद्धि परिणाम यहाँ दिखेगा।",
    },
    results: {
      title: "पिछले परिणाम",
      subtitle: "सभी समृद्धि ड्रॉ",
      resultsOn: "{date} का परिणाम",
      noResultForDate: "इस तारीख को कोई समृद्धि ड्रॉ नहीं है।",
    },
    check: {
      subtitle: "अपना टिकट समृद्धि परिणामों से मिलाएँ",
      placeholder: "MX 703439",
      shareLostMessage:
        "समृद्धि लॉटरी रिज़ल्ट ऐप पर टिकट {number} जाँचा — इस बार कोई इनाम नहीं।",
    },
    checkScopes: { latest: "नवीनतम ड्रॉ", last5: "पिछले 5 ड्रॉ", all: "सभी ड्रॉ" },
    about: {
      tagline:
        "हर रविवार लाइव समृद्धि लॉटरी परिणाम, टिकट जाँच और पूरा परिणाम इतिहास — सब एक जगह।",
      features: [
        "समृद्धि ड्रॉ लाइव देखें — घोषणा होते ही नंबर दिखते हैं।",
        "अगले ड्रॉ का काउंटडाउन (हर रविवार, दोपहर 3:00 बजे)।",
        "कोई भी टिकट नंबर नवीनतम या सभी पिछले ड्रॉ से जाँचें।",
        "टिकट नंबर इस डिवाइस पर सेव करें और उनकी स्थिति अपने आप पाएँ।",
        "सभी पिछले समृद्धि परिणाम तारीख के अनुसार देखें।",
      ],
    },
    share: { message: "समृद्धि लॉटरी रिज़ल्ट ऐप देखें — हर रविवार लाइव परिणाम!" },
    dl: {
      headerSubtitle: "हर रविवार · दोपहर 3:00 बजे",
      latestResult: "नवीनतम परिणाम",
      nextDraw: "अगला ड्रॉ",
      drawToday: "आज दोपहर 3:00 बजे ड्रॉ",
      drawSoon: "ड्रॉ जल्द शुरू होगा",
      announcing: "परिणाम घोषित हो रहे हैं",
      autoUpdate: "नंबर यहाँ अपने आप दिखेंगे",
      days: "दिन",
      hours: "घंटे",
      mins: "मिनट",
      quickCheckTitle: "अपना टिकट जाँचें",
      quickCheckHint: "अपना समृद्धि टिकट नंबर डालें",
      check: "जाँचें",
      share: "शेयर",
      shareResult:
        "समृद्धि लॉटरी परिणाम – {date}\nपहला इनाम {amount}: {number}{district}\n\nसभी इनाम नंबर समृद्धि लॉटरी रिज़ल्ट ऐप में देखें।",
      totalDraws: "{n} ड्रॉ",
      pickDate: "तारीख चुनें",
      showAll: "सभी दिखाएँ",
      notDrawDay: "समृद्धि ड्रॉ हर रविवार होता है।",
      loadMore: "और देखें",
    },
  },
};
