import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageEnhancer from "@/components/PageEnhancer";

export default function SiteLayout({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <PageEnhancer />
    </>
  );
}
