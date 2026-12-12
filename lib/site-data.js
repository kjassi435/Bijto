/* ==========================================================
   BIJTO — js/data.js  |  Shared data: categories, tutors,
   testimonials, cities. Used by /find-tutors and
   /category-detail renderers.
   ========================================================== */

const BIJTO = {};

/* ---------- Categories ---------- */
BIJTO.categories = [
  {
    id: "academic", name: "Academic Tuition", count: 3200,
    img: "images/academic-tuition.jpg", alt: "School student learning at her desk in a classroom",
    desc: "Class 1 to 12 & college — all boards, all subjects",
    subs: ["Class 1-5 Tuition", "Class 6-8 Tuition", "Class 9-10 Tuition", "Class 11-12 Science", "Class 11-12 Commerce", "Class 11-12 Arts/Humanities", "B.Tech Tuition", "B.Com Tuition", "Nursery-KG Tuition"]
  },
  {
    id: "exam", name: "Exam Coaching", count: 1850,
    img: "images/cat-exam.jpg", alt: "Students preparing for competitive exams",
    desc: "JEE, NEET, UPSC, SSC, CAT & study abroad",
    subs: ["IIT JEE Coaching", "NEET Coaching", "CAT Coaching", "UPSC Coaching", "SSC & Bank Exams", "CLAT Coaching", "IELTS Coaching", "GRE Coaching", "PTE Coaching"]
  },
  {
    id: "it", name: "IT Courses", count: 940,
    img: "images/cat-it.jpg", alt: "Programming code on a laptop screen",
    desc: "Python, web dev, data science & digital skills",
    subs: ["Python Training", "Java Training", "Web Development", "Data Science", "Digital Marketing", "MS Excel", "C / C++ Training", "Graphic Design"]
  },
  {
    id: "languages", name: "Languages", count: 1105,
    img: "images/cat-language.jpg", alt: "English speaking class in session",
    desc: "Spoken English, foreign & Indian languages",
    subs: ["Spoken English", "French Language", "German Language", "Spanish Language", "Hindi Language", "Japanese Language", "Sanskrit", "Tamil / Telugu"]
  },
  {
    id: "music", name: "Music Classes", count: 860,
    img: "images/cat-guitar.jpg", alt: "Learning guitar with a tutor",
    desc: "Guitar, keyboard, vocals, tabla & violin",
    subs: ["Guitar Classes", "Keyboard / Piano", "Vocal Singing", "Tabla Classes", "Violin Classes", "Harmonium"]
  },
  {
    id: "dance", name: "Dance Classes", count: 720,
    img: "images/cat-dance.jpg", alt: "Indian classical dancer performing Bharatanatyam",
    desc: "Bharatanatyam, hip-hop, Zumba & more",
    subs: ["Bharatanatyam", "Kathak", "Hip-Hop Dance", "Bollywood Dance", "Contemporary Dance", "Zumba Classes"]
  },
  {
    id: "hobby", name: "Arts & Hobbies", count: 980,
    img: "images/cat-arts.jpg", alt: "Art teacher painting on a canvas",
    desc: "Drawing, painting, yoga, cooking & chess",
    subs: ["Drawing Classes", "Painting Classes", "Yoga Classes", "Cooking Classes", "Photography", "Chess Classes", "Public Speaking"]
  },
  {
    id: "sports", name: "Sports & Fitness", count: 545,
    img: "images/cat-sports.jpg", alt: "Kids practicing cricket at a coaching academy",
    desc: "Cricket, badminton, swimming & martial arts",
    subs: ["Cricket Coaching", "Badminton Coaching", "Football Coaching", "Swimming Classes", "Karate / Martial Arts", "Personal Fitness Training"]
  }
];

/* ---------- Popular cities ---------- */
BIJTO.cities = [
  { name: "Delhi", tutors: 2400 }, { name: "Gurugram", tutors: 640 },
  { name: "Noida", tutors: 590 }, { name: "Ghaziabad", tutors: 510 },
  { name: "Faridabad", tutors: 480 }
];

/* ---------- Tutors ----------
   cat: category id | subs: matching subcategory labels (lowercase compare)
   img: photo | fee: rupees/hour | reviews: count | mode: array
--------------------------------------------------------------- */
BIJTO.tutors = [
  {
    id: "priya-sharma", name: "Priya Sharma", img: "images/tutor-f1.jpg",
    qual: "M.Sc Mathematics, B.Ed", exp: 12, fee: 500, rating: 4.9, reviews: 186,
    cat: "academic", subs: ["Class 9-10 Tuition", "Class 11-12 Science", "Class 11-12 Commerce"],
    subjects: ["Mathematics", "Class 9-10", "Class 11-12", "CBSE", "ICSE"],
    mode: ["Home Tuition", "Online"], city: "Delhi", locality: "Rajouri Garden",
    verified: true, response: "2 hrs", demo: true,
    about: "I am a passionate Mathematics teacher with 12 years of experience teaching CBSE and ICSE students of Class 9-12. My focus is on building strong concepts before jumping to problem solving. I have helped 900+ students improve their scores, with many of my Class 12 students scoring above 95 in board exams.",
    highlights: ["Concept-first teaching with daily practice sheets", "Weekly tests & detailed parent feedback", "Doubt-clearing sessions every Saturday"]
  },
  {
    id: "rahul-verma", name: "Rahul Verma", img: "images/tutor-m1.jpg",
    qual: "B.Tech, M.Tech — IIT Delhi", exp: 9, fee: 800, rating: 4.8, reviews: 234,
    cat: "exam", subs: ["IIT JEE Coaching"],
    subjects: ["Physics", "IIT JEE", "Class 11-12 Science"],
    mode: ["Online", "Institute"], city: "Delhi", locality: "Dwarka",
    verified: true, response: "1 hr", demo: true,
    about: "IIT Delhi alumnus teaching Physics for JEE Main & Advanced for the last 9 years. My students have secured ranks under AIR 500 in JEE Advanced. I follow a structured approach — theory derivation, solved examples, DPPs and full-length mock analysis.",
    highlights: ["9 yrs of exclusive JEE Physics teaching", "300+ hours of recorded lectures included", "Personal performance tracker for every student"]
  },
  {
    id: "anjali-gupta", name: "Anjali Gupta", img: "images/tutor-f2.jpg",
    qual: "MA English, CELTA certified", exp: 8, fee: 450, rating: 4.7, reviews: 98,
    cat: "languages", subs: ["Spoken English", "IELTS Coaching"],
    subjects: ["Spoken English", "IELTS", "Personality Development"],
    mode: ["Online"], city: "Gurugram", locality: "Sector 29",
    verified: true, response: "3 hrs", demo: true,
    about: "CELTA-certified English trainer helping students and working professionals become confident English speakers. I specialize in fluency-building, pronunciation correction and interview preparation. IELTS students trained by me average Band 7.5+.",
    highlights: ["10,000+ hours of spoken English training", "Free level assessment before you join", "Weekend batches for working professionals"]
  },
  {
    id: "vikram-singh", name: "Vikram Singh", img: "images/tutor-m2.jpg",
    qual: "MCA, 14 yrs industry experience", exp: 14, fee: 700, rating: 4.9, reviews: 312,
    cat: "it", subs: ["Python Training", "Java Training", "Web Development"],
    subjects: ["Python", "Java", "Web Development", "Data Structures"],
    mode: ["Online", "Institute"], city: "Noida", locality: "Sector 62",
    verified: true, response: "1 hr", demo: true,
    about: "Software architect turned full-time trainer. I teach Python, Java and full-stack web development from absolute basics to interview-level. My project-based curriculum includes 8 real-world apps that students add to their portfolio. 500+ students placed in IT companies.",
    highlights: ["Live coding — every class is hands-on", "8 portfolio projects + GitHub reviews", "Interview preparation & resume building included"]
  },
  {
    id: "neha-joshi", name: "Neha Joshi", img: "images/tutor-f3.jpg",
    qual: "M.Sc Zoology, B.Ed", exp: 6, fee: 550, rating: 4.8, reviews: 167,
    cat: "exam", subs: ["NEET Coaching"],
    subjects: ["Biology", "NEET", "Class 9-10 Science"],
    mode: ["Home Tuition", "Online"], city: "Ghaziabad", locality: "Vaishali",
    verified: true, response: "2 hrs", demo: true,
    about: "NEET Biology specialist with 6 years of experience. I teach NCERT line-by-line with NEET-pattern MCQ practice. My revision capsules and diagram-based notes help students retain the full syllabus. Average score improvement of my students: 40+ marks in Biology.",
    highlights: ["NCERT line-by-line coverage", "Chapter-wise NEET PYQ discussion", "Regular parent-teacher meetings"]
  },
  {
    id: "arjun-mehta", name: "Arjun Mehta", img: "images/tutor-m3.jpg",
    qual: "Grade 8 Guitar — Trinity College London", exp: 7, fee: 600, rating: 4.9, reviews: 145,
    cat: "music", subs: ["Guitar Classes"],
    subjects: ["Guitar", "Ukulele", "Music Theory"],
    mode: ["Home Tuition", "Online"], city: "Faridabad", locality: "Sector 15",
    verified: true, response: "4 hrs", demo: true,
    about: "Trinity College London certified guitarist teaching acoustic and electric guitar. Whether you want to play Bollywood songs around a campfire or clear Trinity grades, I design a track for you. First class includes a free demo where you play your first chord!",
    highlights: ["Learn 3 songs in your first month", "Trinity grade exam preparation", "Flexible schedule — weekday & weekend slots"]
  },
  {
    id: "kavita-rao", name: "Kavita Rao", img: "images/tutor-f4.jpg",
    qual: "MA Dance — Nritya Visharad", exp: 15, fee: 700, rating: 5.0, reviews: 88,
    cat: "dance", subs: ["Bharatanatyam", "Kathak"],
    subjects: ["Bharatanatyam", "Kathak", "Stage Performance"],
    mode: ["Home Tuition", "Institute"], city: "Delhi", locality: "Mayur Vihar",
    verified: true, response: "5 hrs", demo: true,
    about: "Classical dancer with 15 years of teaching experience in Bharatanatyam and Kathak. My students have performed at prestigious sabhas and cleared Arangetram milestones. I focus on strong adavus, expressive abhinaya and stage confidence for kids and adults alike.",
    highlights: ["Arangetram training available", "Small batches — max 6 students", "Annual stage performance for all students"]
  },
  {
    id: "amit-kumar", name: "Amit Kumar", img: "images/tutor-m6.jpg",
    qual: "M.Com, MBA (Finance)", exp: 8, fee: 450, rating: 4.6, reviews: 76,
    cat: "academic", subs: ["Class 11-12 Commerce", "B.Com Tuition"],
    subjects: ["Accountancy", "Economics", "Business Studies"],
    mode: ["Home Tuition", "Online"], city: "Ghaziabad", locality: "Indirapuram",
    verified: true, response: "3 hrs", demo: true,
    about: "Accountancy teacher making debits and credits fun for Class 11-12 and B.Com students. I emphasize journal-to-balance-sheet mastery with 500+ practice questions per chapter. 100% of my Class 12 students passed with distinction in Accountancy last year.",
    highlights: ["Chapter-wise formula sheets", "Case-study based economics teaching", "Crash course before board exams"]
  },
  {
    id: "sana-khan", name: "Sana Khan", img: "images/tutor-f5.jpg",
    qual: "BA French — Alliance Française C1", exp: 5, fee: 500, rating: 4.7, reviews: 54,
    cat: "languages", subs: ["French Language", "Spanish Language"],
    subjects: ["French", "Spanish", "DELF Exam Prep"],
    mode: ["Online"], city: "Delhi", locality: "Saket",
    verified: true, response: "2 hrs", demo: true,
    about: "Alliance Française C1 certified French trainer. I prepare students for DELF A1-B2 exams and teach conversational Spanish. My classes are immersive — we speak from day one. Ideal for students planning to study in France or Canada.",
    highlights: ["DELF A1-B2 exam preparation", "Speaking-only practice sessions weekly", "Culture + language combined learning"]
  },
  {
    id: "rohan-das", name: "Rohan Das", img: "images/tutor-m4.jpg",
    qual: "MBA — IIM Calcutta", exp: 10, fee: 900, rating: 4.8, reviews: 203,
    cat: "exam", subs: ["CAT Coaching"],
    subjects: ["CAT Quantitative Aptitude", "LR-DI", "GMAT"],
    mode: ["Online", "Institute"], city: "Delhi", locality: "Laxmi Nagar",
    verified: true, response: "1 hr", demo: true,
    about: "IIM Calcutta alumnus mentoring CAT aspirants for a decade. My 99.5+ percentile strategies for Quant and LR-DI are built on pattern recognition, not formulas. Small batches of 12 students only, so every doubt gets answered.",
    highlights: ["99.5+ percentile shortcuts & techniques", "20 full-length mock tests with analysis", "GD-PI-WAT prep after results"]
  },
  {
    id: "meera-iyer", name: "Meera Iyer", img: "images/tutor-f6.jpg",
    qual: "MA Vocal Music — Prayag Sangeet Samiti", exp: 11, fee: 550, rating: 4.9, reviews: 120,
    cat: "music", subs: ["Vocal Singing", "Harmonium"],
    subjects: ["Vocal Singing", "Hindustani Classical", "Karaoke Training"],
    mode: ["Home Tuition", "Online"], city: "Gurugram", locality: "Sector 56",
    verified: true, response: "4 hrs", demo: true,
    about: "Hindustani classical vocalist teaching singing to kids and adults for 11 years. From sargam basics to stage-ready Bollywood performances — I build both technique and confidence. Regular riyaad structure and monthly recordings to track improvement.",
    highlights: ["Voice training + classical foundation", "Record your own song every month", "Preparation for reality show auditions"]
  },
  {
    id: "deepak-yadav", name: "Deepak Yadav", img: "images/tutor-m7.jpg",
    qual: "MA Political Science", exp: 12, fee: 850, rating: 4.9, reviews: 278,
    cat: "exam", subs: ["UPSC Coaching"],
    subjects: ["UPSC GS", "Polity", "Current Affairs"],
    mode: ["Online", "Institute"], city: "Delhi", locality: "Mukherjee Nagar",
    verified: true, response: "1 hr", demo: true,
    about: "UPSC mentor for GS (Polity, IR & Governance) with 12 years of teaching experience. 340+ of my students have cleared UPSC CSE Mains. I teach answer-writing as a skill — with weekly evaluated tests. Current affairs classes run every Sunday.",
    highlights: ["Weekly evaluated answer-writing tests", "Personal mentorship calls every month", "Complete mains + interview guidance"]
  },
  {
    id: "shalini-verma", name: "Shalini Verma", img: "images/tutor-f7.jpg",
    qual: "RYT-500 Certified Yoga Trainer", exp: 9, fee: 600, rating: 4.8, reviews: 132,
    cat: "hobby", subs: ["Yoga Classes"],
    subjects: ["Hatha Yoga", "Pranayama", "Meditation"],
    mode: ["Home Tuition", "Online"], city: "Delhi", locality: "Dwarka",
    verified: true, response: "2 hrs", demo: true,
    about: "RYT-500 certified yoga trainer offering personal and group sessions. I design routines for weight management, back pain, stress relief and flexibility. Breathwork (pranayama) and guided meditation are part of every session. Morning & evening slots available.",
    highlights: ["Personalized routine for your body type", "Therapeutic yoga for back pain & PCOD", "Diet guidance included"]
  },
  {
    id: "ira-bhattacharya", name: "Ira Bhattacharya", img: "images/tutor-f8.jpg",
    qual: "BFA — College of Art, Delhi", exp: 6, fee: 500, rating: 4.7, reviews: 91,
    cat: "hobby", subs: ["Drawing Classes", "Painting Classes"],
    subjects: ["Sketching", "Watercolor", "Acrylic Painting"],
    mode: ["Home Tuition", "Online"], city: "Noida", locality: "Sector 50",
    verified: true, response: "3 hrs", demo: true,
    about: "Professional artist teaching drawing and painting to kids (5+) and adults. From pencil shading to watercolor landscapes — I structure every level with demonstrations and personal feedback. My students have won multiple inter-school art competitions.",
    highlights: ["All materials guidance provided", "Portfolio preparation for design entrances (NID/NIFT)", "Small groups of 5 students"]
  },
  {
    id: "aditya-rao", name: "Aditya Rao", img: "images/tutor-m8.jpg",
    qual: "B.Sc Sports Science — NIS Certified", exp: 9, fee: 500, rating: 4.7, reviews: 112,
    cat: "sports", subs: ["Cricket Coaching", "Personal Fitness Training"],
    subjects: ["Cricket", "Fitness Training", "Athletic Conditioning"],
    mode: ["Institute"], city: "Faridabad", locality: "Sector 21",
    verified: true, response: "6 hrs", demo: false,
    about: "NIS-certified cricket coach and fitness trainer. I run structured weekend cricket batches for ages 8-18 covering batting technique, bowling action and fielding drills with video analysis. Personal fitness sessions focus on strength, mobility and injury prevention.",
    highlights: ["Video analysis of batting & bowling", "Turf and net practice facility", "Match exposure every month"]
  },
  {
    id: "rakesh-choudhary", name: "Rakesh Choudhary", img: "images/tutor-m9.jpg",
    qual: "Certified Chess Coach (AICF)", exp: 12, fee: 550, rating: 4.8, reviews: 95,
    cat: "sports", subs: ["Badminton Coaching", "Chess Classes"],
    subjects: ["Chess", "Badminton", "Tournament Prep"],
    mode: ["Home Tuition", "Institute"], city: "Gurugram", locality: "Sector 14",
    verified: true, response: "3 hrs", demo: true,
    about: "AICF-certified chess coach and state-level badminton player. I train school kids from beginner to tournament level in chess — openings, middle-game strategy and endgame mastery. Badminton coaching focuses on footwork, strokes and match play.",
    highlights: ["Produced 3 state-level chess players", "Free demo session for chess", "Weekend tournament practice"]
  },
  {
    id: "karan-malhotra", name: "Karan Malhotra", img: "images/tutor-m10.jpg",
    qual: "MBA — NMIMS", exp: 7, fee: 650, rating: 4.6, reviews: 68,
    cat: "it", subs: ["Digital Marketing", "MS Excel"],
    subjects: ["Digital Marketing", "MS Excel", "Google Ads", "SEO"],
    mode: ["Online", "Institute"], city: "Noida", locality: "Sector 62",
    verified: true, response: "2 hrs", demo: true,
    about: "Digital marketing trainer who has managed 50+ crore ad spend for brands. I teach SEO, Google Ads, Meta Ads and analytics with live campaigns — not slides. Excel module covers dashboards, pivot tables and automation used in actual analyst jobs.",
    highlights: ["Live ad campaigns with real budgets", "Google & Meta certification guidance", "Freelancing starter kit included"]
  },
  {
    id: "fatima-sheikh", name: "Fatima Sheikh", img: "images/tutor-f2.jpg",
    qual: "B.Ed, MA Hindi", exp: 10, fee: 400, rating: 4.6, reviews: 83,
    cat: "languages", subs: ["Hindi Language", "Sanskrit"],
    subjects: ["Hindi", "Sanskrit", "CBSE Class 6-10"],
    mode: ["Home Tuition", "Online"], city: "Delhi", locality: "Jamia Nagar",
    verified: true, response: "4 hrs", demo: true,
    about: "Hindi and Sanskrit teacher for CBSE students of Class 6-10. Strong grip over vyakaran (grammar), literature explanations and answer presentation. I also teach spoken Hindi to expats and foreign students online.",
    highlights: ["Grammar made simple with tricks", "Board-pattern answer writing practice", "Spoken Hindi for NRI/expat learners"]
  }
];

/* ---------- Testimonials ---------- */
BIJTO.testimonials = [
  { img: "images/parent-f1.jpg", name: "Ritu Malhotra", role: "Parent of Class 8 student", city: "New Delhi", stars: 5,
    text: "I found a wonderful Maths tutor for my son within 2 days of posting on BIJTO. The free demo class helped us decide before paying anything. His school score jumped from 62% to 89% in one term!" },
  { img: "images/student-m2.jpg", name: "Ankit Sharma", role: "NEET Aspirant", city: "Ghaziabad", stars: 5,
    text: "My Biology teacher from BIJTO cleared every NCERT line for me and gave unlimited doubts support. The per-topic tests were exactly like NEET. I improved my mock score by 80 marks in 3 months." },
  { img: "images/student-f1.jpg", name: "Sanya Kapoor", role: "Class 10 Student", city: "Gurugram", stars: 5,
    text: "I was scared of Science. My tutor explains everything with real examples and never rushes. I scored 94 in my Class 10 board Science paper — my parents were shocked!" },
  { img: "images/parent-m1.jpg", name: "Rahul Tiwari", role: "Parent of Class 6 student", city: "Noida", stars: 4,
    text: "Booked spoken English classes for my daughter. The teacher was verified and experienced. Liked that I could read genuine reviews before booking the free demo. Customer support responded quickly too." },
  { img: "images/student-f2.jpg", name: "Pooja Nair", role: "Guitar Student", city: "Faridabad", stars: 5,
    text: "Started guitar at 28 — was nervous! My tutor was so patient. I played my first full song in 3 weeks and now my whole family does weekend jam sessions. Best decision ever." },
  { img: "images/tutor-m3.jpg", name: "Arjun Mehta", role: "Guitar Tutor on BIJTO", city: "Gurugram", stars: 5,
    text: "As a tutor, BIJTO's simple ₹99/month subscription model is perfect — no per-lead charges, no commission on my fee, ever. During launch the subscription is free. I filled my weekend slots within a month with genuine students nearby." }
];

/* ---------- Helpers ---------- */
BIJTO.stars = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

BIJTO.tutorCard = t => `
<article class="tutor-card reveal">
  <span class="badge badge-free tc-free">FREE Demo</span>
  <div class="tc-top">
    <img class="tc-avatar" src="${t.img}" alt="${t.name} — ${t.subjects[0]} tutor" loading="lazy">
    <div class="tc-id">
      <h3>${t.name}
        <span class="tc-verified"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Verified</span>
      </h3>
      <p class="tc-qual">${t.qual}</p>
      <div class="tc-rating"><span class="stars">${BIJTO.stars(t.rating)}</span> <b>${t.rating}</b> (${t.reviews} reviews)</div>
    </div>
  </div>
  <div class="tc-tags">${t.subjects.slice(0, 4).map(s => `<span>${s}</span>`).join("")}</div>
  <div class="tc-meta">
    <div><b>${t.exp} yrs</b><small>Experience</small></div>
    <div><b>₹${t.fee}</b><small>Per hour</small></div>
    <div><b>${t.mode[0]}</b><small>Mode</small></div>
  </div>
  <div class="tc-actions">
    <a class="btn btn-primary" href="/tutor-profile?id=${t.id}" onclick="BIJTO.toast('Opening tutor profile...')">View Profile</a>
    <a class="btn btn-outline" href="/tutor-profile?id=${t.id}#contact">Book Free Demo</a>
  </div>
</article>`;

export default BIJTO;

/* ---------- Tutor form option lists (shared by signup + dashboard) ---------- */
export const SUBJECT_OPTIONS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "Science", "English", "Hindi",
  "Sanskrit", "Social Science", "Computer Science", "Accountancy", "Economics",
  "Business Studies", "French", "Spanish", "German", "Japanese",
  "Python", "Java", "Web Development", "Data Science", "Digital Marketing", "MS Excel",
  "Guitar", "Keyboard / Piano", "Vocal Singing", "Tabla", "Violin", "Harmonium",
  "Bharatanatyam", "Kathak", "Hip-Hop Dance", "Bollywood Dance", "Zumba",
  "Drawing", "Painting", "Yoga", "Cooking", "Chess", "Public Speaking",
  "Cricket", "Badminton", "Football", "Swimming", "Karate / Martial Arts", "Fitness Training",
];
export const CLASS_OPTIONS = [
  "Nursery-KG", "Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12",
  "College / Graduation", "Competitive Exams (JEE, NEET, UPSC...)", "Hobby & Skill Classes",
];
export const BOARD_OPTIONS = ["CBSE", "ICSE", "UP Board", "UK Board (Uttarakhand)", "IB", "IGCSE", "Other State Board"];
