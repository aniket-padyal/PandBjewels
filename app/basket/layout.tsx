// Frame for the /basket page: same blurred light navbar and footer as the catalogue.
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

export default function BasketLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Navbar light />
      {/* pt-28 pushes the content below the fixed navbar (≈ 88px tall) */}
      <main className="min-h-svh pt-28">{children}</main>
      <Footer />
    </>
  );
}
