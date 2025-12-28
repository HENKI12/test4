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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

interface Category {
  category_id: string;
  name: string;
}

interface Product {
  product_id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category_id: string;
  image?: string;
}

interface Props {
  categories: Category[];
  product?: Product;
  onSubmit: (fd: FormData, id?: string) => Promise<void>;
  trigger: React.ReactNode;
}

export default function ProductFormModal({
  categories,
  product,
  onSubmit,
  trigger,
}: Props) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<File | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    category_id: "",
  });

  useEffect(() => {
    if (!open) return;

    if (product) {
      setForm({
        name: product.name,
        description: product.description || "",
        price: product.price,
        stock: product.stock,
        category_id: product.category_id,
      });
    } else {
      setForm({
        name: "",
        description: "",
        price: 0,
        stock: 0,
        category_id: "",
      });
    }
    setImage(null);
  }, [open, product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) return alert("Nama wajib diisi");
    if (!form.category_id) return alert("Kategori wajib dipilih");

    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", String(form.price));
    fd.append("stock", String(form.stock));
    fd.append("category_id", form.category_id);
    if (image) fd.append("image", image);

    // DEBUG (boleh hapus nanti)
    for (const [k, v] of fd.entries()) {
      console.log(k, v);
    }

    await onSubmit(fd, product?.product_id);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {product ? "Edit Produk" : "Tambah Produk"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nama</Label>
            <Input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />
          </div>

          <div>
            <Label>Deskripsi</Label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Harga</Label>
            <Input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) =>
                setForm({
                  ...form,
                  price: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
          </div>

          <div>
            <Label>Stok</Label>
            <Input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) =>
                setForm({
                  ...form,
                  stock: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
          </div>

          <div>
            <Label>Kategori</Label>
            <Select
              value={form.category_id}
              onValueChange={(v) =>
                setForm({ ...form, category_id: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem
                    key={c.category_id}
                    value={c.category_id}
                  >
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Gambar</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImage(e.target.files?.[0] || null)
              }
            />

            {image && (
              <img
                src={URL.createObjectURL(image)}
                className="w-20 h-20 mt-2 rounded"
              />
            )}

            {product?.image && !image && (
              <img
                src={product.image}
                className="w-20 h-20 mt-2 rounded"
              />
            )}
          </div>

          <Button type="submit" className="w-full">
            Simpan
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
