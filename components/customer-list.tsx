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
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from "@/lib/api";
import { Button } from "@/components/ui/button";
import CustomerFormModal from "@/components/CustomerFormModal";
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

interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  password?: string; // Optional for updates
}

export default function CustomersList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomersData();
  }, []);

  const fetchCustomersData = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomers();
      if (Array.isArray(data)) {
        const validCustomers = data.filter(
          (customer) =>
            customer &&
            customer.customer_id &&
            customer.name &&
            customer.email &&
            customer.phone &&
            customer.address
        );
        setCustomers(validCustomers);
      } else {
        throw new Error("Data pelanggan tidak valid");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat data pelanggan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memuat pelanggan:", err);
    } finally {
      setLoading(false);
    }
  };

  const validateCustomerData = (data: Customer & { password?: string }, isUpdate: boolean = false): string | null => {
    if (!isUpdate && !data.customer_id) {
      return "ID Pelanggan wajib diisi saat membuat pelanggan baru";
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
    if (!isUpdate && !data.password) {
      return "Kata sandi wajib diisi saat membuat pelanggan baru";
    }
    if (data.customer_id && data.customer_id.length > 50) {
      return "ID Pelanggan terlalu panjang (maksimum 50 karakter)";
    }
    if (data.name.length > 50) {
      return "Nama pelanggan terlalu panjang (maksimum 50 karakter)";
    }
    if (data.email.length > 50) {
      return "Email terlalu panjang (maksimum 50 karakter)";
    }
    if (data.phone.length > 50) {
      return "Nomor telepon terlalu panjang (maksimum 50 karakter)";
    }
    if (data.address.length > 255) {
      return "Alamat terlalu panjang (maksimum 255 karakter)";
    }
    if (data.password && data.password.length < 8) {
      return "Kata sandi harus minimal 8 karakter";
    }
    return null;
  };

  const handleDelete = async (customer_id: string) => {
    setIsDeleting(customer_id);
    try {
      await deleteCustomer(customer_id);
      setCustomers((prev) => prev.filter((c) => c.customer_id !== customer_id));
      toast.success("Pelanggan berhasil dihapus", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus pelanggan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menghapus pelanggan:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleUpdate = async (data: Customer & { password?: string }) => {
    const error = validateCustomerData(data, true); // Relax customer_id check for updates
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const response = await updateCustomer(data.customer_id, {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        ...(data.password && { password: data.password }),
      });

      // Use input data as fallback for missing fields
      const safeCustomer = {
        customer_id: data.customer_id,
        name: response.name || data.name,
        email: response.email || data.email,
        phone: response.phone || data.phone,
        address: response.address || data.address,
      };

      // Validate the safe customer object
      if (
        !safeCustomer.customer_id ||
        !safeCustomer.name ||
        !safeCustomer.email ||
        !safeCustomer.phone ||
        !safeCustomer.address
      ) {
        throw new Error("Data pelanggan tidak lengkap setelah fallback");
      }

      setCustomers((prev) =>
        prev.map((c) => (c.customer_id === safeCustomer.customer_id ? safeCustomer : c))
      );
      toast.success("Pelanggan berhasil diperbarui", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui pelanggan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memperbarui pelanggan:", err);
    }
  };

  const handleCreate = async (data: Customer & { password: string }) => {
    const error = validateCustomerData(data);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const newCustomer = await createCustomer({
        customer_id: data.customer_id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        password: data.password,
      });

      const safeCustomer = {
        customer_id: newCustomer.customer_id || data.customer_id,
        name: newCustomer.name || data.name,
        email: newCustomer.email || data.email,
        phone: newCustomer.phone || data.phone,
        address: newCustomer.address || data.address,
      };

      if (
        !safeCustomer.customer_id ||
        !safeCustomer.name ||
        !safeCustomer.email ||
        !safeCustomer.phone ||
        !safeCustomer.address
      ) {
        throw new Error("Data pelanggan tidak lengkap setelah fallback");
      }

      setCustomers((prev) => [...prev, safeCustomer]);
      toast.success("Pelanggan berhasil ditambahkan", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menambahkan pelanggan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menambahkan pelanggan:", err);
    }
  };

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => setSearchTerm(value), 300),
    []
  );

  const filteredCustomers = customers.filter((customer) =>
    [
      customer.customer_id?.toLowerCase(),
      customer.name?.toLowerCase(),
      customer.email?.toLowerCase(),
      customer.phone?.toLowerCase(),
      customer.address?.toLowerCase(),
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
        <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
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
        <h2 className="text-xl font-semibold">Daftar Pelanggan</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Cari ID, nama, email, telepon, atau alamat..."
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={fetchCustomersData} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loading ? "Memuat..." : "Segarkan"}
          </Button>
          <CustomerFormModal
            onSubmit={handleCreate}
            trigger={<Button>+ Tambah Pelanggan</Button>}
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
                <TableHead>ID Pelanggan</TableHead>
                <TableHead>Nama Pelanggan</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Alamat</TableHead>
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
      ) : filteredCustomers.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>ID Pelanggan</TableHead>
              <TableHead>Nama Pelanggan</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telepon</TableHead>
              <TableHead>Alamat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredCustomers.map((customer, index) => (
                <motion.tr
                  key={customer.customer_id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{customer.customer_id}</TableCell>
                  <TableCell>{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{customer.address}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <CustomerFormModal
                      customer={customer}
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
                          disabled={isDeleting === customer.customer_id}
                        >
                          {isDeleting === customer.customer_id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {isDeleting === customer.customer_id ? "Menghapus..." : "Hapus"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Yakin ingin menghapus pelanggan ini?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Data pelanggan akan dihapus permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(customer.customer_id)}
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
          Tidak ada data pelanggan yang ditemukan.
        </motion.p>
      )}
    </motion.div>
  );
}