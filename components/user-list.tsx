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
import { fetchUsers, createUser, updateUser, deleteUser } from "@/lib/api";
import { Button } from "@/components/ui/button";
import UserFormModal from "@/components/UserFormModal";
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

interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  email_verified_at?: string;
  password?: string;
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchUsersData();
  }, []);

  const fetchUsersData = async () => {
    setLoading(true);
    try {
      const data = await fetchUsers();
      if (Array.isArray(data)) {
        const validUsers = data.filter(
          (user) => user && user.id && user.name && user.email
        );
        setUsers(validUsers);
      } else {
        throw new Error("Data pengguna tidak valid");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat data pengguna", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memuat pengguna:", err);
    } finally {
      setLoading(false);
    }
  };

  const validateUserData = (data: User, isUpdate: boolean = false): string | null => {
    if (!isUpdate && !data.id) {
      return "ID Pengguna wajib diisi saat membuat pengguna baru";
    }
    if (!data.name) {
      return "Nama wajib diisi";
    }
    if (!data.email) {
      return "Email wajib diisi";
    }
    if (data.name.length > 255) {
      return "Nama terlalu panjang (maksimum 255 karakter)";
    }
    if (data.username && data.username.length > 255) {
      return "Username terlalu panjang (maksimum 255 karakter)";
    }
    if (data.email.length > 255) {
      return "Email terlalu panjang (maksimum 255 karakter)";
    }
    if (!isUpdate && !data.password) {
      return "Kata sandi wajib diisi untuk pengguna baru";
    }
    if (data.password && data.password.length < 8) {
      return "Kata sandi minimal 8 karakter";
    }
    return null;
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success("Pengguna berhasil dihapus", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menghapus pengguna", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menghapus pengguna:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleUpdate = async (data: User) => {
    const error = validateUserData(data, true);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const response = await updateUser(data.id, {
        name: data.name,
        username: data.username,
        email: data.email,
        password: data.password,
      });

      const safeUser = {
        id: data.id,
        name: response.name || data.name,
        username: response.username || data.username,
        email: response.email || data.email,
        email_verified_at: response.email_verified_at || data.email_verified_at,
      };

      if (!safeUser.id || !safeUser.name || !safeUser.email) {
        throw new Error("Data pengguna tidak lengkap setelah fallback");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === safeUser.id ? safeUser : u))
      );
      toast.success("Pengguna berhasil diperbarui", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui pengguna", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal memperbarui pengguna:", err);
    }
  };

  const handleCreate = async (data: User) => {
    const error = validateUserData(data);
    if (error) {
      toast.error(error, {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      return;
    }

    try {
      const newUser = await createUser({
        name: data.name,
        username: data.username,
        email: data.email,
        password: data.password!,
      });

      const safeUser = {
        id: newUser.id || data.id,
        name: newUser.name || data.name,
        username: newUser.username || data.username,
        email: newUser.email || data.email,
        email_verified_at: newUser.email_verified_at,
      };

      if (!safeUser.id || !safeUser.name || !safeUser.email) {
        throw new Error("Data pengguna tidak lengkap setelah fallback");
      }

      setUsers((prev) => [...prev, safeUser]);
      toast.success("Pengguna berhasil ditambahkan", {
        duration: 3000,
        style: { background: "#ecfdf5", color: "#059669" },
      });
    } catch (err: any) {
      toast.error(err.message || "Gagal menambahkan pengguna", {
        duration: 3000,
        style: { background: "#fef2f2", color: "#dc2626" },
      });
      console.error("Gagal menambahkan pengguna:", err);
    }
  };

  const debouncedSetSearchTerm = useCallback(
    debounce((value: string) => setSearchTerm(value), 300),
    []
  );

  const filteredUsers = users.filter((user) =>
    [
      user.id?.toLowerCase(),
      user.name?.toLowerCase(),
      user.username?.toLowerCase(),
      user.email?.toLowerCase(),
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
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      </TableCell>
      <TableCell>
        <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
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
        <h2 className="text-xl font-semibold">Daftar Pengguna</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Cari ID, nama, username, atau email..."
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={fetchUsersData} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loading ? "Memuat..." : "Segarkan"}
          </Button>
          <UserFormModal
            onSubmit={handleCreate}
            trigger={<Button>+ Tambah Pengguna</Button>}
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
                <TableHead>ID Pengguna</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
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
      ) : filteredUsers.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>ID Pengguna</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredUsers.map((user, index) => (
                <motion.tr
                  key={user.id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{user.id}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.username || "-"}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <UserFormModal
                      user={user}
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
                          disabled={isDeleting === user.id}
                        >
                          {isDeleting === user.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {isDeleting === user.id ? "Menghapus..." : "Hapus"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Yakin ingin menghapus pengguna ini?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Data pengguna akan dihapus permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(user.id)}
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
          Tidak ada data pengguna yang ditemukan.
        </motion.p>
      )}
    </motion.div>
  );
}