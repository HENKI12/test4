import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api";

/* ================= AXIOS INSTANCE ================= */

const api = axios.create({
  baseURL: BASE_URL,
});

/* ================= AUTH INTERCEPTOR ================= */

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ================= TYPES ================= */

export interface CustomerData {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  password?: string;
}

export interface ProductData {
  product_id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category_id: string;
  image?: string;
}

export interface OrderData {
  order_id: string;
  customer_id: string;
  order_date: string;
  total_amount: number;
  status: string;
}

export interface OrderItemData {
  id: number;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

/* ================= AUTH ================= */

export const login = (username: string, password: string) =>
  api.post("/login", { username, password }).then((res) => res.data);

export const logout = () =>
  api.post("/logout").then((res) => res.data);

export const registerUser = (data: {
  name: string;
  username: string;
  password: string;
  email: string;
}) => api.post("/register", data).then((res) => res.data);

/* ================= USERS ================= */

export const fetchUsers = () =>
  api.get("/users").then((res) => res.data);

export const createUser = (data: {
  name: string;
  email: string;
  password: string;
}) => api.post("/user", data).then((res) => res.data);

export const updateUser = (id: string, data: any) =>
  api.patch(`/user/${id}`, data).then((res) => res.data);

export const deleteUser = (id: string) =>
  api.delete(`/user/${id}`).then((res) => res.data);

/* ================= CUSTOMERS ================= */

export const fetchCustomers = () =>
  api.get("/customers").then((res) => res.data.data ?? res.data);

export const createCustomer = (data: CustomerData) =>
  api.post("/customers", data).then((res) => res.data);

export const updateCustomer = (
  customer_id: string,
  data: Partial<CustomerData>
) =>
  api.patch(`/customers/${customer_id}`, data).then(res => res.data);


export const deleteCustomer = (customer_id: string) =>
  api.delete(`/customers/${customer_id}`).then((res) => res.data);

/* ================= CATEGORIES ================= */

export const fetchCategories = () =>
  api.get("/categories").then((res) => res.data.data ?? res.data);

export const createCategory = (data: {
  category_id: string;
  name: string;
  description?: string;
}) => api.post("/categories", data).then((res) => res.data);

// UPDATE ✅ (FIXED)
export const updateCategory = (
  category_id: string,
  data: { name?: string; description?: string }
) => {
  const fd = new FormData();
  fd.append("_method", "PATCH");

  if (data.name) fd.append("name", data.name);
  if (data.description) fd.append("description", data.description);

  return api.post(`/categories/${category_id}`, fd)
    .then(res => res.data);
};
export const deleteCategory = (category_id: string) =>
  api.delete(`/categories/${category_id}`).then((res) => res.data);

/* ================= PRODUCTS ================= */

// PRODUCTS
export const fetchProducts = () =>
  api.get("/products").then((res) =>
    res.data.map((p: any) => ({
      ...p,
      price: Number(p.price),
      stock: Number(p.stock),
    }))
  );

export const createProduct = (fd: FormData) =>
  api.post("/products", fd).then((res) => res.data);

export const updateProduct = (id: string, fd: FormData) =>
  api.post(`/products/${id}`, fd, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }).then((res) => res.data);

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`).then((res) => res.data);

/* ================= ORDERS ================= */

export const fetchOrders = () =>
  api.get("/orders").then((res) => {
    const orders = res.data.data ?? res.data;
    return orders.map((o: any) => ({
      ...o,
      total_amount: Number(o.total_amount) || 0,
    }));
  });

export const createOrder = (data: OrderData) =>
  api
    .post("/orders", {
      ...data,
      total_amount: Number(data.total_amount.toFixed(2)),
    })
    .then((res) => res.data);

export const updateOrder = (
  order_id: string,
  data: Partial<OrderData>
) =>
  api
    .patch(`/orders/${order_id}`, {
      ...data,
      total_amount:
        data.total_amount !== undefined
          ? Number(data.total_amount.toFixed(2))
          : undefined,
    })
    .then((res) => res.data);

export const deleteOrder = (order_id: string) =>
  api.delete(`/orders/${order_id}`).then((res) => res.data);

/* ================= ORDER ITEMS ================= */

export const fetchOrderItems = () =>
  api.get("/order-items").then((res) => {
    const items = res.data.data ?? res.data;
    return items.map((i: any) => ({
      ...i,
      id: Number(i.id),
      quantity: Number(i.quantity) || 1,
      price: Number(i.price) || 0,
    }));
  });

export const createOrderItem = (
  data: Omit<OrderItemData, "id">
) =>
  api
    .post("/order-items", {
      ...data,
      quantity: Number(data.quantity),
      price: Number(data.price.toFixed(2)),
    })
    .then((res) => res.data);

export const updateOrderItem = (
  id: number,
  data: Partial<Omit<OrderItemData, "id">>
) =>
  api
    .patch(`/order-items/${id}`, {
      ...data,
      quantity:
        data.quantity !== undefined
          ? Number(data.quantity)
          : undefined,
      price:
        data.price !== undefined
          ? Number(data.price.toFixed(2))
          : undefined,
    })
    .then((res) => res.data);

export const deleteOrderItem = (id: number) =>
  api.delete(`/order-items/${id}`).then((res) => res.data);

/* ================= DASHBOARD ================= */

export const fetchDashboardCounts = () =>
  api.get("/dashboard-counts").then((res) => res.data);
