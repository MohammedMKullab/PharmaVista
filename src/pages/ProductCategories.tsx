
import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useToast } from "@/hooks/use-toast";
import CategoryDialog, { ProductCategory } from "@/components/categories/CategoryDialog";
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

const ProductCategories: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: categories, loading, addOrUpdate, remove } = useOfflineData<ProductCategory>(
    "categories", 
    "/api/categories"
  );

  // Filter and paginate categories
  const filteredCategories = useMemo(() => {
    return categories.filter(category =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [categories, searchTerm]);

  const totalPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = filteredCategories.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset to first page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAddClick = () => {
    setSelectedCategory(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  const handleEditClick = (category: ProductCategory) => {
    setSelectedCategory(category);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleDeleteClick = (category: ProductCategory) => {
    setSelectedCategory(category);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (formData: Omit<ProductCategory, "id">) => {
    try {
      if (dialogMode === "add") {
        await addOrUpdate(formData);
        toast({
          title: t("common.success"),
          description: t("product_categories.addSuccess"),
        });
      } else {
        if (selectedCategory) {
          await addOrUpdate({
            ...selectedCategory,
            ...formData,
          });
          toast({
            title: t("common.success"),
            description: t("product_categories.updateSuccess"),
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("product_categories.addError"),
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedCategory?.id) {
        await remove(selectedCategory.id);
        setDeleteDialogOpen(false);
        toast({
          title: t("common.success"),
          description: t("product_categories.deleteSuccess"),
        });
      }
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("product_categories.deleteError"),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("product_categories.title")}
        subtitle={t("product_categories.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <Plus className="mr-2 h-4 w-4" />
            {t("product_categories.addCategory")}
          </Button>
        }
      />

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedCategories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                {category.name}
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => handleEditClick(category)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDeleteClick(category)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{category.description}</p>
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
        Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredCategories.length)} of {filteredCategories.length} categories
      </div>

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={selectedCategory}
        onSave={handleSave}
        mode={dialogMode}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title={t("product_categories.deleteCategory")}
        description={t("product_categories.deleteConfirm")}
      />
    </div>
  );
};

export default ProductCategories;
