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
import { fetchOrders, createOrder, updateOrder, deleteOrder, fetchCustomers } from "@/lib/api";
import { Button } from "@/components/ui/button";
import OrderFormModal from "@/components/OrderFromModal";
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
}

interface Order {
  order_id: string;
  customer_id: string;
  order_date: string;
  total_amount: number;
  status: string;
}

export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersData, customersData] = await Promise.all([
        fetchOrders(),
        fetchCustomers(),
      ]);
      if (Array.isArray(ordersData)) {
        // Ensure total_amount is a number
        const sanitizedOrders = ordersData.map((order) => ({
          ...order,
          total_amount: Number(order.total_amount) || 0,
        }));
        setOrders(sanitizedOrders);
      } else {
        throw new Error("Data pesanan tidak valid");
      }
      if (Array.isArray(customersData)) {
        setCustomers(customersData);
      } else {
        throw new Error("Data pelanggan tidak valid");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat data", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memuat data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (order_id: string) => {
    setIsDeleting(order_id);
    try {
      await deleteOrder(order_id);
      setOrders((prev) => prev.filter((o) => o.order_id !== order_id));
      toast.success("Pesanan berhasil dihapus", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menghapus pesanan:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleUpdate = async (data: Order) => {
    try {
      const response = await updateOrder(data.order_id, {
        customer_id: data.customer_id,
        order_date: data.order_date,
        total_amount: Number(data.total_amount.toFixed(2)),
        status: data.status,
      });

      const updatedOrder = {
        order_id: data.order_id,
        customer_id: response.customer_id || data.customer_id,
        order_date: response.order_date || data.order_date,
        total_amount: Number(response.total_amount) || data.total_amount,
        status: response.status || data.status,
      };

      setOrders((prev) =>
        prev.map((o) => (o.order_id === updatedOrder.order_id ? updatedOrder : o))
      );
      toast.success("Pesanan berhasil diperbarui", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memperbarui pesanan:", err);
    }
  };

  const handleCreate = async (data: Order) => {
    try {
      const newOrder = await createOrder({
        order_id: data.order_id,
        customer_id: data.customer_id,
        order_date: data.order_date,
        total_amount: Number(data.total_amount.toFixed(2)),
        status: data.status,
      });

      setOrders((prev) => [...prev, { ...newOrder, total_amount: Number(newOrder.total_amount) }]);
      toast.success("Pesanan berhasil ditambahkan", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menambahkan pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menambahkan pesanan:", err);
    }
  };

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => setSearchTerm(value), 300),
    []
  );

  const filteredOrders = orders.filter((order) =>
    [
      order.order_id?.toLowerCase(),
      order.customer_id?.toLowerCase(),
      order.order_date?.toLowerCase(),
      order.status?.toLowerCase(),
    ].some((value) => value?.includes(searchTerm.toLowerCase()))
  );

  const getCustomerName = (customer_id: string) => {
    const customer = customers.find((c) => c.customer_id === customer_id);
    return customer ? customer.name : customer_id;
  };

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
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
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
        <h2 className="text-xl font-semibold">Daftar Pesanan</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Cari ID, pelanggan, tanggal, atau status..."
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={fetchData} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loading ? "Memuat..." : "Segarkan"}
          </Button>
          <OrderFormModal
            customers={customers}
            onSubmit={handleCreate}
            trigger={<Button>+ Tambah Pesanan</Button>}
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
                <TableHead>ID Pesanan</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Tanggal Pesanan</TableHead>
                <TableHead>Total Jumlah</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(5)].map((_, index: number) => (
                <SkeletonRow key={index} />
              ))}
            </TableBody>
          </Table>
        </div>
      ) : filteredOrders.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>ID Pesanan</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Tanggal Pesanan</TableHead>
              <TableHead>Total Jumlah</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredOrders.map((order, index) => (
                <motion.tr
                  key={order.order_id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{order.order_id}</TableCell>
                  <TableCell>{getCustomerName(order.customer_id)}</TableCell>
                  <TableCell>{order.order_date}</TableCell>
                  <TableCell>Rp {order.total_amount.toLocaleString("id-ID")}</TableCell>
                  <TableCell>{order.status}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <OrderFormModal
                      customers={customers}
                      order={order}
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
                          disabled={isDeleting === order.order_id}
                        >
                          {isDeleting === order.order_id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {isDeleting === order.order_id ? "Menghapus..." : "Hapus"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Yakin ingin menghapus pesanan ini?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Data pesanan akan dihapus permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(order.order_id)}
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
          Tidak ada data pesanan yang ditemukan.
        </motion.p>
      )}
    </motion.div>
  );
}