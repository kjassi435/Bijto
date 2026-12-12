export const metadata = {
  title: "How It Works \u2014 Find & Book Tutors in 3 Steps | BIJTO",
  description: "See exactly how BIJTO works: post your learning need free, compare verified tutors, book a free demo class and start learning. Tutors create free profiles and receive student leads.",
};

export default function HowItWorksPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>How It Works</span></div>
    <h1>From search to <span className="grad-word">first class</span> in 3 easy steps</h1>
    <p className="ph-sub">No middlemen, no spam calls, no upfront payments. Here is exactly how students and tutors connect on BIJTO.</p>
    <div className="ph-stats">
      <div><b>30 sec</b><span>To post a requirement</span></div>
      <div><b>&lt; 24 hrs</b><span>Average first response</span></div>
      <div><b>₹0</b><span>Platform fee for students</span></div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">For students &amp; parents</span>
      <h2>Find your perfect tutor in <span className="grad-word">3 steps</span></h2>
    </div>
    <div className="steps">
      <div className="step reveal">
        <div className="step-num">1</div>
        <h3>Search or post your need</h3>
        <p>Browse 25,000+ verified tutors by category, city, budget and mode — or simply post what you want to learn in 30 seconds. Both are completely free.</p>
        <div className="step-img"><img src="images/hero-online.jpg" alt="Student posting a learning requirement online" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="1">
        <div className="step-num">2</div>
        <h3>Compare verified tutors</h3>
        <p>Every tutor is ID &amp; qualification verified. Compare experience, fee, mode and genuine student reviews side by side. Tutors respond within hours.</p>
        <div className="step-img"><img src="images/cat-classroom.jpg" alt="Teacher explaining concepts to students in class" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="2">
        <div className="step-num">3</div>
        <h3>Take a free demo &amp; start</h3>
        <p>Book a 30-minute demo with any tutor — online or at home, always free. Happy? Start classes and pay the tutor directly. Not convinced? Try another tutor, free.</p>
        <div className="step-img"><img src="images/teacher-success.jpg" alt="Happy tutor and student celebrating progress" loading="lazy" /></div>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">For tutors &amp; institutes</span>
      <h2>Fill your schedule, <span className="grad-word">keep your fee</span></h2>
    </div>
    <div className="steps">
      <div className="step reveal">
        <div className="step-num">1</div>
        <h3>Create your free profile</h3>
        <p>Add your qualifications, subjects, cities, fee and a friendly intro video. Takes under 2 minutes — and during launch, everything is free.</p>
        <div className="step-img"><img src="images/about-office.jpg" alt="Tutor creating a profile on a laptop" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="1">
        <div className="step-num">2</div>
        <h3>Get verified &amp; get found</h3>
        <p>Complete phone, ID and qualification verification to earn the green Verified badge. Verified tutors rank higher and get 3x more enquiries.</p>
        <div className="step-img"><img src="images/hero-tuition.jpg" alt="Home tutor teaching a student" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="2">
        <div className="step-num">3</div>
        <h3>Accept leads &amp; start teaching</h3>
        <p>Receive matched student enquiries — free during launch. Accept the ones you like, contact students directly, and keep 100% of your tuition fee.</p>
        <div className="step-img"><img src="images/teacher-success.jpg" alt="Tutor celebrating success with students" loading="lazy" /></div>
      </div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="lead-box">
      <div>
        <span className="badge badge-red"><i></i>Trust &amp; Safety</span>
        <h3 style={{marginTop: "12px"}}>Safe for every learner</h3>
        <ul className="tick-list">
          <li>Every tutor passes phone, ID &amp; qualification checks before going live.</li>
          <li>Reviews come only from students who actually booked a class.</li>
          <li>Free demo class before you pay a single rupee to any tutor.</li>
          <li>Report anything suspicious — we act within 24 hours.</li>
          <li>Never pay in advance; pay the tutor directly after classes.</li>
        </ul>
      </div>
      <div className="lead-flow">
        <div className="lf"><b>1</b><div><h4>Report in one tap</h4><p>Every profile has a "Report" option that reaches our Trust &amp; Safety team instantly.</p></div></div>
        <div className="lf"><b>2</b><div><h4>Reviewed in 24 hours</h4><p>Our team reviews every report and suspends suspicious accounts the same day.</p></div></div>
        <div className="lf"><b>3</b><div><h4>You are protected</h4><p>Disputes are resolved fairly. Fake profiles are removed permanently.</p></div></div>
      </div>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Ready to start?</h2>
        <p>Students join free. Tutors grow free during launch.</p>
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
