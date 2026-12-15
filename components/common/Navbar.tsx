// <Link> renders a normal <a> tag, but moves between pages without a full reload
import Link from "next/link";
import { NAVBAR } from "@/lib/constants";

type Props = {
  // The homepage navbar is fully transparent with cream text, on top of the dark hero photos.
  // Pages with a light background (e.g. /products) pass `light`: a see-through
  // white bar with a blur and dark text, otherwise the cream text would be invisible.
  light?: boolean;
};

const Navbar = ({ light = false }: Props) => {
  return (
    <nav
      className={`fixed top-0 w-full px-4 sm:px-8 py-3 flex justify-between items-center z-3 ${
        light
          ? "bg-white/70 backdrop-blur-md border-b border-black/5 text-gray-900"
          : "text-[#E8E2D0]"
      }`}
    >
      <div className="nav-logo">
        <Link href="/">
          <h1 className="text-3xl sm:text-4xl cursor-pointer ">
            Ani e&i
          </h1>
        </Link>
      </div>

      <div className="flex flex-col gap-1  ">
        {NAVBAR.map((item) => (
          <Link className="text-lg " href={item.href} key={item.id}>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
