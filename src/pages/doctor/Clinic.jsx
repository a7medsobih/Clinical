// My clinic (doctor): clinic name, address, map location, contact links, fee and bio
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";
import ClinicMap from "@/components/shared/ClinicMap";

// A white card with a title
function Section({ title, hint, children }) {
  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        {hint && <p className="text-sm text-slate-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Clinic() {
  const { t } = useTranslation();
  const { user, reloadUser } = useAuth();
  const clinic = user.doctor.clinic || {};

  const [form, setForm] = useState({
    name: clinic.name || "",
    address: clinic.address || "",
    latitude: clinic.latitude ?? "",
    longitude: clinic.longitude ?? "",
    phone: clinic.phone || "",
    whatsapp: clinic.whatsapp || "",
    facebook: clinic.facebook || "",
    instagram: clinic.instagram || "",
    fee: user.doctor.fee ?? 0,
    bio: user.doctor.bio || "",
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = t("errors.clinicNameRequired");
    if (!form.address.trim()) newErrors.address = t("errors.addressRequired");
    if (Number(form.fee) < 0) newErrors.fee = t("errors.feeInvalid");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSending(true);
    try {
      await api.put("/doctors/me/clinic", form);
      await reloadUser();
      toast.success(t("clinic.saved"));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title={t("clinic.title")} subtitle={t("clinic.subtitle")} />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Section title={t("clinic.details")}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("clinic.name")} id="name" error={errors.name} required>
              <Input id="name" name="name" value={form.name} onChange={change} placeholder={t("clinic.namePlaceholder")} />
            </FormField>
            <FormField label={t("clinic.address")} id="address" error={errors.address} hint={t("clinic.addressHint")} required>
              <Input id="address" name="address" value={form.address} onChange={change} placeholder={t("clinic.addressPlaceholder")} />
            </FormField>
          </div>
        </Section>

        <Section title={t("clinic.location")} hint={t("clinic.locationHint")}>
          <ClinicMap
            latitude={form.latitude}
            longitude={form.longitude}
            height={320}
            onPick={(latitude, longitude) => setForm({ ...form, latitude, longitude })}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("clinic.latitude")} id="latitude">
              <Input id="latitude" name="latitude" type="number" step="any" value={form.latitude} onChange={change} />
            </FormField>
            <FormField label={t("clinic.longitude")} id="longitude">
              <Input id="longitude" name="longitude" type="number" step="any" value={form.longitude} onChange={change} />
            </FormField>
          </div>
        </Section>

        <Section title={t("clinic.contact")} hint={t("clinic.contactHint")}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("clinic.phone")} id="phone">
              <Input id="phone" name="phone" type="tel" value={form.phone} onChange={change} placeholder="02xxxxxxxx" />
            </FormField>
            <FormField label="WhatsApp" id="whatsapp" hint={t("clinic.whatsappHint")}>
              <Input id="whatsapp" name="whatsapp" type="tel" value={form.whatsapp} onChange={change} placeholder="2010xxxxxxxx" />
            </FormField>
            <FormField label="Facebook" id="facebook">
              <Input id="facebook" name="facebook" type="url" value={form.facebook} onChange={change} placeholder="https://facebook.com/..." />
            </FormField>
            <FormField label="Instagram" id="instagram">
              <Input id="instagram" name="instagram" type="url" value={form.instagram} onChange={change} placeholder="https://instagram.com/..." />
            </FormField>
          </div>
        </Section>

        <Section title={t("clinic.aboutYou")}>
          <FormField label={t("clinic.fee")} id="fee" error={errors.fee} className="sm:max-w-xs">
            <Input id="fee" name="fee" type="number" min="0" value={form.fee} onChange={change} />
          </FormField>
          <FormField label={t("clinic.bio")} id="bio">
            <Textarea id="bio" name="bio" rows={4} value={form.bio} onChange={change} placeholder={t("clinic.bioPlaceholder")} />
          </FormField>
        </Section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={sending}>
            {t("common.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
