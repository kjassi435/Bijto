export const metadata = {
  title: "Find Tutors Near You \u2014 Verified Tutors, Trainers & Institutes | BIJTO",
  description: "Search 25,000+ verified tutors, trainers and institutes near you. Filter by category, city, budget, mode of teaching and rating. Book a free demo class on BIJTO.",
};

export default function FindTutorsPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Find Tutors</span></div>
    <h1>Tutors, Trainers &amp; Institutes <span className="grad-word">near you</span></h1>
    <p className="ph-sub">Compare verified teachers by experience, fee, rating and mode of teaching. Every profile offers a free demo class.</p>
    <div className="ph-stats">
      <div><b>25,000+</b><span>Verified tutors</span></div>
      <div><b>500+</b><span>Skills &amp; subjects</span></div>
      <div><b>₹0</b><span>Platform fee for students</span></div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container list-layout">

    
    <form className="filters" id="filtersForm">
      <h3>Filters <button type="button" className="f-clear">Clear all</button></h3>

      <div className="f-group">
        <h4>Search again</h4>
        <div className="search-field" style={{border: "1.5px solid var(--line-2)", borderRadius: "12px", padding: "10px 14px"}}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <label htmlFor="qAgain" style={{position: "absolute", left: "-9999px"}}>Search tutors</label>
          <input id="qAgain" type="text" placeholder="Subject, tutor name, class..." />
        </div>
      </div>

      <div className="f-group">
        <h4>Category</h4>
        <label className="f-check"><input type="radio" name="fcat" value="academic" checked={true} /><span>Academic Tuition <small>(3,200)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="exam" /><span>Exam Coaching <small>(1,850)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="it" /><span>IT Courses <small>(940)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="languages" /><span>Languages <small>(1,105)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="music" /><span>Music Classes <small>(860)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="dance" /><span>Dance Classes <small>(720)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="hobby" /><span>Arts &amp; Hobbies <small>(980)</small></span></label>
        <label className="f-check"><input type="radio" name="fcat" value="sports" /><span>Sports &amp; Fitness <small>(545)</small></span></label>
      </div>

      <div className="f-group">
        <h4>City</h4>
        <label className="f-check"><input type="radio" name="fcity" value="Delhi" /><span>Delhi</span></label>
        <label className="f-check"><input type="radio" name="fcity" value="Noida" /><span>Noida</span></label>
        <label className="f-check"><input type="radio" name="fcity" value="Gurugram" /><span>Gurugram</span></label>
        <label className="f-check"><input type="radio" name="fcity" value="Faridabad" /><span>Faridabad</span></label>
        <label className="f-check"><input type="radio" name="fcity" value="Ghaziabad" /><span>Ghaziabad</span></label>
      </div>

      <div className="f-group">
        <h4>Mode of teaching</h4>
        <label className="f-check"><input type="radio" name="fmode" value="Home" /><span>Home Tuition</span></label>
        <label className="f-check"><input type="radio" name="fmode" value="Online" /><span>Online Classes</span></label>
        <label className="f-check"><input type="radio" name="fmode" value="Institute" /><span>At Institute</span></label>
      </div>

      <div className="f-group">
        <h4>Hourly budget</h4>
        <input type="range" id="feeRange" min="300" max="2000" step="50" value="2000" style={{width: "100%", accentColor: "var(--red)"}} />
        <p style={{textAlign: "center", fontSize: ".86rem", color: "var(--muted)", marginTop: "6px"}}>Up to <b id="feeRangeVal" style={{color: "var(--red-600)"}}>Any</b></p>
      </div>

      <div className="f-group">
        <h4>Rating</h4>
        <label className="f-check"><input type="radio" name="frate" value="4.8" /><span>4.8 &amp; above — exceptional</span></label>
        <label className="f-check"><input type="radio" name="frate" value="4.5" /><span>4.5 &amp; above — excellent</span></label>
        <label className="f-check"><input type="radio" name="frate" value="0" checked={true} /><span>All ratings</span></label>
      </div>

      <div className="f-group" style={{borderBottom: "0"}}>
        <a className="btn btn-outline btn-block btn-sm" href="/register">Can't decide? Post your need free →</a>
      </div>
    </form>

    
    <div>
      <div className="list-toolbar">
        <p><b id="listCount">0</b> tutors found for <b id="listWhat">All Categories</b><span id="listCity"></span></p>
        <div className="sort-wrap">
          <label htmlFor="sortSel">Sort by</label>
          <select id="sortSel">
            <option value="rating">Top Rated</option>
            <option value="reviews">Most Reviewed</option>
            <option value="feeLow">Fee: Low to High</option>
            <option value="feeHigh">Fee: High to Low</option>
            <option value="exp">Most Experienced</option>
          </select>
        </div>
      </div>
      <div className="list-grid tutor-grid" id="tutorList"></div>
      <div className="pager">
        <button className="on">1</button>
        <button data-onclick="BIJTO.toast('You are on page 1 of 1 \u2014 try clearing filters to see more.')">2</button>
        <button data-onclick="BIJTO.toast('You are on page 1 of 1 \u2014 try clearing filters to see more.')">3</button>
      </div>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Didn't find the right tutor?</h2>
        <p>Post your learning need — verified tutors will contact you within hours.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Post Learning Need — Free</a>
          <a className="btn btn-ghost-white" href="/how-it-works">How it works</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
