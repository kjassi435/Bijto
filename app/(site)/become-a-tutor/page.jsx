export const metadata = {
  title: "Join as a Tutor \u2014 Free Profile, \u20b999/Month Subscription, 0% Commission | BIJTO",
  description: "Create a free tutor profile on BIJTO and reach 86,000+ students. Subscription is free during launch, then just \u20b999/month with unlimited enquiries. No per-lead charges, 0% commission \u2014 keep 100% of your tuition fee.",
};

const SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "Science", "English", "Hindi",
  "Sanskrit", "Social Science", "Computer Science", "Accountancy", "Economics",
  "Business Studies", "French", "Spanish", "German", "Japanese",
  "Python", "Java", "Web Development", "Data Science", "Digital Marketing", "MS Excel",
  "Guitar", "Keyboard / Piano", "Vocal Singing", "Tabla", "Violin", "Harmonium",
  "Bharatanatyam", "Kathak", "Hip-Hop Dance", "Bollywood Dance", "Zumba",
  "Drawing", "Painting", "Yoga", "Cooking", "Chess", "Public Speaking",
  "Cricket", "Badminton", "Football", "Swimming", "Karate / Martial Arts", "Fitness Training",
];

const CLASSES = [
  "Nursery-KG", "Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12",
  "College / Graduation", "Competitive Exams (JEE, NEET, UPSC...)", "Hobby & Skill Classes",
];

const BOARDS = ["CBSE", "ICSE", "UP Board", "UK Board (Uttarakhand)", "IB", "IGCSE", "Other State Board"];

export default function BecomeATutorPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>For Tutors</span></div>
    <h1>Teach what you love. <span className="grad-word">Grow free</span> with BIJTO</h1>
    <p className="ph-sub">Reach 86,000+ students and parents actively searching for tutors, trainers and institutes — a free profile, free launch leads and zero commission on your hard-earned fee.</p>
    <div className="ph-stats">
      <div><b>₹0</b><span>Profile cost</span></div>
      <div><b>₹0</b><span>Commission on your fee</span></div>
      <div><b>25,000+</b><span>Tutors already teaching</span></div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container about-grid">
    <div>
      <h2>Why 12,000+ tutors teach with BIJTO</h2>
      <p style={{color: "var(--muted)", margin: "12px 0 18px"}}>Whether you teach Class 10 Maths at home or Python online, BIJTO sends you genuine students in your city — without eating into your earnings.</p>
      <ul className="tick-list">
        <li>Free profile with photos &amp; intro video — build a rich, trusted presence at zero cost.</li>
        <li>All student leads FREE during launch — every enquiry is yours, with no limits.</li>
        <li>Simple subscription after launch: just ₹99/month — no per-lead charges, ever.</li>
        <li>0% commission — keep 100% of your tuition fee. We never touch your earnings.</li>
        <li>Direct student contact — call or WhatsApp students and parents yourself, no middlemen.</li>
        <li>Verified student enquiries — every lead is phone-checked, so no fake numbers.</li>
        <li>Performance badges — earn Top Rated, Fast Responder &amp; Super Tutor as you teach.</li>
        <li>Dedicated support — a real tutor-success manager on call, plus profile tips that convert.</li>
      </ul>
      <div style={{display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px"}}>
        <a className="btn btn-primary" href="#tutor-form">Create FREE Tutor Profile</a>
        <a className="btn btn-outline" href="/pricing">See Full Pricing</a>
      </div>
    </div>
    <img src="images/tutor-m10.jpg" alt="Tutor with laptop bag walking to a home tuition class" loading="lazy" width="600" height="600" />
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Simple 3 steps</span>
      <h2>How you <span className="grad-word">get students</span></h2>
      <p>From profile to first class — most tutors receive their first enquiry within 48 hours of going live.</p>
    </div>
    <div className="steps">
      <div className="step reveal">
        <div className="step-num">1</div>
        <h3>Create your free profile</h3>
        <p>Takes just 2 minutes. Add your subjects, cities and hourly fee — photos and a short intro video make students choose you.</p>
        <div className="step-img"><img src="images/teacher-success.jpg" alt="Happy tutor after creating a free profile on BIJTO" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="1">
        <div className="step-num">2</div>
        <h3>Get verified</h3>
        <p>A quick phone, government ID and qualification check. Once cleared, your profile earns the green Verified badge students look for.</p>
        <div className="step-img"><img src="images/hero-online.jpg" alt="Tutor completing verification details online on a laptop" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="2">
        <div className="step-num">3</div>
        <h3>Receive &amp; accept leads</h3>
        <p>Students see you in search results for your subject and city. Accept the enquiries you like and respond directly — free during launch.</p>
        <div className="step-img"><img src="images/cat-classroom.jpg" alt="Tutor teaching a student in a classroom" loading="lazy" /></div>
      </div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Tutor pricing</span>
      <h2>One flat price. <span className="grad-word">Zero surprises.</span></h2>
      <p>One simple monthly subscription, no commission on your classes, no per-lead charges — ever.</p>
    </div>
    <div className="lead-box">
      <div>
        <h3>₹99/month subscription. Simple. Ever.</h3>
        <p style={{color: "var(--muted)"}}>During our launch period the subscription is completely free for every tutor. Afterwards, it's one flat ₹99/month with unlimited enquiries and no per-lead charges. That's the whole model.</p>
        <ul className="tick-list">
          <li>Unlimited enquiries included — accept as many students as you can teach.</li>
          <li>One simple monthly price — no hidden charges, ever.</li>
          <li>Institute accounts available — list multiple teachers under one profile.</li>
        </ul>
      </div>
      <div className="lead-flow">
        <div className="lf"><b>1</b><div><h4>Student posts a requirement</h4><p>A student or parent shares their subject, class, budget, area and timings.</p></div></div>
        <div className="lf"><b>2</b><div><h4>BIJTO matches verified tutors nearby</h4><p>We instantly shortlist tutors by subject, city, mode of teaching and fee.</p></div></div>
        <div className="lf"><b>3</b><div><h4>You accept the lead — free during launch</h4><p>With your ₹99/month subscription you receive unlimited enquiries — no per-lead charge.</p></div></div>
        <div className="lf"><b>4</b><div><h4>Class starts, you keep 100% of your fee</h4><p>Teach and collect your fee directly from the student. We never take a cut.</p></div></div>
      </div>
    </div>
    <div className="plan plan-hot" style={{maxWidth: "460px", margin: "46px auto 0"}}>
      <span className="plan-flag">LAUNCH OFFER</span>
      <h3>Tutor Launch Plan</h3>
      <div className="p-price"><b>₹0</b><s>₹99</s><small>/month</small></div>
      <span className="p-lead">Normally ₹99/month — completely free during launch</span>
      <ul className="tick-list">
        <li>Free profile with photos, video &amp; reviews</li>
        <li>Unlimited student enquiries during launch</li>
        <li>0% commission on your earnings</li>
        <li>Simple ₹99/month subscription after launch — cancel anytime</li>
      </ul>
      <a className="btn btn-primary btn-block" href="#tutor-form">Claim Free Launch Access</a>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Tutor stories</span>
      <h2>Tutors growing with <span className="grad-word">BIJTO</span></h2>
      <p>Real teachers, real batches — here's what teaching on BIJTO looks like.</p>
    </div>
    <div className="tst-grid">
      <article className="tst reveal">
        <span className="tst-quote">"</span>
        <span className="stars">★★★★★</span>
        <p>I joined just to fill a couple of empty weekend slots — within a month my Saturdays and Sundays were fully booked with students from my own locality. The enquiries came with real phone numbers, so I could simply call and close.</p>
        <div className="tst-who"><img src="images/tutor-m3.jpg" alt="Arjun Mehta \u2014 guitar tutor in Pune" loading="lazy" /><div><b>Arjun Mehta</b><small>Guitar Tutor, Pune</small></div></div>
      </article>
      <article className="tst reveal" data-d="1">
        <span className="tst-quote">"</span>
        <span className="stars">★★★★★</span>
        <p>No commission means my fee stays affordable for parents. I charge what my teaching is worth and every rupee stays with me — that's exactly why my students continue year after year.</p>
        <div className="tst-who"><img src="images/tutor-f1.jpg" alt="Priya Sharma \u2014 maths tutor in Delhi" loading="lazy" /><div><b>Priya Sharma</b><small>Maths Tutor, Delhi</small></div></div>
      </article>
      <article className="tst reveal" data-d="2">
        <span className="tst-quote">"</span>
        <span className="stars">★★★★★</span>
        <p>The leads are genuine students, not time-wasters. In four months I converted eleven enquiries into a weekend Python batch for working professionals. Best part — no monthly subscription eating into my earnings.</p>
        <div className="tst-who"><img src="images/tutor-m2.jpg" alt="Vikram Singh \u2014 IT trainer in Noida" loading="lazy" /><div><b>Vikram Singh</b><small>IT Trainer, Noida</small></div></div>
      </article>
    </div>
  </div>
</section>


<section className="sec" id="tutor-form" style={{scrollMarginTop: "110px"}}>
  <div className="container">
    <div className="form-card" style={{maxWidth: "760px", margin: "0 auto"}}>
      <h2>Create your free tutor profile</h2>
      <p style={{color: "var(--muted)", margin: "8px 0 24px"}}>Tell us what and where you teach — our team verifies your details and activates your profile within 24 hours.</p>
      <form id="tutorRegisterForm">
        <div className="form-grid">
          <div className="field">
            <label>Full Name <i>*</i></label>
            <input required={true} name="name" type="text" placeholder="e.g. Rohit Sharma" />
          </div>
          <div className="field">
            <label>Email <i>*</i></label>
            <input required={true} name="email" type="email" placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="field">
            <label>Mobile Number <i>*</i></label>
            <input required={true} name="phone" type="tel" pattern="[0-9+ ]{10,15}" placeholder="+91 98XXXXXX21" />
          </div>
          <div className="field">
            <label>Create Password <i>*</i></label>
            <input required={true} name="password" type="password" minLength="6" autoComplete="new-password" placeholder="Kam se kam 6 characters" />
          </div>
          <div className="field">
            <label>City <i>*</i></label>
            <select name="city" required={true}>
              <option value="" disabled={true}>Select your city</option>
              <option>Delhi</option>
              <option>Noida</option>
              <option>Gurugram</option>
              <option>Faridabad</option>
              <option>Ghaziabad</option>
            </select>
          </div>
          <div className="field">
            <label>Primary Subject / Category <i>*</i></label>
            <select name="category" required={true}>
              <option value="" disabled={true}>Select a category</option>
              <option>Academic Tuition</option>
              <option>Exam Coaching</option>
              <option>IT Courses</option>
              <option>Languages</option>
              <option>Music Classes</option>
              <option>Dance Classes</option>
              <option>Arts &amp; Hobbies</option>
              <option>Sports &amp; Fitness</option>
            </select>
          </div>
          <div className="field">
            <label>Teaching Mode</label>
            <select name="mode">
              <option>All</option>
              <option>Online</option>
              <option>Home Tuition</option>
              <option>Institute</option>
            </select>
          </div>
          <div className="field">
            <label>Experience</label>
            <select name="exp">
              <option value="" disabled={true}>Select your experience</option>
              <option>Fresher</option>
              <option>1-3 years</option>
              <option>3-5 years</option>
              <option>5-10 years</option>
              <option>10+ years</option>
            </select>
          </div>
          <div className="field">
            <label>Your Hourly Fee (₹)</label>
            <input name="fee" type="number" min="100" step="50" placeholder="e.g. 500" />
          </div>
          <div className="field full">
            <label>Tell students about your teaching style</label>
            <textarea name="about" placeholder="e.g. I explain concepts with real-life examples, give weekly practice tests and share regular progress updates with parents..."></textarea>
          </div>
          <div className="field">
            <label>Your Qualification</label>
            <input name="qual" type="text" placeholder="e.g. M.Sc Mathematics, B.Ed" />
          </div>
          <div className="field">
            <label>Locality / Area</label>
            <input name="locality" type="text" placeholder="e.g. Rohini, Sector 7" />
          </div>
          <div className="field full">
            <label>Subjects you teach <i>*</i> <small style={{fontWeight: 400, color: "var(--muted)"}}>(ek se zyada chun sakte hain)</small></label>
            <div className="check-group" id="subjectsGroup">
              {SUBJECTS.map(s => (
                <label className="check-chip" key={s}><input type="checkbox" name="subjects" value={s} /><span>{s}</span></label>
              ))}
            </div>
          </div>
          <div className="field full">
            <label>Classes you teach <small style={{fontWeight: 400, color: "var(--muted)"}}>(multiple select)</small></label>
            <div className="check-group" id="classesGroup">
              {CLASSES.map(s => (
                <label className="check-chip" key={s}><input type="checkbox" name="classes" value={s} /><span>{s}</span></label>
              ))}
            </div>
          </div>
          <div className="field full">
            <label>Boards <small style={{fontWeight: 400, color: "var(--muted)"}}>(multiple select)</small></label>
            <div className="check-group" id="boardsGroup">
              {BOARDS.map(s => (
                <label className="check-chip" key={s}><input type="checkbox" name="boards" value={s} /><span>{s}</span></label>
              ))}
            </div>
          </div>
        </div>
        <button className="btn btn-primary btn-lg btn-block" style={{marginTop: "22px"}} type="submit">Create FREE Tutor Profile</button>
        <p className="form-note">Free during launch. No card details needed.</p>
      </form>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Tutor FAQs</span>
      <h2>Questions tutors ask us <span className="grad-word">answered</span></h2>
      <p>Everything about leads, commission and verification — in plain words.</p>
    </div>
    <div className="faq-wrap">
      <details className="faq" open={true}>
        <summary>How do student leads work?</summary>
        <p className="faq-a">When a student or parent posts a requirement that matches your subjects and city, you receive the enquiry with their name, phone number and requirement details. You accept the lead, contact the student directly and take it forward. During our launch period the subscription is free; afterwards you pay one simple ₹99/month subscription with unlimited enquiries — no per-lead charges.</p>
      </details>
      <details className="faq">
        <summary>Do you charge commission on my tuition fee?</summary>
        <p className="faq-a">Never. Whatever fee you quote and collect from students is 100% yours. BIJTO earns only from the simple ₹99/month tutor subscription (starting after launch) — never from your earnings. This keeps your classes affordable and your income fully predictable.</p>
      </details>
      <details className="faq">
        <summary>What does tutor verification involve?</summary>
        <p className="faq-a">Three quick checks: your phone number via OTP, a government photo ID (Aadhaar, PAN or driving licence) and your highest qualification certificate. Most tutors complete verification within 24 hours and receive the green Verified badge on their profile.</p>
      </details>
      <details className="faq">
        <summary>What happens when the launch offer ends?</summary>
        <p className="faq-a">You'll be notified at least 14 days in advance. From then on, tutors pay one simple ₹99/month subscription with unlimited enquiries. Nothing else changes — no per-lead charges, no commission, and students always stay free.</p>
      </details>
      <details className="faq">
        <summary>I run a coaching institute — can I join too?</summary>
        <p className="faq-a">Absolutely. Institute accounts let you list multiple teachers, subjects and batches under a single profile and receive leads for all of them. Verification covers the institute owner along with each listed teacher, so parents see the same trust signals.</p>
      </details>
    </div>
    <p style={{textAlign: "center", margin: "24px 0 0"}}><a className="btn btn-outline btn-sm" href="/faq">View all FAQs</a></p>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Your next student is already searching</h2>
        <p>Create your free profile today and be visible to 86,000+ students this week.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="#tutor-form">Create FREE Tutor Profile</a>
          <a className="btn btn-ghost-white" href="/how-it-works">How it works</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
