export const metadata = {
  title: "All Categories \u2014 Tuition, Coaching, Hobby & IT Courses | BIJTO",
  description: "Browse all 8 BIJTO categories \u2014 school tuition, exam coaching, IT courses, languages, music, dance, arts & hobbies and sports coaching. 25,000+ verified tutors, 500+ subjects.",
};

export default function CategoriesPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Categories</span></div>
    <h1>Explore <span className="grad-word">500+ skills</span> by category</h1>
    <p className="ph-sub">From Class 1 tuition to UPSC coaching, guitar to data science — pick a category, compare verified tutors by fee, rating and mode of teaching, and book a free demo class before you commit.</p>
    <div className="ph-stats">
      <div><b>8</b><span>Learning categories</span></div>
      <div><b>25,000+</b><span>Verified tutors</span></div>
      <div><b>500+</b><span>Subjects &amp; skills</span></div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">All categories</span>
      <h2>Eight categories, <span className="grad-word">every skill</span> you need</h2>
      <p>School books to sports coaching — open any category to refine by subcategory and see tutors near you.</p>
    </div>

    <div className="cat-grid" style={{gridTemplateColumns: "repeat(2,1fr)"}}>

      
      <article className="cat-tile reveal">
        <a href="/category-detail?cat=academic"><img src="images/academic-tuition.jpg" alt="School student learning at her desk in a classroom" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=academic" style={{color: "inherit"}}>Academic Tuition</a> <a href="/category-detail?cat=academic" aria-label="View all Academic Tuition tutors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Class 1 to 12 &amp; college — CBSE, ICSE, IB &amp; state boards, home or online.</p>
          <span className="ct-count">3,200+ tutors</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=academic&sub=Class%201-5%20Tuition"><span>Class 1-5 Tuition</span></a>
            <a href="/category-detail?cat=academic&sub=Class%206-8%20Tuition"><span>Class 6-8 Tuition</span></a>
            <a href="/category-detail?cat=academic&sub=Class%209-10%20Tuition"><span>Class 9-10 Tuition</span></a>
            <a href="/category-detail?cat=academic&sub=Class%2011-12%20Science"><span>Class 11-12 Science</span></a>
            <a href="/category-detail?cat=academic&sub=Class%2011-12%20Commerce"><span>Class 11-12 Commerce</span></a>
            <a href="/category-detail?cat=academic&sub=Class%2011-12%20Arts%2FHumanities"><span>Class 11-12 Arts/Humanities</span></a>
            <a href="/category-detail?cat=academic&sub=B.Tech%20Tuition"><span>B.Tech Tuition</span></a>
            <a href="/category-detail?cat=academic&sub=B.Com%20Tuition"><span>B.Com Tuition</span></a>
            <a href="/category-detail?cat=academic&sub=Nursery-KG%20Tuition"><span>Nursery-KG Tuition</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal" data-d="1">
        <a href="/category-detail?cat=exam"><img src="images/cat-exam.jpg" alt="Students preparing for competitive exams" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=exam" style={{color: "inherit"}}>Exam Coaching</a> <a href="/category-detail?cat=exam" aria-label="View all Exam Coaching tutors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>JEE, NEET, UPSC, SSC, CAT &amp; study-abroad exams — rank-focused coaching.</p>
          <span className="ct-count">1,850+ tutors</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=exam&sub=IIT%20JEE%20Coaching"><span>IIT JEE Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=NEET%20Coaching"><span>NEET Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=CAT%20Coaching"><span>CAT Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=UPSC%20Coaching"><span>UPSC Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=SSC%20%26%20Bank%20Exams"><span>SSC &amp; Bank Exams</span></a>
            <a href="/category-detail?cat=exam&sub=CLAT%20Coaching"><span>CLAT Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=IELTS%20Coaching"><span>IELTS Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=GRE%20Coaching"><span>GRE Coaching</span></a>
            <a href="/category-detail?cat=exam&sub=PTE%20Coaching"><span>PTE Coaching</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal">
        <a href="/category-detail?cat=it"><img src="images/cat-it.jpg" alt="Programming code on a laptop" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=it" style={{color: "inherit"}}>IT Courses</a> <a href="/category-detail?cat=it" aria-label="View all IT Courses trainers"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Python, Java, web development, data science &amp; digital marketing — project-based.</p>
          <span className="ct-count">940+ trainers</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=it&sub=Python%20Training"><span>Python Training</span></a>
            <a href="/category-detail?cat=it&sub=Java%20Training"><span>Java Training</span></a>
            <a href="/category-detail?cat=it&sub=Web%20Development"><span>Web Development</span></a>
            <a href="/category-detail?cat=it&sub=Data%20Science"><span>Data Science</span></a>
            <a href="/category-detail?cat=it&sub=Digital%20Marketing"><span>Digital Marketing</span></a>
            <a href="/category-detail?cat=it&sub=MS%20Excel"><span>MS Excel</span></a>
            <a href="/category-detail?cat=it&sub=C%20%2F%20C%2B%2B%20Training"><span>C / C++ Training</span></a>
            <a href="/category-detail?cat=it&sub=Graphic%20Design"><span>Graphic Design</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal" data-d="1">
        <a href="/category-detail?cat=languages"><img src="images/cat-language.jpg" alt="Adults practicing English conversation in a class" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=languages" style={{color: "inherit"}}>Languages</a> <a href="/category-detail?cat=languages" aria-label="View all Languages tutors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Spoken English &amp; 10+ foreign and Indian languages — speak from day one.</p>
          <span className="ct-count">1,105+ tutors</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=languages&sub=Spoken%20English"><span>Spoken English</span></a>
            <a href="/category-detail?cat=languages&sub=French%20Language"><span>French Language</span></a>
            <a href="/category-detail?cat=languages&sub=German%20Language"><span>German Language</span></a>
            <a href="/category-detail?cat=languages&sub=Spanish%20Language"><span>Spanish Language</span></a>
            <a href="/category-detail?cat=languages&sub=Hindi%20Language"><span>Hindi Language</span></a>
            <a href="/category-detail?cat=languages&sub=Japanese%20Language"><span>Japanese Language</span></a>
            <a href="/category-detail?cat=languages&sub=Sanskrit"><span>Sanskrit</span></a>
            <a href="/category-detail?cat=languages&sub=Tamil%20%2F%20Telugu"><span>Tamil / Telugu</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal">
        <a href="/category-detail?cat=music"><img src="images/cat-guitar.jpg" alt="Learning to play the guitar" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=music" style={{color: "inherit"}}>Music Classes</a> <a href="/category-detail?cat=music" aria-label="View all Music Classes teachers"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Guitar, keyboard, vocal singing, tabla &amp; violin — kids and adults.</p>
          <span className="ct-count">860+ teachers</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=music&sub=Guitar%20Classes"><span>Guitar Classes</span></a>
            <a href="/category-detail?cat=music&sub=Keyboard%20%2F%20Piano"><span>Keyboard / Piano</span></a>
            <a href="/category-detail?cat=music&sub=Vocal%20Singing"><span>Vocal Singing</span></a>
            <a href="/category-detail?cat=music&sub=Tabla%20Classes"><span>Tabla Classes</span></a>
            <a href="/category-detail?cat=music&sub=Violin%20Classes"><span>Violin Classes</span></a>
            <a href="/category-detail?cat=music&sub=Harmonium"><span>Harmonium</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal" data-d="1">
        <a href="/category-detail?cat=dance"><img src="images/cat-dance.jpg" alt="Bharatanatyam dancer performing on stage" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=dance" style={{color: "inherit"}}>Dance Classes</a> <a href="/category-detail?cat=dance" aria-label="View all Dance Classes choreographers"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Bharatanatyam, Kathak, hip-hop, Bollywood &amp; Zumba — beginner to stage-ready.</p>
          <span className="ct-count">720+ choreographers</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=dance&sub=Bharatanatyam"><span>Bharatanatyam</span></a>
            <a href="/category-detail?cat=dance&sub=Kathak"><span>Kathak</span></a>
            <a href="/category-detail?cat=dance&sub=Hip-Hop%20Dance"><span>Hip-Hop Dance</span></a>
            <a href="/category-detail?cat=dance&sub=Bollywood%20Dance"><span>Bollywood Dance</span></a>
            <a href="/category-detail?cat=dance&sub=Contemporary%20Dance"><span>Contemporary Dance</span></a>
            <a href="/category-detail?cat=dance&sub=Zumba%20Classes"><span>Zumba Classes</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal">
        <a href="/category-detail?cat=hobby"><img src="images/cat-arts.jpg" alt="Artist painting on a canvas" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=hobby" style={{color: "inherit"}}>Arts &amp; Hobbies</a> <a href="/category-detail?cat=hobby" aria-label="View all Arts and Hobbies experts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Drawing, painting, yoga, cooking, photography, chess &amp; public speaking.</p>
          <span className="ct-count">980+ experts</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=hobby&sub=Drawing%20Classes"><span>Drawing Classes</span></a>
            <a href="/category-detail?cat=hobby&sub=Painting%20Classes"><span>Painting Classes</span></a>
            <a href="/category-detail?cat=hobby&sub=Yoga%20Classes"><span>Yoga Classes</span></a>
            <a href="/category-detail?cat=hobby&sub=Cooking%20Classes"><span>Cooking Classes</span></a>
            <a href="/category-detail?cat=hobby&sub=Photography"><span>Photography</span></a>
            <a href="/category-detail?cat=hobby&sub=Chess%20Classes"><span>Chess Classes</span></a>
            <a href="/category-detail?cat=hobby&sub=Public%20Speaking"><span>Public Speaking</span></a>
          </div>
        </div>
      </article>

      
      <article className="cat-tile reveal" data-d="1">
        <a href="/category-detail?cat=sports"><img src="images/cat-sports.jpg" alt="Kids practicing cricket at an academy" loading="lazy" /></a>
        <div className="ct-body">
          <h3><a href="/category-detail?cat=sports" style={{color: "inherit"}}>Sports &amp; Fitness</a> <a href="/category-detail?cat=sports" aria-label="View all Sports and Fitness coaches"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></h3>
          <p>Cricket, badminton, football, swimming, martial arts &amp; personal fitness.</p>
          <span className="ct-count">545+ coaches</span>
          <div className="tc-tags" style={{padding: "14px 0 0"}}>
            <a href="/category-detail?cat=sports&sub=Cricket%20Coaching"><span>Cricket Coaching</span></a>
            <a href="/category-detail?cat=sports&sub=Badminton%20Coaching"><span>Badminton Coaching</span></a>
            <a href="/category-detail?cat=sports&sub=Football%20Coaching"><span>Football Coaching</span></a>
            <a href="/category-detail?cat=sports&sub=Swimming%20Classes"><span>Swimming Classes</span></a>
            <a href="/category-detail?cat=sports&sub=Karate%20%2F%20Martial%20Arts"><span>Karate / Martial Arts</span></a>
            <a href="/category-detail?cat=sports&sub=Personal%20Fitness%20Training"><span>Personal Fitness Training</span></a>
          </div>
        </div>
      </article>

    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Trending now</span>
      <h2>Popular searches on <span className="grad-word">BIJTO</span></h2>
      <p>What students and parents are looking for this month — tap any search to see live tutor results.</p>
    </div>
    <div style={{display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center"}}>
      <a className="chip" href="/find-tutors?q=mathematics">Class 10 Maths Tuition near me</a>
      <a className="chip" href="/find-tutors?q=spoken english">Spoken English classes</a>
      <a className="chip" href="/find-tutors?q=guitar">Guitar teacher near me</a>
      <a className="chip" href="/find-tutors?q=jee&city=Delhi">JEE coaching in Delhi</a>
      <a className="chip" href="/find-tutors?q=yoga">Yoga classes at home</a>
      <a className="chip" href="/find-tutors?q=python">Python training online</a>
      <a className="chip" href="/find-tutors?q=neet">NEET Biology tutor</a>
      <a className="chip" href="/find-tutors?q=upsc">UPSC coaching near me</a>
      <a className="chip" href="/find-tutors?q=commerce">Class 11-12 Commerce tuition</a>
      <a className="chip" href="/find-tutors?q=french">French language course</a>
      <a className="chip" href="/find-tutors?q=ielts">IELTS coaching near me</a>
      <a className="chip" href="/find-tutors?q=cat">CAT coaching</a>
      <a className="chip" href="/find-tutors?q=web development">Web development course</a>
      <a className="chip" href="/find-tutors?q=digital marketing">Digital marketing course</a>
      <a className="chip" href="/find-tutors?q=chess">Chess classes for kids</a>
      <a className="chip" href="/find-tutors?q=cricket">Cricket coaching near me</a>
      <a className="chip" href="/find-tutors?q=badminton">Badminton classes</a>
      <a className="chip" href="/find-tutors?q=bharatanatyam">Bharatanatyam classes</a>
      <a className="chip" href="/find-tutors?q=kathak">Kathak classes near me</a>
      <a className="chip" href="/find-tutors?q=hindi">Hindi tuition for Class 6-10</a>
      <a className="chip" href="/find-tutors?q=sanskrit">Sanskrit teacher</a>
      <a className="chip" href="/find-tutors?q=singing">Singing classes near me</a>
      <a className="chip" href="/find-tutors?q=painting">Painting classes for adults</a>
      <a className="chip" href="/find-tutors?q=drawing">Drawing classes for kids</a>
      <a className="chip" href="/find-tutors?q=physics">Physics home tuition</a>
      <a className="chip" href="/find-tutors?city=Delhi">Home tutors in Delhi</a>
    </div>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Still searching? Tell us what you need</h2>
        <p>Post your learning requirement in 2 minutes — verified tutors matching your subject, budget and locality will contact you directly. Free for students, always.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Post Learning Need — Free</a>
          <a className="btn btn-ghost-white" href="/become-a-tutor">Teach on BIJTO</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
