import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/images/logo.png"; // ✅ Make sure this path is correct

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  // inside Navbar.jsx

const handleLogout = async () => {
  try {
    if (auth.currentUser) {
      // Firebase user
      await signOut(auth);
    } else {
      // Guest mode
      localStorage.removeItem("guestToken");
      localStorage.removeItem("guestResults");
      localStorage.removeItem("guestBadges");
    }

    setIsOpen(false);
    navigate("/login");
  } catch (error) {
    console.error("Logout error:", error);
  }
};


  const NavLinks = () => (
    <>
      <li>
        <Link to="/" onClick={() => setIsOpen(false)} className="hover:underline">
          Dashboard
        </Link>
      </li>
      <li>
        <Link to="/subjects" onClick={() => setIsOpen(false)} className="hover:underline">
          Subjects
        </Link>
      </li>
      <li>
        <Link to="/quizpage" onClick={() => setIsOpen(false)} className="hover:underline">
          Quizzes
        </Link>
      </li>
      <li>
        <Link to="/results" onClick={() => setIsOpen(false)} className="hover:underline">
          Results
        </Link>
      </li>
      <li>
        <Link to="/forum" onClick={() => setIsOpen(false)} className="hover:underline text-yellow-300">
          Forum
        </Link>
      </li>
    </>
  );

  return (
    <nav className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center relative">
      {/* Logo + Brand Name */}
      <Link to="/" className="flex items-center space-x-2">
        <img src={logo} alt="Logo" className="h-10 w-auto object-contain" />
        <span className="text-2xl font-bold">JOSDAM</span>
      </Link>

      {/* Desktop Navigation */}
      <ul className="hidden md:flex space-x-6 items-center">
        <NavLinks />
        <li>
          {currentUser ? (
            <button onClick={handleLogout} className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-200">
              Logout
            </button>
          ) : (
            <Link to="/login" className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-200">
              Login
            </Link>
          )}
        </li>
      </ul>

      {/* Hamburger Menu Button */}
      <button onClick={toggleMenu} className="md:hidden text-3xl">
        ☰
      </button>

      {/* Mobile Menu */}
      {isOpen && (
        <ul className="absolute top-full left-0 w-full bg-blue-700 text-white flex flex-col items-center space-y-4 py-4 z-10 md:hidden shadow-md">
          <NavLinks />
          <li>
            {currentUser ? (
              <button onClick={handleLogout} className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-200">
                Logout
              </button>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-200">
                Login
              </Link>
            )}
          </li>
        </ul>
      )}
    </nav>
  );
}
