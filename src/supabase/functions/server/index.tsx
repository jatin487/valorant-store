import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Health check
app.get('/make-server-c3fbedb2/health', (c) => {
  return c.json({ status: 'ok', message: 'VALORANT Store Server is running' });
});

// Sign up endpoint
app.post('/make-server-c3fbedb2/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, fullName, phone, address } = body;

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        full_name: fullName,
        phone,
        address 
      },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    });

    if (error) {
      console.log(`Error creating user: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    await kv.set(`profile:${data.user.id}`, {
      fullName,
      email,
      phone,
      address,
      createdAt: new Date().toISOString()
    });

    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
        fullName,
        phone,
        address
      }
    });
  } catch (error) {
    console.log(`Sign up error: ${error}`);
    return c.json({ error: 'Internal server error during sign up' }, 500);
  }
});

// Get user profile
app.get('/make-server-c3fbedb2/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      console.log(`Auth error while fetching profile: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get profile from KV store
    const profile = await kv.get(`profile:${user.id}`);

    if (!profile) {
      // Fallback to metadata if profile not in KV
      return c.json({
        fullName: user.user_metadata?.full_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        address: user.user_metadata?.address || ''
      });
    }

    return c.json(profile);
  } catch (error) {
    console.log(`Error fetching profile: ${error}`);
    return c.json({ error: 'Internal server error fetching profile' }, 500);
  }
});

// Update user profile
app.put('/make-server-c3fbedb2/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      console.log(`Auth error while updating profile: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { fullName, phone, address } = body;

    // Update profile in KV store
    const existingProfile = await kv.get(`profile:${user.id}`) || {};
    await kv.set(`profile:${user.id}`, {
      ...existingProfile,
      fullName,
      phone,
      address,
      updatedAt: new Date().toISOString()
    });

    return c.json({ 
      success: true,
      profile: { fullName, email: user.email, phone, address }
    });
  } catch (error) {
    console.log(`Error updating profile: ${error}`);
    return c.json({ error: 'Internal server error updating profile' }, 500);
  }
});

// Create order and generate redemption codes
app.post('/make-server-c3fbedb2/orders', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      console.log(`Auth error while creating order: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { items, total } = body;

    // Generate redemption codes for each item
    const orderItems = items.map((item: any) => ({
      ...item,
      redemptionCode: generateRedemptionCode(),
    }));

    const orderId = crypto.randomUUID();
    const order = {
      id: orderId,
      userId: user.id,
      userEmail: user.email,
      items: orderItems,
      total,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    // Store order in KV
    await kv.set(`order:${orderId}`, order);

    // Store order reference for user
    const userOrders = await kv.get(`user_orders:${user.id}`) || [];
    userOrders.push(orderId);
    await kv.set(`user_orders:${user.id}`, userOrders);

    return c.json({ 
      success: true, 
      order: {
        id: orderId,
        items: orderItems,
        total
      }
    });
  } catch (error) {
    console.log(`Error creating order: ${error}`);
    return c.json({ error: 'Internal server error creating order' }, 500);
  }
});

// Get user orders
app.get('/make-server-c3fbedb2/orders', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      console.log(`Auth error while fetching orders: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const orderIds = await kv.get(`user_orders:${user.id}`) || [];
    const orders = await kv.mget(orderIds.map((id: string) => `order:${id}`));

    return c.json({ orders });
  } catch (error) {
    console.log(`Error fetching orders: ${error}`);
    return c.json({ error: 'Internal server error fetching orders' }, 500);
  }
});

// Helper function to generate redemption codes
function generateRedemptionCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += '-';
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

Deno.serve(app.fetch);
