
import React from "react";
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ExpenseForm from "./ExpenseForm";

export interface Expense {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
  reference: string;
  notes?: string;
}

interface ExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense;
  onSave: (formData: Omit<Expense, 'id'>) => void;
  mode: 'add' | 'edit';
}

const ExpenseDialog: React.FC<ExpenseDialogProps> = ({
  open,
  onOpenChange,
  expense,
  onSave,
  mode,
}) => {
    const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? t("expenses.newExpense") : t("expenses.editExpense")}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? t("expenses.newExpenseDescription") 
              : t("expenses.editExpenseDescription")}
          </DialogDescription>
        </DialogHeader>
        
        <ExpenseForm 
          expense={expense} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default ExpenseDialog;
