export default function sitemap() {
  const base = "https://www.bijto.com";
  const routes = [
    "", "/find-tutors", "/categories", "/category-detail", "/tutor-profile",
    "/become-a-tutor", "/register", "/login", "/pricing", "/how-it-works",
    "/about", "/contact", "/faq", "/blog", "/blog-details",
    "/privacy-policy", "/terms-conditions", "/refund-policy", "/disclaimer",
  ];
  return routes.map(r => ({
    url: base + r,
    lastModified: new Date(),
    changeFrequency: r === "" || r === "/find-tutors" ? "daily" : "weekly",
    priority: r === "" ? 1 : 0.7,
  }));
}
