// The window where a patient rates a completed visit (1 to 5 stars + a comment)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import api, { errorMessage } from "@/services/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import FormField from "./FormField";
import StarRating from "./StarRating";

export default function RateDialog({ appointment, onClose, onRated }) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function close() {
    setRating(0);
    setComment("");
    setError("");
    onClose();
  }

  async function submit() {
    if (!rating) {
      setError(t("rating.chooseError"));
      return;
    }
    setSending(true);
    try {
      await api.post("/reviews", { appointmentId: appointment.id, rating, comment });
      toast.success(t("rating.thanks"));
      onRated();
      close();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={Boolean(appointment)} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("rating.title")}</DialogTitle>
          {appointment && (
            <DialogDescription>
              {t("common.dr")} {appointment.doctor.user.name} · {formatDate(appointment.date)}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="mb-1 text-sm font-medium text-slate-700">{t("rating.choose")}</p>
            <StarRating value={rating} onChange={(value) => { setRating(value); setError(""); }} />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          </div>
          <FormField label={t("rating.comment")} id="comment">
            <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("rating.commentPlaceholder")} />
          </FormField>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button loading={sending} onClick={submit}>
            {t("rating.send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
