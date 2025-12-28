"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

interface Order {
  order_id: string;
  customer_id: string;
  order_date: string;
  total_amount: number;
  status: string;
}

interface Product {
  product_id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category_id: string;
}

interface OrderItem {
  id?: number;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

interface OrderItemFormModalProps {
  orders: Order[];
  products: Product[];
  orderItem?: OrderItem;
  onSubmit: (data: OrderItem) => void;
  trigger: React.ReactNode;
}

export default function OrderItemFormModal({
  orders,
  products,
  orderItem,
  onSubmit,
  trigger,
}: OrderItemFormModalProps) {
  const [formData, setFormData] = useState<OrderItem>(
    orderItem
      ? {
          id: orderItem.id,
          order_id: orderItem.order_id,
          product_id: orderItem.product_id,
          quantity: Number(orderItem.quantity) || 1,
          price: Number(orderItem.price) || 0,
        }
      : {
          order_id: "",
          product_id: "",
          quantity: 1,
          price: 0,
        }
  );
  const [open, setOpen] = useState(false);

  const validateFormData = (data: OrderItem): string | null => {
    if (!data.order_id) return "ID Pesanan wajib dipilih";
    if (!data.product_id) return "ID Produk wajib dipilih";
    if (data.quantity < 1 || !Number.isInteger(data.quantity))
      return "Jumlah harus berupa bilangan bulat positif";
    if (data.price < 0) return "Harga tidak boleh negatif";
    if (data.price > 99999999.99) return "Harga terlalu besar (maksimum 99999999.99)";
    const product = products.find((p) => p.product_id === data.product_id);
    if (product && data.quantity > product.stock)
      return `Jumlah melebihi stok produk (${product.stock})`;
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateFormData(formData);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }
    onSubmit({
      ...formData,
      id: formData.id,
      quantity: Number(formData.quantity),
      price: Number(formData.price.toFixed(2)),
    });
    if (!orderItem) {
      setFormData({ order_id: "", product_id: "", quantity: 1, price: 0 });
    }
    setOpen(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && orderItem) {
      setFormData({
        id: orderItem.id,
        order_id: orderItem.order_id,
        product_id: orderItem.product_id,
        quantity: Number(orderItem.quantity) || 1,
        price: Number(orderItem.price) || 0,
      });
    } else if (isOpen) {
      setFormData({ order_id: "", product_id: "", quantity: 1, price: 0 });
    }
  };

  const handleProductChange = (product_id: string) => {
    const product = products.find((p) => p.product_id === product_id);
    setFormData({
      ...formData,
      product_id,
      price: product ? Number((product.price * formData.quantity).toFixed(2)) : 0,
    });
  };

  const handleQuantityChange = (quantity: number) => {
    const product = products.find((p) => p.product_id === formData.product_id);
    setFormData({
      ...formData,
      quantity: Number(quantity) || 1,
      price: product ? Number((product.price * quantity).toFixed(2)) : formData.price,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{orderItem ? "Edit Item Pesanan" : "Tambah Item Pesanan"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="order_id">Pesanan</Label>
            <Select
              value={formData.order_id}
              onValueChange={(value) => setFormData({ ...formData, order_id: value })}
              required
            >
              <SelectTrigger id="order_id">
                <SelectValue placeholder="Pilih pesanan" />
              </SelectTrigger>
              <SelectContent>
                {orders.map((order) => (
                  <SelectItem key={order.order_id} value={order.order_id}>
                    {order.order_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="product_id">Produk</Label>
            <Select
              value={formData.product_id}
              onValueChange={handleProductChange}
              required
            >
              <SelectTrigger id="product_id">
                <SelectValue placeholder="Pilih produk" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.product_id} value={product.product_id}>
                    {product.name} (Stok: {product.stock})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="quantity">Jumlah</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              step="1"
              value={formData.quantity}
              onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
              required
            />
          </div>
          <div>
            <Label htmlFor="price">Total Harga (Rp)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              value={formData.price}
              readOnly
            />
          </div>
          <Button type="submit">{orderItem ? "Update" : "Tambah"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}