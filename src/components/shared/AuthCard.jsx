// The centered card used by the login and register pages
import logo from "@/assets/logo.png";

export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="flex justify-center bg-gradient-to-b from-blue-50 to-slate-50 px-4 py-10 md:py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg md:p-8">
        <img src={logo} alt="Clinical" className="mx-auto mb-6 h-16 w-auto" />
        <h1 className="text-center text-2xl font-bold text-slate-800">{title}</h1>
        {subtitle && <p className="mt-1 mb-6 text-center text-slate-500">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
