// Login: after login each role goes to its home page,
// or back to the page the visitor came from (e.g. the doctor he wanted to book).
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { LogIn } from "lucide-react";

import { useAuth, homeOf } from "@/context/AuthContext";
import { errorMessage } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FormField from "@/components/shared/FormField";
import AuthCard from "@/components/shared/AuthCard";

export default function Login() {
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  // Already logged in
  if (user) return <Navigate to={homeOf[user.role]} replace />;

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    if (!form.email.trim()) newErrors.email = t("errors.emailRequired");
    if (!form.password) newErrors.password = t("errors.passwordRequired");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSending(true);
    try {
      const loggedIn = await login(form.email.trim(), form.password);
      toast.success(t("auth.welcomeBack", { name: loggedIn.name }));
      // A patient goes back to where he was; other roles go to their home page
      navigate(from && loggedIn.role === "patient" ? from : homeOf[loggedIn.role], { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  }

  return (
    <AuthCard title={t("auth.loginTitle")} subtitle={from ? t("auth.loginToContinue") : t("auth.loginSubtitle")}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField label={t("auth.email")} id="email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={change}
            aria-invalid={Boolean(errors.email)}
          />
        </FormField>
        <FormField label={t("auth.password")} id="password" error={errors.password}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={change}
            aria-invalid={Boolean(errors.password)}
          />
        </FormField>

        <Button type="submit" className="w-full" loading={sending}>
          {!sending && <LogIn />} {t("auth.login")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t("auth.noAccount")}{" "}
        <Link to="/register" state={{ from }} className="font-semibold text-blue-600 hover:underline">
          {t("auth.createAccount")}
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-slate-400">{t("auth.doctorsNote")}</p>

      {/* Demo accounts, only while developing */}
      {import.meta.env.DEV && (
        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          <p className="mb-1 font-semibold">Demo accounts (development only)</p>
          <p>admin@clinical.com / Admin@123</p>
          <p>doctor@clinical.com / Doctor@123</p>
          <p>patient@clinical.com / Patient@123</p>
        </div>
      )}
    </AuthCard>
  );
}
