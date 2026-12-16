// Frame for every page under /products: blurred light navbar on top, footer at the bottom.
// Being a layout, it also stays visible while loading.tsx or error.tsx is shown.
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

export default function ProductsLayout({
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
