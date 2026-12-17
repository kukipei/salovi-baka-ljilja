import Navigation from "@/app/_components/Navigation/Navigation";
import Logo from "@/app/_components/Logo";
import Cart from "./Cart";

function Header() {
  return (
    <header className="relative z-20 border-b border-primary-900 px-4 sm:px-8 py-3 sm:py-5">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        <Logo />
        <Navigation />
      </div>
    </header>
  );
}

export default Header;
