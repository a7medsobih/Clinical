// My profile (every role): name, phone, patient details and change password
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";

export default function Profile() {
  const { t } = useTranslation();
  const { user, reloadUser } = useAuth();
  const isPatient = user.role === "patient";

  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || "",
    dateOfBirth: user.patient?.dateOfBirth || "",
    gender: user.patient?.gender || "",
    currentPassword: "",
    newPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    if (!form.name.trim()) newErrors.name = t("errors.nameRequired");
    if (form.newPassword && form.newPassword.length < 6) newErrors.newPassword = t("errors.passwordShort");
    if (form.newPassword && !form.currentPassword) newErrors.currentPassword = t("errors.currentPasswordRequired");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSending(true);
    try {
      await api.put("/auth/me", form);
      await reloadUser();
      setForm({ ...form, currentPassword: "", newPassword: "" });
      toast.success(t("profile.saved"));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <PageContainer className="max-w-3xl">
      <PageHeader title={t("profile.title")} subtitle={t("profile.subtitle")} />

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800">{t("profile.personal")}</h2>
          <FormField label={t("auth.email")} id="email" hint={t("profile.emailHint")}>
            <Input id="email" value={user.email} disabled />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("auth.fullName")} id="name" error={errors.name} required>
              <Input id="name" name="name" value={form.name} onChange={change} />
            </FormField>
            <FormField label={t("auth.phone")} id="phone">
              <Input id="phone" name="phone" type="tel" value={form.phone} onChange={change} placeholder="01xxxxxxxxx" />
            </FormField>
          </div>
          {isPatient && (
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
          )}
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{t("profile.password")}</h2>
            <p className="text-sm text-slate-500">{t("profile.passwordHint")}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("profile.currentPassword")} id="currentPassword" error={errors.currentPassword}>
              <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={change} />
            </FormField>
            <FormField label={t("profile.newPassword")} id="newPassword" error={errors.newPassword}>
              <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={change} placeholder={t("auth.passwordPlaceholder")} />
            </FormField>
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={sending}>
            {t("common.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
