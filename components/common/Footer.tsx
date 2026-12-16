// <Link> renders a normal <a> tag, but moves between pages without a full reload
import Link from "next/link";

const Footer = () => {
  return (
    // Dark mode: a bit darker than the page + a thin top line, so it still stands apart
    <footer className="bg-gray-900 text-gray-300 mt-16 dark:bg-[#0c0b09] dark:border-t dark:border-white/10">
      <div className="container mx-auto px-6 py-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-2xl font-semibold text-white">Ani e&i</h1>

        <nav className="flex gap-6 text-sm">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/shop" className="hover:text-white transition-colors">Shop</Link>
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
          <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
        </nav>
      </div>

      <div className="border-t border-gray-700 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Your Brand. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;