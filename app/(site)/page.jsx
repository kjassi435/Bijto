export const metadata = {
  title: "BIJTO \u2014 Find Best Home Tutors, Trainers & Institutes Near You | Free Demo Class",
  description: "Find 25,000+ verified home tutors for Class 1-12 tuition at your doorstep, JEE, NEET, UPSC, spoken English, guitar, dance, coding, yoga & 500+ skills. Book a FREE demo class. Free for students. Tutors: simple \u20b999/month subscription (free during launch, no per-lead charges).",
};

export default function HomePage() {
  return (
    <main>
<section className="hero">
  <div className="container hero-in">
    <div>
      <span className="hero-eyebrow"><b>NEW</b> Launch offer — free for students &amp; tutors</span>
      <h1>Find the Best <span className="grad-word">Tutors, Trainers &amp; Institutes</span> Near You</h1>
      <p className="hero-sub">India's growing <strong>home tuition</strong> marketplace — verified home tutors at your doorstep across Delhi NCR for school tuition, competitive exams, languages, music, dance, IT &amp; 500+ skills. Book a <strong>FREE demo class at home</strong> today.</p>

      <form className="search-hero" id="heroSearch" role="search">
        <div className="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <label className="sr-only" htmlFor="hs-what" style={{position: "absolute", left: "-9999px"}}>What do you want to learn?</label>
          <input id="hs-what" type="text" placeholder="What do you want to learn? e.g. Class 10 Maths" list="hs-list" />
          <datalist id="hs-list">
            <option value="Class 10 Maths Tuition"></option><option value="Spoken English"></option>
            <option value="Guitar Classes"></option><option value="Python Training"></option>
            <option value="IIT JEE Coaching"></option><option value="Yoga Classes"></option>
          </datalist>
        </div>
        <div className="search-field">
          <label htmlFor="hs-cat" style={{position: "absolute", left: "-9999px"}}>Category</label>
          <select id="hs-cat">
            <option value="">All Categories</option>
            <option value="academic">Academic Tuition</option><option value="exam">Exam Coaching</option>
            <option value="it">IT Courses</option><option value="languages">Languages</option>
            <option value="music">Music Classes</option><option value="dance">Dance Classes</option>
            <option value="hobby">Arts &amp; Hobbies</option><option value="sports">Sports &amp; Fitness</option>
          </select>
        </div>
        <div className="search-field">
          <label htmlFor="hs-city" style={{position: "absolute", left: "-9999px"}}>City</label>
          <select id="hs-city"><option value="">All Cities</option><option>Delhi</option><option>Noida</option><option>Gurugram</option><option>Faridabad</option><option>Ghaziabad</option></select>
        </div>
        <button className="btn btn-primary" type="submit">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>Search
        </button>
      </form>

      <div className="hero-chips">
        <span>Popular:</span>
        <a className="chip" href="/find-tutors?q=mathematics">Maths Tuition</a>
        <a className="chip" href="/find-tutors?q=spoken english">Spoken English</a>
        <a className="chip" href="/find-tutors?q=jee">JEE Coaching</a>
        <a className="chip" href="/find-tutors?q=guitar">Guitar</a>
        <a className="chip" href="/find-tutors?q=yoga">Yoga</a>
      </div>

      <div className="hero-stats">
        <div className="hstat"><b><em>+</em><span data-count="25000">0</span></b><span>Verified Tutors</span></div>
        <div className="hstat"><b><em>+</em><span data-count="86000">0</span></b><span>Happy Students</span></div>
        <div className="hstat"><b><em>+</em><span data-count="12000">0</span></b><span>Genuine Reviews</span></div>
      </div>
    </div>

    <div className="hero-media">
      <span className="hero-card-badge">100% FREE Demo Class</span>
      <img src="images/hero-tuition.jpg" alt="Home tutor teaching a school student at a study table" width="600" height="480" />
      <div className="hero-card hero-card-1">
        <img src="images/tutor-f1.jpg" alt="Tutor Priya Sharma" />
        <div><div className="t">Priya Sharma</div><div className="s">Mathematics Tutor <span className="stars">★★★★★</span></div></div>
      </div>
      <div className="hero-card hero-card-2">
        <img src="images/tutor-m2.jpg" alt="IT trainer Vikram Singh" />
        <div><div className="t">Vikram Singh</div><div className="s">Python Trainer — 500+ students placed</div></div>
      </div>
    </div>
  </div>
</section>


<div className="marquee" aria-hidden="true">
  <div className="marquee-track">
    <span>Class 1-12 Tuition</span><span>IIT JEE</span><span>NEET</span><span>Spoken English</span><span>Guitar</span><span>Yoga</span><span>Python</span><span>Bharatanatyam</span><span>UPSC</span><span>IELTS</span><span>Cricket</span><span>Chess</span><span>Digital Marketing</span><span>French</span>
    <span>Class 1-12 Tuition</span><span>IIT JEE</span><span>NEET</span><span>Spoken English</span><span>Guitar</span><span>Yoga</span><span>Python</span><span>Bharatanatyam</span><span>UPSC</span><span>IELTS</span><span>Cricket</span><span>Chess</span><span>Digital Marketing</span><span>French</span>
  </div>
</div>


<section className="sec" id="categories">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Browse by category</span>
      <h2>What do you want to <span className="grad-word">learn</span> today?</h2>
      <p>From school books to guitars to code — 500+ skills taught by verified teachers near you.</p>
    </div>
    <div className="cat-grid">
      <a className="cat-tile reveal" href="/category-detail?cat=academic">
        <img src="images/cat-academic.jpg" alt="School students studying together in a classroom" loading="lazy" />
        <div className="ct-body">
          <h3>Academic Tuition <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Class 1-12 &amp; college, all boards</p>
          <span className="ct-count">3,200+ tutors</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="1" href="/category-detail?cat=exam">
        <img src="images/cat-exam.jpg" alt="Students preparing for competitive exams" loading="lazy" />
        <div className="ct-body">
          <h3>Exam Coaching <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>JEE, NEET, UPSC, SSC, CAT, IELTS</p>
          <span className="ct-count">1,850+ tutors</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="2" href="/category-detail?cat=it">
        <img src="images/cat-it.jpg" alt="Programming code on a laptop" loading="lazy" />
        <div className="ct-body">
          <h3>IT Courses <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Python, web dev, data science</p>
          <span className="ct-count">940+ trainers</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="3" href="/category-detail?cat=languages">
        <img src="images/cat-language.jpg" alt="Adults practicing English conversation in a class" loading="lazy" />
        <div className="ct-body">
          <h3>Languages <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Spoken English &amp; 10+ languages</p>
          <span className="ct-count">1,105+ tutors</span>
        </div>
      </a>
      <a className="cat-tile reveal" href="/category-detail?cat=music">
        <img src="images/cat-guitar.jpg" alt="Learning to play the guitar" loading="lazy" />
        <div className="ct-body">
          <h3>Music Classes <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Guitar, keyboard, singing, tabla</p>
          <span className="ct-count">860+ teachers</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="1" href="/category-detail?cat=dance">
        <img src="images/cat-dance.jpg" alt="Bharatanatyam dancer performing on stage" loading="lazy" />
        <div className="ct-body">
          <h3>Dance Classes <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Bharatanatyam, hip-hop, Zumba</p>
          <span className="ct-count">720+ choreographers</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="2" href="/category-detail?cat=hobby">
        <img src="images/cat-arts.jpg" alt="Artist painting on a canvas" loading="lazy" />
        <div className="ct-body">
          <h3>Arts &amp; Hobbies <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Drawing, yoga, cooking, chess</p>
          <span className="ct-count">980+ experts</span>
        </div>
      </a>
      <a className="cat-tile reveal" data-d="3" href="/category-detail?cat=sports">
        <img src="images/cat-sports.jpg" alt="Kids practicing cricket at an academy" loading="lazy" />
        <div className="ct-body">
          <h3>Sports &amp; Fitness <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></h3>
          <p>Cricket, badminton, fitness</p>
          <span className="ct-count">545+ coaches</span>
        </div>
      </a>
    </div>
  </div>
</section>


<div className="class-strip">
  <div className="container">
    <span className="cs-label">Tuition by class:</span>
    <a href="/find-tutors?q=class 1-5">Class 1-5</a>
    <a href="/find-tutors?q=class 6-8">Class 6-8</a>
    <a href="/find-tutors?q=class 9-10">Class 9-10</a>
    <a href="/find-tutors?q=class 11-12">Class 11-12</a>
    <a href="/find-tutors?q=b.tech">B.Tech</a>
    <a href="/find-tutors?q=b.com">B.Com</a>
    <span className="cs-label">Exams:</span>
    <a href="/find-tutors?q=jee">JEE</a>
    <a href="/find-tutors?q=neet">NEET</a>
    <a href="/find-tutors?q=upsc">UPSC</a>
    <a href="/find-tutors?q=ielts">IELTS</a>
  </div>
</div>


<section className="sec sec-soft" id="home-tutor">
  <div className="container about-grid">
    <div className="reveal">
      <img src="images/hero-tuition.jpg" alt="Home tutor teaching a student at home in Delhi NCR" loading="lazy" />
    </div>
    <div className="reveal" data-d="1">
      <span className="eyebrow">Home Tuition</span>
      <h2 style={{margin: "14px 0 12px"}}>A verified home tutor, <span className="grad-word">at your doorstep</span></h2>
      <p>Parents across Delhi NCR trust BIJTO to bring the right teacher home. A home tutor means personal attention, flexible timings and learning in the comfort of your own home — for school subjects, competitive exams, languages, music, coding and 500+ skills.</p>
      <ul className="tick-list">
        <li>Verified home tutors near you — Delhi, Noida, Gurugram, Faridabad &amp; Ghaziabad</li>
        <li>Free demo class at your home before you pay anything</li>
        <li>Class 1–12, JEE/NEET, spoken English, guitar, coding &amp; more</li>
        <li>Pay the tutor directly — BIJTO takes 0% commission</li>
      </ul>
      <div style={{display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "20px"}}>
        <a className="btn btn-primary" href="/find-tutors?mode=Home">Find a Home Tutor</a>
        <a className="btn btn-outline" href="/register">Post Your Need — Free</a>
      </div>
      <div style={{display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "18px"}}>
      <a className="chip" href="/find-tutors?city=Delhi">Delhi</a>
      <a className="chip" href="/find-tutors?city=Noida">Noida</a>
      <a className="chip" href="/find-tutors?city=Gurugram">Gurugram</a>
      <a className="chip" href="/find-tutors?city=Faridabad">Faridabad</a>
      <a className="chip" href="/find-tutors?city=Ghaziabad">Ghaziabad</a>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Top rated this month</span>
      <h2>Meet our <span className="grad-word">best tutors</span> near you</h2>
      <p>Handpicked, verified and loved by students. Book a free demo before you commit.</p>
    </div>
    <div className="car-wrap">
      <button className="car-btn prev" aria-label="Previous tutors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg></button>
      <div className="car-track" id="featuredTutors"></div>
      <button className="car-btn next" aria-label="Next tutors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg></button>
    </div>
    <p style={{textAlign: "center", margin: "22px 0 0"}}><a className="btn btn-outline" href="/find-tutors">Browse all 25,000+ tutors</a></p>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Simple 3 steps</span>
      <h2>How <span className="grad-word">BIJTO</span> works</h2>
      <p>No middlemen, no spam — connect directly with the right teacher for free.</p>
    </div>
    <div className="steps">
      <div className="step reveal">
        <div className="step-num">1</div>
        <h3>Tell us what you need</h3>
        <p>Post your learning requirement in 30 seconds — class, subject, budget and your area. It's always free for students &amp; parents.</p>
        <div className="step-img"><img src="images/hero-online.jpg" alt="Student posting a learning requirement online" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="1">
        <div className="step-num">2</div>
        <h3>Get matched with verified tutors</h3>
        <p>Receive responses from background-verified teachers near you. Compare qualifications, experience, fee and genuine student reviews.</p>
        <div className="step-img"><img src="images/cat-classroom.jpg" alt="Teacher explaining a concept to students" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="2">
        <div className="step-num">3</div>
        <h3>Book a free demo &amp; start</h3>
        <p>Take a free demo class with any tutor you like. Happy with the teaching? Start regular classes — pay the tutor directly.</p>
        <div className="step-img"><img src="images/teacher-success.jpg" alt="Happy tutor and students celebrating learning success" loading="lazy" /></div>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft" id="pricing">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">For tutors &amp; institutes</span>
      <h2>Grow your teaching business — <span className="grad-word">one simple subscription</span>, never commission</h2>
      <p>Free profile, free enquiries during launch. Later, one simple ₹99/month subscription with unlimited enquiries. Keep 100% of your tuition fee.</p>
    </div>
    <div className="price-grid">
      <div className="plan reveal">
        <h3>Student Profile</h3>
        <div className="p-price"><b>Free</b><small>forever</small></div>
        <span className="p-lead">₹0 — for students &amp; parents</span>
        <ul className="tick-list">
          <li>Unlimited tutor search &amp; comparison</li>
          <li>Contact &amp; chat with any tutor</li>
          <li>Free demo classes, always</li>
          <li>Genuine reviews from real students</li>
        </ul>
        <a className="btn btn-outline btn-block" href="/register">Create Free Student Profile</a>
      </div>
      <div className="plan plan-hot reveal" data-d="1">
        <span className="plan-flag">LAUNCH OFFER</span>
        <h3>Tutor — Free Launch</h3>
        <div className="p-price"><b>₹0</b><s>₹99/month</s></div>
        <span className="p-lead">Limited period — subscription free during launch</span>
        <ul className="tick-list">
          <li>Free profile with photo, video &amp; reviews</li>
          <li>All student enquiries FREE during launch</li>
          <li>Top placement in category searches</li>
          <li>Direct student contact — no middlemen</li>
        </ul>
        <a className="btn btn-primary btn-block" href="/become-a-tutor">Start Teaching Free</a>
      </div>
      <div className="plan reveal" data-d="2">
        <h3>Tutor — ₹99/Month Subscription</h3>
        <div className="p-price"><b>₹99<small>/month</small></b></div>
        <span className="p-lead">after launch — no per-lead charges, no commission</span>
        <ul className="tick-list">
          <li>Unlimited student enquiries included</li>
          <li>One simple price — cancel anytime</li>
          <li>0% commission on your earnings</li>
          <li>Institute accounts with multiple teachers</li>
        </ul>
        <a className="btn btn-outline btn-block" href="/pricing">See Full Pricing</a>
      </div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Why 86,000+ learners chose us</span>
      <h2>Why students &amp; parents <span className="grad-word">trust BIJTO</span></h2>
    </div>
    <div className="feat-grid">
      <div className="feat reveal">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg></div>
        <h3>Verified Tutors Only</h3>
        <p>Phone, ID &amp; qualification checks on every teacher before their profile goes live.</p>
      </div>
      <div className="feat reveal" data-d="1">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v8" /><path d="m16.24 7.76-2.12 2.12" /><circle cx="12" cy="14" r="8" /><path d="M12 14l-4.24 4.24" /></svg></div>
        <h3>Free Demo Class</h3>
        <p>Try before you pay — every tutor offers a no-cost demo session for students.</p>
      </div>
      <div className="feat reveal" data-d="2">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg></div>
        <h3>Real Student Reviews</h3>
        <p>12,000+ authentic reviews — only students who actually took classes can write one.</p>
      </div>
      <div className="feat reveal" data-d="3">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3c0 3 2 5 5 5h0" /><path d="M16 3h3a2 2 0 0 1 2 2v3c0 3-2 5-5 5h0" /><rect x="8" y="12" width="8" height="9" rx="1" /></svg></div>
        <h3>Zero Commission</h3>
        <p>Tutors keep 100% of their fee. We never take a cut — that keeps classes affordable.</p>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-red">
  <div className="container">
    <div className="stats-band">
      <div className="stat reveal"><b><em>+</em><span data-count="25000">0</span></b><span>Verified Tutors</span></div>
      <div className="stat reveal" data-d="1"><b><em>+</em><span data-count="86000">0</span></b><span>Happy Students</span></div>
      <div className="stat reveal" data-d="2"><b><em>+</em><span data-count="500">0</span></b><span>Skills &amp; Subjects</span></div>
      <div className="stat reveal" data-d="3"><b><em>+</em><span data-count="5">0</span></b><span>Locations Covered</span></div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Success stories</span>
      <h2>Loved by students, <span className="grad-word">trusted by parents</span></h2>
    </div>
    <div className="car-wrap">
      <button className="car-btn prev" aria-label="Previous reviews"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg></button>
      <div className="car-track tst-grid" id="tstWrap"></div>
      <button className="car-btn next" aria-label="Next reviews"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg></button>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Near you</span>
      <h2>Find tutors in <span className="grad-word">your city</span></h2>
      <p>Home tuition &amp; online classes across Delhi NCR — Delhi, Noida, Gurugram, Faridabad &amp; Ghaziabad.</p>
    </div>
    <div className="city-grid" id="cityWrap"></div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Learning guides</span>
      <h2>Tips &amp; guides from our <span className="grad-word">tutor community</span></h2>
    </div>
    <div className="blog-grid">
      <a className="blog-card reveal" href="/blog-details">
        <img src="images/cat-exam.jpg" alt="Student preparing for board exams with notes" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Exam Prep</b><span>6 min read</span></div>
          <h3>Board Exams 2026: a 90-day study plan that actually works</h3>
          <p>Our top tutors share the exact revision timetable, subject priority and mock-test strategy used by toppers.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="1" href="/blog-details">
        <img src="images/cat-language.jpg" alt="Adults practicing spoken English" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Languages</b><span>5 min read</span></div>
          <h3>7 daily habits that make spoken English practice stick</h3>
          <p>Small, science-backed routines — from shadowing to the 15-minute diary — that beat one big weekly class.</p>
        </div>
      </a>
      <a className="blog-card reveal" data-d="2" href="/blog-details">
        <img src="images/hero-online.jpg" alt="Student learning online on a laptop" loading="lazy" />
        <div className="blog-body">
          <div className="blog-meta"><b>Parenting</b><span>4 min read</span></div>
          <h3>Online vs home tuition: which is right for your child?</h3>
          <p>Fees, safety, attention and results — an honest comparison to help parents choose without confusion.</p>
        </div>
      </a>
    </div>
    <p style={{textAlign: "center", margin: "22px 0 0"}}><a className="btn btn-outline" href="/blog">Read all guides</a></p>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Good to know</span>
      <h2>Frequently asked <span className="grad-word">questions</span></h2>
    </div>
    <div className="faq-wrap">
      <details className="faq" open={true}>
        <summary>Is BIJTO really free for students?</summary>
        <p className="faq-a">Yes — completely. Searching tutors, comparing profiles, booking demo classes and contacting teachers costs students and parents nothing, forever. You only pay the tutor's fee for the actual classes, directly to them.</p>
      </details>
      <details className="faq">
        <summary>How do I know the tutors are genuine?</summary>
        <p className="faq-a">Every tutor completes phone + email verification, government ID checks and qualification screening before their profile goes live. Look for the green "Verified" badge on profiles, and read reviews written only by students who took classes.</p>
      </details>
      <details className="faq">
        <summary>How does the free demo class work?</summary>
        <p className="faq-a">Shortlist any tutor and click "Book Free Demo". The tutor contacts you within their usual response time and takes a 30-minute intro session — online or at your home — so you and your child can decide before paying anything.</p>
      </details>
      <details className="faq">
        <summary>How does the tutor subscription work?</summary>
        <p className="faq-a">Tutors create a free profile and receive verified student enquiries (leads). During our launch period, every lead is free. After launch, tutors pay one simple ₹99/month subscription and receive unlimited student enquiries — no per-lead charges and no commission on earnings, ever.</p>
      </details>
      <details className="faq">
        <summary>Can I switch tutors if I'm not satisfied?</summary>
        <p className="faq-a">Absolutely. Since we never lock you into packages and take no commission, you're free to take demos with as many tutors as you like and switch anytime. Your money stays between you and your tutor.</p>
      </details>
    </div>
    <p style={{textAlign: "center", margin: "24px 0 0"}}><a className="btn btn-outline btn-sm" href="/faq">View all FAQs</a></p>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Start your learning journey today</h2>
        <p>Students join free. Tutors grow free. Why wait?</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Post Learning Need — Free</a>
          <a className="btn btn-ghost-white" href="/become-a-tutor">Join as a Tutor</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
