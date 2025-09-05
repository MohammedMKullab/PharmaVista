
import React from "react";
import DataTable from "@/components/ui/DataTable";
import { getUsersTableColumns } from "./UsersTableColumns";
import { User } from "./UserDialog";

interface UsersTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const UsersTable: React.FC<UsersTableProps> = ({ 
  users, 
  onEdit, 
  onDelete 
}) => {
  const columns = getUsersTableColumns({ onEdit, onDelete });

  return (
    <DataTable 
      data={users}
      columns={columns}
    />
  );
};

export default UsersTable;
