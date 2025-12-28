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
import { useState } from "react";
import { toast } from "sonner";

interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  password?: string; // Optional for updates
}

interface CustomerFormModalProps {
  customer?: Customer;
  onSubmit: (data: Customer & { password?: string }) => void;
  trigger: React.ReactNode;
}

export default function CustomerFormModal({ customer, onSubmit, trigger }: CustomerFormModalProps) {
  const [formData, setFormData] = useState<Customer & { password?: string }>(
    customer
      ? {
          customer_id: customer.customer_id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          password: "",
        }
      : {
          customer_id: "",
          name: "",
          email: "",
          phone: "",
          address: "",
          password: "",
        }
  );
  const [open, setOpen] = useState(false);

  const validateFormData = (data: Customer & { password?: string }): string | null => {
    if (!customer && !data.customer_id) {
      return "ID Pelanggan wajib diisi untuk pelanggan baru";
    }
    if (!data.name) {
      return "Nama wajib diisi";
    }
    if (!data.email) {
      return "Email wajib diisi";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return "Format email tidak valid";
    }
    if (!data.phone) {
      return "Telepon wajib diisi";
    }
    if (!data.address) {
      return "Alamat wajib diisi";
    }
    if (!customer && !data.password) {
      return "Kata sandi wajib diisi untuk pelanggan baru";
    }
    if (!customer && data.password && data.password.length < 8) {
      return "Kata sandi harus minimal 8 karakter";
    }
    if (data.customer_id && data.customer_id.length > 50) {
      return "ID Pelanggan terlalu panjang (maksimum 50 karakter)";
    }
    if (data.name.length > 50) {
      return "Nama terlalu panjang (maksimum 50 karakter)";
    }
    if (data.email.length > 50) {
      return "Email terlalu panjang (maksimum 50 karakter)";
    }
    if (data.phone.length > 50) {
      return "Telepon terlalu panjang (maksimum 50 karakter)";
    }
    if (data.address.length > 255) {
      return "Alamat terlalu panjang (maksimum 255 karakter)";
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data before submission
    const error = validateFormData(formData);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    // Submit the form data
    onSubmit(formData);

    // Reset form data for new customers after submission
    if (!customer) {
      setFormData({
        customer_id: "",
        name: "",
        email: "",
        phone: "",
        address: "",
        password: "",
      });
    }

    // Close the dialog
    setOpen(false);
  };

  // Reset form when dialog is opened for a new customer
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !customer) {
      setFormData({
        customer_id: "",
        name: "",
        email: "",
        phone: "",
        address: "",
        password: "",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{customer ? "Edit Pelanggan" : "Tambah Pelanggan"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="customer_id">ID Pelanggan</Label>
            <Input
              id="customer_id"
              value={formData.customer_id || ""}
              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              maxLength={50}
              required
              disabled={!!customer} // Read-only for editing
            />
          </div>
          <div>
            <Label htmlFor="name">Nama</Label>
            <Input
              id="name"
              value={formData.name || ""}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              maxLength={50}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ""}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              maxLength={50}
              required
            />
          </div>
          <div>
            <Label htmlFor="phone">Telepon</Label>
            <Input
              id="phone"
              value={formData.phone || ""}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              maxLength={50}
              required
            />
          </div>
          <div>
            <Label htmlFor="address">Alamat</Label>
            <Input
              id="address"
              value={formData.address || ""}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              maxLength={255}
              required
            />
          </div>
          {!customer && (
            <div>
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                value={formData.password || ""}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          )}
          <Button type="submit">{customer ? "Update" : "Tambah"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}