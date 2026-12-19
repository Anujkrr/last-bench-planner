export const tourSteps = [
  {
    page: "Home",
    target: ".greeting",
    en: [
      "Meet your Tour Bot",
      "I’ll show you how to plan, study and check your progress. These are sample records. Your own workspace stays exactly as you left it.",
    ],
    hi: [
      "नमस्ते, मैं आपका टूर बॉट हूँ",
      "आइए, पढ़ाई की योजना बनाने से लेकर अपनी प्रगति देखने तक सब समझें। यहाँ उदाहरण दिखेंगे। आपकी अपनी पढ़ाई का रिकॉर्ड वैसा ही रहेगा।",
    ],
    mix: [
      "Namaste, main hoon Tour Bot",
      "Chalo planning se lekar progress dekhne tak sab samjhein. Ye sample records hain. Tumhara apna data nahi badlega.",
    ],
  },
  {
    page: "Home",
    target: '[data-nav="New"]',
    en: [
      "Find your way around",
      "The left menu travels with you. Use + to log study, plan ahead, set goals or start a timer from any page. On a keyboard, press Ctrl or ⌘ + K.",
    ],
    hi: [
      "हर पेज से शुरुआत करें",
      "बाईं तरफ़ के + से पढ़ाई दर्ज करें, योजना बनाएँ, लक्ष्य तय करें या टाइमर खोलें। फ़ोन पर ऊपर का मेन्यू हर चिह्न का नाम दिखाता है। कीबोर्ड पर Ctrl या ⌘ + K दबाएँ।",
    ],
    mix: [
      "Kahin se bhi shuru karo",
      "Left menu ka + dabao. Yahin se session, plan, goal ya timer khulega. Phone par menu kholkar naam dekho. Keyboard par Ctrl ya ⌘ + K dabao.",
    ],
  },
  {
    page: "Home",
    kind: "entry",
    target: "dialog form .pair",
    en: [
      "Log a study session",
      "Choose Log study. Enter the subject, the day you studied and the minutes you actually spent. For example, log 45 minutes of Physics today.",
    ],
    hi: [
      "पढ़ाई दर्ज करें",
      "“पढ़ाई जोड़ें” में विषय, तारीख और पढ़ाई के मिनट भरें। जैसे, आज भौतिकी पढ़ी तो 45 मिनट लिखें। केवल आज या पहले की तारीख चुनें।",
    ],
    mix: [
      "Padhai log karo",
      "Padhai jodo mein subject, date aur actual minutes likho. Jaise aaj Physics 45 minute padhi. Aaj ya pehle ki date chuno.",
    ],
  },
  {
    page: "Home",
    kind: "entry",
    target: "dialog fieldset",
    en: [
      "Rate your confidence",
      "Choose 1 if the topic feels unfamiliar or 5 if you feel confident. Add a chapter, notes or a linked goal, then save. This rating is for you, not an exam score.",
    ],
    hi: [
      "अपना आत्मविश्वास चुनें",
      "टॉपिक नया लगे तो 1 और अच्छी तरह समझ आ गया हो तो 5 चुनें। चाहें तो अध्याय, नोट्स या लक्ष्य जोड़कर सत्र सहेजें। यह आपकी अपनी रेटिंग है।",
    ],
    mix: [
      "Confidence batao",
      "Topic abhi naya lage toh 1, achchhi tarah samajh aaye toh 5 chuno. Chapter, notes ya goal jodkar session save karo. Ye tumhari apni rating hai.",
    ],
  },
  {
    page: "Focus",
    target: ".lab",
    en: [
      "Start a focus session",
      "Study Lab has Pomodoro for focus blocks, Stopwatch for open-ended study and Countdown for a time limit. Press play to choose your subject and start.",
    ],
    hi: [
      "फ़ोकस टाइमर चलाएँ",
      "अध्ययन लैब में तय अवधि के लिए पोमोडोरो, बीता समय गिनने के लिए स्टॉपवॉच या उलटी गिनती चुनें। प्ले दबाकर विषय चुनें और पढ़ाई शुरू करें।",
    ],
    mix: [
      "Focus timer chalao",
      "Study Lab mein focus ke liye Pomodoro, time naapne ke liye Stopwatch aur time limit ke liye Countdown hai. Play dabao, subject chuno aur shuru karo.",
    ],
  },
  {
    page: "Focus",
    target: ".lab .split",
    en: [
      "Pause, resume and save",
      "The timer follows you between pages and survives a refresh. Pause for a break. Choose Stop & save to review the minutes and rate your confidence before adding a record.",
    ],
    hi: [
      "रोकें, फिर से चलाएँ और सहेजें",
      "पेज बदलने या रिफ्रेश करने पर भी टाइमर मिलता रहेगा। विराम के लिए रोकें। अंत में “रोकें और सहेजें” दबाकर मिनट जाँचें और रेटिंग दें। तभी सत्र दर्ज होगा।",
    ],
    mix: [
      "Pause, resume aur save",
      "Page badalne ya refresh karne par bhi timer milega. Break ke liye pause karo. Roko aur save karo se minutes check karke rating do, tabhi session log hoga.",
    ],
  },
  {
    page: "Calendar",
    target: ".calendar > .tools",
    en: [
      "Plan a study day",
      "Choose a date and select Plan study to schedule a task and reminder. The controls above switch between month, week, day and year. The expand icon opens a larger calendar.",
    ],
    hi: [
      "पढ़ाई की योजना बनाएँ",
      "कैलेंडर में तारीख चुनकर “योजना बनाएँ” दबाएँ। विषय, समय और याद दिलाने का विकल्प भरें। ऊपर से महीना, सप्ताह, दिन या वर्ष चुनें। कोने के बटन से कैलेंडर बड़ा करें।",
    ],
    mix: [
      "Padhai plan karo",
      "Calendar mein date chuno, phir Plan banao se task, time aur reminder set karo. Upar se month, week, day ya year dekho. Expand se bada calendar khulega.",
    ],
  },
  {
    page: "Calendar",
    kind: "day",
    target: ".planRow",
    en: [
      "Turn a plan into a record",
      "Open a date to see plans and completed study separately. The checkmark only marks a task done. Log study adds actual minutes. Later, Edit session updates the same record.",
    ],
    hi: [
      "योजना से सत्र दर्ज करें",
      "दिन खोलने पर योजना और पूरी हुई पढ़ाई अलग दिखती हैं। सही का चिह्न सिर्फ़ काम पूरा बताता है। समय जोड़ने के लिए “पढ़ाई जोड़ें” दबाएँ। बाद में उसी सत्र को बदल सकते हैं।",
    ],
    mix: [
      "Plan se session banao",
      "Date kholo. Tick se sirf task complete hota hai. Minutes jodne ke liye Padhai jodo dabao. Baad mein isi session ko edit kar sakte ho.",
    ],
  },
  {
    page: "Goals",
    target: ".weekly",
    en: [
      "Set a weekly target",
      "Use the pencil to set your study hours. This example shows 24 of 30 hours, with 6 left. The total always covers today and the previous six days.",
    ],
    hi: [
      "साप्ताहिक लक्ष्य तय करें",
      "पेंसिल दबाकर घंटों का लक्ष्य लिखें। उदाहरण में 30 में से 24 घंटे पूरे और 6 बाकी हैं। इसमें हमेशा आज और पिछले छह दिन गिने जाते हैं।",
    ],
    mix: [
      "Weekly target rakho",
      "Pencil se hours set karo. Yahan 30 mein se 24 ghante ho gaye aur 6 baaki hain. Aaj aur pichhle 6 din hamesha count hote hain.",
    ],
  },
  {
    page: "Goals",
    kind: "goal",
    target: "dialog form .pair",
    en: [
      "Create an exam goal",
      "New goal lets you pick a subject, target hours, start date and deadline. Add milestones and a color. Link study sessions within those dates to build progress.",
    ],
    hi: [
      "परीक्षा का लक्ष्य बनाएँ",
      "“नया लक्ष्य” में विषय, घंटे और शुरू व अंत की तारीख भरें। पड़ाव और रंग चुनें। प्रगति के लिए उस अवधि की पढ़ाई को इस लक्ष्य से जोड़ें।",
    ],
    mix: [
      "Exam ka goal banao",
      "Naya goal mein subject, hours, start date aur deadline rakho. Milestones aur color chuno. Progress ke liye us period ke sessions goal se link karo.",
    ],
  },
  {
    page: "Calendar",
    target: ".cell.current",
    en: [
      "Follow goal threads",
      "The dark cell marks today. Colored lines show when goals run. Open a line to see logged hours, the countdown and suggested daily study. Only linked sessions add progress.",
    ],
    hi: [
      "रंगीन लक्ष्य सूत्र पढ़ें",
      "अलग रंग वाला खाना आज का दिन है। रेखाएँ लक्ष्य की अवधि दिखाती हैं। रेखा खोलकर दर्ज घंटे, बचा समय और रोज़ की सुझाई गई पढ़ाई देखें। प्रगति जुड़े हुए सत्रों से बढ़ती है।",
    ],
    mix: [
      "Goal threads samjho",
      "Alag rang wala box aaj ka hai. Lines goal ki dates dikhati hain. Line kholo aur logged hours, countdown aur roz ka suggested time dekho. Progress linked sessions se badhti hai.",
    ],
  },
  {
    page: "History",
    target: ".filters",
    en: [
      "Find a past session",
      "Search a subject, chapter or topic. Combine it with subject and date filters. Both dates are included. Clear filters brings back the complete history.",
    ],
    hi: [
      "पुरानी पढ़ाई खोजें",
      "इतिहास में विषय, अध्याय या टॉपिक खोजें। तारीखों और विषय से नतीजे छाँटें। शुरुआत और अंत के दोनों दिन शामिल हैं। सभी सत्र देखने के लिए फ़िल्टर हटाएँ।",
    ],
    mix: [
      "Purani padhai dhoondo",
      "Subject, chapter ya topic search karo. Subject aur dates ke filters saath laga sakte ho. Dono dates count hoti hain. Sab dekhne ke liye filters hatao.",
    ],
  },
  {
    page: "History",
    target: ".record",
    en: [
      "Correct a record",
      "The newest sessions appear first. The pencil edits a record. The bin asks for confirmation before deleting. Undo is available briefly. Totals and charts update with each change.",
    ],
    hi: [
      "रिकॉर्ड ठीक करें",
      "नए सत्र ऊपर हैं। पेंसिल से बदलाव करें। हटाने के लिए डस्टबिन दबाकर पुष्टि करें। गलती हो जाए तो तुरंत “वापस लाएँ” दबाएँ। कुल समय और चार्ट साथ ही बदलते हैं।",
    ],
    mix: [
      "Record theek karo",
      "Naye sessions upar hain. Pencil se edit karo. Bin dabakar delete confirm karo. Galti ho toh turant Wapas lao dabao. Totals aur charts saath hi badlenge.",
    ],
  },
  {
    page: "Tree",
    target: ".tree .head",
    en: [
      "Browse the academic tree",
      "From Syllabus, open Academic tree. Group the same records by date, subject, goal or activity. Expand a folder to follow a chapter or review a milestone.",
    ],
    hi: [
      "अध्ययन वृक्ष समझें",
      "सिलेबस में अध्ययन वृक्ष चुनें। तारीख़, विषय या लक्ष्य से फ़ोल्डर खोलकर अपनी पढ़ाई देखें।",
    ],
    mix: [
      "Study tree dekho",
      "Syllabus mein study tree kholo. Date, subject ya goal ke hisaab se apne sessions dekho.",
    ],
  },
  {
    page: "Progress",
    target: ".subjects",
    en: [
      "Read your study charts",
      "The bars show study time over seven days. Weakest subject uses your lowest single confidence rating across all saved sessions. Ties appear together.",
    ],
    hi: [
      "पढ़ाई के आँकड़े समझें",
      "बार पिछले सात दिनों की पढ़ाई दिखाते हैं। सबसे कमज़ोर विषय आपकी अब तक की सबसे कम रेटिंग से तय होता है। बराबर रेटिंग वाले सभी विषय साथ दिखते हैं।",
    ],
    mix: [
      "Charts padho",
      "Bars pichhle saat din ka study time dikhate hain. Weakest subject tumhari ab tak ki sabse kam single rating se milta hai. Ties saath dikhte hain.",
    ],
  },
  {
    page: "Goals",
    target: ".alerts",
    en: [
      "Check smart alerts",
      "See the hours left on your weekly target and any subject last logged at least three days ago. Use View all on Home to review the full list.",
    ],
    hi: [
      "स्मार्ट सूचनाएँ देखें",
      "यहाँ साप्ताहिक लक्ष्य के बचे घंटे और वे विषय दिखते हैं जिनकी आख़िरी एंट्री कम से कम तीन दिन पुरानी है। होम पर “सभी देखें” से पूरी सूची खोलें।",
    ],
    mix: [
      "Smart alerts dekho",
      "Yahan weekly target ke baaki hours aur woh subjects dikhenge jo 3 ya zyada din pehle log hue the. Home par Sab dekho se poori list kholo.",
    ],
  },
  {
    page: "Alarms",
    target: '[data-panel="Alarms"]',
    en: [
      "Set alarms and reminders",
      "Enter a label and a future time. Below, choose sound, quiet mode or silent recall prompts. Keep the tab open. A sleeping device or suspended browser can delay an alarm.",
    ],
    hi: [
      "अलार्म और रिमाइंडर लगाएँ",
      "नाम और आने वाला समय भरें। नीचे आवाज़, शांत मोड या याद करने के संकेत चुनें। टैब खुला रखें। डिवाइस सोने या ब्राउज़र रुकने पर अलार्म देर से आ सकता है।",
    ],
    mix: [
      "Alarms aur reminders lagao",
      "Naam aur future time bharo. Neeche sound, quiet mode ya silent recall prompts chuno. Tab khula rakho. Device sleep mein ho toh alarm late ho sakta hai.",
    ],
  },
  {
    page: "Workspace",
    target: ".module",
    en: [
      "Arrange your workspace",
      "Move dashboard sections up or down. Make one wider, collapse it or hide it. You can also widen the calendar, change its symbols or restore the layout.",
    ],
    hi: [
      "अपना कार्यक्षेत्र सजाएँ",
      "तीरों से होम के हिस्से ऊपर या नीचे करें। उन्हें चौड़ा करें, समेटें या छिपाएँ। कैलेंडर का आकार और चिह्न बदल सकते हैं। पुराना लेआउट भी वापस मिलता है।",
    ],
    mix: [
      "Workspace apna banao",
      "Arrows se Home ke sections upar ya neeche karo. Unhe bada karo, sameto ya chhupao. Calendar ke symbols badlo ya layout reset karo.",
    ],
  },
  {
    page: "Home",
    kind: "settings",
    target: ".settings .language",
    en: [
      "Choose your language",
      "The gear opens Settings. Switch between English, Hindi and Hinglish. Choose a light, dark or system theme and adjust text size, spacing and color.",
    ],
    hi: [
      "भाषा और थीम चुनें",
      "गियर से सेटिंग्स खोलें। हिन्दी, English या Hinglish चुनें। हल्की, गहरी या सिस्टम थीम के साथ अक्षरों का आकार, रंग और खाली जगह बदल सकते हैं।",
    ],
    mix: [
      "Language aur theme chuno",
      "Gear se Settings kholo. Hindi, English ya Hinglish chuno. Light, dark ya system theme ke saath text size, spacing aur color bhi badal sakte ho.",
    ],
  },
  {
    page: "Home",
    kind: "settings",
    target: "[data-backup]",
    en: [
      "Keep a backup",
      "Records stay in this browser. Export a backup before clearing data or switching devices. Import replaces the current workspace after confirmation. Keep your backup private.",
    ],
    hi: [
      "बैकअप ज़रूर रखें",
      "रिकॉर्ड इसी ब्राउज़र में रहते हैं। डेटा साफ़ करने या डिवाइस बदलने से पहले निर्यात करें। आयात करने पर पुष्टि के बाद मौजूदा डेटा बदल जाता है। बैकअप निजी रखें।",
    ],
    mix: [
      "Backup rakho",
      "Records isi browser mein rehte hain. Data clear karne ya device badalne se pehle Export karo. Import confirm karne par current data replace hota hai. Backup private rakho.",
    ],
  },
  {
    page: "Home",
    target: ".next",
    en: [
      "Choose what to study",
      "Add your subjects in Study profile. Pick a duration and energy level. See why a task is suggested, then start or schedule it.",
    ],
    hi: [
      "अभी क्या पढ़ें",
      "अपनी प्रोफ़ाइल में विषय जोड़ें। समय और ऊर्जा चुनें। सुझाव का कारण पढ़ें और पढ़ाई शुरू करें या समय तय करें।",
    ],
    mix: [
      "Abhi kya padhein",
      "Subjects, time aur energy chuno. Suggestion ka reason dekho aur start karo.",
    ],
  },
  {
    page: "Timetable",
    target: ".daily",
    en: [
      "Recover missed tasks",
      "Open Recovery mode when tasks slip. Select a period, check the proposed times and apply only when ready. Undo returns your old timetable.",
    ],
    hi: [
      "छूटे काम की योजना",
      "छूटे कार्यों के लिए नई समय सारणी बनाएँ। दिन चुनें और सुझाए गए समय जाँचें। बदलाव लागू करने के बाद उन्हें वापस भी ले सकते हैं।",
    ],
    mix: [
      "Missed tasks",
      "Recovery mode mein din chuno, preview dekho aur phir apply karo. Undo se purana plan wapas aayega.",
    ],
  },
  {
    page: "Syllabus",
    target: '[data-panel="Syllabus"]',
    en: [
      "Map your syllabus",
      "Add a subject, chapter and topic. Track each activity separately. Completing an activity changes progress. Time alone never marks a topic complete.",
    ],
    hi: [
      "पाठ्यक्रम जोड़ें",
      "विषय, अध्याय और टॉपिक जोड़ें। हर गतिविधि की स्थिति बदलें। सिर्फ़ समय दर्ज करने से अध्याय पूरा नहीं माना जाता।",
    ],
    mix: [
      "Syllabus banao",
      "Subject aur chapter jodo. Activity complete hone par hi progress badhegi.",
    ],
  },
  {
    page: "Revision",
    target: '[data-panel="Revision calendar"]',
    en: [
      "Remember more",
      "Schedule a topic, then mark it revised and rate recall. If it was difficult you will see it sooner. You can edit the intervals.",
    ],
    hi: [
      "दोहराई करें",
      "टॉपिक दोहराने की तारीख तय करें। दोहराने के बाद बताएँ कि कितना याद रहा। कठिन टॉपिक जल्दी वापस आएगा।",
    ],
    mix: [
      "Revision ka time",
      "Topic revise karke recall rate karo. Mushkil topic jaldi wapas aayega.",
    ],
  },
  {
    page: "Tests",
    target: '[data-panel="Test performance"]',
    en: [
      "Review your tests",
      "Record marks and question counts under Progress. Compare similar tests and add errors to the mistake notebook in Syllabus for more practice.",
    ],
    hi: [
      "टेस्ट जाँचें",
      "प्रगति में अंक और प्रश्नों की संख्या भरें। एक जैसे टेस्ट की तुलना करें। गलतियाँ अभ्यास के लिए नोटबुक में जोड़ें।",
    ],
    mix: [
      "Test review",
      "Marks aur questions bharo. Similar tests compare karo aur mistakes ki practice karo.",
    ],
  },
  {
    page: "Home",
    target: ".greeting .primary",
    en: [
      "Ready for your first step?",
      "Finish to return where you started. On Home, use Log study after your next session or Explore demo to practice. You can reopen Tour Bot anytime.",
    ],
    hi: [
      "अब आपकी बारी",
      "“पूरा करें” से वहीं लौटें जहाँ से टूर शुरू किया था। होम में “पढ़ाई जोड़ें” से सत्र दर्ज करें या “डेमो देखें” में अभ्यास करें। टूर बॉट फिर कभी भी खोल सकते हैं।",
    ],
    mix: [
      "Ab tumhari baari",
      "Finish se wahin lautoge jahan se shuru kiya tha. Home par Padhai jodo se session log karo ya Demo dekho mein practice karo. Tour Bot kabhi bhi phir khol sakte ho.",
    ],
  },
];
