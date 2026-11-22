// Add a doctor (or edit one when the URL has an id).
// A new doctor needs a copy of the syndicate card and the "I checked it" box.
// The server creates a random password and e-mails it to the doctor.
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ArrowLeft, FileUp } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";
import LoadingState from "@/components/shared/LoadingState";

const emptyForm = { name: "", email: "", phone: "", specialtyId: "", fee: "", dailyLimit: "20", bio: "" };

// The page: loads what the form needs, then shows the form
export default function AddDoctor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { data: specialties } = useFetch("/specialties");
  const { data: doctors, loading } = useFetch(isEdit ? "/admin/doctors" : null);

  if (loading) return <LoadingState />;

  // Edit mode: start the form with the doctor's saved data
  const doctor = doctors?.find((d) => d.id === Number(id));
  const startValues = doctor
    ? {
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone || "",
        specialtyId: String(doctor.doctor.specialtyId),
        fee: String(doctor.doctor.fee),
        dailyLimit: String(doctor.doctor.dailyLimit),
        bio: doctor.doctor.bio || "",
      }
    : emptyForm;

  return <DoctorForm id={id} isEdit={isEdit} specialties={specialties} startValues={startValues} />;
}

function DoctorForm({ id, isEdit, specialties, startValues }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState(startValues);
  const [card, setCard] = useState(null);
  const [checked, setChecked] = useState(false);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);


  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function chooseCard(event) {
    const file = event.target.files[0];
    if (file && file.size > 10 * 1024 * 1024) {
      setErrors({ ...errors, card: t("errors.fileTooBig", { name: file.name }) });
      return;
    }
    setErrors({ ...errors, card: null });
    setCard(file || null);
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = t("errors.nameRequired");
    if (!isEdit && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = t("errors.emailInvalid");
    if (!form.specialtyId) e.specialtyId = t("errors.specialtyRequired");
    if (!isEdit && !card) e.card = t("errors.cardRequired");
    if ((!isEdit || card) && !checked) e.checked = t("errors.checkCard");
    return e;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // The card file is sent with FormData (multipart/form-data)
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (card) data.append("card", card);

    setSending(true);
    try {
      if (isEdit) {
        await api.put(`/admin/doctors/${id}`, data);
        toast.success(t("admin.doctorSaved"));
      } else {
        await api.post("/admin/doctors", data);
        toast.success(t("admin.doctorCreated", { email: form.email }));
      }
      navigate("/admin/doctors");
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  }

  return (
    <PageContainer className="max-w-3xl">
      <PageHeader
        title={isEdit ? t("admin.editDoctor") : t("admin.addDoctor")}
        subtitle={isEdit ? t("admin.editDoctorSubtitle") : t("admin.addDoctorSubtitle")}
        action={
          <Button asChild variant="outline">
            <Link to="/admin/doctors">
              <ArrowLeft className="rtl:rotate-180" /> {t("admin.backToDoctors")}
            </Link>
          </Button>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800">{t("admin.doctorInfo")}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label={t("auth.fullName")} id="name" error={errors.name} required>
              <Input id="name" name="name" value={form.name} onChange={change} placeholder={t("admin.namePlaceholder")} />
            </FormField>
            <FormField label={t("auth.email")} id="email" error={errors.email} hint={isEdit ? undefined : t("admin.emailHint")} required>
              <Input id="email" name="email" type="email" value={form.email} onChange={change} disabled={isEdit} placeholder="doctor@example.com" />
            </FormField>
            <FormField label={t("auth.phone")} id="phone">
              <Input id="phone" name="phone" type="tel" value={form.phone} onChange={change} placeholder="01xxxxxxxxx" />
            </FormField>
            <FormField label={t("search.specialty")} id="specialtyId" error={errors.specialtyId} required>
              <NativeSelect id="specialtyId" name="specialtyId" value={form.specialtyId} onChange={change} aria-invalid={Boolean(errors.specialtyId)}>
                <NativeSelectOption value="">{t("admin.chooseSpecialty")}</NativeSelectOption>
                {specialties?.map((s) => (
                  <NativeSelectOption key={s.id} value={s.id}>
                    {specialtyName(s.name)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </FormField>
            <FormField label={t("clinic.fee")} id="fee">
              <Input id="fee" name="fee" type="number" min="0" value={form.fee} onChange={change} placeholder="300" />
            </FormField>
            <FormField label={t("schedule.dailyLimit")} id="dailyLimit">
              <Input id="dailyLimit" name="dailyLimit" type="number" min="1" value={form.dailyLimit} onChange={change} />
            </FormField>
          </div>
          <FormField label={t("clinic.bio")} id="bio">
            <Textarea id="bio" name="bio" rows={3} value={form.bio} onChange={change} placeholder={t("clinic.bioPlaceholder")} />
          </FormField>
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{t("admin.syndicateCard")}</h2>
            <p className="text-sm text-slate-500">{isEdit ? t("admin.cardEditHint") : t("admin.cardHint")}</p>
          </div>

          <FormField label={t("admin.cardFile")} id="card" error={errors.card} required={!isEdit}>
            <label
              htmlFor="card"
              className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 p-4 text-center hover:border-blue-400 hover:bg-blue-50 focus-within:ring-[3px] focus-within:ring-ring/50"
            >
              <FileUp className="size-6 text-blue-600" aria-hidden />
              <span className="font-semibold text-slate-700">{card ? card.name : t("admin.chooseCard")}</span>
              <span className="text-xs text-slate-500">PDF, JPG, PNG · 10 MB</span>
              <input id="card" type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={chooseCard} />
            </label>
          </FormField>

          <div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg bg-slate-50 p-3">
              <Checkbox checked={checked} onCheckedChange={(value) => setChecked(value === true)} aria-invalid={Boolean(errors.checked)} />
              <span className="font-medium text-slate-700">{t("admin.checkedCard")}</span>
            </label>
            {errors.checked && <p className="mt-1 text-sm text-red-600">{errors.checked}</p>}
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={sending}>
            {isEdit ? t("common.saveChanges") : t("admin.createAccount")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
