// Frame for the trust pages (/about, /how-to-order, /sample-policy, /contact,
// /privacy, /terms): the same blurred light navbar and footer as the catalogue.
// "(info)" is a folder group: the name in brackets is NOT part of the address.
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

export default function InfoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Navbar light />
      {/* pt-28 pushes the content below the fixed navbar (about 88px tall) */}
      <main className="min-h-svh pt-28">{children}</main>
      <Footer />
    </>
  );
}
