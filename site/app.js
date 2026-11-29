/* Maths Tronc Commun - study app for Abderahman. Plain JS, no build step. Works from file://.
   Mastery path per chapter: prerequisites test -> lesson (each step checked) -> examples -> exercises -> mastery test (>= 80 %).
   The next chapter opens only when the previous one is mastered. */
(function () {
  'use strict';
  const D = window.DATA || { chapters: [], sections: [] };
  const CH = D.chapters.slice().sort((a, b) => a.id.localeCompare(b.id));
  const byId = Object.fromEntries(CH.map(c => [c.id, c]));
  const $app = document.getElementById('app');
  const NAME = { fr: 'Abderahman', ar: 'عبد الرحمان' };
  const PASS = 80;                 // mastery threshold, %
  const STAGES = ['prereq', 'learn', 'examples', 'practice', 'quiz', 'pdfex'];
  const S1_EXAMS = D.sections.findIndex(s => /فروض الدورة الأولى/.test(s.name));   // must be solved before semester 2
  const S2_EXAMS = D.sections.findIndex(s => /فروض الدورة الثانية/.test(s.name));
  const OLYMPIAD = D.sections.findIndex(s => /أولمبياد/.test(s.name));             // bonus, not required

  /* ---------- UI text ---------- */
  const T = {
    fr: {
      brand: 'Maths Tronc Commun', home: 'Accueil', review: 'Révision', mixed: 'Quiz mélangé', plan: 'Planning', tests: 'Devoirs',
      progress: 'Mon bilan', lang: 'العربية', streak: 'jours',
      hello: n => `Bonjour ${n} ! Prêt pour 20 minutes de maths ?`,
      continue: 'Continuer', nextUp: 'Ta prochaine étape', cardsDue: 'cartes à réviser', mastered: 'chapitres maîtrisés', xp: 'points',
      sem1: 'Semestre 1', sem2: 'Semestre 2', weeks: 'sem.', notStarted: 'À commencer', inProgress: 'En cours', masteredOne: 'Maîtrisé', locked: 'Verrouillé',
      prereq: 'Prérequis', learn: 'Leçon', examples: 'Exemples', practice: 'Exercices', quiz: 'Test de maîtrise', cards: 'Cartes', memo: 'Mémo', docs: 'Documents PDF',
      why: 'Pourquoi c\'est utile', objectives: 'Ce que tu vas savoir faire',
      step: 'Étape', of: 'sur', prev: 'Précédent', next: 'Suivant', key: 'À retenir', think: 'Réfléchis', showAnswer: 'Voir la réponse',
      stepCheck: 'Question de contrôle : réponds juste pour passer à l\'étape suivante.', stepRetry: 'Relis l\'étape ci-dessus, puis réponds à cette nouvelle question.',
      lessonDone: 'Leçon terminée ! Les exemples sont ouverts.',
      showStep: 'Étape suivante', explainFirst: 'Avant de cliquer : essaie de deviner l\'étape suivante.', answer: 'Réponse', reset: 'Recommencer',
      examplesDone: 'Tous les exemples sont vus. Les exercices sont ouverts.', examplesTodo: 'Déroule tous les exemples jusqu\'à la réponse pour ouvrir les exercices.',
      hint: 'Indice', moreHint: 'Un autre indice', gotIt: 'J\'ai trouvé la même réponse', notYet: 'Je me suis trompé', tryPaper: 'Fais chaque exercice sur ton cahier, puis compare. Sois honnête : c\'est toi qui gagnes.',
      levelLocked: 'Réussis d\'abord tous les exercices du niveau précédent.', practiceDone: 'Tous les exercices sont réussis. Le test de maîtrise est ouvert !',
      practiceRetry: 'Regarde bien la correction, ferme-la, puis refais l\'exercice sur ton cahier.',
      question: 'Question', correct: 'C\'est juste !', wrong: 'Ce n\'est pas juste.', rightWas: 'La bonne réponse :',
      howSure: 'Tu étais sûr de toi ?', sure: 'Sûr', unsure: 'Pas sûr', guess: 'J\'ai deviné', result: 'Ton score',
      redo: 'Refaire le test', toReview: 'Les questions ratées sont ajoutées à ta révision.', bestScore: 'Meilleur score',
      quizIntro: `10 questions tirées au hasard. Il faut ${PASS} % (8/10) pour maîtriser le chapitre et ouvrir le suivant.`,
      quizFailHelp: 'Avant de réessayer : lis le mémo, refais les exercices ratés et ta révision du jour.',
      flip: 'Clique pour retourner', front: 'Question', back: 'Réponse', knew: 'Je savais', didnt: 'Je ne savais pas',
      addCards: 'Ajouter ces cartes à ma révision', cardsAdded: 'Cartes dans ta révision', box: 'Boîte',
      summary: 'L\'essentiel', mistakes: 'Erreurs fréquentes', print: 'Imprimer',
      docsIntro: 'Les documents du site alloschool, dans l\'ordre conseillé : résumé, cours, exercices corrigés, séries, puis devoirs.',
      types: { summary: 'Résumés du cours', course: 'Cours complets', solved: 'Exercices corrigés', series: 'Séries d\'exercices (et corrections)', unsolved: 'Exercices non corrigés (pour s\'entraîner)', test: 'Devoirs', other: 'Autres', qcm: 'QCM' },
      noDocs: 'Aucun PDF trouvé pour cette partie.', videos: 'Vidéos (en arabe)', videosNote: 'Les vidéos s\'ouvrent sur YouTube : il faut Internet.',
      prereqTitle: 'Ce qu\'il faut savoir avant de commencer',
      prereqIntro: 'Pour comprendre ce chapitre, tu as besoin de ces notions. Un petit test vérifie que tu les maîtrises. Une notion est validée quand toutes ses questions sont justes.',
      prereqStart: 'Commencer le test des prérequis', prereqRetry: 'Refaire le test des notions à revoir',
      prereqOk: 'Notion validée', prereqKo: 'À revoir', prereqFrom: 'Revoir dans le chapitre', prereqCollege: 'Notion du collège',
      prereqAllOk: 'Tous les prérequis sont validés. La leçon est ouverte !', prereqSomeKo: 'Lis le rappel de chaque notion à revoir, puis refais le test.',
      reminder: 'Rappel', testOut: 'Tu connais déjà ce chapitre ? Passe directement le test de maîtrise.', testOutBtn: 'Passer le test de maîtrise',
      lockedTitle: 'Cette partie est verrouillée', lockedNeed: 'Termine d\'abord :', goThere: 'Y aller',
      chapterLocked: 'Ce chapitre s\'ouvrira quand tu maîtriseras le chapitre précédent :',
      reviewTitle: 'Révision du jour', reviewIntro: 'Répéter un peu chaque jour est la meilleure façon de ne pas oublier. Chaque carte revient de moins en moins souvent quand tu la sais.',
      nothingDue: 'Rien à réviser aujourd\'hui. Fais un quiz mélangé.', remaining: 'restantes', reviewDone: 'Révision terminée !',
      mixedTitle: 'Quiz mélangé', mixedIntro: 'Des questions des chapitres que tu as commencés, mélangées. C\'est plus difficile, mais on retient beaucoup mieux.',
      mixedNeed: 'Commence au moins un chapitre pour débloquer le quiz mélangé.', start: 'Commencer',
      planTitle: 'Planning de l\'année', planIntro: 'Un chapitre après l\'autre, dans l\'ordre du programme. La semaine actuelle est encadrée.',
      startDate: 'Date de début', routine: 'Une semaine type (25 minutes par jour)', thisWeek: 'Cette semaine',
      revWeek: 'Révision et devoir surveillé', days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
      routineRows: ['Révision du jour (10 min) + prérequis ou début de la leçon', 'Leçon : étapes et questions de contrôle', 'Exemples guidés + exercices ★', 'Exercices ★★ et ★★★', 'Test de maîtrise + révision du jour', 'Une série d\'exercices PDF ou un devoir, sur le cahier', 'Repos, ou 10 min de révision'],
      planLate: (n, w) => `${n}, selon le planning, tu devrais être au chapitre « ${w} ». Avance un peu chaque jour pour rattraper.`,
      testsTitle: 'Devoirs et olympiades', testsIntro: 'Des devoirs surveillés des années passées. Fais-les en temps réel (1 h ou 2 h), sans regarder la correction, puis corrige-toi.',
      testMethod: 'Méthode pour un devoir', testSteps: ['Lis tout le sujet (5 min). Commence par l\'exercice le plus facile.', 'Écris chaque étape, même simple.', 'Garde 10 minutes pour te relire.', 'Après : corrige avec une autre couleur et note tes erreurs dans ton cahier.'],
      howtoTitle: 'Bien apprendre', exportP: 'Sauvegarder la progression', importP: 'Charger une sauvegarde', resetP: 'Tout effacer',
      confirmReset: 'Effacer toute la progression ?', imported: 'Progression chargée', saved: 'Fichier enregistré', chapters: 'chapitres',
      howto: [
        ['🔒 Avancer par maîtrise', 'Chaque partie s\'ouvre seulement quand la précédente est réussie : prérequis, leçon, exemples, exercices, test. Un chapitre maîtrisé ouvre le suivant.'],
        ['🧠 Se tester plutôt que relire', 'Relire donne l\'impression de savoir. Se tester oblige le cerveau à retrouver l\'information : c\'est ce qui la fixe.'],
        ['📅 Répéter dans le temps', 'La page Révision te redonne chaque carte juste avant que tu l\'oublies : 1 jour, puis 2, 4, 8, 16 jours.'],
        ['🔀 Mélanger les chapitres', 'Le quiz mélangé t\'oblige à reconnaître quelle méthode utiliser, comme dans un devoir.'],
        ['👣 Exemples guidés, puis seul', 'Regarde un exemple étape par étape en devinant chaque étape. Ensuite, fais des exercices de plus en plus difficiles.'],
        ['⏱️ Sessions courtes', '25 minutes de travail concentré, sans téléphone, puis 5 minutes de pause. Chaque jour.']
      ],
      parentNote: 'Pour les parents : la page « Mon bilan » montre son travail et ses résultats. Demandez-lui chaque soir d\'expliquer une notion du jour avec ses mots.',
      progTitle: n => `Le bilan de ${n}`, progOverall: 'Progression du programme', progAcc7: 'Réponses justes (7 derniers jours)', progActive: 'Jours de travail (14 derniers jours)',
      progAnswers: 'réponses', progChapter: 'Chapitre', progStage: 'Étape', progBest: 'Meilleur test', progTries: 'Essais', progLast: 'Dernier score',
      progWeak: 'Points faibles à travailler', progNoWeak: 'Aucun point faible détecté pour l\'instant.', progDays: 'Activité des 14 derniers jours',
      progTrendUp: n => `${n} progresse : ses réponses sont plus justes que la semaine dernière.`, progTrendDown: n => `Attention : ${n} a moins de bonnes réponses que la semaine dernière.`,
      weakPrereq: 'Prérequis à revoir', weakBox: 'questions souvent ratées', stageNames: { prereq: 'Prérequis', learn: 'Leçon', examples: 'Exemples', practice: 'Exercices', quiz: 'Test', done: 'Maîtrisé' },
      coachName: 'Ton coach',
      pdfex: 'Exercices PDF', pdfProgress: (d, n) => `${d} exercices résolus sur ${n}`,
      lvl: { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' }, lvlEstimated: 'Niveau estimé d\'après le type de document.',
      stDone: 'Résolu seul', stHelp: 'Résolu avec de l\'aide', stStuck: 'Je bloque', openPdf: 'Ouvrir l\'exercice', solution: 'Correction', solAfter: 'Ouvre la correction seulement après avoir fini sur ton cahier.',
      helpTitle: 'Tu bloques ? C\'est normal, voici quoi faire', helpTeacher: 'Montre ton cahier à ton professeur et pose-lui ta question. Les professeurs aiment les élèves qui demandent.',
      helpLesson: 'Relis le mémo et les exemples du chapitre.', helpWeb: 'Cherche toi-même sur Internet :',
      helpAlways: 'Si un exercice te bloque : relis la leçon, demande à ton professeur, et cherche des explications sur Internet (Google, YouTube). Chercher par soi-même est une vraie compétence.',
      pdfIntro: n => `${n}, voici tous les exercices du chapitre sur alloschool. Fais chacun sur ton cahier. Le chapitre suivant s'ouvre quand tous sont résolus, seul ou avec l'aide de ton professeur.`,
      examNeedS1: 'S\'ouvre quand tous les chapitres du semestre 1 sont terminés.', examNeedS2: 'S\'ouvre quand tous les chapitres du semestre 2 sont terminés.',
      examRoleS1: 'Obligatoire : il faut résoudre tous ces devoirs pour ouvrir le semestre 2.', examRoleS2: 'Obligatoire pour terminer l\'année.', examRoleOl: 'Bonus pour aller plus loin : ces sujets sont difficiles.',
      examLock: (n, k) => `${n}, le semestre 2 s'ouvre quand tous les devoirs du semestre 1 sont résolus. Il en reste ${k}.`
    },
    ar: {
      brand: 'رياضيات الجذع المشترك', home: 'الرئيسية', review: 'المراجعة', mixed: 'اختبار مختلط', plan: 'البرنامج الزمني', tests: 'الفروض',
      progress: 'حصيلتي', lang: 'Français', streak: 'أيام',
      hello: n => `مرحبا يا ${n}! هل أنت مستعد لـ 20 دقيقة من الرياضيات؟`,
      continue: 'تابع', nextUp: 'خطوتك التالية', cardsDue: 'بطاقات للمراجعة', mastered: 'دروس متقنة', xp: 'نقطة',
      sem1: 'الدورة الأولى', sem2: 'الدورة الثانية', weeks: 'أسابيع', notStarted: 'للبدء', inProgress: 'قيد التعلم', masteredOne: 'متقن', locked: 'مقفل',
      prereq: 'المكتسبات القبلية', learn: 'الدرس', examples: 'أمثلة', practice: 'تمارين', quiz: 'اختبار الإتقان', cards: 'بطاقات', memo: 'ملخص', docs: 'ملفات PDF',
      why: 'لماذا هذا مفيد', objectives: 'ما ستتعلم القيام به',
      step: 'المرحلة', of: 'من', prev: 'السابق', next: 'التالي', key: 'للحفظ', think: 'فكر', showAnswer: 'أظهر الجواب',
      stepCheck: 'سؤال المراقبة: أجب إجابة صحيحة للانتقال إلى المرحلة التالية.', stepRetry: 'أعد قراءة المرحلة أعلاه، ثم أجب عن هذا السؤال الجديد.',
      lessonDone: 'انتهى الدرس! الأمثلة مفتوحة الآن.',
      showStep: 'المرحلة التالية', explainFirst: 'قبل الضغط: حاول أن تتوقع المرحلة التالية.', answer: 'الجواب', reset: 'إعادة',
      examplesDone: 'شاهدت كل الأمثلة. التمارين مفتوحة الآن.', examplesTodo: 'تابع كل مثال حتى الجواب لفتح التمارين.',
      hint: 'مساعدة', moreHint: 'مساعدة أخرى', gotIt: 'وجدت نفس الجواب', notYet: 'أخطأت', tryPaper: 'أنجز كل تمرين في دفترك، ثم قارن. كن صادقا: أنت الرابح.',
      levelLocked: 'انجح أولا في كل تمارين المستوى السابق.', practiceDone: 'نجحت في كل التمارين. اختبار الإتقان مفتوح!',
      practiceRetry: 'اقرأ التصحيح جيدا، ثم أغلقه، وأعد التمرين في دفترك.',
      question: 'السؤال', correct: 'جواب صحيح!', wrong: 'الجواب غير صحيح.', rightWas: 'الجواب الصحيح:',
      howSure: 'هل كنت متأكدا؟', sure: 'متأكد', unsure: 'غير متأكد', guess: 'خمنت', result: 'نتيجتك',
      redo: 'إعادة الاختبار', toReview: 'أضيفت الأسئلة الخاطئة إلى مراجعتك.', bestScore: 'أفضل نتيجة',
      quizIntro: `10 أسئلة مختارة عشوائيا. يلزم ${PASS}% (8/10) لإتقان الدرس وفتح الدرس الموالي.`,
      quizFailHelp: 'قبل إعادة المحاولة: اقرأ الملخص، وأعد التمارين الخاطئة ومراجعة اليوم.',
      flip: 'اضغط لقلب البطاقة', front: 'السؤال', back: 'الجواب', knew: 'كنت أعرف', didnt: 'لم أكن أعرف',
      addCards: 'أضف هذه البطاقات إلى مراجعتي', cardsAdded: 'البطاقات في مراجعتك', box: 'العلبة',
      summary: 'الأساسي', mistakes: 'أخطاء شائعة', print: 'طباعة',
      docsIntro: 'ملفات موقع alloschool حسب الترتيب المقترح: الملخص، الدرس، التمارين المحلولة، السلاسل، ثم الفروض.',
      types: { summary: 'ملخصات الدرس', course: 'الدروس الكاملة', solved: 'تمارين محلولة', series: 'سلاسل التمارين (والتصحيح)', unsolved: 'تمارين غير محلولة (للتدرب)', test: 'فروض', other: 'أخرى', qcm: 'QCM' },
      noDocs: 'لا توجد ملفات PDF لهذا الجزء.', videos: 'فيديوهات', videosNote: 'تُفتح الفيديوهات على YouTube: يلزم الاتصال بالإنترنت.',
      prereqTitle: 'ما يجب معرفته قبل البدء',
      prereqIntro: 'لفهم هذا الدرس، تحتاج إلى هذه المفاهيم. اختبار قصير يتحقق من أنك تتقنها. يُقبل المفهوم عندما تكون كل أسئلته صحيحة.',
      prereqStart: 'ابدأ اختبار المكتسبات القبلية', prereqRetry: 'أعد اختبار المفاهيم التي يجب مراجعتها',
      prereqOk: 'مفهوم مكتسب', prereqKo: 'للمراجعة', prereqFrom: 'راجعه في درس', prereqCollege: 'مفهوم من الإعدادي',
      prereqAllOk: 'كل المكتسبات القبلية مقبولة. الدرس مفتوح!', prereqSomeKo: 'اقرأ التذكير لكل مفهوم يجب مراجعته، ثم أعد الاختبار.',
      reminder: 'تذكير', testOut: 'هل تعرف هذا الدرس من قبل؟ اجتز اختبار الإتقان مباشرة.', testOutBtn: 'اجتز اختبار الإتقان',
      lockedTitle: 'هذا الجزء مقفل', lockedNeed: 'أنهِ أولا:', goThere: 'اذهب إليه',
      chapterLocked: 'سيُفتح هذا الدرس عندما تتقن الدرس السابق:',
      reviewTitle: 'مراجعة اليوم', reviewIntro: 'التكرار القليل كل يوم هو أفضل طريقة لعدم النسيان. كل بطاقة تعود بشكل أقل كلما عرفتها.',
      nothingDue: 'لا شيء للمراجعة اليوم. أنجز اختبارا مختلطا.', remaining: 'متبقية', reviewDone: 'انتهت المراجعة!',
      mixedTitle: 'اختبار مختلط', mixedIntro: 'أسئلة من الدروس التي بدأتها، مختلطة. إنه أصعب، لكننا نتذكر أفضل بكثير.',
      mixedNeed: 'ابدأ درسا واحدا على الأقل لفتح الاختبار المختلط.', start: 'ابدأ',
      planTitle: 'البرنامج الزمني للسنة', planIntro: 'درس بعد درس، حسب ترتيب المقرر. الأسبوع الحالي محاط بإطار.',
      startDate: 'تاريخ البداية', routine: 'أسبوع نموذجي (25 دقيقة في اليوم)', thisWeek: 'هذا الأسبوع',
      revWeek: 'مراجعة وفرض محروس', days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
      routineRows: ['مراجعة اليوم (10 د) + المكتسبات القبلية أو بداية الدرس', 'الدرس: المراحل وأسئلة المراقبة', 'الأمثلة الموجهة + تمارين ★', 'تمارين ★★ و ★★★', 'اختبار الإتقان + مراجعة اليوم', 'سلسلة تمارين PDF أو فرض، في الدفتر', 'راحة، أو 10 دقائق من المراجعة'],
      planLate: (n, w) => `يا ${n}، حسب البرنامج الزمني، يجب أن تكون في درس «${w}». تقدم قليلا كل يوم لتدارك التأخر.`,
      testsTitle: 'الفروض والأولمبياد', testsIntro: 'فروض محروسة من السنوات الماضية. أنجزها في الوقت الحقيقي (ساعة أو ساعتان)، دون النظر إلى التصحيح، ثم صحح.',
      testMethod: 'طريقة إنجاز فرض', testSteps: ['اقرأ الموضوع كله (5 دقائق). ابدأ بأسهل تمرين.', 'اكتب كل مرحلة، حتى البسيطة.', 'احتفظ بـ 10 دقائق للمراجعة.', 'بعد ذلك: صحح بلون آخر واكتب أخطاءك في دفترك.'],
      howtoTitle: 'كيف أتعلم', exportP: 'حفظ التقدم', importP: 'تحميل نسخة محفوظة', resetP: 'مسح كل شيء',
      confirmReset: 'هل تريد مسح كل التقدم؟', imported: 'تم تحميل التقدم', saved: 'تم حفظ الملف', chapters: 'دروس',
      howto: [
        ['🔒 التقدم بالإتقان', 'كل جزء يُفتح فقط عندما تنجح في الجزء السابق: المكتسبات القبلية، الدرس، الأمثلة، التمارين، الاختبار. الدرس المتقن يفتح الدرس الموالي.'],
        ['🧠 اختبر نفسك بدل إعادة القراءة', 'إعادة القراءة تعطي إحساسا بالمعرفة. اختبار النفس يجبر الدماغ على استرجاع المعلومة: وهذا ما يثبتها.'],
        ['📅 التكرار عبر الزمن', 'صفحة المراجعة تعيد لك كل بطاقة قبل أن تنساها بقليل: بعد يوم، ثم 2، 4، 8، 16 يوما.'],
        ['🔀 خلط الدروس', 'الاختبار المختلط يجبرك على معرفة الطريقة التي يجب استعمالها، كما في الفرض.'],
        ['👣 أمثلة موجهة، ثم وحدك', 'شاهد مثالا مرحلة بمرحلة وحاول توقع كل مرحلة. بعد ذلك، أنجز تمارين تزداد صعوبة.'],
        ['⏱️ حصص قصيرة', '25 دقيقة من العمل المركز، بدون هاتف، ثم 5 دقائق راحة. كل يوم.']
      ],
      parentNote: 'للآباء: صفحة «حصيلتي» تعرض عمله ونتائجه. اطلبوا منه كل مساء أن يشرح فكرة من اليوم بكلماته.',
      progTitle: n => `حصيلة ${n}`, progOverall: 'التقدم في المقرر', progAcc7: 'الأجوبة الصحيحة (آخر 7 أيام)', progActive: 'أيام العمل (آخر 14 يوما)',
      progAnswers: 'جواب', progChapter: 'الدرس', progStage: 'المرحلة', progBest: 'أفضل اختبار', progTries: 'المحاولات', progLast: 'آخر نتيجة',
      progWeak: 'نقط ضعف يجب العمل عليها', progNoWeak: 'لا توجد نقط ضعف حاليا.', progDays: 'النشاط في آخر 14 يوما',
      progTrendUp: n => `${n} يتقدم: أجوبته أصح من الأسبوع الماضي.`, progTrendDown: n => `انتباه: أجوبة ${n} الصحيحة أقل من الأسبوع الماضي.`,
      weakPrereq: 'مكتسبات قبلية للمراجعة', weakBox: 'أسئلة يخطئ فيها كثيرا', stageNames: { prereq: 'المكتسبات', learn: 'الدرس', examples: 'الأمثلة', practice: 'التمارين', quiz: 'الاختبار', done: 'متقن' },
      coachName: 'مدربك',
      pdfex: 'تمارين PDF', pdfProgress: (d, n) => `${d} تمارين محلولة من ${n}`,
      lvl: { 1: 'سهل', 2: 'متوسط', 3: 'صعب' }, lvlEstimated: 'مستوى تقديري حسب نوع الوثيقة.',
      stDone: 'حللته وحدي', stHelp: 'حللته بمساعدة', stStuck: 'أنا عالق', openPdf: 'افتح التمرين', solution: 'التصحيح', solAfter: 'افتح التصحيح فقط بعد أن تنهي التمرين في دفترك.',
      helpTitle: 'أنت عالق؟ هذا عادي، إليك ما تفعله', helpTeacher: 'أرِ دفترك لأستاذك واطرح عليه سؤالك. الأساتذة يحبون التلاميذ الذين يسألون.',
      helpLesson: 'أعد قراءة الملخص وأمثلة الدرس.', helpWeb: 'ابحث بنفسك في الإنترنت:',
      helpAlways: 'إذا كان تمرين صعبا عليك: أعد قراءة الدرس، واسأل أستاذك، وابحث عن شروح في الإنترنت (Google، YouTube). البحث الذاتي مهارة حقيقية.',
      pdfIntro: n => `يا ${n}، هذه كل تمارين الدرس في موقع alloschool. أنجز كل تمرين في دفترك. يُفتح الدرس الموالي عندما تحل كل التمارين، وحدك أو بمساعدة أستاذك.`,
      examNeedS1: 'يُفتح عندما تنهي كل دروس الدورة الأولى.', examNeedS2: 'يُفتح عندما تنهي كل دروس الدورة الثانية.',
      examRoleS1: 'إجباري: يجب حل كل هذه الفروض لفتح الدورة الثانية.', examRoleS2: 'إجباري لإنهاء السنة.', examRoleOl: 'إضافي للتعمق: هذه المواضيع صعبة.',
      examLock: (n, k) => `يا ${n}، تُفتح الدورة الثانية عندما تحل كل فروض الدورة الأولى. بقي ${k}.`
    }
  };

  /* Coach messages: praise when he does well, a firm call to order when he does not. {n} = his name. */
  const COACH = {
    fr: {
      praise: ['Bravo {n} ! Continue comme ça.', 'Excellent travail, {n} !', 'Très bien {n}, tu progresses vraiment.', '{n}, tu as bien compris. Je suis fier de toi !', 'Super {n} ! Ton travail paie.'],
      small: ['Bien, {n} !', 'Juste !', 'Oui, {n} !', 'Parfait.'],
      summon: ['{n}, ce n\'est pas suffisant. Relis calmement, puis recommence.', 'Attention {n} ! Tu vas trop vite. Lis l\'explication avant de continuer.', '{n}, je sais que tu peux faire mieux. Concentre-toi.', 'Non {n}. Prends ton cahier et refais le calcul étape par étape.'],
      streak5: '5 bonnes réponses de suite, {n} ! Tu es en forme.',
      inactive: '{n} ! Cela fait {d} jours que tu n\'as pas travaillé les maths. Ce n\'est pas acceptable : viens faire 20 minutes maintenant.',
      pile: '{n}, tu as {k} cartes en retard. Fais ta révision avant d\'avancer.',
      lowAcc: '{n}, seulement {p} % de tes dernières réponses sont justes. Ralentis, relis les leçons et lis chaque explication.',
      streakDays: '{d} jours de travail de suite, {n} ! La régularité, c\'est la clé. Bravo.',
      repeatedFail: '{n}, c\'est ton {k}e échec à ce test. Stop : retourne au mémo et aux exercices avant de réessayer.',
      mastered: 'Test réussi, {n} ! Je suis fier de toi. Dernière étape : les exercices PDF du chapitre.',
      chapterDone: 'Tous les exercices sont résolus, {n} ! Le chapitre est terminé et le suivant est ouvert. Bravo !',
      helpPraise: 'Bien {n} ! Demander de l\'aide à son professeur, c\'est intelligent.',
      stuck: '{n}, ne reste pas bloqué : relis la leçon, demande à ton professeur demain, et cherche sur Internet.',
      failed: '{n}, il faut {p} % et tu as {s} %. Ce n\'est pas encore la maîtrise. Travaille tes erreurs et reviens.',
      welcome: 'Bienvenue {n} ! On avance pas à pas : chaque partie s\'ouvre quand tu as réussi la précédente.',
      today: 'Tu as déjà travaillé aujourd\'hui, {n}. Bien joué !'
    },
    ar: {
      praise: ['أحسنت يا {n}! استمر هكذا.', 'عمل ممتاز يا {n}!', 'جيد جدا يا {n}، أنت تتقدم حقا.', 'يا {n}، لقد فهمت جيدا. أنا فخور بك!', 'رائع يا {n}! عملك يؤتي ثماره.'],
      small: ['جيد يا {n}!', 'صحيح!', 'نعم يا {n}!', 'ممتاز.'],
      summon: ['يا {n}، هذا غير كاف. اقرأ بهدوء، ثم أعد المحاولة.', 'انتبه يا {n}! أنت تسرع كثيرا. اقرأ الشرح قبل أن تتابع.', 'يا {n}، أعرف أنك تستطيع أن تفعل أفضل. ركز.', 'لا يا {n}. خذ دفترك وأعد الحساب مرحلة بمرحلة.'],
      streak5: '5 أجوبة صحيحة متتالية يا {n}! أنت في أحسن حال.',
      inactive: 'يا {n}! مرت {d} أيام دون أن تشتغل في الرياضيات. هذا غير مقبول: تعال واشتغل 20 دقيقة الآن.',
      pile: 'يا {n}، لديك {k} بطاقة متأخرة. أنجز مراجعتك قبل أن تتقدم.',
      lowAcc: 'يا {n}، {p}% فقط من أجوبتك الأخيرة صحيحة. تمهل، وأعد قراءة الدروس، واقرأ كل شرح.',
      streakDays: '{d} أيام عمل متتالية يا {n}! الانتظام هو المفتاح. أحسنت.',
      repeatedFail: 'يا {n}، هذا فشلك رقم {k} في هذا الاختبار. توقف: ارجع إلى الملخص والتمارين قبل إعادة المحاولة.',
      mastered: 'نجحت في الاختبار يا {n}! أنا فخور بك. المرحلة الأخيرة: تمارين PDF الخاصة بالدرس.',
      chapterDone: 'حللت كل التمارين يا {n}! انتهى الدرس وفُتح الدرس الموالي. أحسنت!',
      helpPraise: 'جيد يا {n}! طلب المساعدة من الأستاذ تصرف ذكي.',
      stuck: 'يا {n}، لا تبق عالقا: أعد قراءة الدرس، واسأل أستاذك غدا، وابحث في الإنترنت.',
      failed: 'يا {n}، يلزم {p}% وحصلت على {s}%. هذا ليس إتقانا بعد. اشتغل على أخطائك ثم عد.',
      welcome: 'مرحبا يا {n}! نتقدم خطوة بخطوة: كل جزء يُفتح عندما تنجح في الجزء السابق.',
      today: 'لقد اشتغلت اليوم يا {n}. أحسنت!'
    }
  };

  /* ---------- State (localStorage, with safe fallback) ---------- */
  const KEY = 'tc-maths-v1';
  const blank = () => ({ lang: 'ar', xp: 0, days: [], ch: {}, srs: {}, docs: {}, log: [], planStart: '2026-09-14' });
  let S = blank();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* private mode */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function chState(id) {
    const s = (S.ch[id] = S.ch[id] || {});
    if (!s.prereq) s.prereq = { passed: false, concepts: {} };
    if (s.lessonStep === undefined) s.lessonStep = 0;
    if (s.lessonDone && byId[id]) s.lessonStep = Math.max(s.lessonStep, L(byId[id]).lesson.length); // old saves
    if (!s.examples) s.examples = {};
    if (!s.practice) s.practice = {};
    if (!s.attempts) s.attempts = [];
    if (s.best === undefined) s.best = null;
    if (!s.fails) s.fails = 0;
    return s;
  }
  function addXP(n) {
    S.xp += n;
    const d = iso(today());
    if (!S.days.includes(d)) S.days.push(d);
    save(); renderTop();
  }
  // Every graded answer is logged: this is the continuous evaluation.
  function logAnswer(cid, kind, ok) {
    S.log.push({ d: iso(today()), c: cid, k: kind, ok: ok ? 1 : 0 });
    if (S.log.length > 4000) S.log = S.log.slice(-4000);
    save();
  }
  function streak() {
    const set = new Set(S.days); let n = 0; const d = today();
    if (!set.has(iso(d))) d.setDate(d.getDate() - 1);
    while (set.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function daysSinceActive() {
    if (!S.days.length) return null;
    const last = new Date(S.days.slice().sort().pop() + 'T00:00:00');
    return Math.round((today() - last) / 86400000);
  }

  /* ---------- Spaced repetition (Leitner, 5 boxes) ---------- */
  const INTERVALS = [0, 1, 2, 4, 8, 16];
  function srsAdd(id) { if (!S.srs[id]) S.srs[id] = { box: 1, due: iso(today()) }; else { S.srs[id].box = 1; S.srs[id].due = iso(today()); } }
  function srsAnswer(id, ok) {
    const it = S.srs[id] || { box: 1 };
    it.box = ok ? Math.min(5, it.box + 1) : 1;
    const d = today(); d.setDate(d.getDate() + (ok ? INTERVALS[it.box] : 1));
    it.due = iso(d); S.srs[id] = it; save();
  }
  const dueIds = () => Object.keys(S.srs).filter(id => S.srs[id].due <= iso(today()) && srsItem(id));
  function srsItem(id) {
    const [cid, kind, i] = id.split(':'); const c = byId[cid]; if (!c) return null;
    const l = L(c); const arr = kind === 'card' ? l.cards : kind === 'more' ? l.quizMore : l.quiz;
    return arr && arr[+i] ? { cid, kind, i: +i, data: arr[+i], chapter: c } : null;
  }

  /* ---------- Helpers ---------- */
  const t = k => (T[S.lang] || T.fr)[k];
  const L = c => c[S.lang] || c.fr;
  const name = () => NAME[S.lang] || NAME.fr;
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function coachText(key, vars) {
    const bank = (COACH[S.lang] || COACH.fr)[key];
    let s = Array.isArray(bank) ? pick(bank) : bank;
    vars = Object.assign({ n: name() }, vars || {});
    return s.replace(/\{(\w)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
  }
  const coachBox = (key, mood, vars) => `<div class="coach ${mood}"><div class="coach-face">${mood === 'bad' ? '🧑‍🏫' : mood === 'good' ? '🌟' : '🧑‍🏫'}</div><div><div class="coach-name">${t('coachName')}</div>${esc(coachText(key, vars))}</div></div>`;
  function math(el) {
    if (window.renderMathInElement) renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false
    });
  }
  function toast(msg, mood) {
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'toast ' + (mood || ''); d.textContent = msg; document.body.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  }

  /* ---------- Mastery logic ---------- */
  // isMastered = mastery test passed. chapterComplete = test passed AND every PDF exercise of the chapter solved.
  const isMastered = c => { const s = S.ch[c.id]; return !!(s && s.best !== null && s.best >= PASS); };
  const exercises = sec => (D.sections[sec] && D.sections[sec].exercises) || [];
  const pdfStatus = id => (S.pdf = S.pdf || {})[id];
  const exSolved = e => ['done', 'help'].includes(pdfStatus(e.id));
  const sectionSolved = sec => exercises(sec).every(exSolved);
  const chapterComplete = c => isMastered(c) && sectionSolved(c.section);
  const firstS2 = () => CH.find(c => c.semester === 2);
  function chapterOpen(c) {
    const i = CH.indexOf(c); if (i <= 0) return true;
    if (!chapterComplete(CH[i - 1])) return false;
    if (c === firstS2() && S1_EXAMS >= 0 && !sectionSolved(S1_EXAMS)) return false;
    return true;
  }
  const examsBlockS2 = c => c === firstS2() && chapterComplete(CH[CH.indexOf(c) - 1]) && S1_EXAMS >= 0 && !sectionSolved(S1_EXAMS);
  function stageDone(c, stage) {
    if (stage === 'pdfex') return sectionSolved(c.section);
    if (isMastered(c)) return true;
    const s = chState(c.id), l = L(c);
    switch (stage) {
      case 'prereq': return s.prereq.passed || !(l.prereqs && l.prereqs.length);
      case 'learn': return s.lessonStep >= l.lesson.length;
      case 'examples': return l.examples.every((e, k) => s.examples[k]);
      case 'practice': return l.practice.every((p, k) => s.practice[k] === true);
      case 'quiz': return false;
    }
    return false;
  }
  const firstOpenStage = c => STAGES.find(st => !stageDone(c, st)) || 'quiz';
  function stageOpen(c, stage) {
    if (!chapterOpen(c)) return false;
    if (isMastered(c)) return true;
    if (stage === 'pdfex') return isMastered(c);
    const i = STAGES.indexOf(stage);
    return STAGES.slice(0, i).every(st => stageDone(c, st));
  }
  function status(c) {
    if (chapterComplete(c)) return 'mastered';
    if (!chapterOpen(c)) return 'locked';
    const s = S.ch[c.id];
    if (s && (s.prereq && Object.keys(s.prereq.concepts || {}).length || s.lessonStep > 0 || s.attempts && s.attempts.length)) return 'progress';
    return 'new';
  }
  function percent(c) {
    if (chapterComplete(c)) return 100;
    const done = STAGES.filter(st => stageDone(c, st)).length;
    return Math.round(100 * done / STAGES.length);
  }
  const ring = p => `<div class="ring" style="--p:${p}"><span>${p}%</span></div>`;
  function statusBadge(c) {
    const st = status(c);
    const cls = { mastered: 'good', progress: 'warn', locked: 'lock', new: '' }[st];
    const lab = { mastered: t('masteredOne'), progress: t('inProgress'), locked: '🔒 ' + t('locked'), new: t('notStarted') }[st];
    return `<span class="badge ${cls}">${lab}</span>`;
  }
  const currentChapter = () => CH.find(c => !chapterComplete(c)) || CH[CH.length - 1];

  /* ---------- One QCM, used everywhere ---------- */
  // Renders question + shuffled choices in el. cb(ok, conf) runs once he answers. Extra buttons go in opts.after(ok).
  function renderQcm(el, q, opts) {
    opts = opts || {};
    const order = shuffle(q.choices.map((ch, j) => j));
    if (/[?&]qa\b/.test(location.search)) document.documentElement.dataset.qa = q.answer; // automated tests only
    el.innerHTML = `<div class="qtext">${q.q}</div>
      <div class="choices">${order.map(j => `<button class="choice" data-j="${j}">${q.choices[j]}</button>`).join('')}</div><div class="fb"></div>`;
    math(el);
    let answered = false;
    el.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const j = +b.dataset.j, ok = j === q.answer;
      el.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.j === q.answer) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      const fb = el.querySelector('.fb');
      fb.innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}"><b>${ok ? t('correct') : t('wrong')}</b>
          ${ok ? '' : `<div>${t('rightWas')} ${q.choices[q.answer]}</div>`}<div style="margin-top:6px">${q.explain}</div></div>
        ${ok && opts.askConfidence ? `<div class="confidence small">${t('howSure')} <button data-c="sure">${t('sure')}</button> <button data-c="unsure">${t('unsure')}</button> <button data-c="guess">${t('guess')}</button></div>` : ''}
        <div class="after"></div>`;
      math(fb);
      let conf = null;
      fb.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { conf = x.dataset.c; fb.querySelectorAll('[data-c]').forEach(y => y.classList.toggle('on', y === x)); });
      if (opts.onAnswer) opts.onAnswer(ok, () => conf, fb.querySelector('.after'));
    });
  }

  // A series of QCM. items: [{cid, kind, i, data, chapter}]. opts: {header(), showChapter, onEnd(results), kind}
  function runQuiz(items, opts) {
    let n = 0, run = 0; const results = [];
    const draw = () => {
      if (n >= items.length) return opts.onEnd(results);
      const it = items[n], q = it.data;
      $app.innerHTML = opts.header() + `
        <div class="row small muted"><span>${t('question')} ${n + 1}/${items.length}</span><span class="spacer"></span>
          ${opts.showChapter ? `<span>${it.chapter.icon} ${esc(L(it.chapter).title)}</span>` : `<span class="level">${q.level ? stars(q.level) : ''}</span>`}</div>
        <div class="progress" style="margin:6px 0 14px"><div style="width:${100 * n / items.length}%"></div></div>
        <div class="card" id="qbox"></div>`;
      math($app);
      renderQcm(document.getElementById('qbox'), q, {
        askConfidence: true,
        onAnswer: (ok, getConf, after) => {
          logAnswer(it.cid, opts.kind || 'quiz', ok);
          if (ok) { addXP(5); run++; if (run === 5) toast(coachText('streak5'), 'good'); } else run = 0;
          after.innerHTML = `<div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn primary" id="nextq">${t('next')} →</button></div>`;
          document.getElementById('nextq').onclick = () => { results.push({ it, ok, conf: getConf() }); n++; draw(); scrollTo(0, 0); };
        }
      });
    };
    draw();
  }

  /* ---------- Top bar ---------- */
  function renderTop() {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('brand');
    document.getElementById('brand-name').textContent = t('brand');
    document.getElementById('lang-btn').textContent = t('lang');
    document.getElementById('xp-pill').textContent = `⭐ ${S.xp}`;
    document.getElementById('streak-pill').textContent = `🔥 ${streak()} ${t('streak')}`;
    const route = location.hash.split('/')[1] || '';
    const due = dueIds().length;
    const links = [['', 'home'], ['progress', 'progress'], ['review', 'review'], ['mixed', 'mixed'], ['plan', 'plan'], ['tests', 'tests'], ['howto', 'howtoTitle']];
    document.getElementById('topnav').innerHTML = links.map(([r, k]) =>
      `<a href="#/${r}" class="${route === r ? 'active' : ''}">${t(k)}${k === 'review' && due ? ` (${due})` : ''}</a>`).join('');
    document.getElementById('foot').innerHTML = `<button id="exp">${t('exportP')}</button>·<button id="imp">${t('importP')}</button>·<button id="rst">${t('resetP')}</button>
      · ${CH.length} ${t('chapters')} · alloschool.com`;
  }
  document.getElementById('lang-btn').onclick = () => { S.lang = S.lang === 'ar' ? 'fr' : 'ar'; save(); route(); };
  document.getElementById('foot').addEventListener('click', e => {
    if (e.target.id === 'exp') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
      a.download = `progression-maths-${iso(today())}.json`; a.click(); toast(t('saved'));
    } else if (e.target.id === 'imp') {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
      inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(txt => { try { S = Object.assign(blank(), JSON.parse(txt)); save(); route(); toast(t('imported')); } catch (err) { toast('JSON ?'); } }); };
      inp.click();
    } else if (e.target.id === 'rst') {
      if (confirm(t('confirmReset'))) { const lang = S.lang; S = blank(); S.lang = lang; save(); route(); }
    }
  });

  /* ---------- Home ---------- */
  function homeCoach() {
    const idle = daysSinceActive(), due = dueIds().length;
    const recent = S.log.slice(-20), acc = recent.length >= 10 ? Math.round(100 * recent.filter(r => r.ok).length / recent.length) : null;
    const cur = currentChapter(), cs = S.ch[cur.id];
    if (idle === null) return coachBox('welcome', 'info');
    if (idle >= 2) return coachBox('inactive', 'bad', { d: idle });
    if (cs && cs.fails >= 2) return coachBox('repeatedFail', 'bad', { k: cs.fails });
    if (acc !== null && acc < 50) return coachBox('lowAcc', 'bad', { p: acc });
    if (due >= 15) return coachBox('pile', 'bad', { k: due });
    if (streak() >= 3) return coachBox('streakDays', 'good', { d: streak() });
    if (idle === 0) return coachBox('today', 'good');
    return coachBox('praise', 'good');
  }
  function planChapterNow() {
    const start = new Date(S.planStart + 'T00:00:00'); const d = new Date(start); const now = today();
    for (const sem of [1, 2]) {
      for (const c of CH.filter(x => x.semester === sem)) { const end = new Date(d); end.setDate(end.getDate() + 7 * c.weeks); if (now >= d && now < end) return c; d.setTime(end.getTime()); }
      d.setDate(d.getDate() + 7);
    }
    return null;
  }
  function viewHome() {
    const cur = currentChapter(); const stage = firstOpenStage(cur); const due = dueIds().length;
    const masteredN = CH.filter(isMastered).length;
    const planned = planChapterNow();
    const late = planned && CH.indexOf(planned) > CH.indexOf(cur);
    const chapList = sem => CH.filter(c => c.semester === sem).map(c => {
      const open = chapterOpen(c);
      return `<a class="card chap-card ${open ? '' : 'is-locked'}" href="#/ch/${c.id}/${open ? firstOpenStage(c) : 'prereq'}">
        <div class="chap-icon">${open ? c.icon : '🔒'}</div>
        <div style="flex:1"><div class="chap-title">${esc(L(c).title)}</div>
          <div class="row small muted" style="margin-top:4px">${statusBadge(c)}<span>${c.weeks} ${t('weeks')}</span></div></div>
        ${ring(percent(c))}
      </a>`;
    }).join('');
    $app.innerHTML = `
      <h1>${esc(t('hello')(name()))}</h1>
      ${homeCoach()}
      ${late ? `<div class="coach bad"><div class="coach-face">📅</div><div>${esc(t('planLate')(name(), L(planned).title))}</div></div>` : ''}
      <div class="hero">
        <div class="card"><div class="stat-label">${t('nextUp')}</div>
          <div class="row" style="margin:6px 0 4px"><span style="font-size:26px">${cur.icon}</span><b>${esc(L(cur).title)}</b></div>
          <div class="small muted" style="margin-bottom:12px">${t('progStage')} : ${examsBlockS2(cur) ? t('tests') : t(stage)}</div>
          <a class="btn primary" href="${examsBlockS2(cur) ? '#/tests' : `#/ch/${cur.id}/${stage}`}">${t('continue')} →</a></div>
        <a class="card" href="#/review" style="text-decoration:none;color:inherit"><div class="stat">${due}</div><div class="stat-label">${t('cardsDue')}</div></a>
        <a class="card" href="#/progress" style="text-decoration:none;color:inherit"><div class="stat">${masteredN}/${CH.length}</div><div class="stat-label">${t('mastered')}</div></a>
        <div class="card"><div class="stat">${S.xp}</div><div class="stat-label">${t('xp')}</div></div>
      </div>
      <h2>${t('sem1')}</h2><div class="grid">${chapList(1)}</div>
      <h2>${t('sem2')}</h2><div class="grid">${chapList(2)}</div>`;
  }

  /* ---------- Chapter ---------- */
  function chapterHeader(c, tab) {
    const tabs = ['prereq', 'learn', 'examples', 'practice', 'quiz', 'pdfex', 'cards', 'memo', 'docs'];
    const i = CH.indexOf(c); const s = chState(c.id);
    return `<div class="row small"><a href="#/">← ${t('home')}</a><span class="spacer"></span>
        ${i > 0 ? `<a href="#/ch/${CH[i - 1].id}/memo">‹ ${CH[i - 1].icon}</a>` : ''}
        ${i < CH.length - 1 ? `<a href="#/ch/${CH[i + 1].id}/prereq">${chapterOpen(CH[i + 1]) ? CH[i + 1].icon : '🔒'} ›</a>` : ''}</div>
      <h1>${c.icon} ${esc(L(c).title)}</h1>
      <div class="row">${statusBadge(c)}${s.best !== null ? `<span class="badge">${t('bestScore')} : ${s.best}%</span>` : ''}</div>
      <nav class="tabs">${tabs.map((k, n) => {
        const staged = STAGES.includes(k); const open = !staged || stageOpen(c, k); const done = staged && stageDone(c, k);
        return `<a href="#/ch/${c.id}/${k}" class="${k === tab ? 'active' : ''} ${open ? '' : 'locked'}">${staged ? (done ? '✓ ' : open ? `${n + 1}. ` : '🔒 ') : ''}${t(k)}</a>`;
      }).join('')}</nav>`;
  }
  function lockedView(c, tab) {
    if (examsBlockS2(c)) {
      const left = exercises(S1_EXAMS).filter(e => !exSolved(e)).length;
      $app.innerHTML = chapterHeader(c, tab) + `<div class="card lock-card"><div class="lock-icon">🔒</div><h2>${t('lockedTitle')}</h2>
        <p>${t('examLock')(name(), left)}</p><a class="btn primary" href="#/tests">${t('tests')} →</a></div>`;
      return;
    }
    if (!chapterOpen(c)) {
      const prev = CH[CH.indexOf(c) - 1];
      $app.innerHTML = chapterHeader(c, tab) + `<div class="card lock-card"><div class="lock-icon">🔒</div><h2>${t('lockedTitle')}</h2>
        <p>${t('chapterLocked')} <b>${prev.icon} ${esc(L(prev).title)}</b></p>
        <a class="btn primary" href="#/ch/${prev.id}/${firstOpenStage(prev)}">${t('goThere')} →</a></div>`;
      return;
    }
    const need = firstOpenStage(c);
    $app.innerHTML = chapterHeader(c, tab) + `<div class="card lock-card"><div class="lock-icon">🔒</div><h2>${t('lockedTitle')}</h2>
      <p>${esc(name())}, ${t('lockedNeed')} <b>${t(need)}</b></p>
      <a class="btn primary" href="#/ch/${c.id}/${need}">${t('goThere')} →</a></div>`;
  }

  function viewPrereq(c) {
    const s = chState(c.id), l = L(c), pre = l.prereqs || [];
    const concepts = pre.map((p, k) => ({ p, k, ok: s.prereq.concepts[k] === true, tried: s.prereq.concepts[k] !== undefined }));
    const conceptCard = x => `<div class="card prereq ${x.ok ? 'ok' : x.tried ? 'ko' : ''}">
        <div class="row"><b>${x.ok ? '✅' : x.tried ? '⚠️' : '🧩'} ${x.p.concept}</b><span class="spacer"></span>
          ${x.ok ? `<span class="badge good">${t('prereqOk')}</span>` : x.tried ? `<span class="badge warn">${t('prereqKo')}</span>` : ''}</div>
        <div class="small muted">${x.p.from && byId[x.p.from] ? `${t('prereqFrom')} <a href="#/ch/${x.p.from}/memo">${byId[x.p.from].icon} ${esc(L(byId[x.p.from]).title)}</a>` : t('prereqCollege')}</div>
        ${x.tried && !x.ok ? `<div class="key" style="border-color:var(--accent)"><b>${t('reminder')} :</b> ${x.p.reminder}</div>` : `<details><summary class="small">${t('reminder')}</summary><div class="lesson-body">${x.p.reminder}</div></details>`}
      </div>`;
    const todo = concepts.filter(x => !x.ok);
    $app.innerHTML = chapterHeader(c, 'prereq') + `
      <div class="hook"><b>${t('why')}</b><br>${l.hook}</div>
      <div class="card" style="margin-top:14px"><h3>🎯 ${t('objectives')}</h3><ul>${l.objectives.map(o => `<li>${o}</li>`).join('')}</ul></div>
      <h2>🧰 ${t('prereqTitle')}</h2><p class="muted">${t('prereqIntro')}</p>
      <div class="stack">${concepts.map(conceptCard).join('')}</div>
      ${stageDone(c, 'prereq') ? `<div class="coach good" style="margin-top:14px"><div class="coach-face">🌟</div><div>${t('prereqAllOk')}</div></div>
          <div class="row" style="margin-top:12px"><a class="btn primary" href="#/ch/${c.id}/learn">${t('learn')} →</a></div>`
        : `${todo.some(x => x.tried) ? `<p class="muted">${t('prereqSomeKo')}</p>` : ''}
          <div class="row" style="margin-top:14px"><button class="btn primary" id="go">${todo.some(x => x.tried) ? t('prereqRetry') : t('prereqStart')}</button></div>`}
      ${!isMastered(c) ? `<div class="card testout"><span>${t('testOut')}</span><a class="btn" href="#/ch/${c.id}/testout">${t('testOutBtn')}</a></div>` : ''}`;
    math($app);
    const go = document.getElementById('go');
    if (!go) return;
    go.onclick = () => {
      // Two questions per concept still to validate (a different pair each time when possible).
      const items = [];
      todo.forEach(x => shuffle(x.p.questions).slice(0, 2).forEach(q => items.push({ cid: c.id, k: x.k, data: q, chapter: c })));
      runQuiz(items, {
        kind: 'prereq', header: () => chapterHeader(c, 'prereq') + `<h2>🧰 ${t('prereqTitle')}</h2>`,
        onEnd: res => {
          const byK = {};
          res.forEach(r => { byK[r.it.k] = (byK[r.it.k] !== false) && r.ok; });
          Object.entries(byK).forEach(([k, ok]) => { s.prereq.concepts[k] = ok; });
          s.prereq.passed = pre.every((p, k) => s.prereq.concepts[k] === true);
          save();
          const allOk = Object.values(byK).every(Boolean);
          toast(coachText(allOk ? 'praise' : 'summon'), allOk ? 'good' : 'bad');
          if (s.prereq.passed) addXP(20);
          viewPrereq(c); scrollTo(0, 0);
        }
      });
    };
  }

  function viewLearn(c) {
    const s = chState(c.id), l = L(c), lesson = l.lesson;
    let i = Math.min(s.lessonStep, lesson.length - 1);
    const draw = () => {
      const st = lesson[i]; const passed = i < s.lessonStep || isMastered(c);
      const checks = (l.stepChecks || [])[i] || [];
      $app.innerHTML = chapterHeader(c, 'learn') + `
        <div class="row small muted" style="margin:4px 0 6px"><span>${t('step')} ${i + 1} ${t('of')} ${lesson.length}</span></div>
        <div class="progress"><div style="width:${100 * Math.min(s.lessonStep, lesson.length) / lesson.length}%"></div></div>
        <div class="card" style="margin-top:14px">
          <h2 style="margin-top:0">${st.title}</h2>
          <div class="lesson-body">${st.body}</div>
          ${st.key ? `<div class="key"><b>${t('key')} :</b> ${st.key}</div>` : ''}
          ${st.check ? `<div class="check"><b>🤔 ${t('think')}</b><div>${st.check.q}</div>
            <button class="btn ghost" id="reveal" style="margin-top:6px">${t('showAnswer')}</button>
            <div class="reveal" id="ans" hidden>${st.check.a}</div></div>` : ''}
        </div>
        ${!passed && checks.length ? `<div class="card gate" style="margin-top:14px"><div class="small muted" id="gmsg">✋ ${t('stepCheck')}</div><div id="gq"></div></div>` : ''}
        <div class="row" style="margin-top:14px">
          <button class="btn" id="prev" ${i === 0 ? 'disabled' : ''}>${t('prev')}</button><span class="spacer"></span>
          ${passed && i < lesson.length - 1 ? `<button class="btn primary" id="next">${t('next')} →</button>` : ''}
          ${passed && i === lesson.length - 1 ? `<a class="btn good" href="#/ch/${c.id}/examples">✓ ${t('examples')} →</a>` : ''}
        </div>`;
      math($app);
      const r = document.getElementById('reveal');
      if (r) r.onclick = () => { document.getElementById('ans').hidden = false; r.remove(); };
      document.getElementById('prev').onclick = () => { i--; draw(); scrollTo(0, 0); };
      const n = document.getElementById('next');
      if (n) n.onclick = () => { i++; draw(); scrollTo(0, 0); };
      if (!passed && !checks.length) { s.lessonStep = Math.max(s.lessonStep, i + 1); save(); return draw(); }
      if (!passed && checks.length) {
        let attempt = (s.stepTries = s.stepTries || {})[i] || 0;
        const ask = () => renderQcm(document.getElementById('gq'), checks[attempt % checks.length], {
          onAnswer: (ok, _c, after) => {
            logAnswer(c.id, 'step', ok);
            if (ok) {
              s.lessonStep = Math.max(s.lessonStep, i + 1); addXP(10); save();
              const last = i === lesson.length - 1;
              after.innerHTML = `<div class="coach good"><div class="coach-face">🌟</div><div>${esc(coachText(last ? 'praise' : 'small'))}${last ? ' ' + t('lessonDone') : ''}</div></div>
                <div class="row" style="margin-top:10px"><span class="spacer"></span>${last ? `<a class="btn good" href="#/ch/${c.id}/examples">${t('examples')} →</a>` : `<button class="btn primary" id="go">${t('next')} →</button>`}</div>`;
              const go = document.getElementById('go'); if (go) go.onclick = () => { i++; draw(); scrollTo(0, 0); };
            } else {
              attempt++; s.stepTries[i] = attempt; save();
              after.innerHTML = `<div class="coach bad"><div class="coach-face">🧑‍🏫</div><div>${esc(coachText('summon'))}</div></div>
                <div class="row" style="margin-top:10px"><span class="spacer"></span><button class="btn" id="again">↺ ${t('next')}</button></div>`;
              document.getElementById('again').onclick = () => { document.getElementById('gmsg').textContent = '📖 ' + t('stepRetry'); ask(); window.scrollTo(0, 0); };
            }
          }
        });
        ask();
      }
    };
    draw();
  }

  function viewExamples(c) {
    const s = chState(c.id), ex = L(c).examples;
    const shown = ex.map((e, k) => s.examples[k] ? e.steps.length : 0);
    const draw = () => {
      const allDone = stageDone(c, 'examples');
      $app.innerHTML = chapterHeader(c, 'examples') + `<p class="muted">${t('explainFirst')}</p>` + ex.map((e, k) => `
        <div class="card" style="margin-top:14px">
          <h3>${s.examples[k] ? '✅ ' : ''}${k + 1}. ${e.title}</h3><div>${e.problem}</div>
          <ol class="steps">${e.steps.slice(0, shown[k]).map(st => `<li><div>${st.do}</div>${st.why ? `<div class="why">${st.why}</div>` : ''}</li>`).join('')}</ol>
          ${shown[k] >= e.steps.length ? `<div class="reveal"><b>${t('answer')} :</b> ${e.answer}</div>` : ''}
          <div class="row" style="margin-top:10px">
            ${shown[k] < e.steps.length ? `<button class="btn primary" data-k="${k}" data-a="step">${t('showStep')} (${shown[k] + 1}/${e.steps.length})</button>` : `<button class="btn ghost" data-k="${k}" data-a="reset">${t('reset')}</button>`}
          </div>
        </div>`).join('') + (allDone
          ? `<div class="coach good" style="margin-top:14px"><div class="coach-face">🌟</div><div>${t('examplesDone')}</div></div><div class="row" style="margin-top:10px"><a class="btn primary" href="#/ch/${c.id}/practice">${t('practice')} →</a></div>`
          : `<p class="small muted" style="margin-top:14px">🔒 ${t('examplesTodo')}</p>`);
      math($app);
      $app.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
        const k = +b.dataset.k;
        if (b.dataset.a === 'step') { shown[k]++; if (shown[k] === ex[k].steps.length && !s.examples[k]) { s.examples[k] = true; addXP(5); save(); } } else shown[k] = 0;
        const y = scrollY; draw(); scrollTo(0, y);
      });
    };
    draw();
  }

  function viewPractice(c) {
    const s = chState(c.id), pr = L(c).practice; const hints = pr.map(() => 0); const open = pr.map(() => false);
    const levelDone = lv => pr.every((p, k) => p.level !== lv || s.practice[k] === true);
    const draw = () => {
      const levels = [1, 2, 3].filter(lv => pr.some(p => p.level === lv));
      let html = chapterHeader(c, 'practice') + `<p class="muted">${t('tryPaper')}</p>`;
      levels.forEach((lv, li) => {
        const open_ = li === 0 || levels.slice(0, li).every(levelDone) || isMastered(c);
        html += `<h2><span class="level">${stars(lv)}</span> ${levelDone(lv) ? '✅' : open_ ? '' : '🔒'}</h2>`;
        if (!open_) { html += `<div class="card muted">🔒 ${t('levelLocked')}</div>`; return; }
        pr.forEach((p, k) => {
          if (p.level !== lv) return;
          html += `<div class="card" style="margin-top:12px">
            <div class="row"><span class="spacer"></span>${s.practice[k] === true ? `<span class="badge good">✓</span>` : s.practice[k] === false ? `<span class="badge warn">↺ ${t('notYet')}</span>` : ''}</div>
            <div>${p.q}</div>
            ${p.hints.slice(0, hints[k]).map((h, j) => `<div class="key" style="border-color:var(--accent)"><b>${t('hint')} ${j + 1} :</b> ${h}</div>`).join('')}
            ${s.practice[k] === false && !open[k] ? `<div class="small muted" style="margin-top:6px">${t('practiceRetry')}</div>` : ''}
            ${open[k] ? `<div class="reveal"><b>${t('answer')} :</b> ${p.answer}</div>
              <div class="row" style="margin-top:10px"><button class="btn good" data-k="${k}" data-a="ok">✓ ${t('gotIt')}</button><button class="btn bad" data-k="${k}" data-a="ko">✗ ${t('notYet')}</button></div>` : ''}
            ${s.practice[k] !== true ? `<div class="row" style="margin-top:10px">
              ${hints[k] < p.hints.length && !open[k] ? `<button class="btn" data-k="${k}" data-a="hint">💡 ${hints[k] ? t('moreHint') : t('hint')}</button>` : ''}
              ${!open[k] ? `<button class="btn primary" data-k="${k}" data-a="show">${t('showAnswer')}</button>` : ''}</div>` : ''}
          </div>`;
        });
      });
      if (stageDone(c, 'practice')) html += `<div class="coach good" style="margin-top:14px"><div class="coach-face">🌟</div><div>${t('practiceDone')}</div></div>
        <div class="row" style="margin-top:10px"><a class="btn primary" href="#/ch/${c.id}/quiz">${t('quiz')} →</a></div>`;
      $app.innerHTML = html;
      math($app);
      $app.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
        const k = +b.dataset.k, a = b.dataset.a;
        if (a === 'hint') hints[k]++;
        if (a === 'show') open[k] = true;
        if (a === 'ok') { s.practice[k] = true; open[k] = false; addXP(5 * pr[k].level); logAnswer(c.id, 'practice', true); toast(coachText('small'), 'good'); }
        if (a === 'ko') { s.practice[k] = false; open[k] = false; hints[k] = 0; logAnswer(c.id, 'practice', false); save(); toast(coachText('summon'), 'bad'); }
        const y = scrollY; draw(); scrollTo(0, y);
      });
    };
    draw();
  }

  // Mastery test: 10 random questions from quiz + quizMore, 3 easy / 4 medium / 3 hard when possible.
  function masteryItems(c) {
    const l = L(c);
    const pool = [...l.quiz.map((q, i) => ({ cid: c.id, kind: 'quiz', i, data: q, chapter: c })),
      ...(l.quizMore || []).map((q, i) => ({ cid: c.id, kind: 'more', i, data: q, chapter: c }))];
    const want = { 1: 3, 2: 4, 3: 3 }; const out = [];
    [1, 2, 3].forEach(lv => out.push(...shuffle(pool.filter(x => (x.data.level || 2) === lv)).slice(0, want[lv])));
    const rest = shuffle(pool.filter(x => !out.includes(x)));
    while (out.length < 10 && rest.length) out.push(rest.pop());
    return out.sort((a, b) => (a.data.level || 2) - (b.data.level || 2));
  }
  function viewQuiz(c, testout) {
    const s = chState(c.id);
    const header = () => chapterHeader(c, 'quiz');
    const intro = () => {
      const last = s.attempts[s.attempts.length - 1];
      $app.innerHTML = header() + `<div class="card stack">
        <p>${t('quizIntro')}</p>
        ${s.attempts.length ? `<p class="small muted">${t('progTries')} : ${s.attempts.length} · ${t('progLast')} : ${last.pct}% · ${t('bestScore')} : ${s.best}%</p>` : ''}
        ${s.fails >= 2 && !isMastered(c) ? coachBox('repeatedFail', 'bad', { k: s.fails }) : ''}
        ${last && last.pct < PASS && !isMastered(c) ? `<p class="small">${t('quizFailHelp')}</p>` : ''}
        <div class="row"><button class="btn primary" id="go">${t('start')} (10)</button><a class="btn" href="#/ch/${c.id}/memo">${t('memo')}</a></div></div>`;
      document.getElementById('go').onclick = start;
    };
    const start = () => runQuiz(masteryItems(c), {
      kind: 'mastery', header,
      onEnd: res => {
        const good = res.filter(r => r.ok).length; const pct = Math.round(100 * good / res.length);
        res.filter(r => !r.ok || r.conf === 'guess').forEach(r => srsAdd(`${c.id}:${r.it.kind}:${r.it.i}`));
        const was = isMastered(c);
        s.attempts.push({ d: iso(today()), pct, testout: !!testout });
        s.best = Math.max(s.best || 0, pct);
        if (pct >= PASS) s.fails = 0; else s.fails++;
        save();
        if (pct >= PASS && !was) addXP(50);
        const next = CH[CH.indexOf(c) + 1];
        $app.innerHTML = header() + `<div class="card stack" style="text-align:center">
          <div class="muted">${t('result')}</div><div class="score-big">${pct}%</div><div>${good}/${res.length}</div>
          ${pct >= PASS ? coachBox('mastered', 'good') : s.fails >= 2 ? coachBox('repeatedFail', 'bad', { k: s.fails }) : coachBox('failed', 'bad', { p: PASS, s: pct })}
          ${res.some(r => !r.ok) ? `<p class="small muted">${t('toReview')}</p>` : ''}
          <div class="row" style="justify-content:center">
            ${pct >= PASS ? `<a class="btn good" href="#/ch/${c.id}/pdfex">📚 ${t('pdfex')} →</a>` : ''}
            ${pct < PASS ? `<a class="btn primary" href="#/ch/${c.id}/memo">${t('memo')}</a><a class="btn" href="#/review">${t('review')}</a>` : ''}
            <button class="btn ghost" id="again">${t('redo')}</button></div></div>`;
        document.getElementById('again').onclick = intro;
        renderTop();
      }
    });
    intro();
  }

  function viewCards(c) {
    const s = chState(c.id); const cards = L(c).cards; let k = 0, flipped = false;
    const draw = () => {
      const cd = cards[k];
      const boxes = [1, 2, 3, 4, 5].map(b => cards.filter((x, i) => (S.srs[`${c.id}:card:${i}`] || {}).box === b).length);
      $app.innerHTML = chapterHeader(c, 'cards') + `
        <div class="row small muted"><span>${k + 1}/${cards.length}</span><span class="spacer"></span><span>${t('flip')}</span></div>
        <div class="card flash" id="flash" style="margin-top:8px"><div><div class="side-label">${flipped ? t('back') : t('front')}</div>${flipped ? cd.back : cd.front}</div></div>
        <div class="row" style="margin-top:12px"><button class="btn" id="pk">‹</button><span class="spacer"></span>
          ${s.cardsAdded ? `<span class="badge good">✓ ${t('cardsAdded')}</span>` : `<button class="btn primary" id="add">＋ ${t('addCards')}</button>`}
          <span class="spacer"></span><button class="btn" id="nk">›</button></div>
        ${s.cardsAdded ? `<div class="boxes" style="margin-top:16px">${boxes.map((n, b) => `<div>${t('box')} ${b + 1}<br><b>${n}</b></div>`).join('')}</div>` : ''}`;
      math($app);
      document.getElementById('flash').onclick = () => { flipped = !flipped; draw(); };
      document.getElementById('pk').onclick = () => { k = (k - 1 + cards.length) % cards.length; flipped = false; draw(); };
      document.getElementById('nk').onclick = () => { k = (k + 1) % cards.length; flipped = false; draw(); };
      const add = document.getElementById('add');
      if (add) add.onclick = () => { cards.forEach((x, i) => { if (!S.srs[`${c.id}:card:${i}`]) srsAdd(`${c.id}:card:${i}`); }); s.cardsAdded = true; save(); addXP(5); draw(); };
    };
    draw();
  }

  function viewMemo(c) {
    const l = L(c);
    $app.innerHTML = chapterHeader(c, 'memo') + `
      <div class="card"><div class="row"><h3>📌 ${t('summary')}</h3><span class="spacer"></span><button class="btn ghost" onclick="print()">🖨 ${t('print')}</button></div>
        <ul>${l.summary.map(x => `<li style="margin:6px 0">${x}</li>`).join('')}</ul></div>
      <h2>⚠️ ${t('mistakes')}</h2>
      <div class="grid">${l.mistakes.map(m => `<div class="card mistake"><div class="w">${m.wrong}</div><div class="r">${m.right}</div><div class="why">${m.why}</div></div>`).join('')}</div>
      <h2>🔑 ${t('key')}</h2>
      <div class="card"><ul>${l.lesson.filter(x => x.key).map(x => `<li style="margin:6px 0"><b>${x.title} :</b> ${x.key}</li>`).join('')}</ul></div>`;
    math($app);
  }

  function docsList(sectionIndex) {
    const sec = D.sections[sectionIndex];
    if (!sec || !sec.items.length) return `<p class="muted">${t('noDocs')}</p>`;
    const vids = (sec.videos || []).length ? `<div class="doc-group"><h3>▶️ ${t('videos')}</h3><ul class="doc-list">
      ${sec.videos.map(v => v.ids.map((id, k) => `<li><span>🎬</span><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" dir="rtl">${esc(v.title)}${v.ids.length > 1 ? ` (${k + 1})` : ''}</a></li>`).join('')).join('')}
    </ul><p class="small muted">${t('videosNote')}</p></div>` : '';
    const groups = {};
    sec.items.forEach(it => (groups[it.type] = groups[it.type] || []).push(it));
    // From disk: local PDF copies. Online (GitHub Pages): link to the original file on alloschool.com.
    const href = f => (location.protocol === 'file:' || !f.r) ? f.l : f.r;
    return Object.entries(groups).map(([type, items]) => `<div class="doc-group"><h3>${t('types')[type] || type}</h3><ul class="doc-list">
      ${items.map(it => it.files.map((f, fi) => { const key = `${it.id}:${fi}`; return `<li><span>${S.docs[key] ? '<span class="done">✓</span>' : '📄'}</span>
        <a href="${esc(href(f))}" target="_blank" rel="noopener" data-f="${esc(key)}" dir="rtl">${esc(it.title)}${it.files.length > 1 ? ` (${fi + 1})` : ''}</a></li>`; }).join('')).join('')}
    </ul></div>`).join('') + vids;
  }
  function bindDocs() {
    $app.querySelectorAll('a[data-f]').forEach(a => a.addEventListener('click', () => {
      if (!S.docs[a.dataset.f]) { S.docs[a.dataset.f] = iso(today()); addXP(2); }
      const icon = a.previousElementSibling; if (icon) icon.innerHTML = '<span class="done">✓</span>';
    }));
  }
  /* ---------- PDF exercises and exams to solve ---------- */
  const pdfHref = f => (location.protocol === 'file:' || !f.r) ? f.l : f.r;
  const LEVEL_CLS = { 1: 'good', 2: 'warn', 3: 'bad' };
  // topic = words for the internet search links (chapter title, or exam section name)
  function exerciseList(sec, topic) {
    const list = exercises(sec);
    if (!list.length) return `<p class="muted">${t('noDocs')}</p>`;
    const done = list.filter(exSolved).length;
    const q = encodeURIComponent(topic);
    return `<div class="row small"><span>${t('pdfProgress')(done, list.length)}</span></div>
      <div class="progress" style="margin:6px 0 14px"><div style="width:${100 * done / list.length}%"></div></div>
      <div class="stack">${list.map((e, k) => {
        const st = pdfStatus(e.id);
        return `<div class="card exo ${st || ''}" id="exo-${e.id}">
          <div class="row"><span class="badge ${LEVEL_CLS[e.level]}">${t('lvl')[e.level]}${e.estimated ? ' *' : ''}</span>
            <span class="spacer"></span>${st === 'done' ? `<span class="badge good">✓ ${t('stDone')}</span>` : st === 'help' ? `<span class="badge good">✓ ${t('stHelp')}</span>` : st === 'stuck' ? `<span class="badge bad">✋ ${t('stStuck')}</span>` : ''}</div>
          <div style="margin-top:6px"><b>${k + 1}.</b> <span dir="rtl">${esc(e.title)}</span></div>
          <div class="row" style="margin-top:8px">${e.files.map((f, fi) => `<a class="btn" href="${esc(pdfHref(f))}" target="_blank" rel="noopener">📄 ${t('openPdf')}${e.files.length > 1 ? ' ' + (fi + 1) : ''}</a>`).join('')}
            ${e.solution ? e.solution.map(f => `<a class="btn ghost" href="${esc(pdfHref(f))}" target="_blank" rel="noopener" title="${t('solAfter')}">🔑 ${t('solution')}</a>`).join('') : ''}</div>
          ${st !== 'done' && st !== 'help' ? `<div class="row" style="margin-top:10px">
            <button class="btn good" data-e="${e.id}" data-s="done">✓ ${t('stDone')}</button>
            <button class="btn" data-e="${e.id}" data-s="help">👨‍🏫 ${t('stHelp')}</button>
            <button class="btn bad" data-e="${e.id}" data-s="stuck">✋ ${t('stStuck')}</button></div>` : `<div class="row" style="margin-top:8px"><button class="btn ghost small" data-e="${e.id}" data-s="">↺ ${t('reset')}</button></div>`}
          ${st === 'stuck' ? `<div class="helpbox"><b>💡 ${t('helpTitle')}</b><ul>
            <li>${t('helpTeacher')}</li><li>${t('helpLesson')}</li>
            <li>${t('helpWeb')} <a href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Google</a> ·
              <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube</a> ·
              <a href="https://${S.lang === 'ar' ? 'ar' : 'fr'}.wikipedia.org/w/index.php?search=${q}" target="_blank" rel="noopener">Wikipedia</a></li></ul></div>` : ''}
        </div>`;
      }).join('')}</div>
      <p class="small muted">* ${t('lvlEstimated')}</p>`;
  }
  function bindExercises(redraw) {
    $app.querySelectorAll('button[data-e]').forEach(b => b.onclick = () => {
      const id = b.dataset.e, st = b.dataset.s; S.pdf = S.pdf || {};
      if (st) S.pdf[id] = st; else delete S.pdf[id];
      if (st === 'done') { addXP(15); logAnswer('pdf', 'pdf', true); toast(coachText('praise'), 'good'); }
      if (st === 'help') { addXP(10); logAnswer('pdf', 'pdf', true); toast(coachText('helpPraise'), 'good'); }
      if (st === 'stuck') { logAnswer('pdf', 'pdf', false); toast(coachText('stuck'), 'bad'); }
      save(); const y = scrollY; redraw(); scrollTo(0, y);
    });
  }
  function viewPdfEx(c) {
    const draw = () => {
      const allDone = sectionSolved(c.section), next = CH[CH.indexOf(c) + 1];
      $app.innerHTML = chapterHeader(c, 'pdfex') + `<p>${t('pdfIntro')(name())}</p>
        <div class="card"><b>🧭 ${t('helpTitle')}</b><div class="small">${t('helpAlways')}</div></div>
        <h2>📚 ${t('pdfex')}</h2>${exerciseList(c.section, L(c).title)}
        ${allDone ? `${coachBox('chapterDone', 'good')}${next ? `<div class="row"><a class="btn good" href="#/ch/${next.id}/prereq">${next.icon} ${esc(L(next).title)} →</a></div>` : ''}` : ''}`;
      bindExercises(draw);
    };
    draw();
  }

  function viewDocs(c) {
    $app.innerHTML = chapterHeader(c, 'docs') + `<p class="muted">${t('docsIntro')}</p><div class="card">${docsList(c.section)}</div>`;
    bindDocs();
  }

  /* ---------- Review, mixed quiz ---------- */
  function viewReview() {
    const ids = shuffle(dueIds());
    const header = () => `<h1>📅 ${t('reviewTitle')}</h1><p class="muted">${t('reviewIntro')}</p>`;
    if (!ids.length) { $app.innerHTML = header() + `<div class="card">${t('nothingDue')}</div><div class="row" style="margin-top:14px"><a class="btn primary" href="#/mixed">${t('mixedTitle')}</a></div>`; return; }
    let n = 0, good = 0;
    const next = () => {
      if (n >= ids.length) {
        const pct = Math.round(100 * good / ids.length);
        $app.innerHTML = header() + `<div class="card" style="text-align:center"><div class="score-big">${good}/${ids.length}</div><p>${t('reviewDone')}</p>
          ${pct >= 70 ? coachBox('praise', 'good') : coachBox('summon', 'bad')}</div>`;
        renderTop(); return;
      }
      const id = ids[n]; const it = srsItem(id);
      if (it.kind !== 'card') {
        runQuiz([it], { kind: 'review', header: () => header() + `<p class="small muted">${ids.length - n} ${t('remaining')} · ${t('box')} ${S.srs[id].box}</p>`, showChapter: true,
          onEnd: res => { srsAnswer(id, res[0].ok); if (res[0].ok) good++; n++; next(); } });
        return;
      }
      let flipped = false;
      const draw = () => {
        $app.innerHTML = header() + `<p class="small muted">${ids.length - n} ${t('remaining')} · ${t('box')} ${S.srs[id].box} · ${it.chapter.icon} ${esc(L(it.chapter).title)}</p>
          <div class="card flash" id="flash"><div><div class="side-label">${flipped ? t('back') : t('front')}</div>${flipped ? it.data.back : it.data.front}</div></div>
          ${flipped ? `<div class="row" style="margin-top:12px;justify-content:center"><button class="btn bad" id="no">✗ ${t('didnt')}</button><button class="btn good" id="yes">✓ ${t('knew')}</button></div>`
            : `<p class="small muted" style="text-align:center">${t('flip')}</p>`}`;
        math($app);
        document.getElementById('flash').onclick = () => { flipped = true; draw(); };
        if (flipped) {
          document.getElementById('yes').onclick = () => { srsAnswer(id, true); logAnswer(it.cid, 'card', true); good++; addXP(3); n++; next(); };
          document.getElementById('no').onclick = () => { srsAnswer(id, false); logAnswer(it.cid, 'card', false); addXP(1); n++; next(); };
        }
      };
      draw();
    };
    next();
  }

  function viewMixed() {
    const header = () => `<h1>🔀 ${t('mixedTitle')}</h1><p class="muted">${t('mixedIntro')}</p>`;
    const started = CH.filter(c => chapterOpen(c) && (isMastered(c) || stageDone(c, 'learn')));
    if (!started.length) { $app.innerHTML = header() + `<div class="card">${t('mixedNeed')}</div>`; return; }
    $app.innerHTML = header() + `<div class="card"><div class="row">${started.map(c => `<span class="badge">${c.icon} ${esc(L(c).title)}</span>`).join('')}</div>
      <button class="btn primary" id="go" style="margin-top:14px">${t('start')} (10)</button></div>`;
    document.getElementById('go').onclick = () => {
      const pool = [];
      started.forEach(c => {
        const w = Math.max(20, 120 - (S.ch[c.id] && S.ch[c.id].best || 0)); const l = L(c);
        l.quiz.forEach((q, i) => pool.push({ cid: c.id, kind: 'quiz', i, data: q, chapter: c, w: w * Math.random() }));
        (l.quizMore || []).forEach((q, i) => pool.push({ cid: c.id, kind: 'more', i, data: q, chapter: c, w: w * Math.random() }));
      });
      const items = pool.sort((a, b) => b.w - a.w).slice(0, 10);
      runQuiz(shuffle(items), { kind: 'mixed', header, showChapter: true, onEnd: res => {
        res.filter(r => !r.ok).forEach(r => srsAdd(`${r.it.cid}:${r.it.kind}:${r.it.i}`)); save();
        const good = res.filter(r => r.ok).length;
        $app.innerHTML = header() + `<div class="card" style="text-align:center"><div class="muted">${t('result')}</div><div class="score-big">${good}/${res.length}</div>
          ${good >= 8 ? coachBox('praise', 'good') : good < 6 ? coachBox('summon', 'bad') : ''}
          ${res.some(r => !r.ok) ? `<p class="small muted">${t('toReview')}</p>` : ''}<button class="btn primary" id="again">${t('start')}</button></div>`;
        document.getElementById('again').onclick = viewMixed; renderTop();
      } });
    };
  }

  /* ---------- Progress report (continuous evaluation) ---------- */
  function viewProgress() {
    const d0 = today();
    const dayKeys = [...Array(14)].map((_, k) => { const d = new Date(d0); d.setDate(d.getDate() - (13 - k)); return iso(d); });
    const byDay = Object.fromEntries(dayKeys.map(k => [k, { n: 0, ok: 0 }]));
    S.log.forEach(r => { if (byDay[r.d]) { byDay[r.d].n++; byDay[r.d].ok += r.ok; } });
    const acc = keys => { let n = 0, ok = 0; keys.forEach(k => { n += byDay[k].n; ok += byDay[k].ok; }); return n ? Math.round(100 * ok / n) : null; };
    const accNow = acc(dayKeys.slice(7)), accPrev = acc(dayKeys.slice(0, 7));
    const activeDays = dayKeys.filter(k => S.days.includes(k)).length;
    const overall = Math.round(CH.reduce((n, c) => n + percent(c), 0) / CH.length);
    const maxN = Math.max(1, ...dayKeys.map(k => byDay[k].n));
    const fmt = k => new Date(k + 'T00:00:00').toLocaleDateString(S.lang === 'ar' ? 'ar-MA' : 'fr-FR', { day: 'numeric', month: 'numeric' });
    // Weak points: failed prerequisites and review questions stuck in box 1.
    const weak = [];
    CH.forEach(c => {
      const s = S.ch[c.id]; if (!s || !s.prereq) return;
      (L(c).prereqs || []).forEach((p, k) => { if (s.prereq.concepts[k] === false) weak.push(`${t('weakPrereq')} — ${c.icon} ${p.concept}`); });
    });
    const box1 = {};
    Object.entries(S.srs).forEach(([id, v]) => { if (v.box === 1 && !id.includes(':card:')) { const cid = id.split(':')[0]; box1[cid] = (box1[cid] || 0) + 1; } });
    Object.entries(box1).filter(([, n]) => n >= 3).forEach(([cid, n]) => byId[cid] && weak.push(`${byId[cid].icon} ${L(byId[cid]).title} — ${n} ${t('weakBox')}`));
    const stageOf = c => isMastered(c) ? 'done' : chapterOpen(c) ? firstOpenStage(c) : null;
    $app.innerHTML = `<h1>📊 ${esc(t('progTitle')(name()))}</h1>
      ${accNow !== null && accPrev !== null && accNow !== accPrev ? `<div class="coach ${accNow > accPrev ? 'good' : 'bad'}"><div class="coach-face">${accNow > accPrev ? '📈' : '📉'}</div><div>${esc((accNow > accPrev ? t('progTrendUp') : t('progTrendDown'))(name()))}</div></div>` : ''}
      <div class="hero">
        <div class="card"><div class="stat">${overall}%</div><div class="stat-label">${t('progOverall')}</div><div class="progress" style="margin-top:8px"><div style="width:${overall}%"></div></div></div>
        <div class="card"><div class="stat">${accNow === null ? '—' : accNow + '%'}</div><div class="stat-label">${t('progAcc7')}</div></div>
        <div class="card"><div class="stat">${activeDays}/14</div><div class="stat-label">${t('progActive')}</div></div>
        <div class="card"><div class="stat">${CH.filter(isMastered).length}/${CH.length}</div><div class="stat-label">${t('mastered')}</div></div>
      </div>
      <h2>${t('progDays')}</h2>
      <div class="card"><div class="bars">${dayKeys.map(k => {
        const b = byDay[k]; const h = Math.round(100 * b.n / maxN); const a = b.n ? Math.round(100 * b.ok / b.n) : 0;
        return `<div class="bar" title="${b.n} ${t('progAnswers')} · ${a}%"><div class="bar-col"><div class="bar-fill ${b.n ? (a >= 70 ? 'g' : a >= 50 ? 'm' : 'b') : ''}" style="height:${h}%"></div></div><div class="bar-lab">${fmt(k)}</div></div>`;
      }).join('')}</div><p class="small muted" style="margin:8px 0 0"><span class="dot g"></span> ≥ 70 % <span class="dot m"></span> 50–69 % <span class="dot b"></span> &lt; 50 %</p></div>
      <h2>${t('progWeak')}</h2>
      <div class="card">${weak.length ? `<ul>${weak.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : `<p class="muted" style="margin:0">${t('progNoWeak')}</p>`}</div>
      <h2>${t('progChapter')}s</h2>
      <div class="card" style="overflow-x:auto"><table class="prog-table"><tr><th>${t('progChapter')}</th><th>${t('progStage')}</th><th>${t('pdfex')}</th><th>${t('progBest')}</th><th>${t('progTries')}</th><th>${t('progLast')}</th></tr>
        ${CH.map(c => { const s = S.ch[c.id] || {}; const st = stageOf(c); const at = s.attempts || [];
          return `<tr><td style="text-align:start"><a href="#/ch/${c.id}/${st && st !== 'done' ? st : 'memo'}">${chapterOpen(c) ? c.icon : '🔒'} ${esc(L(c).title)}</a></td>
            <td>${st ? t('stageNames')[st] : '—'}</td><td>${exercises(c.section).filter(exSolved).length}/${exercises(c.section).length}</td><td>${s.best != null ? s.best + '%' : '—'}</td><td>${at.length || '—'}</td><td>${at.length ? at[at.length - 1].pct + '%' : '—'}</td></tr>`; }).join('')}
      </table></div>`;
  }

  /* ---------- Plan, tests, how-to ---------- */
  function viewPlan() {
    const start = new Date(S.planStart + 'T00:00:00');
    const rows = []; const d = new Date(start);
    const push = (label, weeks, link, icon) => { rows.push({ from: new Date(d), label, weeks, link, icon }); d.setDate(d.getDate() + 7 * weeks); };
    CH.filter(c => c.semester === 1).forEach(c => push(L(c).title, c.weeks, `#/ch/${c.id}/prereq`, isMastered(c) ? '✅' : c.icon));
    push(t('revWeek') + ' — ' + t('sem1'), 1, '#/tests', '📝');
    CH.filter(c => c.semester === 2).forEach(c => push(L(c).title, c.weeks, `#/ch/${c.id}/prereq`, isMastered(c) ? '✅' : c.icon));
    push(t('revWeek') + ' — ' + t('sem2'), 1, '#/tests', '📝');
    const now = today();
    const fmt = x => x.toLocaleDateString(S.lang === 'ar' ? 'ar-MA' : 'fr-FR', { day: 'numeric', month: 'short' });
    $app.innerHTML = `<h1>🗓️ ${t('planTitle')}</h1><p class="muted">${t('planIntro')}</p>
      <div class="row"><label>${t('startDate')} : <input type="date" id="sd" value="${S.planStart}"></label></div>
      <h2>${t('routine')}</h2>
      <div class="card"><table class="routine" style="width:100%">${t('days').map((day, i) => `<tr><th>${day}</th><td>${t('routineRows')[i]}</td></tr>`).join('')}</table></div>
      <h2>${t('plan')}</h2>
      <div class="stack">${rows.map(r => {
        const end = new Date(r.from); end.setDate(end.getDate() + 7 * r.weeks);
        const isNow = now >= r.from && now < end;
        return `<a class="card week ${isNow ? 'now' : ''}" href="${r.link}" style="text-decoration:none;color:inherit">
          <div class="week-date">${fmt(r.from)}<br>${r.weeks} ${t('weeks')}</div>
          <div style="flex:1"><b>${r.icon} ${esc(r.label)}</b>${isNow ? ` <span class="badge good">${t('thisWeek')}</span>` : ''}</div></a>`;
      }).join('')}</div>`;
    document.getElementById('sd').onchange = e => { if (e.target.value) { S.planStart = e.target.value; save(); viewPlan(); } };
  }

  // Exams: semester 1 tests open semester 2; semester 2 tests close the year; olympiads are a bonus.
  function viewTests(which) {
    const s1Ready = CH.filter(c => c.semester === 1).every(chapterComplete);
    const s2Ready = CH.filter(c => c.semester === 2).every(chapterComplete);
    const parts = [
      { sec: S1_EXAMS, key: 's1', open: s1Ready, need: t('examNeedS1'), role: t('examRoleS1') },
      { sec: S2_EXAMS, key: 's2', open: s2Ready, need: t('examNeedS2'), role: t('examRoleS2') },
      { sec: OLYMPIAD, key: 'ol', open: s1Ready, need: t('examNeedS1'), role: t('examRoleOl') }
    ].filter(p => p.sec >= 0);
    const draw = () => {
      $app.innerHTML = `<h1>📝 ${t('testsTitle')}</h1><p class="muted">${t('testsIntro')}</p>
        <div class="card"><h3>${t('testMethod')}</h3><ol>${t('testSteps').map(s => `<li>${s}</li>`).join('')}</ol></div>
        ${parts.map(p => `<h2 dir="rtl">${sectionSolved(p.sec) ? '✅ ' : p.open ? '' : '🔒 '}${esc(D.sections[p.sec].name)}</h2>
          <p class="small muted">${p.role}</p>
          ${p.open ? exerciseList(p.sec, D.sections[p.sec].name) : `<div class="card lock-card"><div class="lock-icon">🔒</div><p>${p.need}</p></div>`}`).join('')}`;
      bindExercises(draw);
    };
    draw();
  }

  function viewHowto() {
    $app.innerHTML = `<h1>🌱 ${t('howtoTitle')}</h1>
      <div class="grid">${t('howto').map(([h, p]) => `<div class="card"><h3>${h}</h3><p style="margin:0">${p}</p></div>`).join('')}</div>
      <div class="hook" style="margin-top:18px">👨‍👩‍👦 ${t('parentNote')}</div>`;
  }

  /* ---------- Router ---------- */
  function route() {
    renderTop();
    const p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'ch' && byId[p[1]]) {
      const c = byId[p[1]]; let tab = p[2] || firstOpenStage(c);
      if (tab === 'testout') { if (chapterOpen(c)) return viewQuiz(c, true); tab = 'quiz'; }
      if (STAGES.includes(tab) && !stageOpen(c, tab)) return lockedView(c, tab);
      if (!STAGES.includes(tab) && !chapterOpen(c)) return lockedView(c, tab);
      ({ prereq: viewPrereq, learn: viewLearn, examples: viewExamples, practice: viewPractice, quiz: viewQuiz, pdfex: viewPdfEx, cards: viewCards, memo: viewMemo, docs: viewDocs }[tab] || viewPrereq)(c);
    } else ({ progress: viewProgress, review: viewReview, mixed: viewMixed, plan: viewPlan, tests: viewTests, howto: viewHowto }[p[0]] || viewHome)();
    $app.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
  route();
})();
