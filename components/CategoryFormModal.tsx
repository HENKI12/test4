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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

interface Category {
  category_id: string;
  name: string;
  description?: string;
}

interface CategoryFormModalProps {
  category?: Category;
  onSubmit: (data: Category) => void;
  trigger: React.ReactNode;
}

export default function CategoryFormModal({ category, onSubmit, trigger }: CategoryFormModalProps) {
  const [formData, setFormData] = useState<Category>(
    category
      ? {
          category_id: category.category_id,
          name: category.name,
          description: category.description || "",
        }
      : {
          category_id: "",
          name: "",
          description: "",
        }
  );
  const [open, setOpen] = useState(false);

  const validateFormData = (data: Category): string | null => {
    if (!category && !data.category_id) {
      return "ID Kategori wajib diisi untuk kategori baru";
    }
    if (!data.name) {
      return "Nama wajib diisi";
    }
    if (data.category_id && data.category_id.length > 255) {
      return "ID Kategori terlalu panjang (maksimum 255 karakter)";
    }
    if (data.name.length > 255) {
      return "Nama kategori terlalu panjang (maksimum 255 karakter)";
    }
    if (data.description && data.description.length > 65535) {
      return "Deskripsi terlalu panjang (maksimum 65535 karakter)";
    }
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

    onSubmit(formData);

    if (!category) {
      setFormData({
        category_id: "",
        name: "",
        description: "",
      });
    }

    setOpen(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !category) {
      setFormData({
        category_id: "",
        name: "",
        description: "",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="category_id">ID Kategori</Label>
            <Input
              id="category_id"
              value={formData.category_id || ""}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              maxLength={255}
              required
              disabled={!!category} // Read-only for editing
            />
          </div>
          <div>
            <Label htmlFor="name">Nama</Label>
            <Input
              id="name"
              value={formData.name || ""}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              maxLength={255}
              required
            />
          </div>
          <div>
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              maxLength={65535}
            />
          </div>
          <Button type="submit">{category ? "Update" : "Tambah"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}