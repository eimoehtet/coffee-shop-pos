import { useEffect, useState, type FormEvent } from "react";
import { Archive, Check, ChevronLeft, ChevronRight, Pencil, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, type Category, type Product } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ProductsPanelProps {
  refreshKey: number;
  onDataChange: () => void;
}

const emptyPagination = { page: 1, per_page: 10, total_count: 0, total_pages: 0 };

export function ProductsPanel({ refreshKey, onDataChange }: ProductsPanelProps) {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState(emptyPagination);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategoryId, setProductCategoryId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let current = true;
    setLoading(true);
    Promise.all([
      adminApi.categories(),
      adminApi.products(page, 10, search, includeArchived),
    ])
      .then(([nextCategories, result]) => {
        if (!current) return;
        setCategories(nextCategories);
        setProducts(result.products);
        setPagination(result.pagination);
        if (result.pagination.page !== page) setPage(result.pagination.page);
      })
      .catch((error: unknown) => {
        if (current) toast({ title: "Could not load products", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [page, search, includeArchived, refreshKey, toast]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductName("");
    setProductPrice("");
    setProductCategoryId(categories[0] ? String(categories[0].id) : "");
    setDialogOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(String(product.price));
    setProductCategoryId(String(product.category_id));
    setDialogOpen(true);
  };

  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const attributes = { name: productName.trim(), price: Number(productPrice), category_id: Number(productCategoryId) };
      if (editingProduct) await adminApi.updateProduct(editingProduct.id, attributes);
      else await adminApi.createProduct(attributes);
      setDialogOpen(false);
      toast({ title: editingProduct ? "Product updated" : "Product created" });
      onDataChange();
    } catch (error) {
      toast({ title: "Could not save product", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleProduct = async (product: Product) => {
    try {
      if (product.active) await adminApi.archiveProduct(product.id);
      else await adminApi.updateProduct(product.id, { active: true });
      toast({ title: product.active ? "Product archived" : "Product restored" });
      onDataChange();
    } catch (error) {
      toast({ title: "Could not update product", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-lg font-semibold">Menu products</h2><p className="text-sm text-muted-foreground">Edit prices and availability shown at the register.</p></div>
        <Button onClick={openNewProduct} disabled={categories.length === 0}><Plus className="mr-2 h-4 w-4" /> Add product</Button>
      </div>
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search products or categories" className="pl-9" /></div>
        <Button variant={includeArchived ? "secondary" : "outline"} onClick={() => { setIncludeArchived((value) => !value); setPage(1); }}>{includeArchived ? "Showing archived" : "Show archived"}</Button>
      </div>
      {categories.length === 0 && !loading && <p className="p-5 text-sm text-muted-foreground">Create a category before adding products.</p>}
      <Table>
        <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {products.map((product) => <TableRow key={product.id}>
            <TableCell className="font-medium">{product.name}</TableCell><TableCell>{product.category}</TableCell><TableCell>${product.price.toFixed(2)}</TableCell>
            <TableCell><Badge variant={product.active ? "secondary" : "outline"}>{product.active ? "Active" : "Archived"}</Badge></TableCell>
            <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${product.name}`} onClick={() => openEditProduct(product)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={product.active ? `Archive ${product.name}` : `Restore ${product.name}`} onClick={() => void toggleProduct(product)}>{product.active ? <Archive className="h-4 w-4" /> : <Check className="h-4 w-4" />}</Button></div></TableCell>
          </TableRow>)}
          {!loading && products.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No matching products.</TableCell></TableRow>}
          {loading && products.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Loading products…</TableCell></TableRow>}
        </TableBody>
      </Table>
      <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {pagination.total_count === 0 ? "No products" : `Showing ${(pagination.page - 1) * pagination.per_page + 1}–${Math.min(pagination.page * pagination.per_page, pagination.total_count)} of ${pagination.total_count} products`}
          {search.trim() && ` matching “${search.trim()}”`}
        </p>
        {pagination.total_pages > 1 && <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={loading || page <= 1}><ChevronLeft className="mr-1 h-4 w-4" /> Previous</Button>
          <span className="flex items-center px-1 text-sm text-muted-foreground">{pagination.page} / {pagination.total_pages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.min(pagination.total_pages, value + 1))} disabled={loading || page >= pagination.total_pages}>Next <ChevronRight className="ml-1 h-4 w-4" /></Button>
        </div>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent><form onSubmit={(event) => void saveProduct(event)}>
          <DialogHeader><DialogTitle>{editingProduct ? "Edit product" : "New product"}</DialogTitle><DialogDescription>Product prices are stored and returned in dollars.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-5">
            <div><Label htmlFor="product-name">Product name</Label><Input id="product-name" className="mt-2" value={productName} onChange={(event) => setProductName(event.target.value)} maxLength={120} required autoFocus /></div>
            <div><Label htmlFor="product-price">Price</Label><Input id="product-price" className="mt-2" type="number" min="0" step="0.01" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} required /></div>
            <div><Label>Category</Label><Select value={productCategoryId} onValueChange={setProductCategoryId}><SelectTrigger className="mt-2"><SelectValue placeholder="Choose a category" /></SelectTrigger><SelectContent>{categories.map((category) => <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={saving || !productName.trim() || !productPrice || !productCategoryId}>{saving ? "Saving…" : "Save product"}</Button></DialogFooter>
        </form></DialogContent>
      </Dialog>
    </Card>
  );
}
