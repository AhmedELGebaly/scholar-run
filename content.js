/* Scholar Run · application content.
   Every tip, card and question here follows the guides on the scholarships site
   (personal-statement, recommendation-letter, ielts-preparation). Keep advice generic:
   no band scores, word counts, numbers of weeks or other specifics; programs differ. */
window.SR_CONTENT = {
  order: ['ielts', 'ps', 'lor', 'papers', 'submit'],
  levels: {
    ielts: {
      color: '#1fbfae', emoji: '🎧', guide: 'ielts-preparation',
      range: [0, 70], gate: null,
      name: { en: 'IELTS', ar: 'الآيلتس' },
      tips: {
        en: ['Check the minimum score each program asks for.', 'Practise all four skills with official materials, on a timer.', 'Start with a full practice test to find your weak spots.'],
        ar: ['اعرف الدرجة المطلوبة في كل برنامج قبل ما تبدأ', 'ذاكر المهارات الأربعة من مصادر رسمية وبالتوقيت', 'ابدأ بامتحان تجريبي كامل عشان تعرف نقط ضعفك'],
      },
      cards: [
        { id: 'listen', icon: 'headphones', en: 'Listening', ar: 'الاستماع' },
        { id: 'read', icon: 'book', en: 'Reading', ar: 'القراءة' },
        { id: 'write', icon: 'pen', en: 'Writing', ar: 'الكتابة' },
        { id: 'speak', icon: 'bubble', en: 'Speaking', ar: 'المحادثة' },
      ],
      decoys: [
        { id: 'memorize', icon: 'copy', en: 'Memorized answers hurt you. Learn to answer naturally.', ar: 'الإجابات المحفوظة بتضرك، اتعلم ترد بشكل طبيعي' },
      ],
    },
    ps: {
      color: '#ff9f43', emoji: '✍️', guide: 'personal-statement',
      range: [70, 150], gate: 142,
      name: { en: 'Personal statement', ar: 'خطاب الدافع' },
      tips: {
        en: ['Open with a real, specific moment, not a famous quote.', 'Explain why this program fits your goals.', 'Back every claim with a real example.'],
        ar: ['ابدأ بموقف حقيقي ومحدد، مش بحكمة مشهورة', 'وضّح ليه البرنامج ده بالذات مناسب لأهدافك', 'كل صفة تقولها عن نفسك هات عليها مثال حقيقي'],
      },
      cards: [
        { id: 'story', icon: 'heart', en: 'Your story', ar: 'قصتك' },
        { id: 'goals', icon: 'flag', en: 'Your goals', ar: 'أهدافك' },
        { id: 'fit', icon: 'key', en: 'Why this program', ar: 'ليه البرنامج ده' },
      ],
      decoys: [
        { id: 'template', icon: 'copy', en: 'A copied template? It must be your own words.', ar: 'قالب منسوخ؟ لازم يكون بكلامك انت' },
      ],
      questions: [
        { id: 'ps1', q: { en: 'How do you open your statement?', ar: 'تبدأ خطاب الدافع إزاي؟' }, hi: { en: 'A real moment from your life', ar: 'بموقف حقيقي من حياتك' }, lo: { en: 'A famous quote', ar: 'بحكمة مشهورة' }, ok: 'hi',
          why: { en: 'A specific moment shows who you are. A quote could belong to anyone.', ar: 'الموقف المحدد بيوري انت مين، الحكمة ممكن يكتبها أي حد' } },
        { id: 'ps2', q: { en: 'You apply to several scholarships. Your letter?', ar: 'بتقدم على كذا منحة. الخطاب؟' }, hi: { en: 'Same letter for all', ar: 'نفس الخطاب للكل' }, lo: { en: 'Tailored to each one', ar: 'مخصص لكل منحة' }, ok: 'lo',
          why: { en: 'One general letter for every scholarship is a classic mistake.', ar: 'خطاب واحد عام لكل المنح غلطة مشهورة' } },
        { id: 'ps3', q: { en: 'Your CV is strong. In the statement you...', ar: 'السي في بتاعك قوي. في الخطاب...' }, hi: { en: 'Explain what you learned', ar: 'تشرح اتعلمت إيه' }, lo: { en: 'Retell your CV line by line', ar: 'تعيد السي في سطر سطر' }, ok: 'hi',
          why: { en: 'Explain what your experiences mean, not just what they were.', ar: 'اشرح تجاربك معناها إيه، مش تعيد سردها' } },
        { id: 'ps4', q: { en: 'Draft is done. Before you submit?', ar: 'خلصت المسودة. قبل ما تقدم؟' }, hi: { en: 'Send it now', ar: 'ابعته على طول' }, lo: { en: 'Ask someone you trust to read it', ar: 'خلي حد تثق فيه يقراه' }, ok: 'lo',
          why: { en: 'A trusted reader tells you if your message comes through.', ar: 'القارئ اللي بتثق فيه بيقولك رسالتك وصلت ولا لأ' } },
      ],
    },
    lor: {
      color: '#a07bff', emoji: '✉️', guide: 'recommendation-letter',
      range: [150, 220], gate: 212,
      name: { en: 'Recommendation letters', ar: 'خطابات التوصية' },
      tips: {
        en: ['Pick people who know your work well, not the biggest title.', 'Ask early, and ask personally.', 'Send your CV, statement and deadlines in one email.'],
        ar: ['اختار حد يعرف شغلك كويس، مش أكبر لقب', 'اطلب بدري وبشكل شخصي', 'ابعتله السي في والخطاب والمواعيد في إيميل واحد'],
      },
      cards: [
        { id: 'referee', icon: 'person', en: 'Someone who knows you', ar: 'حد يعرفك كويس' },
        { id: 'early', icon: 'clock', en: 'Ask early', ar: 'اطلب بدري' },
        { id: 'pack', icon: 'envelope', en: 'Send your info', ar: 'ابعتله التفاصيل' },
      ],
      decoys: [
        { id: 'famous', icon: 'crown', en: 'A big title who barely knows you? A detailed letter beats a famous name.', ar: 'اسم كبير ميعرفكش؟ الخطاب المفصل أهم من اللقب' },
      ],
      questions: [
        { id: 'lor1', q: { en: 'Who should write your letter?', ar: 'مين يكتبلك التوصية؟' }, hi: { en: 'A famous professor who barely knows you', ar: 'دكتور مشهور ميعرفكش' }, lo: { en: 'The lecturer who supervised your project', ar: 'الدكتور اللي أشرف على مشروعك' }, ok: 'lo',
          why: { en: 'Choose people who know your work and can give real examples.', ar: 'اختار اللي يعرف شغلك ويقدر يدي أمثلة حقيقية' } },
        { id: 'lor2', q: { en: 'Your referee said yes. Now?', ar: 'الدكتور وافق. وبعدين؟' }, hi: { en: 'Send CV, statement and deadlines', ar: 'ابعتله السي في والخطاب والمواعيد' }, lo: { en: 'Wait and hope', ar: 'استنى وخلاص' }, ok: 'hi',
          why: { en: 'Make their job easy: everything in one organized email.', ar: 'سهّل عليه: كل حاجة في إيميل واحد مرتب' } },
        { id: 'lor3', q: { en: 'Deadline is close and the letter is not in yet.', ar: 'الديدلاين قرب والخطاب لسه مترفعش' }, hi: { en: 'Send a polite reminder', ar: 'ابعت تذكير بأدب' }, lo: { en: 'Write it yourself', ar: 'اكتبه انت' }, ok: 'hi',
          why: { en: 'The referee must write it in their own words. A friendly reminder is fine.', ar: 'الخطاب لازم يكتبه هو بكلامه، والتذكير اللطيف عادي' } },
      ],
    },
    papers: {
      color: '#5aa9ff', emoji: '📄', guide: null,
      range: [220, 290], gate: null,
      name: { en: 'Documents', ar: 'المستندات' },
      tips: {
        en: ['Read the official list of required documents for each program.', 'Prepare them in the format and language they ask for.', 'Double check names and dates, and that nothing is missing.'],
        ar: ['اقرا قايمة الأوراق المطلوبة من الموقع الرسمي لكل برنامج', 'جهزها بالشكل واللغة اللي هما طالبينها', 'راجع الأسماء والتواريخ وإن مفيش حاجة ناقصة'],
      },
      cards: [
        { id: 'cv', icon: 'doc', en: 'Updated CV', ar: 'سي في محدث' },
        { id: 'transcript', icon: 'check', en: 'Transcript', ar: 'كشف الدرجات' },
        { id: 'passport', icon: 'passport', en: 'Valid passport', ar: 'باسبور ساري' },
      ],
      decoys: [
        { id: 'wrongname', icon: 'question', en: 'Wrong university name? Small errors look careless.', ar: 'اسم الجامعة غلط؟ الغلطات الصغيرة بتبان إهمال' },
      ],
    },
    submit: {
      color: '#3ad07a', emoji: '📮', guide: null,
      range: [290, 345], gate: 336, need: 1,
      name: { en: 'Submit', ar: 'التقديم' },
      tips: {
        en: ['Answer every question and follow the requested format.', 'Submit before the deadline, with time to spare.', 'Save a copy and keep the confirmation.'],
        ar: ['جاوب على كل الأسئلة والتزم بالشكل المطلوب', 'قدّم قبل الديدلاين وسيب لنفسك وقت', 'احتفظ بنسخة وبإيميل التأكيد'],
      },
      cards: [
        { id: 'submit', icon: 'envelope', en: 'Submitted!', ar: 'اتقدمت!' },
        { id: 'submit2', icon: 'envelope', en: 'Submitted!', ar: 'اتقدمت!' },
      ],
      decoys: [
        { id: 'lasthour', icon: 'clock', en: 'The last hour? Leave yourself time in case something goes wrong.', ar: 'آخر ساعة؟ سيب لنفسك وقت لو حصلت أي مشكلة' },
      ],
      questions: [
        { id: 'sub1', q: { en: 'Everything is ready, the deadline is days away.', ar: 'كل حاجة جاهزة والديدلاين بعد كام يوم' }, hi: { en: 'Submit now', ar: 'قدّم دلوقتي' }, lo: { en: 'Wait for the last hour', ar: 'استنى لآخر ساعة' }, ok: 'hi',
          why: { en: 'Submitting early leaves time to fix surprises.', ar: 'التقديم بدري بيسيبلك وقت تصلح أي مفاجأة' } },
        { id: 'sub2', q: { en: 'The form asks specific essay questions.', ar: 'الفورم فيه أسئلة مقالية محددة' }, hi: { en: 'Answer every one', ar: 'أجاوب عليها كلها' }, lo: { en: 'Paste one general essay', ar: 'ألزق مقال عام' }, ok: 'hi',
          why: { en: 'Answer every question the scholarship asks, in the format they want.', ar: 'جاوب على كل سؤال المنحة طالباه وبالشكل المطلوب' } },
        { id: 'sub3', q: { en: 'Application sent!', ar: 'التقديم اتبعت!' }, hi: { en: 'Close the tab and forget it', ar: 'اقفل الصفحة وانسى' }, lo: { en: 'Save a copy and the confirmation', ar: 'احتفظ بنسخة وبالتأكيد' }, ok: 'lo',
          why: { en: 'Keep a copy and the confirmation email, you may need them.', ar: 'احتفظ بنسخة وإيميل التأكيد، ممكن تحتاجهم' } },
      ],
    },
  },
};
