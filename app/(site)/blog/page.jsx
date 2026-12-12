export const metadata = {
  title: "Blog \u2014 Learning Guides, Exam Tips & Study Plans | BIJTO",
  description: "Practical learning guides from BIJTO's top tutors: board exam study plans, spoken English habits, Python career advice, NCERT study methods and parenting tips for Indian students.",
};

export default function BlogPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Blog</span></div>
    <h1>Learning <span className="grad-word">guides &amp; tips</span></h1>
    <p className="ph-sub">Study plans, exam strategies and parenting tips from BIJTO's top tutors.</p>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">From the tutor community</span>
      <h2>Guides that make a difference in <span className="grad-word">90 days or less</span></h2>
      <p>Written by verified BIJTO tutors who teach these very subjects every day — no generic advice, only what works in Indian classrooms and homes.</p>
    </div>
    <div className="blog-grid">
      <a className="blog-card reveal" href="/blog-details">
        <img src="images/cat-exam.jpg" alt="Student preparing for board exams with notes and sample papers" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Exam Prep</b><span>6 min read</span></div>
          <h3>Board Exams 2026: a 90-day study plan that actually works</h3>
          <p>Our top tutors share the exact revision timetable, subject priority and mock-test strategy used by toppers.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="1" href="/blog-details">
        <img src="images/cat-language.jpg" alt="Learners practising spoken English conversation together" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Languages</b><span>5 min read</span></div>
          <h3>7 daily habits that make spoken English practice stick</h3>
          <p>Small, science-backed routines — from shadowing to the 15-minute diary — that beat one big weekly class.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="2" href="/blog-details">
        <img src="images/hero-online.jpg" alt="Student attending an online tuition class on a laptop at home" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Parenting</b><span>4 min read</span></div>
          <h3>Online vs home tuition: which is right for your child?</h3>
          <p>Fees, safety, attention and results — an honest comparison to help parents choose without confusion.</p>
        </div>
      </a>
      <a className="blog-card reveal" href="/blog-details">
        <img src="images/cat-it.jpg" alt="Programming learner writing Python code on a laptop" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Careers</b><span>7 min read</span></div>
          <h3>Why Python is still the smartest first language in 2026</h3>
          <p>From Class 8 school projects to your first data-science internship — how Python opens more career doors than any other language.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="1" href="/blog-details">
        <img src="images/cat-guitar.jpg" alt="Adult learner practising guitar chords at home" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Hobbies</b><span>5 min read</span></div>
          <h3>Learning guitar as an adult: what nobody tells you</h3>
          <p>Finger pain, chord walls and the myth of talent — a trainer's honest guide to playing your first song in 30 days.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="2" href="/blog-details">
        <img src="images/cat-academic.jpg" alt="Student making notes from an NCERT textbook" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Study Tips</b><span>6 min read</span></div>
          <h3>The NCERT-first method that toppers swear by</h3>
          <p>Why 95+ scorers finish the prescribed textbook three times before touching a single reference book.</p>
        </div>
      </a>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Get weekly tutoring tips in your inbox</h2>
        <p>Join 86,000+ learners and parents — one practical email every week on studying smarter, exam strategy and choosing the right tutor.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Join BIJTO Free</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
