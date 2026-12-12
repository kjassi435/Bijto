export default function Header() {
  return (
    <>
<div className="topbar">
  <div className="container topbar-in">
    <div className="topbar-left">
      <a href="tel:+919997737032" className="topbar-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>+91 99977 37032</a>
      <a href="mailto:hello@bijto.com" className="topbar-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>hello@bijto.com</a>
    </div>
    <div className="topbar-right">
      <a href="/become-a-tutor" className="topbar-item">Tutors — List your profile FREE</a>
      <a href="/login">Login</a>
      <a href="/register" className="tb-signup">Sign Up</a>
    </div>
  </div>
</div>


<header className="header">
  <div className="container header-in">
    <a className="brand" href="/" aria-label="BIJTO \u2014 home">
      <img src="images/logo.svg" alt="BIJTO logo" width="44" height="44" />
      <span className="brand-txt">BIJTO<small>PVT LTD</small></span>
    </a>

    <nav className="nav" aria-label="Primary navigation">
      <div className="nav-item">
        <a className="nav-link" href="/find-tutors?cat=academic">Tuition <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></a>
        <div className="mega">
          <div>
            <h4>School Tuition</h4>
            <a href="/category-detail?cat=academic&sub=Class 9-10 Tuition">Class 9-10 Tuition</a>
            <a href="/category-detail?cat=academic&sub=Class 11-12 Science">Class 11-12 Science</a>
            <a href="/category-detail?cat=academic&sub=Class 11-12 Commerce">Class 11-12 Commerce</a>
            <a href="/category-detail?cat=academic&sub=Class 6-8 Tuition">Class 6-8 Tuition</a>
            <a href="/category-detail?cat=academic&sub=Class 1-5 Tuition">Class 1-5 Tuition</a>
            <a href="/category-detail?cat=academic&sub=Nursery-KG Tuition">Nursery-KG</a>
          </div>
          <div>
            <h4>By Subject</h4>
            <a href="/find-tutors?q=mathematics">Mathematics</a>
            <a href="/find-tutors?q=science">Science</a>
            <a href="/find-tutors?q=physics">Physics</a>
            <a href="/find-tutors?q=chemistry">Chemistry</a>
            <a href="/find-tutors?q=accountancy">Accountancy</a>
            <a href="/find-tutors?q=hindi">Hindi</a>
          </div>
          <div>
            <h4>College</h4>
            <a href="/find-tutors?q=b.tech">B.Tech Tuition</a>
            <a href="/find-tutors?q=b.com">B.Com Tuition</a>
            <a href="/find-tutors?q=ba">BA / B.Sc Tuition</a>
            <a href="/category-detail?cat=academic">View All Tuition →</a>
          </div>
          <div className="mega-note">Launch offer: every student lead is FREE for tutors — limited period only.</div>
        </div>
      </div>

      <div className="nav-item">
        <a className="nav-link" href="/find-tutors?cat=exam">Exam Coaching <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></a>
        <div className="mega">
          <div>
            <h4>Engineering &amp; Medical</h4>
            <a href="/category-detail?cat=exam&sub=IIT JEE Coaching">IIT JEE Coaching</a>
            <a href="/category-detail?cat=exam&sub=NEET Coaching">NEET Coaching</a>
            <a href="/find-tutors?q=cet">CET Coaching</a>
          </div>
          <div>
            <h4>Govt Exams</h4>
            <a href="/category-detail?cat=exam&sub=UPSC Coaching">UPSC Coaching</a>
            <a href="/category-detail?cat=exam&sub=SSC & Bank Exams">SSC &amp; Bank Exams</a>
            <a href="/find-tutors?q=clat">CLAT Coaching</a>
          </div>
          <div>
            <h4>Study Abroad</h4>
            <a href="/category-detail?cat=exam&sub=IELTS Coaching">IELTS Coaching</a>
            <a href="/category-detail?cat=exam&sub=GRE Coaching">GRE / GMAT</a>
            <a href="/find-tutors?q=pte">PTE Coaching</a>
            <a href="/category-detail?cat=exam">View All Exams →</a>
          </div>
          <div className="mega-note">Compare tutors by rank-producing results, fee &amp; free demo availability.</div>
        </div>
      </div>

      <div className="nav-item">
        <a className="nav-link" href="/find-tutors?cat=it">IT Courses <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></a>
        <div className="mega">
          <div>
            <h4>Programming</h4>
            <a href="/find-tutors?q=python">Python Training</a>
            <a href="/find-tutors?q=java">Java Training</a>
            <a href="/find-tutors?q=c / c++">C / C++ Training</a>
          </div>
          <div>
            <h4>Web &amp; Data</h4>
            <a href="/find-tutors?q=web development">Web Development</a>
            <a href="/find-tutors?q=data science">Data Science</a>
            <a href="/find-tutors?q=digital marketing">Digital Marketing</a>
          </div>
          <div>
            <h4>Office Skills</h4>
            <a href="/find-tutors?q=excel">MS Excel</a>
            <a href="/find-tutors?q=graphic design">Graphic Design</a>
            <a href="/category-detail?cat=it">View All IT Courses →</a>
          </div>
          <div className="mega-note">Project-based learning — build a portfolio while you learn.</div>
        </div>
      </div>

      <div className="nav-item">
        <a className="nav-link" href="/find-tutors?cat=languages">Languages <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></a>
        <div className="mega">
          <div>
            <h4>Speak Confidently</h4>
            <a href="/category-detail?cat=languages&sub=Spoken English">Spoken English</a>
            <a href="/find-tutors?q=ielts">IELTS Speaking</a>
            <a href="/find-tutors?q=personality development">Personality Development</a>
          </div>
          <div>
            <h4>Foreign Languages</h4>
            <a href="/category-detail?cat=languages&sub=French Language">French</a>
            <a href="/find-tutors?q=german">German</a>
            <a href="/find-tutors?q=spanish">Spanish</a>
            <a href="/find-tutors?q=japanese">Japanese</a>
          </div>
          <div>
            <h4>Indian Languages</h4>
            <a href="/category-detail?cat=languages&sub=Hindi Language">Hindi</a>
            <a href="/find-tutors?q=sanskrit">Sanskrit</a>
            <a href="/category-detail?cat=languages">View All Languages →</a>
          </div>
          <div className="mega-note">Free level assessment before you join any language class.</div>
        </div>
      </div>

      <div className="nav-item">
        <a className="nav-link" href="/categories">Hobby &amp; More <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></a>
        <div className="mega">
          <div>
            <h4>Music &amp; Dance</h4>
            <a href="/category-detail?cat=music&sub=Guitar Classes">Guitar Classes</a>
            <a href="/find-tutors?q=keyboard">Keyboard / Piano</a>
            <a href="/find-tutors?q=singing">Vocal Singing</a>
            <a href="/category-detail?cat=dance">Dance Classes</a>
          </div>
          <div>
            <h4>Arts &amp; Wellness</h4>
            <a href="/find-tutors?q=drawing">Drawing Classes</a>
            <a href="/find-tutors?q=painting">Painting Classes</a>
            <a href="/category-detail?cat=hobby&sub=Yoga Classes">Yoga Classes</a>
            <a href="/find-tutors?q=chess">Chess</a>
          </div>
          <div>
            <h4>Sports</h4>
            <a href="/category-detail?cat=sports&sub=Cricket Coaching">Cricket Coaching</a>
            <a href="/find-tutors?q=badminton">Badminton</a>
            <a href="/find-tutors?q=swimming">Swimming</a>
            <a href="/categories">Explore All Categories →</a>
          </div>
          <div className="mega-note">500+ skills — from cooking to coding, find them all on BIJTO.</div>
        </div>
      </div>

      <a className="nav-link" href="/pricing">Pricing</a>
      <a className="nav-link" href="/blog">Blog</a>
      <a className="nav-link" href="/about">About</a>
    </nav>

    <div className="header-cta">
      <a className="btn btn-outline btn-sm" href="/become-a-tutor">Join as Tutor</a>
      <a className="btn btn-primary btn-sm" href="/register">Post Learning Need</a>
    </div>

    <button className="burger" aria-label="Open menu" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
    </button>
  </div>
</header>
<div className="drawer-veil"></div>
<aside className="drawer" aria-label="Mobile menu"></aside>
    </>
  );
}
