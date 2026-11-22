// The bell in the navbar. It checks for new notifications every 30 seconds.
// Clicking a notification marks it as read and opens its page.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell, CheckCheck } from "lucide-react";

import api from "@/services/api";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function NotificationBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  function load() {
    api
      .get("/notifications")
      .then((res) => {
        setNotifications(res.data.data.notifications);
        setUnreadCount(res.data.data.unreadCount);
      })
      .catch(() => {}); // Not important: we try again in 30 seconds
  }

  // Load now, then every 30 seconds (polling)
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  async function openNotification(notification) {
    if (!notification.isRead) {
      await api.patch(`/notifications/${notification.id}/read`);
      load();
    }
    if (notification.link) navigate(notification.link);
  }

  async function markAllRead() {
    await api.patch("/notifications/read-all");
    load();
  }

  return (
    <DropdownMenu onOpenChange={(open) => open && load()}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={t("notifications.title")}>
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 end-1.5 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center justify-between">
          <DropdownMenuLabel className="text-base">{t("notifications.title")}</DropdownMenuLabel>
          {unreadCount > 0 && (
            <Button variant="link" size="sm" onClick={markAllRead}>
              <CheckCheck /> {t("notifications.markAll")}
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />

        {notifications.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-slate-500">{t("notifications.empty")}</p>
        )}

        <div className="max-h-96 overflow-y-auto">
          {notifications.map((n) => (
            <DropdownMenuItem
              key={n.id}
              onSelect={() => openNotification(n)}
              className={cn("flex flex-col items-start gap-1 p-3", !n.isRead && "bg-blue-50")}
            >
              <div className="flex w-full items-center gap-2">
                {!n.isRead && <span className="size-2 shrink-0 rounded-full bg-blue-600" aria-hidden />}
                <span className="font-semibold text-slate-800">{n.title}</span>
              </div>
              <p className="text-sm whitespace-normal text-slate-600">{n.message}</p>
              <p className="text-xs text-slate-400">{formatTimestamp(n.createdAt)}</p>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
