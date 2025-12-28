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
import { fetchOrderItems, createOrderItem, updateOrderItem, deleteOrderItem, fetchOrders, fetchProducts } from "@/lib/api";
import { Button } from "@/components/ui/button";
import OrderItemFormModal from "@/components/OrderItemFormModal";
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
import { motion, AnimatePresence } from "framer-motion"; // Ensure this import is present
import { Loader2 } from "lucide-react";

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
  id: number;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

export default function OrderItemsList() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  // Define helper functions before they are used
  const getOrderName = (order_id: string) => {
    const order = orders.find((o) => o.order_id === order_id);
    return order ? order.order_id : order_id;
  };

  const getProductName = (product_id: string) => {
    const product = products.find((p) => p.product_id === product_id);
    return product ? product.name : product_id;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [orderItemsData, ordersData, productsData] = await Promise.all([
        fetchOrderItems(),
        fetchOrders(),
        fetchProducts(),
      ]);
      if (Array.isArray(orderItemsData)) {
        const validOrderItems = orderItemsData
          .map((item) => ({
            ...item,
            id: Number(item.id),
            quantity: Number(item.quantity) || 1,
            price: Number(item.price) || 0,
          }))
          .filter(
            (item) =>
              item &&
              item.id != null &&
              item.order_id &&
              item.product_id &&
              item.quantity != null &&
              item.price != null
          );
        console.log("Fetched order items:", validOrderItems);
        setOrderItems(validOrderItems);
      } else {
        throw new Error("Data item pesanan tidak valid");
      }
      if (Array.isArray(ordersData)) {
        const validOrders = ordersData.map((order) => ({
          ...order,
          total_amount: Number(order.total_amount) || 0,
        }));
        console.log("Fetched orders:", validOrders);
        setOrders(validOrders);
      } else {
        throw new Error("Data pesanan tidak valid");
      }
      if (Array.isArray(productsData)) {
        const validProducts = productsData.map((product) => ({
          ...product,
          price: Number(product.price) || 0,
          stock: Number(product.stock) || 0,
        }));
        console.log("Fetched products:", validProducts);
        setProducts(validProducts);
      } else {
        throw new Error("Data produk tidak valid");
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

  const validateOrderItemData = (data: OrderItem): string | null => {
    if (!data.order_id) return "ID Pesanan wajib dipilih";
    if (!data.product_id) return "ID Produk wajib dipilih";
    if (data.quantity == null || data.quantity < 1 || !Number.isInteger(data.quantity))
      return "Jumlah harus berupa bilangan bulat positif";
    if (data.price == null || data.price < 0) return "Harga harus berupa angka non-negatif";
    if (data.price > 99999999.99) return "Harga terlalu besar (maksimum 99999999.99)";
    const product = products.find((p) => p.product_id === data.product_id);
    if (product && data.quantity > product.stock)
      return `Jumlah melebihi stok produk (${product.stock})`;
    return null;
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(id);
    try {
      await deleteOrderItem(id);
      setOrderItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Item pesanan berhasil dihapus", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus item pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menghapus item pesanan:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCreate = async (data: OrderItem) => {
    const error = validateOrderItemData(data);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      console.log("Creating order item with data:", data);
      const newOrderItem = await createOrderItem({
        order_id: data.order_id,
        product_id: data.product_id,
        quantity: Number(data.quantity),
        price: Number(data.price.toFixed(2)),
      });

      const safeOrderItem: OrderItem = {
        id: Number(newOrderItem.id),
        order_id: newOrderItem.order_id || data.order_id,
        product_id: newOrderItem.product_id || data.product_id,
        quantity: Number(newOrderItem.quantity) || data.quantity,
        price: Number(newOrderItem.price) || data.price,
      };

      console.log("Created safeOrderItem:", safeOrderItem);

      if (
        !safeOrderItem.id ||
        !safeOrderItem.order_id ||
        !safeOrderItem.product_id ||
        safeOrderItem.quantity == null ||
        safeOrderItem.price == null
      ) {
        throw new Error("Data item pesanan tidak lengkap setelah fallback");
      }

      setOrderItems((prev) => [...prev, safeOrderItem]);
      toast.success("Item pesanan berhasil ditambahkan", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menambahkan item pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menambahkan item pesanan:", err);
    }
  };

  const handleUpdate = async (data: OrderItem) => {
    const error = validateOrderItemData(data);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      console.log("Updating order item with data:", data);
      const currentItem = orderItems.find((item) => item.id === data.id);
      if (currentItem && currentItem.product_id !== data.product_id) {
        console.log("Product ID changed, deleting old item and creating new one");
        await deleteOrderItem(data.id);
        const newOrderItem = await createOrderItem({
          order_id: data.order_id,
          product_id: data.product_id,
          quantity: Number(data.quantity),
          price: Number(data.price.toFixed(2)),
        });

        const safeOrderItem: OrderItem = {
          id: Number(newOrderItem.id),
          order_id: newOrderItem.order_id || data.order_id,
          product_id: newOrderItem.product_id || data.product_id,
          quantity: Number(newOrderItem.quantity) || data.quantity,
          price: Number(newOrderItem.price) || data.price,
        };

        console.log("Created safeOrderItem for new product:", safeOrderItem);

        if (
          !safeOrderItem.id ||
          !safeOrderItem.order_id ||
          !safeOrderItem.product_id ||
          safeOrderItem.quantity == null ||
          safeOrderItem.price == null
        ) {
          throw new Error("Data item pesanan tidak lengkap setelah fallback");
        }

        setOrderItems((prev) => {
          const newItems = [...prev.filter((item) => item.id !== data.id), safeOrderItem];
          console.log("Updated orderItems with new item:", newItems);
          return newItems;
        });
      } else {
        const response = await updateOrderItem(data.id, {
          order_id: data.order_id,
          product_id: data.product_id,
          quantity: Number(data.quantity),
          price: Number(data.price.toFixed(2)),
        });

        const safeOrderItem: OrderItem = {
          id: Number(response.id) || data.id,
          order_id: response.order_id || data.order_id,
          product_id: response.product_id || data.product_id,
          quantity: Number(response.quantity) || data.quantity,
          price: Number(response.price) || data.price,
        };

        console.log("Updated safeOrderItem:", safeOrderItem);

        if (
          !safeOrderItem.id ||
          !safeOrderItem.order_id ||
          !safeOrderItem.product_id ||
          safeOrderItem.quantity == null ||
          safeOrderItem.price == null
        ) {
          throw new Error("Data item pesanan tidak lengkap setelah fallback");
        }

        setOrderItems((prev) => {
          const newItems = prev.map((item) => (item.id === safeOrderItem.id ? safeOrderItem : item));
          console.log("Updated orderItems:", newItems);
          return newItems;
        });
      }
      toast.success("Item pesanan berhasil diperbarui", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui item pesanan", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memperbarui item pesanan:", err);
    }
  };

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => {
      setSearchTerm(value);
      console.log("Search term updated:", value);
    }, 300),
    []
  );

  const filteredOrderItems = orderItems.filter((item) =>
    [
      item.order_id?.toLowerCase(),
      item.product_id?.toLowerCase(),
      getProductName(item.product_id)?.toLowerCase(),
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
        <h2 className="text-xl font-semibold">Daftar Item Pesanan</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Cari ID pesanan atau produk..."
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={fetchData} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loading ? "Memuat..." : "Segarkan"}
          </Button>
          <OrderItemFormModal
            orders={orders}
            products={products}
            onSubmit={handleCreate}
            trigger={<Button>+ Tambah Item Pesanan</Button>}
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
                <TableHead>ID Item</TableHead>
                <TableHead>Pesanan</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Harga</TableHead>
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
      ) : filteredOrderItems.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>ID Item</TableHead>
              <TableHead>Pesanan</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead>Jumlah</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredOrderItems.map((item, index) => (
                <motion.tr
                  key={item.id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>{getOrderName(item.order_id)}</TableCell>
                  <TableCell>{getProductName(item.product_id)}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>Rp {item.price.toLocaleString("id-ID")}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <OrderItemFormModal
                      orders={orders}
                      products={products}
                      orderItem={item}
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
                          disabled={isDeleting === item.id}
                        >
                          {isDeleting === item.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {isDeleting === item.id ? "Menghapus..." : "Hapus"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Yakin ingin menghapus item pesanan ini?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Data item pesanan akan dihapus permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(item.id)}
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
          Tidak ada data item pesanan yang ditemukan.
        </motion.p>
      )}
    </motion.div>
  );
}