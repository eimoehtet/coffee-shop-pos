const apiBase = `${(import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api/v1`;

export interface Category {
  id: number;
  name: string;
  active_products_count: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  category_id: number;
  active: boolean;
}

export interface ProductPage {
  products: Product[];
  pagination: {
    page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
}

export interface OrderItem {
  product_id: string;
  name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: number;
  status: "completed" | "cancelled";
  subtotal: number;
  tax: number;
  total: number;
  created_at: string;
  items: OrderItem[];
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = body.errors?.join(", ") ?? body.error ?? `Request failed (${response.status})`;
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const adminApi = {
  categories: () => request<Category[]>("/categories"),
  createCategory: (name: string) =>
    request<Category>("/categories", { method: "POST", body: JSON.stringify({ category: { name } }) }),
  updateCategory: (id: number, name: string) =>
    request<Category>(`/categories/${id}`, { method: "PATCH", body: JSON.stringify({ category: { name } }) }),
  deleteCategory: (id: number) => request<void>(`/categories/${id}`, { method: "DELETE" }),
  products: (page = 1, perPage = 10, search = "", includeInactive = false) => {
    const query = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    if (includeInactive) query.set("include_inactive", "true");
    if (search.trim()) query.set("search", search.trim());
    return request<ProductPage>(`/products?${query.toString()}`);
  },
  createProduct: (product: Pick<Product, "name" | "price" | "category_id">) =>
    request<Product>("/products", { method: "POST", body: JSON.stringify({ product }) }),
  updateProduct: (id: string, product: Partial<Pick<Product, "name" | "price" | "category_id" | "active">>) =>
    request<Product>(`/products/${id}`, { method: "PATCH", body: JSON.stringify({ product }) }),
  archiveProduct: (id: string) => request<void>(`/products/${id}`, { method: "DELETE" }),
  orders: () => request<Order[]>("/orders"),
  cancelOrder: (id: number) =>
    request<Order>(`/orders/${id}`, { method: "PATCH", body: JSON.stringify({ order: { status: "cancelled" } }) }),
};

export const posApi = {
  products: (page: number, perPage: number, category?: string) => {
    const query = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    if (category) query.set("category", category);
    return request<ProductPage>(`/products?${query.toString()}`);
  },
  categories: () => request<Category[]>("/categories"),
  createOrder: (items: Array<{ product_id: string; quantity: number }>) =>
    request<Order>("/orders", { method: "POST", body: JSON.stringify({ items }) }),
};
