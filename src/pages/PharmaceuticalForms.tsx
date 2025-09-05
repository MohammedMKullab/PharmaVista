
import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useToast } from "@/hooks/use-toast";
import PharmaceuticalFormDialog, { PharmaceuticalForm } from "@/components/pharmaceutical-forms/PharmaceuticalFormDialog";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 9;

const PharmaceuticalForms: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<PharmaceuticalForm | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: forms, loading, addOrUpdate, remove } = useOfflineData<PharmaceuticalForm>(
    "pharmaceuticalForms", 
    "/api/pharmaceutical-forms"
  );

  // Filter and paginate forms
  const filteredForms = useMemo(() => {
    return forms.filter(form =>
      form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (form.description && form.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [forms, searchTerm]);

  const totalPages = Math.ceil(filteredForms.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedForms = filteredForms.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset to first page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAddClick = () => {
    setSelectedForm(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  const handleEditClick = (form: PharmaceuticalForm) => {
    setSelectedForm(form);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleDeleteClick = (form: PharmaceuticalForm) => {
    setSelectedForm(form);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (formData: Omit<PharmaceuticalForm, "id">) => {
    try {
      if (dialogMode === "add") {
        await addOrUpdate(formData);
        toast({
          title: t("common.success"),
          description: t("pharmaceutical_forms.addSuccess"),
        });
      } else {
        if (selectedForm) {
          await addOrUpdate({
            ...selectedForm,
            ...formData,
          });
          toast({
            title: t("common.success"),
            description: t("pharmaceutical_forms.updateSuccess"),
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("pharmaceutical_forms.addError"),
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedForm?.id) {
        await remove(selectedForm.id);
        setDeleteDialogOpen(false);
        toast({
          title: t("common.success"),
          description: t("pharmaceutical_forms.deleteSuccess"),
        });
      }
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("pharmaceutical_forms.deleteError"),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("pharmaceutical_forms.title")}
        subtitle={t("pharmaceutical_forms.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <Plus className="mr-2 h-4 w-4" />
            {t("pharmaceutical_forms.addForm")}
          </Button>
        }
      />

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search pharmaceutical forms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedForms.map((form) => (
          <Card key={form.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                {form.name}
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => handleEditClick(form)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDeleteClick(form)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{form.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => setCurrentPage(page)}
                  isActive={currentPage === page}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Results summary */}
      <div className="text-sm text-muted-foreground text-center">
        Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredForms.length)} of {filteredForms.length} forms
      </div>

      <PharmaceuticalFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        form={selectedForm}
        onSave={handleSave}
        mode={dialogMode}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title={t("pharmaceutical_forms.deleteForm")}
        description={t("pharmaceutical_forms.deleteConfirm")}
      />
    </div>
  );
};

export default PharmaceuticalForms;
