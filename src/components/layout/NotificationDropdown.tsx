
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Notification {
  id: number;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: "info" | "warning" | "error" | "success";
}

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: 1,
    title: "Low Stock Alert",
    message: "Paracetamol 500mg is running low (5 units left)",
    date: "2023-05-20T08:30:00",
    read: false,
    type: "warning",
  },
  {
    id: 2,
    title: "Payment Received",
    message: "Ahmed Mahmoud paid $450",
    date: "2023-05-19T15:45:00",
    read: false,
    type: "success",
  },
  {
    id: 3,
    title: "Order Fulfilled",
    message: "Purchase order PO-2023-002 has been received",
    date: "2023-05-18T11:20:00",
    read: true,
    type: "info",
  },
  {
    id: 4,
    title: "Expired Products",
    message: "2 products will expire within 30 days",
    date: "2023-05-17T09:10:00",
    read: true,
    type: "error",
  },
];

const NotificationDropdown: React.FC = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Mark a notification as read
  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications(
      notifications.map(notification => ({ ...notification, read: true }))
    );
  };

  // Delete notification
  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(notification => notification.id !== id));
  };

  // Get notification style based on type
  const getNotificationStyle = (type: Notification["type"]) => {
    switch (type) {
      case "info":
        return "border-l-blue-500 bg-blue-50 dark:bg-blue-950/20";
      case "warning":
        return "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20";
      case "error":
        return "border-l-red-500 bg-red-50 dark:bg-red-950/20";
      case "success":
        return "border-l-green-500 bg-green-50 dark:bg-green-950/20";
      default:
        return "border-l-gray-500";
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs">
              {unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex justify-between items-center">
          <span>
            {t("common.notifications")} ({notifications.length})
          </span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              {t("common.markAllRead")}
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length > 0 ? (
          <div className="max-h-[300px] overflow-y-auto">
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={cn(
                  "flex flex-col items-start p-3 border-l-4 mb-1 cursor-default",
                  getNotificationStyle(notification.type),
                  notification.read ? "opacity-70" : ""
                )}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="flex justify-between w-full">
                  <span className="font-medium">{notification.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(notification.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm mt-1">{notification.message}</p>
              </DropdownMenuItem>
            ))}
          </div>
        ) : (
          <div className="py-4 text-center text-muted-foreground">
            {t("common.noNotifications")}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationDropdown;
