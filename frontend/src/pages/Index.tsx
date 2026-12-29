import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import { Link } from "react-router-dom";
import { ProductCard, type Product } from "@/components/ProductCard";
import { Cart, type CartItem } from "@/components/Cart";
import { CategoryFilter } from "@/components/CategoryFilter";
import { posApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [catalogError, setCatalogError] = useState("");
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    Promise.all([posApi.products(), posApi.categories()])
      .then(([apiProducts, apiCategories]) => {
        setProducts(apiProducts);
        setCategories(["All", ...apiCategories.map((category) => category.name)]);
      })
      .catch((error: unknown) => {
        setCatalogError(error instanceof Error ? error.message : "Could not load the menu");
      })
      .finally(() => setLoadingCatalog(false));
  }, []);

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your order`,
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing && existing.quantity > 1) {
        return prev.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter((item) => item.id !== productId);
    });
  };

  const handleCheckout = async () => {
    if (isCheckingOut || cartItems.length === 0) return;
    setIsCheckingOut(true);
    try {
      const order = await posApi.createOrder(cartItems.map((item) => ({ product_id: item.id, quantity: item.quantity })));
      toast({
        title: "Order completed!",
        description: `Order #${order.id} · $${order.total.toFixed(2)}`,
      });
      setCartItems([]);
    } catch (error) {
      toast({
        title: "Checkout failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card shadow-card sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <Coffee className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Coffee Shop POS</h1>
              <p className="text-sm text-muted-foreground">Point of Sale System</p>
            </div>
          </div>
          <Link to="/admin" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Admin panel</Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
            />

            {catalogError && <div className="rounded-lg border border-destructive/40 bg-card p-4 text-sm text-destructive">Could not load the menu: {catalogError}. Start the Rails API and refresh the page.</div>}
            {loadingCatalog ? <div className="py-12 text-center text-muted-foreground">Loading menu…</div> : <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                />
              ))}
              {!catalogError && filteredProducts.length === 0 && <p className="col-span-full py-10 text-center text-muted-foreground">No products in this category.</p>}
            </div>}
          </div>

          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <Cart
                items={cartItems}
                onRemove={removeFromCart}
                onCheckout={handleCheckout}
                isCheckingOut={isCheckingOut}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
