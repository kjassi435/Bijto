export default function Footer() {
  return (
<footer className="footer">
  <div className="footer-cta">
    <div className="container">
      <div>
        <b>Are you a tutor or an institute?</b>
        <small>List your profile free during launch — reach 86,000+ students.</small>
      </div>
      <a className="btn btn-primary" href="/become-a-tutor">List Your Profile FREE</a>
    </div>
  </div>
  <div className="footer-main">
    <div className="container f-grid">
      <div className="f-brand">
        <a href="/"><img src="images/logo.jpg" alt="BIJTO logo" /></a>
        <p>BIJTO Pvt. Ltd. – Connecting Teachers with Students. An education and learning service platform connecting students with qualified teachers and professional trainers, at their doorstep.</p>
        <form className="nl-form">
          <input type="email" placeholder="Your email for tips" aria-label="Email address for tutoring tips" />
          <button className="btn btn-primary btn-sm" type="submit">Join</button>
        </form>
        <div className="f-social">
          <a className="soc-fb" href="https://www.facebook.com/share/19ayrHXHjS/" target="_blank" rel="noopener" aria-label="BIJTO on Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg></a>
          <a className="soc-insta" href="https://www.instagram.com/bijtopvt.l" target="_blank" rel="noopener" aria-label="BIJTO on Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg></a>
          <a href="https://youtube.com/@bijto" target="_blank" rel="noopener" aria-label="BIJTO on YouTube"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" /><path d="m10 15 5-3-5-3z" /></svg></a>
          <a href="https://linkedin.com/company/bijto" target="_blank" rel="noopener" aria-label="BIJTO on LinkedIn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4v2a6 6 0 0 1 2-2z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg></a>
          <a href="https://x.com/bijto" target="_blank" rel="noopener" aria-label="BIJTO on X (Twitter)"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z" /></svg></a>
        </div>
      </div>
      <div className="f-col">
        <h4>Tuition</h4>
        <a href="/category-detail?cat=academic&sub=Class 9-10 Tuition">Class 9-10 Tuition</a>
        <a href="/category-detail?cat=academic&sub=Class 11-12 Science">Class 11-12 Tuition</a>
        <a href="/find-tutors?q=mathematics">Maths Tutors</a>
        <a href="/find-tutors?q=physics">Physics Tutors</a>
        <a href="/find-tutors?q=accountancy">Accountancy Tutors</a>
        <a href="/categories">All Categories</a>
      </div>
      <div className="f-col">
        <h4>Exams &amp; Skills</h4>
        <a href="/category-detail?cat=exam&sub=IIT JEE Coaching">IIT JEE Coaching</a>
        <a href="/category-detail?cat=exam&sub=NEET Coaching">NEET Coaching</a>
        <a href="/category-detail?cat=exam&sub=UPSC Coaching">UPSC Coaching</a>
        <a href="/category-detail?cat=languages&sub=Spoken English">Spoken English</a>
        <a href="/category-detail?cat=it">IT Courses</a>
        <a href="/category-detail?cat=music">Music Classes</a>
      </div>
      <div className="f-col">
        <h4>Top Cities</h4>
        <a href="/find-tutors?city=Delhi">Tutors in Delhi</a>
        <a href="/find-tutors?city=Noida">Tutors in Noida</a>
        <a href="/find-tutors?city=Gurugram">Tutors in Gurugram</a>
        <a href="/find-tutors?city=Faridabad">Tutors in Faridabad</a>
        <a href="/find-tutors?city=Ghaziabad">Tutors in Ghaziabad</a>
      </div>
      <div className="f-col">
        <h4>Company</h4>
        <a href="/about">About Us</a>
        <a href="/how-it-works">How It Works</a>
        <a href="/pricing">Pricing</a>
        <a href="/blog">Blog</a>
        <a href="/faq">FAQ</a>
        <a href="/contact">Contact Us</a>
        <a href="/login">Login</a>
      </div>
    </div>
  </div>
  <div className="footer-bottom">
    <div className="container">
      <span>© <span className="yr">2025</span> BIJTO PVT LTD. All rights reserved.</span>
      <span>
        <a href="/privacy-policy">Privacy Policy</a> ·
        <a href="/terms-conditions">Terms &amp; Conditions</a> ·
        <a href="/refund-policy">Refund Policy</a> ·
        <a href="/disclaimer">Disclaimer</a>
      </span>
    </div>
  </div>
</footer>
  );
}
