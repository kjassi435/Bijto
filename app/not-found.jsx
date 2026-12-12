import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Page Not Found | BIJTO",
  description: "The page you're looking for doesn't exist or has moved. Head back to the BIJTO homepage to find verified tutors near you.",
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
<section className="sec" style={{padding: "72px 0 96px"}}>
  <div className="container">
    <div className="sec-head" style={{maxWidth: "860px", marginBottom: "0"}}>
      <div className="grad-word" style={{font: "800 9rem/1 var(--font-head)", letterSpacing: "-.04em"}}>404</div>
      <h1 style={{margin: "18px 0 12px"}}>This page bunked class</h1>
      <p>The page you're looking for doesn't exist or has moved.</p>
      <div className="cta-btns" style={{display: "flex", gap: "14px", flexWrap: "wrap", justifyContent: "center", marginTop: "30px"}}>
        <a className="btn btn-primary" href="/">Go to Homepage</a>
        <a className="btn btn-outline" href="/find-tutors">Find Tutors</a>
        <a className="btn btn-outline" href="/categories">Browse Categories</a>
      </div>
    </div>
  </div>
</section>
      </main>
      <Footer />
    </>
  );
}
