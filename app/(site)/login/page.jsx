export const metadata = {
  title: "Login to Your Account | BIJTO",
  description: "Login to your BIJTO account to manage your learning requirements, saved tutors and free demo class bookings with 25,000+ verified tutors near you.",
};

export default function LoginPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Login</span></div>
    <h1>Login to your <span className="grad-word">account</span></h1>
    <p className="ph-sub">Access your learning requirements, saved tutors and demo class bookings in one place.</p>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="auth-wrap">
      <div className="form-card">
        <h2>Welcome back</h2>
        <p style={{color: "var(--muted)", margin: "8px 0 24px"}}>Login to your BIJTO account to continue learning.</p>
        <form id="loginForm">
          <div className="form-grid">
            <div className="field full">
              <label>Email <i>*</i></label>
              <input required={true} name="email" type="email" placeholder="you@example.com" autoComplete="email" />
            </div>
            <div className="field full">
              <label>Password <i>*</i></label>
              <input required={true} name="password" type="password" placeholder="Enter your password" autoComplete="current-password" />
            </div>
          </div>
          <button className="btn btn-primary btn-block" style={{marginTop: "22px"}} type="submit">Login</button>
          <div className="divider">or</div>
          <div style={{display: "flex", gap: "12px", flexWrap: "wrap"}}>
            <a className="btn btn-outline btn-block" href="/register">Post a Learning Need — Free</a>
            <a className="btn btn-outline btn-block" href="/find-tutors">Browse Tutors</a>
          </div>
          <p className="form-note">New to BIJTO? <a href="/register">Sign up as student</a> · <a href="/become-a-tutor">Join as tutor</a></p>
          <p className="form-note" style={{marginTop: "8px"}}>Demo accounts: student@bijto.com / Student@123 · admin@bijto.com / Admin@12345</p>
        </form>
      </div>
      <div className="auth-side">
        <img src="images/teacher-success.jpg" alt="Happy tutor and student celebrating learning success" />
        <div className="auth-quote">
          <b>Learning that fits your schedule</b>
          <small>Home tuition &amp; online classes across Delhi NCR</small>
        </div>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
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
    </main>
  );
}
