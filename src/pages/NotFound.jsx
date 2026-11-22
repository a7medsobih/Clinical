import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/shared/PageContainer";
import EmptyState from "@/components/shared/EmptyState";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <PageContainer>
      <EmptyState
        icon={Compass}
        title={t("notFound.title")}
        description={t("notFound.text")}
        action={
          <Button asChild>
            <Link to="/">{t("notFound.home")}</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}
