// Write a diagnosis: the patient history on the left, the form on the right.
// Saving it marks the visit "completed" and notifies the patient.
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ArrowLeft, FileText, Paperclip, X } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { formatDateTime, today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import FormField from "@/components/shared/FormField";
import PatientHistory from "@/components/shared/PatientHistory";

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export default function Diagnosis() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { appointmentId } = useParams();
  const date = useSearchParams()[0].get("date") || today();

  // Find this appointment in the doctor's list of that day
  const { data: dayList, loading, error, reload } = useFetch(`/doctors/me/appointments?date=${date}`);
  const appointment = dayList?.find((a) => a.id === Number(appointmentId));

  const [form, setForm] = useState({ description: "", prescription: "", notes: "" });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  // Adds the chosen files to the list (and checks their number and size)
  function addFiles(event) {
    const chosen = Array.from(event.target.files);
    event.target.value = "";
    const tooBig = chosen.find((f) => f.size > MAX_SIZE);
    if (tooBig) {
      setErrors({ ...errors, files: t("errors.fileTooBig", { name: tooBig.name }) });
      return;
    }
    const all = [...files, ...chosen];
    if (all.length > MAX_FILES) {
      setErrors({ ...errors, files: t("errors.tooManyFiles", { max: MAX_FILES }) });
      return;
    }
    setErrors({ ...errors, files: null });
    setFiles(all);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.description.trim()) {
      setErrors({ description: t("errors.diagnosisRequired") });
      return;
    }

    // Files are sent with FormData (multipart/form-data)
    const data = new FormData();
    data.append("appointmentId", appointmentId);
    data.append("description", form.description);
    data.append("prescription", form.prescription);
    data.append("notes", form.notes);
    files.forEach((file) => data.append("files", file));

    setSending(true);
    try {
      await api.post("/diagnoses", data);
      toast.success(t("diagnosis.saved", { name: appointment.patient.user.name }));
      navigate(`/doctor?date=${date}`);
    } catch (err) {
      toast.error(errorMessage(err));
      setSending(false);
    }
  }

  if (loading) return <LoadingState />;
  if (error) {
    return (
      <PageContainer>
        <ErrorState message={error} onRetry={reload} />
      </PageContainer>
    );
  }
  if (!appointment) {
    return (
      <PageContainer>
        <ErrorState message={t("diagnosis.notFound")} />
      </PageContainer>
    );
  }

  const backLink = (
    <Button asChild variant="outline">
      <Link to={`/doctor?date=${date}`}>
        <ArrowLeft className="rtl:rotate-180" /> {t("diagnosis.back")}
      </Link>
    </Button>
  );

  return (
    <PageContainer>
      <PageHeader
        title={t("diagnosis.title", { name: appointment.patient.user.name })}
        subtitle={formatDateTime(appointment.date, appointment.time)}
        action={backLink}
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Left: history */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">{t("history.title")}</h2>
          <PatientHistory patientId={appointment.patientId} />
        </section>

        {/* Right: the form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-800">{t("diagnosis.formTitle")}</h2>

          {appointment.diagnosis || appointment.status !== "confirmed" ? (
            <p className="rounded-lg bg-slate-50 p-4 text-slate-600">{t("diagnosis.alreadyDone")}</p>
          ) : (
            <>
              <FormField label={t("records.diagnosis")} id="description" error={errors.description} required>
                <Textarea id="description" name="description" rows={4} value={form.description} onChange={change} placeholder={t("diagnosis.descriptionPlaceholder")} />
              </FormField>
              <FormField label={t("records.prescription")} id="prescription">
                <Textarea id="prescription" name="prescription" rows={3} value={form.prescription} onChange={change} placeholder={t("diagnosis.prescriptionPlaceholder")} />
              </FormField>
              <FormField label={t("records.notes")} id="notes">
                <Textarea id="notes" name="notes" rows={2} value={form.notes} onChange={change} placeholder={t("diagnosis.notesPlaceholder")} />
              </FormField>

              {/* Files */}
              <FormField label={t("records.files")} id="files" error={errors.files} hint={t("diagnosis.filesHint", { max: MAX_FILES })}>
                <label
                  htmlFor="files"
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 p-4 font-semibold text-slate-600 hover:border-blue-400 hover:bg-blue-50 focus-within:ring-[3px] focus-within:ring-ring/50"
                >
                  <Paperclip className="size-4" aria-hidden /> {t("diagnosis.chooseFiles")}
                  <input id="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={addFiles} />
                </label>
              </FormField>
              {files.length > 0 && (
                <ul className="space-y-2">
                  {files.map((file, index) => (
                    <li key={file.name + index} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="size-4 shrink-0 text-blue-600" aria-hidden />
                        <span className="truncate">{file.name}</span>
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("diagnosis.removeFile", { name: file.name })}
                        onClick={() => setFiles(files.filter((_, i) => i !== index))}
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <Button type="submit" size="lg" className="w-full" loading={sending}>
                {t("diagnosis.save")}
              </Button>
            </>
          )}
        </form>
      </div>
    </PageContainer>
  );
}
