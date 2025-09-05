
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/ui/PageHeader";
import { PlusCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { userService } from "@/services/userService";
import UsersTable from "@/components/users/UsersTable";
import UserDialog, { User } from "@/components/users/UserDialog";
import UserFilters from "@/components/users/UserFilters";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";

const Users: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | undefined>();
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const fetchUsers = async () => {
    if (!currentUser?.pharmacy_id) {
      console.log("No pharmacy ID available");
      setIsLoading(false);
      return;
    }

    try {
      console.log("Fetching users for pharmacy:", currentUser.pharmacy_id);
      const pharmacyUsers = await userService.getPharmacyUsers(currentUser.pharmacy_id);
      console.log("Fetched pharmacy users:", pharmacyUsers);

      const formattedUsers: User[] = pharmacyUsers.filter((_user) => _user.role !== UserRole.PHARMACY_MANAGER).map((user: any, index: number) => ({
        id: index + 1, // Keep numeric ID for table compatibility
        user_id: user.id, // Store actual UUID
        name: user.name,
        email: user.email,
        role: user.role as User['role'],
        status: user.status as User['status'],
        avatar: user.avatar,
        lastLogin: user.updated_at,
      }));

      console.log("Formatted users:", formattedUsers);
      setUsers(formattedUsers);
      setFilteredUsers(formattedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل بيانات المستخدمين",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  // Apply filters whenever filter values or users change
  useEffect(() => {
    let filtered = [...users];

    if (roleFilter && roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    setFilteredUsers(filtered);
  }, [users, roleFilter, statusFilter]);

  const handleAddUser = () => {
    setSelectedUser(undefined);
    setDialogMode('add');
    setDialogOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      console.log("Deleting user:", userToDelete.user_id);
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userToDelete.user_id);

      if (error) throw error;

      toast({
        title: "تم الحذف",
        description: "تم حذف المستخدم بنجاح",
      });

      setDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في حذف المستخدم",
        variant: "destructive",
      });
    }
  };

  const handleSaveUser = async (userData: Omit<User, 'id' | 'lastLogin'>) => {
    console.log("Saving user data:", userData);

    if (!currentUser?.pharmacy_id) {
      toast({
        title: "خطأ",
        description: "لا يمكن إضافة مستخدم بدون معرف الصيدلية",
        variant: "destructive",
      });
      return;
    }

    try {
      if (dialogMode === 'add') {
        // For new users, the creation is handled in UserForm
        // We just need to refresh the users list
        console.log("New user created successfully");
        toast({
          title: "تم الإضافة",
          description: "تم إضافة المستخدم بنجاح",
        });
      } else {
        // Update existing user
        console.log("Updating existing user:", selectedUser?.user_id);
        const updateData: any = {
          name: userData.name,
          email: userData.email,
          role: userData.role,
          status: userData.status,
          avatar: userData.avatar,
        };

        const { error } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('id', selectedUser?.user_id);

        if (error) throw error;

        toast({
          title: "تم التحديث",
          description: "تم تحديث بيانات المستخدم بنجاح",
        });
      }

      setDialogOpen(false);
      fetchUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في حفظ بيانات المستخدم",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة المستخدمين"
        subtitle="إضافة وإدارة مستخدمي الصيدلية"
        actions={
          <Button onClick={handleAddUser}>
            <PlusCircle className="mr-2 h-4 w-4" />
            إضافة مستخدم جديد
          </Button>
        }
      />

      <UserFilters
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
      />

      <UsersTable
        users={filteredUsers}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
      />

      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={selectedUser}
        onSave={handleSaveUser}
        mode={dialogMode}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDeleteUser}
        title="حذف المستخدم"
        description={`هل أنت متأكد من حذف المستخدم "${userToDelete?.name}"؟ هذا الإجراء لا يمكن التراجع عنه.`}
      />
    </div>
  );
};

export default Users;
