export const metadata = {
  title: "Contact Us \u2014 Support for Students, Parents & Tutors | BIJTO",
  description: "Reach BIJTO support \u2014 call +91 99977 37032 (Mon-Sat, 9 AM-7 PM IST), email hello@bijto.com or visit us at Rukhra, Khaula, Binawar, Budaun, Uttar Pradesh 243601. Real humans reply within 24 hours.",
};

export default function ContactPage() {
  return (
    <main>
<section className="page-hero">
  <div className="container">
    <div className="crumbs"><a href="/">Home</a> <span>Contact</span></div>
    <h1>We'd <span className="grad-word">love to help</span></h1>
    <p className="ph-sub">Questions about tutors, leads, billing or anything else? Reach us — real humans reply within 24 hours.</p>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="info-grid">
      <div className="info-card reveal">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg></div>
        <h3>Call us</h3>
        <p><a href="tel:+919997737032">+91 99977 37032</a><br />Mon–Sat, 9:00 AM – 7:00 PM IST</p>
      </div>
      <div className="info-card reveal" data-d="1">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg></div>
        <h3>Email us</h3>
        <p><a href="mailto:hello@bijto.com">hello@bijto.com</a><br /><a href="mailto:tutors@bijto.com">tutors@bijto.com</a> — for tutor support</p>
      </div>
      <div className="info-card reveal" data-d="2">
        <div className="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg></div>
        <h3>Visit us</h3>
        <p>BIJTO Pvt. Ltd., Rukhra, Khaula, Binawar,<br />Budaun, Uttar Pradesh — 243601, India</p>
      </div>
    </div>
  </div>
</section>


<section className="sec sec-soft">
  <div className="container">
    <div className="lead-box" style={{background: "transparent", border: "0", padding: "0"}}>
      <div className="form-card reveal">
        <h2>Send us a message</h2>
        <p style={{color: "var(--muted)", fontSize: ".95rem", margin: "8px 0 22px"}}>Tell us what you need — we usually reply the same working day.</p>
        <form id="contactForm">
          <div className="form-grid">
            <div className="field"><label htmlFor="cf-name">Full Name <i>*</i></label><input id="cf-name" name="name" required={true} placeholder="e.g. Aman Gupta" /></div>
            <div className="field"><label htmlFor="cf-email">Email <i>*</i></label><input id="cf-email" name="email" type="email" required={true} placeholder="you@example.com" /></div>
            <div className="field"><label htmlFor="cf-mobile">Mobile</label><input id="cf-mobile" name="phone" type="tel" placeholder="+91 98XXXXXX21" /></div>
            <div className="field"><label htmlFor="cf-role">I am a <i>*</i></label>
              <select id="cf-role" name="who" required={true}>
                <option value="" disabled={true}>Select one</option>
                <option>Student</option>
                <option>Parent</option>
                <option>Tutor</option>
                <option>Institute</option>
                <option>Other</option>
              </select>
            </div>
            <div className="field full"><label htmlFor="cf-msg">Your message <i>*</i></label><textarea id="cf-msg" name="message" required={true} placeholder="How can we help? Tutor search, leads, billing, anything."></textarea></div>
          </div>
          <button className="btn btn-primary btn-block" type="submit" style={{marginTop: "20px"}}>Send Message</button>
          <p className="form-note">We never share your details. Typical reply time: under 24 hours.</p>
        </form>
      </div>
      <div className="reveal" data-d="1">
        <div className="map-box">
          <img src="images/contact-map.jpg" alt="BIJTO Pvt. Ltd. office location map \u2014 Rukhra, Khaula, Binawar, Budaun, Uttar Pradesh" />
          <div className="map-tag">BIJTO Pvt. Ltd. — Budaun, Uttar Pradesh 243601</div>
        </div>
        <ul className="tick-list" style={{marginTop: "20px"}}>
          <li>Office hours: Mon–Sat, 9:00 AM – 7:00 PM IST</li>
          <li>Every message answered within 24 hours on working days</li>
          <li>Tutor support also available on WhatsApp — +91 99977 37032</li>
        </ul>
      </div>
    </div>
  </div>
</section>


<section className="sec">
  <div className="container">
    <div className="sec-head">
      <span className="eyebrow">Help centre</span>
      <h2>Quick <span className="grad-word">answers</span></h2>
      <p>The four things people ask us most — answered in plain words.</p>
    </div>
    <div className="faq-wrap">
      <details className="faq" open={true}>
        <summary>How do I book a free demo class?</summary>
        <p className="faq-a">Open any tutor profile and click "Book Free Demo". The tutor contacts you within their usual response time — most reply within 2 hours — and takes a 30-minute introductory session, online or at your home, before you commit to anything.</p>
      </details>
      <details className="faq">
        <summary>Is BIJTO really free for students?</summary>
        <p className="faq-a">Yes — searching, comparing, contacting tutors and booking demo classes costs students and parents nothing, forever. You only pay the tutor's fee for the actual classes, directly to them.</p>
      </details>
      <details className="faq">
        <summary>How do tutors pay on BIJTO?</summary>
        <p className="faq-a">Tutors create a free profile and receive student enquiries (leads). During our launch period the subscription is free; after launch, tutors pay one simple ₹99/month subscription with unlimited enquiries — no per-lead charges, and 0% commission on their earnings.</p>
      </details>
      <details className="faq">
        <summary>Where does BIJTO operate?</summary>
        <p className="faq-a">We serve Delhi NCR — Delhi, Noida, Gurugram, Faridabad and Ghaziabad — for home tuition, plus online classes that work from anywhere.</p>
      </details>
    </div>
    <p style={{textAlign: "center", margin: "24px 0 0"}}><a className="btn btn-outline btn-sm" href="/faq">View all FAQs</a></p>
  </div>
</section>


<section className="sec" style={{paddingTop: "0"}}>
  <div className="container">
    <div className="cta-band">
      <div>
        <h2>Start learning today</h2>
        <p>Post your need in 30 seconds — verified tutors will contact you, free.</p>
        <div className="cta-btns">
          <a className="btn btn-white" href="/register">Post Learning Need — Free</a>
          <a className="btn btn-ghost-white" href="/find-tutors">Browse Tutors</a>
        </div>
      </div>
    </div>
  </div>
</section>
    </main>
  );
}
