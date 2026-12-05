import { pool } from "./db.js";

export const initDB = async () => {
  // Users are managed by BetterAuth in the Next.js client (sign up, Google,
  // sessions). This creates the same table shape so the API can run and be
  // tested on its own; BetterAuth's migration adds its own session, account
  // and verification tables next to it.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      email_verified BOOLEAN NOT NULL DEFAULT FALSE,
      image TEXT,
      role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS perfumes (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      type VARCHAR(20) NOT NULL
        CHECK (type IN ('perfume', 'body_spray')),
      made_for VARCHAR(20) NOT NULL
        CHECK (made_for IN ('men', 'women', 'unisex')),
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // perfume_name, perfume_image and unit_price are a snapshot taken when the
  // order is placed, so order history survives product edits and deletes
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      perfume_id INTEGER REFERENCES perfumes(id) ON DELETE SET NULL,
      perfume_name VARCHAR(255) NOT NULL,
      perfume_image TEXT NOT NULL,
      unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
      quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
      total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
      customer_name VARCHAR(100) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      address TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'shipped', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      perfume_id INTEGER NOT NULL REFERENCES perfumes(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, perfume_id)
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_perfume_id ON reviews(perfume_id);
  `);
};
