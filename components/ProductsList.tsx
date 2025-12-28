"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEffect, useState } from "react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchCategories,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import ProductFormModal from "./ProductFormModal";

interface Category {
  category_id: string;
  name: string;
}

interface Product {
  product_id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  stock: number;
  category_id: string;
  category?: Category;
}

export default function ProductsList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const loadData = async () => {
    try {
      const [p, c] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(p);
      setCategories(c);
    } catch (e) {
      console.error("Load error:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (fd: FormData) => {
    try {
      const res = await createProduct(fd);
      setProducts((prev) => [...prev, res.data]);
    } catch (err: any) {
      console.error(err.response?.data);
      alert(JSON.stringify(err.response?.data?.errors, null, 2));
    }
  };

  const handleUpdate = async (fd: FormData, id?: string) => {
    if (!id) return;
    try {
      const res = await updateProduct(id, fd);
      setProducts((prev) =>
        prev.map((p) => (p.product_id === id ? res.data : p))
      );
    } catch (err: any) {
      console.error(err.response?.data);
      alert(JSON.stringify(err.response?.data?.errors, null, 2));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus produk ini?")) return;
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.product_id !== id));
  };

  return (
    <div className="border rounded p-4 space-y-4">
      <div className="flex justify-between">
        <h2 className="text-xl font-bold">Produk</h2>
        <ProductFormModal
          categories={categories}
          onSubmit={handleCreate}
          trigger={<Button>+ Tambah</Button>}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead>Gambar</TableHead>
            <TableHead>Harga</TableHead>
            <TableHead>Stok</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Aksi</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {products.map((p) => (
            <TableRow key={p.product_id}>
              <TableCell>{p.product_id}</TableCell>
              <TableCell>{p.name}</TableCell>
              <TableCell>
                {p.image ? (
                  <img src={p.image} className="w-12 h-12 rounded" />
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell>Rp {p.price.toLocaleString("id-ID")}</TableCell>
              <TableCell>{p.stock}</TableCell>
              <TableCell>{p.category?.name}</TableCell>
              <TableCell className="space-x-2">
                <ProductFormModal
                  categories={categories}
                  product={p}
                  onSubmit={handleUpdate}
                  trigger={<Button size="sm">Edit</Button>}
                />
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(p.product_id)}
                >
                  Hapus
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
