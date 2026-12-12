export const metadata = {
  title: "Tutor Profile \u2014 Verified Tutor with Free Demo Class | BIJTO",
  description: "View verified tutor profiles on BIJTO \u2014 qualifications, experience, fee, reviews and teaching modes. Book a 100% free demo class today.",
};

export default function TutorProfilePage() {
  return (
    <main>
<section className="sec" id="tutorProfile">
  <div className="container profile-grid">
    <div id="pf-render"></div>
    <aside className="pf-card" id="pf-card-render"></aside>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="lead-box">
      <div>
        <span className="badge badge-red"><i></i>Safety first</span>
        <h3 style={{marginTop: "12px"}}>Learning safely on BIJTO</h3>
        <ul className="tick-list">
          <li>Never pay a tutor in advance before your free demo class.</li>
          <li>Verify the tutor's ID proof before starting home classes.</li>
          <li>Keep all communication on the platform for your protection.</li>
          <li>Report anything suspicious — we act within 24 hours.</li>
        </ul>
      </div>
      <div className="lead-flow">
        <div className="lf"><b>1</b><div><h4>Free demo first</h4><p>Every tutor offers a no-cost 30-minute demo session.</p></div></div>
        <div className="lf"><b>2</b><div><h4>Pay only after demo</h4><p>Happy with the teaching? Start regular classes, pay directly.</p></div></div>
        <div className="lf"><b>3</b><div><h4>Switch anytime</h4><p>Not satisfied? Find another verified tutor free of cost.</p></div></div>
      </div>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Compare more tutors like this</h2>
        <p>Browse verified profiles — experience, fees and genuine reviews.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/find-tutors">Browse All Tutors</a>
          <a className="btn btn-ghost-white" href="/register">Post Learning Need</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
