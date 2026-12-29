import { useEffect, useState } from "react";
import { Eye, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, type Order } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface OrdersPanelProps {
  refreshKey: number;
  onDataChange: () => void;
}

const money = (amount: number) => `$${amount.toFixed(2)}`;
const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export function OrdersPanel({ refreshKey, onDataChange }: OrdersPanelProps) {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    adminApi.orders()
      .then((result) => { if (current) setOrders(result); })
      .catch((error: unknown) => {
        if (current) toast({ title: "Could not load orders", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [refreshKey, toast]);

  const cancelOrder = async (order: Order) => {
    if (!window.confirm(`Cancel order #${order.id}?`)) return;
    try {
      await adminApi.cancelOrder(order.id);
      setSelectedOrder(null);
      toast({ title: `Order #${order.id} cancelled` });
      onDataChange();
    } catch (error) {
      toast({ title: "Could not cancel order", description: error instanceof Error ? error.message : "Please try again", variant: "destructive" });
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        <div className="border-b p-5"><h2 className="text-lg font-semibold">Orders</h2><p className="text-sm text-muted-foreground">Review completed sales and cancel orders when needed.</p></div>
        <Table>
          <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Date</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {orders.map((order) => <TableRow key={order.id}>
              <TableCell className="font-semibold">#{order.id}</TableCell><TableCell>{dateTime(order.created_at)}</TableCell><TableCell>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell><TableCell className="font-semibold">{money(order.total)}</TableCell>
              <TableCell><Badge variant={order.status === "completed" ? "secondary" : "destructive"}>{order.status}</Badge></TableCell>
              <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`View order ${order.id}`} onClick={() => setSelectedOrder(order)}><Eye className="h-4 w-4" /></Button>{order.status === "completed" && <Button variant="ghost" size="icon" aria-label={`Cancel order ${order.id}`} onClick={() => void cancelOrder(order)}><X className="h-4 w-4" /></Button>}</div></TableCell>
            </TableRow>)}
            {!loading && orders.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">No orders have been recorded yet.</TableCell></TableRow>}
            {loading && orders.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Loading orders…</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        {selectedOrder && <DialogContent>
          <DialogHeader><DialogTitle>Order #{selectedOrder.id}</DialogTitle><DialogDescription>{dateTime(selectedOrder.created_at)} · <span className="capitalize">{selectedOrder.status}</span></DialogDescription></DialogHeader>
          <div className="space-y-3 py-4">
            {selectedOrder.items.map((item, index) => <div key={`${item.product_id}-${index}`} className="flex justify-between gap-4 text-sm"><div><p className="font-medium">{item.name}</p><p className="text-muted-foreground">{money(item.unit_price)} × {item.quantity}</p></div><span className="font-medium">{money(item.line_total)}</span></div>)}
            <Separator />
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>{money(selectedOrder.subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span>{money(selectedOrder.tax)}</span></div>
            <div className="flex justify-between font-bold"><span>Total</span><span>{money(selectedOrder.total)}</span></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setSelectedOrder(null)}>Close</Button>{selectedOrder.status === "completed" && <Button variant="destructive" onClick={() => void cancelOrder(selectedOrder)}>Cancel order</Button>}</DialogFooter>
        </DialogContent>}
      </Dialog>
    </>
  );
}
