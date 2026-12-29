import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, CircleDollarSign, Coffee, LoaderCircle, Package, Tags } from "lucide-react";
import { CategoriesPanel } from "@/components/admin/CategoriesPanel";
import { OrdersPanel } from "@/components/admin/OrdersPanel";
import { ProductsPanel } from "@/components/admin/ProductsPanel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi } from "@/lib/api";

interface DashboardSummary {
  categories: number;
  activeProducts: number;
  completedOrders: number;
  completedSales: number;
}

const emptySummary: DashboardSummary = { categories: 0, activeProducts: 0, completedOrders: 0, completedSales: 0 };

const Admin = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  const refresh = useCallback(() => setRefreshKey((current) => current + 1), []);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setSummaryError("");
    Promise.all([adminApi.categories(), adminApi.orders()])
      .then(([categories, orders]) => {
        if (!current) return;
        const completedOrders = orders.filter((order) => order.status === "completed");
        setSummary({
          categories: categories.length,
          activeProducts: categories.reduce((sum, category) => sum + category.active_products_count, 0),
          completedOrders: completedOrders.length,
          completedSales: completedOrders.reduce((sum, order) => sum + order.total, 0),
        });
      })
      .catch((error: unknown) => {
        if (current) setSummaryError(error instanceof Error ? error.message : "Could not load dashboard summary");
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [refreshKey]);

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
          <Button variant="outline" onClick={refresh} disabled={loading}><LoaderCircle className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh data</Button>
        </div>

        {summaryError && <Card className="p-4 text-sm text-destructive">Could not load the dashboard summary: {summaryError}</Card>}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Package className="h-4 w-4" />} label="Active products" value={String(summary.activeProducts)} />
          <Metric icon={<Tags className="h-4 w-4" />} label="Categories" value={String(summary.categories)} />
          <Metric icon={<Check className="h-4 w-4" />} label="Completed orders" value={String(summary.completedOrders)} />
          <Metric icon={<CircleDollarSign className="h-4 w-4" />} label="Completed sales" value={`$${summary.completedSales.toFixed(2)}`} />
        </div>

        <Tabs defaultValue="products" className="space-y-5">
          <TabsList className="grid h-auto w-full grid-cols-3 sm:inline-grid sm:w-auto">
            <TabsTrigger value="products" className="gap-2"><Package className="h-4 w-4" /> Products</TabsTrigger>
            <TabsTrigger value="categories" className="gap-2"><Tags className="h-4 w-4" /> Categories</TabsTrigger>
            <TabsTrigger value="orders" className="gap-2"><CircleDollarSign className="h-4 w-4" /> Orders</TabsTrigger>
          </TabsList>
          <TabsContent value="products"><ProductsPanel refreshKey={refreshKey} onDataChange={refresh} /></TabsContent>
          <TabsContent value="categories"><CategoriesPanel refreshKey={refreshKey} onDataChange={refresh} /></TabsContent>
          <TabsContent value="orders"><OrdersPanel refreshKey={refreshKey} onDataChange={refresh} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <Card className="flex items-center gap-4 p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</div><div><p className="text-sm text-muted-foreground">{label}</p><p className="text-xl font-bold">{value}</p></div></Card>;
}

export default Admin;
