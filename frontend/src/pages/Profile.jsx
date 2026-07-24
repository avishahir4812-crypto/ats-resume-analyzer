import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Profile() {
  const { token } = useAuth();

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />
      <main className="pt-28 max-w-4xl mx-auto px-4 py-16">
        <div className="rounded-[32px] border border-slate-800 bg-slate-950/90 p-10 shadow-2xl">
          <h1 className="text-4xl font-black">Profile</h1>
          <p className="mt-4 text-slate-400">
            This page is protected and only visible when you are logged in.
          </p>
          <div className="mt-8 space-y-4">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-bold">Authentication Token</h2>
              <p className="mt-3 break-all text-slate-300">{token || "No token available."}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-bold">Account</h2>
              <p className="mt-3 text-slate-400">Use the Navbar to log out or navigate to upload and history.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
