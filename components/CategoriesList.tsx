"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEffect, useState, useCallback } from "react";
import { fetchCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api";
import { Button } from "@/components/ui/button";
import CategoryFormModal from "@/components/CategoryFormModal";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { debounce } from "lodash";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

interface Category {
  category_id: string;
  name: string;
  description?: string;
}

export default function CategoriesList() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchCategoriesData();
  }, []);

  const fetchCategoriesData = async () => {
    setLoading(true);
    try {
      const data = await fetchCategories();
      if (Array.isArray(data)) {
        // Filter out invalid category objects
        const validCategories = data.filter(
          (category) => category && category.category_id && category.name
        );
        setCategories(validCategories);
      } else {
        throw new Error("Data kategori tidak valid");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat data kategori", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memuat kategori:", err);
    } finally {
      setLoading(false);
    }
  };

  const validateCategoryData = (data: Category, isUpdate: boolean = false): string | null => {
    if (!isUpdate && !data.category_id) {
      return "ID Kategori wajib diisi saat membuat kategori baru";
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

  const handleDelete = async (category_id: string) => {
    setIsDeleting(category_id);
    try {
      await deleteCategory(category_id);
      setCategories((prev) => prev.filter((c) => c.category_id !== category_id));
      toast.success("Kategori berhasil dihapus", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus kategori", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menghapus kategori:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleUpdate = async (data: Category) => {
    const error = validateCategoryData(data, true);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const response = await updateCategory(data.category_id, {
        name: data.name,
        description: data.description,
      });

      const safeCategory = {
        category_id: data.category_id,
        name: response.name || data.name,
        description: response.description || data.description,
      };

      if (!safeCategory.category_id || !safeCategory.name) {
        throw new Error("Data kategori tidak lengkap setelah fallback");
      }

      setCategories((prev) =>
        prev.map((c) => (c.category_id === safeCategory.category_id ? safeCategory : c))
      );
      toast.success("Kategori berhasil diperbarui", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui kategori", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memperbarui kategori:", err);
    }
  };

  const handleCreate = async (data: Category) => {
    const error = validateCategoryData(data);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const newCategory = await createCategory({
        category_id: data.category_id,
        name: data.name,
        description: data.description,
      });

      const safeCategory = {
        category_id: newCategory.category_id || data.category_id,
        name: newCategory.name || data.name,
        description: newCategory.description || data.description,
      };

      if (!safeCategory.category_id || !safeCategory.name) {
        throw new Error("Data kategori tidak lengkap setelah fallback");
      }

      setCategories((prev) => [...prev, safeCategory]);
      toast.success("Kategori berhasil ditambahkan", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menambahkan kategori", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menambahkan kategori:", err);
    }
  };

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => setSearchTerm(value), 300),
    []
  );

  const filteredCategories = categories.filter((category) =>
    [
      category.category_id?.toLowerCase(),
      category.name?.toLowerCase(),
      category.description?.toLowerCase(),
    ].some((value) => value?.includes(searchTerm.toLowerCase()))
  );

  const rowVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
  };

  const SkeletonRow = () => (
    <TableRow>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-8 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      </TableCell>
    </TableRow>
  );

  return (
    <motion.div
      className="rounded-md border p-4 space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center gap-4">
        <h2 className="text-xl font-semibold">Daftar Kategori</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Cari ID, nama, atau deskripsi..."
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={fetchCategoriesData} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loading ? "Memuat..." : "Segarkan"}
          </Button>
          <CategoryFormModal
            onSubmit={handleCreate}
            trigger={<Button>+ Tambah Kategori</Button>}
          />
        </div>
      </div>
      {loading ? (
        <div className="space-y-2">
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>ID Kategori</TableHead>
                <TableHead>Nama Kategori</TableHead>
                <TableHead>Deskripsi</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(5)].map((_, index) => (
                <SkeletonRow key={index} />
              ))}
            </TableBody>
          </Table>
        </div>
      ) : filteredCategories.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>ID Kategori</TableHead>
              <TableHead>Nama Kategori</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredCategories.map((category, index) => (
                <motion.tr
                  key={category.category_id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{category.category_id}</TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>{category.description || "-"}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <CategoryFormModal
                      category={category}
                      onSubmit={handleUpdate}
                      trigger={
                        <Button size="sm" variant="outline" className="bg-sky-400">
                          Edit
                        </Button>
                      }
                    />
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isDeleting === category.category_id}
                        >
                          {isDeleting === category.category_id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {isDeleting === category.category_id ? "Menghapus..." : "Hapus"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Yakin ingin menghapus kategori ini?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Data kategori akan dihapus permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(category.category_id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Ya, Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </motion.tr>
              ))}
            </AnimatePresence>
          </TableBody>
        </Table>
      ) : (
        <motion.p
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          Tidak ada data kategori yang ditemukan.
        </motion.p>
      )}
    </motion.div>
  );
}