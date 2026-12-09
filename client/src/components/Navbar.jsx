
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Menu,
  Zap,
  X,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  const navigate = useNavigate();
  const { logout } = useAuth();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "News", path: "/news" },
    { name: "Trending", path: "/trending" },
    { name: "About", path: "/about" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "History", path: "/history" },
    { name: "Saved", path: "/saved" },
    { name: "For You", path: "/personalized" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    navigate(`/news?search=${encodeURIComponent(searchQuery.trim())}`);

    setShowSearch(false);
    setSearchQuery("");
    setShowMenu(false);
  };

  const closeMenu = () => {
    setShowMenu(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="relative z-50 border-b border-white/10 bg-[#090d18]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        {/* Logo */}
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <Zap className="text-cyan-400" size={25} />

          <span className="text-xl font-bold text-white">
            Tech<span className="text-cyan-400">Pulse</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 min-[1024px]:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="text-sm text-gray-300 transition hover:text-cyan-400"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-4">

          {/* Search Input */}
          {showSearch && (
            <form onSubmit={handleSearch}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                autoFocus
                className="w-36 rounded-lg border border-white/10 bg-[#101827] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400 sm:w-48"
              />
            </form>
          )}

          {/* Search Button */}
          <button
            type="button"
            onClick={() => setShowSearch(!showSearch)}
            className="text-gray-300 transition hover:text-cyan-400"
            aria-label={showSearch ? "Close search" : "Open search"}
          >
            {showSearch ? <X size={20} /> : <Search size={20} />}
          </button>

          {/* Desktop Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="hidden items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-black transition hover:bg-cyan-300 min-[640px]:flex"
          >
            <LogOut size={17} />
            Logout
          </button>

          {/* Mobile Menu Button: Only below 1024px */}
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="text-white transition hover:text-cyan-400 min-[1024px]:hidden"
            aria-label={showMenu ? "Close menu" : "Open menu"}
            aria-expanded={showMenu}
          >
            {showMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {showMenu && (
        <div className="border-t border-white/10 bg-[#090d18] px-6 py-5 min-[1024px]:hidden">
          <div className="flex flex-col gap-4">

            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={closeMenu}
                className="border-b border-white/5 pb-3 text-gray-300 transition hover:text-cyan-400"
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-3 font-semibold text-black transition hover:bg-cyan-300 min-[640px]:hidden"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
