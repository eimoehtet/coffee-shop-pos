import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Archive, ArrowLeft, Check, CircleDollarSign, Coffee, Eye, LoaderCircle,
  Package, Pencil, Plus, Search, Tags, Trash2, X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { adminApi, type Category, type Order, type Product } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const money = (amount: number) => `$${amount.toFixed(2)}`;
const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium", timeStyle: "short",
}).format(new Date(value));

const Admin = () => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const [categoryDialog, setCategoryDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [productDialog, setProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategoryId, setProductCategoryId] = useState("");
  const [orderDialog, setOrderDialog] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [nextCategories, nextProducts, nextOrders] = await Promise.all([
        adminApi.categories(), adminApi.products(), adminApi.orders(),
      ]);
      setCategories(nextCategories);
      setProducts(nextProducts);
      setOrders(nextOrders);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesStatus = showArchived || product.active;
      const matchesQuery = !query || `${product.name} ${product.category}`.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [products, search, showArchived]);

  const openNewCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryDialog(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryDialog(true);
  };

  const saveCategory = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingCategory) await adminApi.updateCategory(editingCategory.id, categoryName.trim());
      else await adminApi.createCategory(categoryName.trim());
      setCategoryDialog(false);
      await loadData();
      toast({ title: editingCategory ? "Category updated" : "Category created" });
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
      await loadData();
      toast({ title: "Category deleted" });
    } catch (error) {
      toast({ title: "Could not delete category", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductName("");
    setProductPrice("");
    setProductCategoryId(categories[0] ? String(categories[0].id) : "");
    setProductDialog(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(String(product.price));
    setProductCategoryId(String(product.category_id));
    setProductDialog(true);
  };

  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const attributes = {
        name: productName.trim(),
        price: Number(productPrice),
        category_id: Number(productCategoryId),
      };
      if (editingProduct) await adminApi.updateProduct(editingProduct.id, attributes);
      else await adminApi.createProduct(attributes);
      setProductDialog(false);
      await loadData();
      toast({ title: editingProduct ? "Product updated" : "Product created" });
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
      await loadData();
      toast({ title: product.active ? "Product archived" : "Product restored" });
    } catch (error) {
      toast({ title: "Could not update product", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  const cancelOrder = async (order: Order) => {
    if (!window.confirm(`Cancel order #${order.id}?`)) return;
    try {
      await adminApi.cancelOrder(order.id);
      await loadData();
      setOrderDialog(null);
      toast({ title: `Order #${order.id} cancelled` });
    } catch (error) {
      toast({ title: "Could not cancel order", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  const activeProducts = products.filter((product) => product.active).length;
  const completedOrders = orders.filter((order) => order.status === "completed");
  const sales = completedOrders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><Coffee className="h-5 w-5" /></div>
            <div><p className="font-bold leading-tight">Coffee Shop</p><p className="text-xs text-muted-foreground">Store administration</p></div>
          </div>
          <Button asChild variant="outline" size="sm"><Link to="/"><ArrowLeft className="mr-2 h-4 w-4" /> Back to POS</Link></Button>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl space-y-7 px-4 py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-sm font-medium text-primary">ADMINISTRATION</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Store overview</h1><p className="mt-1 text-muted-foreground">Manage your menu and keep track of orders.</p></div>
          <Button variant="outline" onClick={() => void loadData()} disabled={loading}><LoaderCircle className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh data</Button>
        </div>

        {loadError && <Card className="flex flex-col items-start gap-3 border-destructive/40 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-destructive">Could not load the admin data: {loadError}</p><Button variant="outline" onClick={() => void loadData()}>Try again</Button></Card>}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Package className="h-4 w-4" />} label="Active products" value={String(activeProducts)} />
          <Metric icon={<Tags className="h-4 w-4" />} label="Categories" value={String(categories.length)} />
          <Metric icon={<Check className="h-4 w-4" />} label="Completed orders" value={String(completedOrders.length)} />
          <Metric icon={<CircleDollarSign className="h-4 w-4" />} label="Completed sales" value={money(sales)} />
        </div>

        <Tabs defaultValue="products" className="space-y-5">
          <TabsList className="grid h-auto w-full grid-cols-3 sm:inline-grid sm:w-auto">
            <TabsTrigger value="products" className="gap-2"><Package className="h-4 w-4" /> Products</TabsTrigger>
            <TabsTrigger value="categories" className="gap-2"><Tags className="h-4 w-4" /> Categories</TabsTrigger>
            <TabsTrigger value="orders" className="gap-2"><CircleDollarSign className="h-4 w-4" /> Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <Card className="overflow-hidden">
              <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="text-lg font-semibold">Menu products</h2><p className="text-sm text-muted-foreground">Edit prices and availability shown at the register.</p></div>
                <Button onClick={openNewProduct} disabled={categories.length === 0}><Plus className="mr-2 h-4 w-4" /> Add product</Button>
              </div>
              <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products or categories" className="pl-9" /></div>
                <Button variant={showArchived ? "secondary" : "outline"} onClick={() => setShowArchived((value) => !value)}>{showArchived ? "Showing archived" : "Show archived"}</Button>
              </div>
              {categories.length === 0 && <p className="p-5 text-sm text-muted-foreground">Create a category before adding products.</p>}
              <Table>
                <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {visibleProducts.map((product) => <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell><TableCell>{product.category}</TableCell><TableCell>{money(product.price)}</TableCell>
                    <TableCell><Badge variant={product.active ? "secondary" : "outline"}>{product.active ? "Active" : "Archived"}</Badge></TableCell>
                    <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${product.name}`} onClick={() => openEditProduct(product)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={product.active ? `Archive ${product.name}` : `Restore ${product.name}`} onClick={() => void toggleProduct(product)}>{product.active ? <Archive className="h-4 w-4" /> : <Check className="h-4 w-4" />}</Button></div></TableCell>
                  </TableRow>)}
                  {!loading && visibleProducts.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No matching products.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b p-5"><div><h2 className="text-lg font-semibold">Categories</h2><p className="text-sm text-muted-foreground">Organize products into register filters.</p></div><Button onClick={openNewCategory}><Plus className="mr-2 h-4 w-4" /> Add category</Button></div>
              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => {
                  const count = products.filter((product) => product.category_id === category.id && product.active).length;
                  return <div key={category.id} className="flex items-center justify-between rounded-lg border bg-card p-4">
                    <div><p className="font-semibold">{category.name}</p><p className="mt-1 text-sm text-muted-foreground">{count} active {count === 1 ? "product" : "products"}</p></div>
                    <div className="flex"><Button variant="ghost" size="icon" aria-label={`Edit ${category.name}`} onClick={() => openEditCategory(category)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${category.name}`} onClick={() => void removeCategory(category)}><Trash2 className="h-4 w-4" /></Button></div>
                  </div>;
                })}
                {!loading && categories.length === 0 && <div className="col-span-full py-10 text-center text-sm text-muted-foreground">No categories yet. Add one to start building the menu.</div>}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card className="overflow-hidden">
              <div className="border-b p-5"><h2 className="text-lg font-semibold">Orders</h2><p className="text-sm text-muted-foreground">Review completed sales and cancel orders when needed.</p></div>
              <Table>
                <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Date</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {orders.map((order) => <TableRow key={order.id}>
                    <TableCell className="font-semibold">#{order.id}</TableCell><TableCell>{dateTime(order.created_at)}</TableCell><TableCell>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell><TableCell className="font-semibold">{money(order.total)}</TableCell>
                    <TableCell><Badge variant={order.status === "completed" ? "secondary" : "destructive"}>{order.status}</Badge></TableCell>
                    <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`View order ${order.id}`} onClick={() => setOrderDialog(order)}><Eye className="h-4 w-4" /></Button>{order.status === "completed" && <Button variant="ghost" size="icon" aria-label={`Cancel order ${order.id}`} onClick={() => void cancelOrder(order)}><X className="h-4 w-4" /></Button>}</div></TableCell>
                  </TableRow>)}
                  {!loading && orders.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">No orders have been recorded yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={categoryDialog} onOpenChange={setCategoryDialog}>
        <DialogContent><form onSubmit={(event) => void saveCategory(event)}>
          <DialogHeader><DialogTitle>{editingCategory ? "Edit category" : "New category"}</DialogTitle><DialogDescription>Use a short name that staff can recognize at the register.</DialogDescription></DialogHeader>
          <div className="py-5"><Label htmlFor="category-name">Category name</Label><Input id="category-name" className="mt-2" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} maxLength={80} required autoFocus /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setCategoryDialog(false)}>Cancel</Button><Button type="submit" disabled={saving || !categoryName.trim()}>{saving ? "Saving…" : "Save category"}</Button></DialogFooter>
        </form></DialogContent>
      </Dialog>

      <Dialog open={productDialog} onOpenChange={setProductDialog}>
        <DialogContent><form onSubmit={(event) => void saveProduct(event)}>
          <DialogHeader><DialogTitle>{editingProduct ? "Edit product" : "New product"}</DialogTitle><DialogDescription>Product prices are stored and returned in dollars.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-5">
            <div><Label htmlFor="product-name">Product name</Label><Input id="product-name" className="mt-2" value={productName} onChange={(event) => setProductName(event.target.value)} maxLength={120} required autoFocus /></div>
            <div><Label htmlFor="product-price">Price</Label><Input id="product-price" className="mt-2" type="number" min="0" step="0.01" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} required /></div>
            <div><Label>Category</Label><Select value={productCategoryId} onValueChange={setProductCategoryId}><SelectTrigger className="mt-2"><SelectValue placeholder="Choose a category" /></SelectTrigger><SelectContent>{categories.map((category) => <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setProductDialog(false)}>Cancel</Button><Button type="submit" disabled={saving || !productName.trim() || !productPrice || !productCategoryId}>{saving ? "Saving…" : "Save product"}</Button></DialogFooter>
        </form></DialogContent>
      </Dialog>

      <Dialog open={!!orderDialog} onOpenChange={(open) => !open && setOrderDialog(null)}>
        {orderDialog && <DialogContent>
          <DialogHeader><DialogTitle>Order #{orderDialog.id}</DialogTitle><DialogDescription>{dateTime(orderDialog.created_at)} · <span className="capitalize">{orderDialog.status}</span></DialogDescription></DialogHeader>
          <div className="space-y-3 py-4">{orderDialog.items.map((item, index) => <div key={`${item.product_id}-${index}`} className="flex justify-between gap-4 text-sm"><div><p className="font-medium">{item.name}</p><p className="text-muted-foreground">{money(item.unit_price)} × {item.quantity}</p></div><span className="font-medium">{money(item.line_total)}</span></div>)}
            <Separator /><div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>{money(orderDialog.subtotal)}</span></div><div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span>{money(orderDialog.tax)}</span></div><div className="flex justify-between font-bold"><span>Total</span><span>{money(orderDialog.total)}</span></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOrderDialog(null)}>Close</Button>{orderDialog.status === "completed" && <Button variant="destructive" onClick={() => void cancelOrder(orderDialog)}>Cancel order</Button>}</DialogFooter>
        </DialogContent>}
      </Dialog>
    </div>
  );
};

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <Card className="flex items-center gap-4 p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</div><div><p className="text-sm text-muted-foreground">{label}</p><p className="text-xl font-bold">{value}</p></div></Card>;
}

export default Admin;
