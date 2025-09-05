
import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useToast } from "@/hooks/use-toast";
import EffectiveMaterialDialog, { EffectiveMaterial } from "@/components/effective-materials/EffectiveMaterialDialog";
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

const EffectiveMaterials: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<EffectiveMaterial | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: materials, loading, addOrUpdate, remove } = useOfflineData<EffectiveMaterial>(
    "effectiveMaterials", 
    "/api/effective-materials"
  );

  // Filter and paginate materials
  const filteredMaterials = useMemo(() => {
    return materials.filter(material =>
      material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (material.description && material.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (material.dosage && material.dosage.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [materials, searchTerm]);

  const totalPages = Math.ceil(filteredMaterials.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMaterials = filteredMaterials.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset to first page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAddClick = () => {
    setSelectedMaterial(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  const handleEditClick = (material: EffectiveMaterial) => {
    setSelectedMaterial(material);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleDeleteClick = (material: EffectiveMaterial) => {
    setSelectedMaterial(material);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (formData: Omit<EffectiveMaterial, "id">) => {
    try {
      if (dialogMode === "add") {
        await addOrUpdate(formData);
        toast({
          title: t("common.success"),
          description: t("effective_materials.addSuccess"),
        });
      } else {
        if (selectedMaterial) {
          await addOrUpdate({
            ...selectedMaterial,
            ...formData,
          });
          toast({
            title: t("common.success"),
            description: t("effective_materials.updateSuccess"),
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("effective_materials.addError"),
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedMaterial?.id) {
        await remove(selectedMaterial.id);
        setDeleteDialogOpen(false);
        toast({
          title: t("common.success"),
          description: t("effective_materials.deleteSuccess"),
        });
      }
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("effective_materials.deleteError"),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("effective_materials.title")}
        subtitle={t("effective_materials.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <Plus className="mr-2 h-4 w-4" />
            {t("effective_materials.addMaterial")}
          </Button>
        }
      />

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search effective materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedMaterials.map((material) => (
          <Card key={material.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                {material.name}
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => handleEditClick(material)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDeleteClick(material)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {material.dosage && (
                <p className="text-sm font-medium text-blue-600 mb-1">{material.dosage}</p>
              )}
              <p className="text-sm text-muted-foreground">{material.description}</p>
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
        Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredMaterials.length)} of {filteredMaterials.length} materials
      </div>

      <EffectiveMaterialDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        material={selectedMaterial}
        onSave={handleSave}
        mode={dialogMode}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title={t("effective_materials.deleteMaterial")}
        description={t("effective_materials.deleteConfirm")}
      />
    </div>
  );
};

export default EffectiveMaterials;
