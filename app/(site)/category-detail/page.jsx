export const metadata = {
  title: "Category Tutors & Teachers \u2014 Compare & Book Free Demo | BIJTO",
  description: "Find verified tutors and teachers in every BIJTO category \u2014 tuition, exam coaching, IT courses, languages, music, dance, hobbies & sports. Compare experience, fee, rating and mode, book a free demo class.",
};

export default function CategoryDetailPage() {
  return (
    <main id="catDetail">
<section className="page-hero">
  <div className="container">
    <div className="crumbs" id="crumb-cat"><a href="/">Home</a> <a href="/categories">Categories</a> <span>Academic Tuition</span></div>
    <h1 id="cd-name">Academic Tuition</h1>
    <p className="ph-sub" id="cd-sub">Find verified tutors near you. Compare teachers by experience, fee, rating and mode of teaching.</p>
    <div className="ph-stats">
      <div><b id="cd-count">17</b><span>Tutors listed in this category</span></div>
      <div><b>100%</b><span>Free demo class</span></div>
      <div><b>Verified</b><span>Profiles only</span></div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <h3 style={{marginBottom: "14px"}}>Refine by subcategory</h3>
    <div id="cd-subs" style={{display: "flex", flexWrap: "wrap", gap: "8px"}}></div>
    <div className="tutor-grid" id="cd-tutors" style={{marginTop: "30px"}}></div>
    <div style={{textAlign: "center", marginTop: "34px"}}><a className="btn btn-outline" href="/find-tutors">Search all tutors with filters</a></div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="lead-box" style={{gridTemplateColumns: "1fr 300px"}}>
      <div>
        <h3>Why learn with BIJTO tutors</h3>
        <ul className="tick-list">
          <li>Verified profiles — qualifications and ID checked by our team</li>
          <li>Free demo class with every tutor before you commit</li>
          <li>No platform fee for students — you pay only the tutor</li>
          <li>Genuine reviews from real students and parents</li>
          <li>Home tuition, online classes or institute batches — your choice</li>
          <li>Switch tutors anytime — no lock-in, no questions asked</li>
        </ul>
      </div>
      <div>
        <h3 style={{marginBottom: "12px"}}>Other categories</h3>
        <div id="cd-other" style={{display: "grid", gap: "8px"}}></div>
        <a className="btn btn-outline btn-sm" style={{marginTop: "16px"}} href="/categories">View all categories</a>
      </div>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Can't find the right teacher?</h2>
        <p>Post your learning need — tell us the subject, city and budget, and verified tutors will contact you within hours. Free for students, always.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Post Learning Need — Free</a>
          <a className="btn btn-ghost-white" href="/find-tutors">Browse All Tutors</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
