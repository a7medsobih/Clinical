// A timeline of completed visits with the diagnosis and the attached files.
// Used on "My records" (patient) and on the diagnosis page (doctor).
import { useTranslation } from "react-i18next";
import { FileText, Download } from "lucide-react";

import { fileUrl } from "@/services/api";
import { formatDateTime, specialtyName } from "@/lib/format";

export default function VisitTimeline({ visits, children }) {
  const { t } = useTranslation();

  return (
    <ol className="relative space-y-6 border-s-2 border-blue-100 ps-6">
      {visits.map((visit) => (
        <li key={visit.id} className="relative">
          {/* The dot on the line */}
          <span className="absolute top-5 -start-[33px] size-4 rounded-full border-4 border-white bg-blue-600 shadow" aria-hidden />

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm print:break-inside-avoid print:shadow-none">
            <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-blue-600">{formatDateTime(visit.date, visit.time)}</p>
                <h3 className="text-lg font-bold text-slate-800">
                  {t("common.dr")} {visit.doctor.user.name}
                </h3>
                <p className="text-sm text-slate-500">{specialtyName(visit.doctor.specialty.name)}</p>
              </div>
            </header>

            {visit.diagnosis ? (
              <dl className="space-y-3 text-slate-700">
                <div>
                  <dt className="text-sm font-semibold text-slate-500">{t("records.diagnosis")}</dt>
                  <dd className="whitespace-pre-line">{visit.diagnosis.description}</dd>
                </div>
                {visit.diagnosis.prescription && (
                  <div>
                    <dt className="text-sm font-semibold text-slate-500">{t("records.prescription")}</dt>
                    <dd className="whitespace-pre-line">{visit.diagnosis.prescription}</dd>
                  </div>
                )}
                {visit.diagnosis.notes && (
                  <div>
                    <dt className="text-sm font-semibold text-slate-500">{t("records.notes")}</dt>
                    <dd className="whitespace-pre-line">{visit.diagnosis.notes}</dd>
                  </div>
                )}
                {visit.diagnosis.attachments.length > 0 && (
                  <div>
                    <dt className="mb-2 text-sm font-semibold text-slate-500">{t("records.files")}</dt>
                    <dd className="flex flex-wrap gap-2">
                      {visit.diagnosis.attachments.map((file) => (
                        <a
                          key={file.id}
                          href={fileUrl(file.filePath)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                        >
                          <FileText className="size-4 text-blue-600" aria-hidden />
                          <span className="max-w-48 truncate">{file.fileName}</span>
                          <Download className="no-print size-4 text-slate-400" aria-hidden />
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-slate-500">{t("records.noDiagnosis")}</p>
            )}

            {/* Extra content from the page (e.g. the rate button) */}
            {children && children(visit)}
          </article>
        </li>
      ))}
    </ol>
  );
}
