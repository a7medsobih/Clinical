// Register: creates a PATIENT account (doctors are added by the admin)
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { useAuth, homeOf } from "@/context/AuthContext";
import { errorMessage } from "@/services/api";
import { today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import FormField from "@/components/shared/FormField";
import AuthCard from "@/components/shared/AuthCard";

const emptyForm = { name: "", email: "", phone: "", password: "", confirm: "", dateOfBirth: "", gender: "" };

export default function Register() {
  const { t } = useTranslation();
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={homeOf[user.role]} replace />;

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  // Checks the form and returns the errors (empty object = no errors)
  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = t("errors.nameRequired");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = t("errors.emailInvalid");
    if (form.password.length < 6) e.password = t("errors.passwordShort");
    if (form.confirm !== form.password) e.confirm = t("errors.passwordsDontMatch");
    return e;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSending(true);
    try {
      const data = { ...form, name: form.name.trim(), email: form.email.trim() };
      delete data.confirm; // the server does not need the repeated password
      await register(data);
      toast.success(t("auth.accountCreated"));
      navigate(from || homeOf.patient, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  }

  return (
    <AuthCard title={t("auth.registerTitle")} subtitle={t("auth.registerSubtitle")}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField label={t("auth.fullName")} id="name" error={errors.name} required>
          <Input id="name" name="name" autoComplete="name" placeholder={t("auth.fullNamePlaceholder")} value={form.name} onChange={change} />
        </FormField>
        <FormField label={t("auth.email")} id="email" error={errors.email} required>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" value={form.email} onChange={change} />
        </FormField>
        <FormField label={t("auth.phone")} id="phone" hint={t("auth.phoneHint")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="01xxxxxxxxx" value={form.phone} onChange={change} />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={t("auth.password")} id="password" error={errors.password} required>
            <Input id="password" name="password" type="password" autoComplete="new-password" placeholder={t("auth.passwordPlaceholder")} value={form.password} onChange={change} />
          </FormField>
          <FormField label={t("auth.confirmPassword")} id="confirm" error={errors.confirm} required>
            <Input id="confirm" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={change} />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={t("auth.dateOfBirth")} id="dateOfBirth">
            <Input id="dateOfBirth" name="dateOfBirth" type="date" max={today()} value={form.dateOfBirth} onChange={change} />
          </FormField>
          <FormField label={t("auth.gender")} id="gender">
            <NativeSelect id="gender" name="gender" value={form.gender} onChange={change}>
              <NativeSelectOption value="">{t("auth.chooseGender")}</NativeSelectOption>
              <NativeSelectOption value="male">{t("auth.male")}</NativeSelectOption>
              <NativeSelectOption value="female">{t("auth.female")}</NativeSelectOption>
            </NativeSelect>
          </FormField>
        </div>

        <Button type="submit" className="w-full" loading={sending}>
          {t("auth.createAccount")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" state={{ from }} className="font-semibold text-blue-600 hover:underline">
          {t("auth.login")}
        </Link>
      </p>
    </AuthCard>
  );
}
