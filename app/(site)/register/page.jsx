export const metadata = {
  title: "Post Your Learning Need \u2014 Free | BIJTO",
  description: "Post your learning requirement free on BIJTO and verified tutors near you will contact you with fees and free demo classes. Free for students and parents \u2014 forever.",
};

export default function RegisterPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Post Requirement</span></div>
    <h1>Tell us what you want to <span className="grad-word">learn</span></h1>
    <p className="ph-sub">Free for students &amp; parents — verified tutors near you will contact you with their fee, timings and a free demo class.</p>
    <div className="ph-stats">
      <div><b>₹0</b><span>Forever — free for students</span></div>
      <div><b>30 sec</b><span>To post your requirement</span></div>
      <div><b>5 tutors</b><span>Respond within 24 hrs (avg)</span></div>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="images/hero-tuition.jpg" alt="Home tutor teaching a school student at a study table" />
        <div className="auth-quote">
          <b>Free demo class with every tutor</b>
          <small>Try before you pay — always</small>
        </div>
      </div>
      <div className="form-card">
        <h2>Create your free student account</h2>
        <p style={{color: "var(--muted)", margin: "8px 0 24px"}}>Account banega aur aapki requirement bhi post ho jayegi — matched tutors aapko dashboard me dikhenge.</p>
        <form id="studentRegisterForm">
          <div className="form-grid">
            <div className="field">
              <label>I am a <i>*</i></label>
              <select name="who" required={true}>
                <option value="" disabled={true}>Select one</option>
                <option>Parent</option>
                <option>Student</option>
                <option>Working Professional</option>
              </select>
            </div>
            <div className="field">
              <label>Your Name <i>*</i></label>
              <input required={true} name="name" type="text" placeholder="e.g. Sunita Verma" />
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
              <label>Preferred Mode</label>
              <select name="mode">
                <option>Any</option>
                <option>Home Tuition</option>
                <option>Online</option>
                <option>Institute</option>
              </select>
            </div>
            <div className="field full">
              <label>What do you want to learn? <i>*</i></label>
              <input required={true} name="what" type="text" placeholder="e.g. Class 10 Maths, Spoken English, Guitar..." />
            </div>
            <div className="field">
              <label>Budget per hour</label>
              <select name="budget">
                <option>Not sure</option>
                <option>Under ₹400</option>
                <option>₹400-600</option>
                <option>₹600-900</option>
                <option>₹900+</option>
              </select>
            </div>
            <div className="field full">
              <label>Anything else? (timings, board, goals...)</label>
              <textarea name="notes" placeholder="e.g. Need Maths + Science for CBSE Class 10, evenings after 6 pm, tutor near Rohini Sector 7..."></textarea>
            </div>
            <div className="field">
              <label>Preferred Date &amp; Time (demo ke liye)</label>
              <input name="pref_when" type="datetime-local" />
            </div>
          </div>
          <button className="btn btn-primary btn-block" style={{marginTop: "22px"}} type="submit">Get Matched with Tutors — FREE</button>
          <div className="divider">or</div>
          <div style={{display: "flex", gap: "12px", flexWrap: "wrap"}}>
            <a className="btn btn-outline btn-block" href="/find-tutors">Browse Tutors Yourself</a>
            <a className="btn btn-outline btn-block" href="/become-a-tutor">I Want to Teach — Join Free</a>
          </div>
          <p className="form-note">By signing up you agree to our <a href="/terms-conditions">Terms</a> &amp; <a href="/privacy-policy">Privacy Policy</a></p>
        </form>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">How it works</span>
      <h2>From requirement to <span className="grad-word">right tutor</span> — in 3 steps</h2>
      <p>No searching, no calling around. Post once and let verified tutors come to you.</p>
    </div>
    <div className="steps">
      <div className="step reveal">
        <div className="step-num">1</div>
        <h3>Post your need — free</h3>
        <p>Share the subject, class, city and budget in 30 seconds. Posting is free for students &amp; parents, forever.</p>
        <div className="step-img"><img src="images/hero-online.jpg" alt="Student posting a learning requirement online" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="1">
        <div className="step-num">2</div>
        <h3>Verified tutors contact you</h3>
        <p>Matched teachers reach out with their fee, timings and experience — compare them side by side, at zero cost.</p>
        <div className="step-img"><img src="images/cat-classroom.jpg" alt="Teacher explaining a concept to students in a classroom" loading="lazy" /></div>
      </div>
      <div className="step reveal" data-d="2">
        <div className="step-num">3</div>
        <h3>Take a free demo &amp; choose</h3>
        <p>Book a no-cost demo class with your favourites and start with the tutor you — and your child — like best.</p>
        <div className="step-img"><img src="images/teacher-success.jpg" alt="Happy student and tutor celebrating learning success" loading="lazy" /></div>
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
        <h3>Zero Platform Fee</h3>
        <p>Posting a requirement is free forever — you only pay your tutor's fee, directly to them.</p>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
