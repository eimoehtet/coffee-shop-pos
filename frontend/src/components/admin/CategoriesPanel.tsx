import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi, type Category } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface CategoriesPanelProps {
  refreshKey: number;
  onDataChange: () => void;
}

export function CategoriesPanel({ refreshKey, onDataChange }: CategoriesPanelProps) {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let current = true;
    setLoading(true);
    adminApi.categories()
      .then((result) => { if (current) setCategories(result); })
      .catch((error: unknown) => {
        toast({ title: "Could not load categories", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [refreshKey, toast]);

  const openNewCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setDialogOpen(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setDialogOpen(true);
  };

  const saveCategory = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingCategory) await adminApi.updateCategory(editingCategory.id, categoryName.trim());
      else await adminApi.createCategory(categoryName.trim());
      setDialogOpen(false);
      toast({ title: editingCategory ? "Category updated" : "Category created" });
      onDataChange();
    } catch (error) {
      toast({ title: "Could not save category", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const removeCategory = async (category: Category) => {
    if (!window.confirm(`Delete ${category.name}? Categories with products cannot be deleted.`)) return;
    try {
      await adminApi.deleteCategory(category.id);
      toast({ title: "Category deleted" });
      onDataChange();
    } catch (error) {
      toast({ title: "Could not delete category", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b p-5">
        <div><h2 className="text-lg font-semibold">Categories</h2><p className="text-sm text-muted-foreground">Organize products into register filters.</p></div>
        <Button onClick={openNewCategory}><Plus className="mr-2 h-4 w-4" /> Add category</Button>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => <div key={category.id} className="flex items-center justify-between rounded-lg border bg-card p-4">
          <div><p className="font-semibold">{category.name}</p><p className="mt-1 text-sm text-muted-foreground">{category.active_products_count} active {category.active_products_count === 1 ? "product" : "products"}</p></div>
          <div className="flex">
            <Button variant="ghost" size="icon" aria-label={`Edit ${category.name}`} onClick={() => openEditCategory(category)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" aria-label={`Delete ${category.name}`} onClick={() => void removeCategory(category)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>)}
        {!loading && categories.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">No categories yet. Add one to start building the menu.</p>}
        {loading && categories.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Loading categories…</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent><form onSubmit={(event) => void saveCategory(event)}>
          <DialogHeader><DialogTitle>{editingCategory ? "Edit category" : "New category"}</DialogTitle><DialogDescription>Use a short name that staff can recognize at the register.</DialogDescription></DialogHeader>
          <div className="py-5"><Label htmlFor="category-name">Category name</Label><Input id="category-name" className="mt-2" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} maxLength={80} required autoFocus /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={saving || !categoryName.trim()}>{saving ? "Saving…" : "Save category"}</Button></DialogFooter>
        </form></DialogContent>
      </Dialog>
    </Card>
  );
}
