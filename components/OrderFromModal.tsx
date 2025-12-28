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

interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface Order {
  order_id: string;
  customer_id: string;
  order_date: string;
  total_amount: number;
  status: string;
}

interface OrderFormModalProps {
  customers: Customer[];
  order?: Order;
  onSubmit: (data: Order) => void;
  trigger: React.ReactNode;
}

export default function OrderFormModal({
  customers,
  order,
  onSubmit,
  trigger,
}: OrderFormModalProps) {
  const [formData, setFormData] = useState<Order>(
    order
      ? {
          ...order,
          total_amount: Number(order.total_amount) || 0,
        }
      : {
          order_id: "",
          customer_id: "",
          order_date: "",
          total_amount: 0,
          status: "Pending",
        }
  );
  const [open, setOpen] = useState(false);

  const statusOptions = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const validateFormData = (data: Order): string | null => {
    if (!order && !data.order_id) return "ID Pesanan wajib diisi untuk pesanan baru";
    if (!data.customer_id) return "Pelanggan wajib dipilih";
    if (!data.order_date) return "Tanggal pesanan wajib diisi";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.order_date))
      return "Format tanggal pesanan harus YYYY-MM-DD";
    if (data.total_amount === null || data.total_amount === undefined || isNaN(data.total_amount))
      return "Total jumlah wajib diisi";
    if (data.total_amount < 0) return "Total jumlah harus berupa angka non-negatif";
    if (data.total_amount > 99999999.99)
      return "Total jumlah terlalu besar (maksimum 99999999.99)";
    if (!data.status) return "Status wajib dipilih";
    if (!statusOptions.includes(data.status)) return "Status tidak valid";
    if (data.order_id && data.order_id.length > 255)
      return "ID Pesanan terlalu panjang (maksimum 255 karakter)";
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
      total_amount: Number(formData.total_amount.toFixed(2)),
    });

    if (!order) {
      setFormData({
        order_id: "",
        customer_id: "",
        order_date: "",
        total_amount: 0,
        status: "Pending",
      });
    }

    setOpen(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && order) {
      setFormData({
        ...order,
        total_amount: Number(order.total_amount) || 0,
      });
    } else if (isOpen) {
      setFormData({
        order_id: "",
        customer_id: "",
        order_date: "",
        total_amount: 0,
        status: "Pending",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{order ? "Edit Pesanan" : "Tambah Pesanan"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="order_id">ID Pesanan</Label>
            <Input
              id="order_id"
              value={formData.order_id || ""}
              onChange={(e) =>
                setFormData({ ...formData, order_id: e.target.value })
              }
              maxLength={255}
              required={!order}
              disabled={!!order}
            />
          </div>
          <div>
            <Label htmlFor="customer_id">Pelanggan</Label>
            <Select
              value={formData.customer_id}
              onValueChange={(value) =>
                setFormData({ ...formData, customer_id: value })
              }
              required
            >
              <SelectTrigger id="customer_id">
                <SelectValue placeholder="Pilih pelanggan" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem
                    key={customer.customer_id}
                    value={customer.customer_id}
                  >
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="order_date">Tanggal Pesanan</Label>
            <Input
              id="order_date"
              type="date"
              value={formData.order_date || ""}
              onChange={(e) =>
                setFormData({ ...formData, order_date: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Label htmlFor="total_amount">Total Jumlah (Rp)</Label>
            <Input
              id="total_amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.total_amount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  total_amount: parseFloat(e.target.value) || 0,
                })
              }
              required
            />
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value })
              }
              required
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit">{order ? "Update" : "Tambah"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}