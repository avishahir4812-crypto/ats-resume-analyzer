import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-2xl border-b border-white/10 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 px-8 py-5">
        <Link to="/" className="text-4xl font-extrabold tracking-tight text-white select-none">
          ATS
          <span className="ml-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Pro
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <Link to="/" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
            Home
          </Link>
          <a href="#features" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
            Features
          </a>
          <a href="#about" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
            About
          </a>
          {isAuthenticated ? (
            <>
              <Link to="/upload" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
                Upload
              </Link>
              <Link to="/history" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
                History
              </Link>
              <Link to="/profile" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
                Profile
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="px-4 py-2 rounded-2xl bg-white/5 text-white hover:bg-white/10 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
                Login
              </Link>
              <Link to="/register" className="px-2 py-1 rounded-lg hover:text-white hover:bg-white/5 transition-all duration-300">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
