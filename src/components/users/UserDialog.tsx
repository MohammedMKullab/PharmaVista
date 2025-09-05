
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import UserForm from "./UserForm";

export interface User {
  id: number;
  user_id?: string; // Actual UUID from database
  name: string;
  email: string;
  role: "admin" | "manager" | "cashier" | "inventory";
  status: "active" | "inactive";
  avatar?: string;
  lastLogin?: string;
}

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User;
  onSave: (formData: Omit<User, 'id' | 'lastLogin'>) => void;
  mode: 'add' | 'edit';
}

const UserDialog: React.FC<UserDialogProps> = ({
  open,
  onOpenChange,
  user,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? t("users.newUser") : t("users.editUser")}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? t("users.newUserDescription") 
              : t("users.editUserDescription")}
          </DialogDescription>
        </DialogHeader>
        
        <UserForm 
          user={user} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default UserDialog;
