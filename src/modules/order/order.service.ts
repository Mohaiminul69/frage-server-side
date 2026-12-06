import { AppError } from "../../utils/AppError.js";
import { pool } from "../../config/db.js";
import type { OrderStatus } from "./order.validation.js";

type CreateOrderInput = {
  perfume_id: number;
  quantity: number;
  customer_name: string;
  phone: string;
  address: string;
};

type Requester = {
  id: string;
  role: "user" | "admin";
};

// Status changes allowed from each status; shipped and cancelled are final
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["shipped", "cancelled"],
  shipped: [],
  cancelled: [],
};

export const createOrder = async (input: CreateOrderInput, userId: string) => {
  const perfumeResult = await pool.query(
    "SELECT id, name, image_url, price FROM perfumes WHERE id = $1",
    [input.perfume_id],
  );
  const perfume = perfumeResult.rows[0];
  if (!perfume) {
    throw new AppError(404, "Perfume not found");
  }

  // Price always comes from the database, never from the client
  const result = await pool.query(
    `INSERT INTO orders
       (user_id, perfume_id, perfume_name, perfume_image, unit_price, quantity,
        total_price, customer_name, phone, address)
     VALUES ($1, $2, $3, $4, $5, $6, $5::numeric * $6::int, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      perfume.id,
      perfume.name,
      perfume.image_url,
      perfume.price,
      input.quantity,
      input.customer_name.trim(),
      input.phone.trim(),
      input.address.trim(),
    ],
  );
  return result.rows[0];
};

export const getMyOrders = async (userId: string, status?: OrderStatus) => {
  const values: unknown[] = [userId];
  let statusFilter = "";
  if (status) {
    values.push(status);
    statusFilter = "AND status = $2";
  }

  const result = await pool.query(
    `SELECT * FROM orders
     WHERE user_id = $1 ${statusFilter}
     ORDER BY created_at DESC, id DESC`,
    values,
  );
  return result.rows;
};

export const getAllOrders = async (status?: OrderStatus) => {
  const values: unknown[] = [];
  let where = "";
  if (status) {
    values.push(status);
    where = "WHERE o.status = $1";
  }

  const result = await pool.query(
    `SELECT o.*, u.name AS user_name, u.email AS user_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ${where}
     ORDER BY o.created_at DESC, o.id DESC`,
    values,
  );

  return result.rows.map(({ user_name, user_email, ...order }) => ({
    ...order,
    user: { id: order.user_id, name: user_name, email: user_email },
  }));
};

export const getOrderById = async (id: number, requester: Requester) => {
  const result = await pool.query("SELECT * FROM orders WHERE id = $1", [id]);

  const order = result.rows[0];
  if (!order) {
    throw new AppError(404, "Order not found");
  }

  if (requester.role !== "admin" && order.user_id !== requester.id) {
    throw new AppError(403, "You can only view your own orders");
  }

  return order;
};

// Moves an order to a new status. The WHERE status = $old check makes the
// change atomic, so two requests can't both act on the same pending order.
const changeStatus = async (
  id: number,
  current: OrderStatus,
  next: OrderStatus,
) => {
  if (!ALLOWED_TRANSITIONS[current].includes(next)) {
    throw new AppError(409, `Cannot change an order from ${current} to ${next}`);
  }

  const result = await pool.query(
    `UPDATE orders SET status = $1, updated_at = NOW()
     WHERE id = $2 AND status = $3
     RETURNING *`,
    [next, id, current],
  );

  const updated = result.rows[0];
  if (!updated) {
    throw new AppError(409, "Order status was changed by another request, please refresh");
  }
  return updated;
};

export const cancelOrder = async (id: number, requester: Requester) => {
  const order = await getOrderById(id, requester);

  if (order.status !== "pending") {
    throw new AppError(409, `Only pending orders can be cancelled (this order is ${order.status})`);
  }

  return changeStatus(id, order.status, "cancelled");
};

export const updateOrderStatus = async (id: number, status: OrderStatus) => {
  const existing = await pool.query("SELECT status FROM orders WHERE id = $1", [
    id,
  ]);
  const order = existing.rows[0];
  if (!order) {
    throw new AppError(404, "Order not found");
  }

  if (order.status === status) {
    throw new AppError(409, `Order is already ${status}`);
  }

  return changeStatus(id, order.status, status);
};
