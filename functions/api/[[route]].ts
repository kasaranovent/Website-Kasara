import { Hono } from 'hono';
import { handle } from 'hono/cloudflare-pages';
import { cors } from 'hono/cors';

export interface Env {
  DB: D1Database;
  APK_BUCKET?: R2Bucket;
  B2_KEY_ID?: string;
  B2_APP_KEY?: string;
  B2_BUCKET_ID?: string;
  B2_BUCKET_NAME?: string;
  JWT_SECRET?: string;
  ENVIRONMENT?: string;
  MAX_UPLOAD_SIZE_MB?: string;
}

interface AdminTokenPayload {
  id: string;
  username: string;
  email: string;
  role: string;
}

type AppVariables = {
  adminUser: AdminTokenPayload;
};

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>().basePath('/api');

// Global middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Security headers
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

// --- HELPER FUNCTIONS ---

const DEFAULT_SECRET = 'mashall-plan-secure-jwt-key-2026';

function getJwtSecret(env: Env): string {
  return env.JWT_SECRET || DEFAULT_SECRET;
}

// Generate random ID
function generateId(prefix: string = 'id'): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

// SHA-256 for binary files & strings
async function calculateSha256(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// SHA-1 for Backblaze B2 upload verification
async function calculateSha1(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-1', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- BACKBLAZE B2 HELPERS ---

function getB2Config(env: Env) {
  return {
    keyId: (env.B2_KEY_ID || '').trim(),
    appKey: (env.B2_APP_KEY || '').trim(),
    bucketId: (env.B2_BUCKET_ID || '').trim(),
    bucketName: (env.B2_BUCKET_NAME || '').trim(),
  };
}

function isB2Configured(env: Env): boolean {
  const cfg = getB2Config(env);
  return Boolean(cfg.keyId && cfg.appKey && cfg.bucketId && cfg.bucketName);
}

function encodeB2Path(fileKey: string): string {
  return fileKey.split('/').map(seg => encodeURIComponent(seg)).join('/');
}

async function b2Authorize(env: Env): Promise<{
  apiUrl: string;
  downloadUrl: string;
  authorizationToken: string;
}> {
  const cfg = getB2Config(env);
  const basic = btoa(`${cfg.keyId}:${cfg.appKey}`);
  const res = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
    method: 'GET',
    headers: { Authorization: `Basic ${basic}` },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Backblaze B2 auth gagal (${res.status}): ${errText}`);
  }
  const data = await res.json<any>();
  return {
    apiUrl: data.apiUrl,
    downloadUrl: data.downloadUrl,
    authorizationToken: data.authorizationToken,
  };
}

async function b2UploadFile(
  env: Env,
  fileKey: string,
  buffer: ArrayBuffer,
  contentType: string
): Promise<void> {
  const cfg = getB2Config(env);
  const auth = await b2Authorize(env);
  const urlRes = await fetch(`${auth.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: 'POST',
    headers: {
      Authorization: auth.authorizationToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ bucketId: cfg.bucketId }),
  });
  if (!urlRes.ok) {
    const errText = await urlRes.text().catch(() => '');
    throw new Error(`Gagal meminta upload URL B2 (${urlRes.status}): ${errText}`);
  }
  const uploadInfo = await urlRes.json<any>();
  const sha1 = await calculateSha1(buffer);

  const uploadRes = await fetch(uploadInfo.uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: uploadInfo.authorizationToken,
      'X-Bz-File-Name': encodeB2Path(fileKey),
      'Content-Type': contentType,
      'X-Bz-Content-Sha1': sha1,
    },
    body: buffer,
  });
  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => '');
    throw new Error(`Upload ke Backblaze B2 gagal (${uploadRes.status}): ${errText}`);
  }
}

async function b2DownloadFile(env: Env, fileKey: string): Promise<Response> {
  const cfg = getB2Config(env);
  const auth = await b2Authorize(env);
  const url = `${auth.downloadUrl}/file/${encodeURIComponent(cfg.bucketName)}/${encodeB2Path(fileKey)}`;
  return fetch(url, {
    method: 'GET',
    headers: { Authorization: auth.authorizationToken },
  });
}

async function b2DeleteFileByName(env: Env, fileKey: string): Promise<void> {
  const cfg = getB2Config(env);
  const auth = await b2Authorize(env);
  const listRes = await fetch(`${auth.apiUrl}/b2api/v2/b2_list_file_versions`, {
    method: 'POST',
    headers: {
      Authorization: auth.authorizationToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      bucketId: cfg.bucketId,
      startFileName: fileKey,
      prefix: fileKey,
      maxFileCount: 10,
    }),
  });
  if (!listRes.ok) return;
  const listData = await listRes.json<any>();
  const files = (listData.files || []).filter((f: any) => f.fileName === fileKey);
  for (const f of files) {
    await fetch(`${auth.apiUrl}/b2api/v2/b2_delete_file_version`, {
      method: 'POST',
      headers: {
        Authorization: auth.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName: f.fileName, fileId: f.fileId }),
    });
  }
}

// Password hashing with salt (PBKDF2)
async function hashPassword(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );
  
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    true,
    ['sign']
  );

  const exported = await crypto.subtle.exportKey('raw', derivedKey);
  const hashArray = Array.from(new Uint8Array(exported));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Token helper (HMAC-SHA256 Token)
async function createToken(payload: Record<string, any>, secret: string): Promise<string> {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7); // 7 days
  const body = btoa(JSON.stringify({ ...payload, exp }));
  const data = `${header}.${body}`;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  const signature = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  return `${data}.${signature}`;
}

async function verifyToken(token: string, secret: string): Promise<Record<string, any> | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const data = `${header}.${body}`;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    // Decode signature
    const base64Sig = signature.replace(/-/g, '+').replace(/_/g, '/');
    const sigBytes = Uint8Array.from(atob(base64Sig), c => c.charCodeAt(0));

    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(data));
    if (!valid) return null;

    const payload = JSON.parse(atob(body));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}

// Auth Middleware for Admin Routes
const requireAdmin = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Akses ditolak. Token autentikasi diperlukan.' }, 401);
  }
  const token = authHeader.substring(7);
  const secret = getJwtSecret(c.env);
  const payload = await verifyToken(token, secret);
  if (!payload || (payload.role !== 'superadmin' && payload.role !== 'admin')) {
    return c.json({ error: 'Sesi telah berakhir atau akses admin tidak valid.' }, 401);
  }
  c.set('adminUser', payload);
  await next();
};

// --- AUTH ROUTES ---

// Inisialisasi admin pertama kali jika tabel admins masih kosong
app.post('/auth/init-admin', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const existing = await db.prepare('SELECT COUNT(*) as count FROM admins').first<{ count: number }>();
  if (existing && existing.count > 0) {
    return c.json({ error: 'Admin sudah terkonfigurasi. Silakan login.' }, 400);
  }

  const body = await c.req.json();
  const { username, email, password } = body;

  if (!username || !email || !password || password.length < 8) {
    return c.json({ error: 'Username, email, dan password (min 8 karakter) harus diisi.' }, 400);
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const adminId = generateId('adm');

  await db.prepare(`
    INSERT INTO admins (id, username, email, password_hash, salt, role)
    VALUES (?, ?, ?, ?, ?, 'superadmin')
  `).bind(adminId, username.trim(), email.trim().toLowerCase(), passwordHash, salt).run();

  const token = await createToken({ id: adminId, username, email, role: 'superadmin' }, getJwtSecret(c.env));

  return c.json({
    message: 'Admin berhasil diinisialisasi',
    token,
    user: { id: adminId, username, email, role: 'superadmin' },
  });
});

// Login Admin
app.post('/auth/login', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const body = await c.req.json();
  const { username, password } = body;

  if (!username || !password) {
    return c.json({ error: 'Username dan password harus diisi.' }, 400);
  }

  const admin = await db.prepare(`
    SELECT * FROM admins WHERE username = ? OR email = ?
  `).bind(username.trim(), username.trim().toLowerCase()).first<any>();

  if (!admin) {
    return c.json({ error: 'Username atau password salah.' }, 401);
  }

  const isValid = (await hashPassword(password, admin.salt)) === admin.password_hash;
  if (!isValid) {
    return c.json({ error: 'Username atau password salah.' }, 401);
  }

  // Update last login
  await db.prepare('UPDATE admins SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(admin.id).run();

  const token = await createToken({
    id: admin.id,
    username: admin.username,
    email: admin.email,
    role: admin.role,
  }, getJwtSecret(c.env));

  return c.json({
    token,
    user: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    },
  });
});

// Admin Profile Me
app.get('/auth/me', requireAdmin, async (c) => {
  const user = c.get('adminUser');
  return c.json({ user });
});

// Update Admin Username, Email & Password
app.put('/auth/credentials', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const authAdmin = c.get('adminUser');
  const body = await c.req.json();
  const { current_password, new_username, new_email, new_password } = body;

  if (!current_password) {
    return c.json({ error: 'Kata sandi saat ini wajib diisi untuk verifikasi keamanan.' }, 400);
  }

  const admin = await db.prepare('SELECT * FROM admins WHERE id = ?').bind(authAdmin.id).first<any>();
  if (!admin) {
    return c.json({ error: 'Akun admin tidak ditemukan.' }, 404);
  }

  const isValid = (await hashPassword(current_password, admin.salt)) === admin.password_hash;
  if (!isValid) {
    return c.json({ error: 'Kata sandi saat ini tidak sesuai.' }, 401);
  }

  const updatedUsername = new_username?.trim() ? new_username.trim() : admin.username;
  const updatedEmail = new_email?.trim() ? new_email.trim().toLowerCase() : admin.email;

  if (updatedUsername.length < 3) {
    return c.json({ error: 'Username minimal 3 karakter.' }, 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(updatedEmail)) {
    return c.json({ error: 'Format alamat email tidak valid.' }, 400);
  }

  // Check duplicate username/email across other admins
  const conflict = await db.prepare(`
    SELECT id FROM admins WHERE (username = ? OR email = ?) AND id != ?
  `).bind(updatedUsername, updatedEmail, admin.id).first();
  if (conflict) {
    return c.json({ error: 'Username atau email sudah digunakan oleh akun admin lain.' }, 409);
  }

  let updatedHash = admin.password_hash;
  let updatedSalt = admin.salt;

  if (new_password && new_password.length > 0) {
    if (new_password.length < 8) {
      return c.json({ error: 'Kata sandi baru minimal 8 karakter.' }, 400);
    }
    updatedSalt = generateSalt();
    updatedHash = await hashPassword(new_password, updatedSalt);
  }

  await db.prepare(`
    UPDATE admins
    SET username = ?, email = ?, password_hash = ?, salt = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(updatedUsername, updatedEmail, updatedHash, updatedSalt, admin.id).run();

  try {
    const auditId = generateId('aud');
    await db.prepare(`
      INSERT INTO admin_audit_logs (id, admin_id, action, target_type, target_id, details)
      VALUES (?, ?, 'UPDATE_CREDENTIALS', 'admin', ?, ?)
    `).bind(
      auditId,
      admin.id,
      admin.id,
      JSON.stringify({ username_changed: updatedUsername !== admin.username, password_changed: Boolean(new_password) })
    ).run();
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }

  const token = await createToken({
    id: admin.id,
    username: updatedUsername,
    email: updatedEmail,
    role: admin.role,
  }, getJwtSecret(c.env));

  return c.json({
    message: 'Username dan/atau kata sandi admin berhasil diperbarui.',
    token,
    user: {
      id: admin.id,
      username: updatedUsername,
      email: updatedEmail,
      role: admin.role,
    },
  });
});

// --- APPLICATIONS ROUTES ---

// List Applications (Public & Filtered)
app.get('/apps', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const {
    category,
    platform,
    business_type,
    business_classification,
    organization_type,
    special_need,
    accounting_method,
    status,
    search,
  } = c.req.query();

  let query = `
    SELECT a.*, 
           c.name as category_name, c.slug as category_slug,
           p.name as platform_name, p.slug as platform_slug,
           (SELECT COUNT(*) FROM app_downloaders WHERE app_slug = a.slug) as download_count
    FROM applications a
    LEFT JOIN application_categories c ON a.category_id = c.id
    LEFT JOIN application_platforms p ON a.platform_id = p.id
    WHERE 1=1
  `;
  const params: any[] = [];

  // Filter public vs admin ('all' returns published + draft for admin)
  if (status === 'all') {
    // No status restriction
  } else if (status) {
    query += ' AND a.status = ?';
    params.push(status);
  } else {
    query += " AND a.status = 'published'";
  }

  if (category) {
    query += ' AND (c.slug = ? OR a.category_id = ?)';
    params.push(category, category);
  }

  if (platform) {
    query += ' AND (p.slug = ? OR a.platform_id = ?)';
    params.push(platform, platform);
  }

  if (business_type) {
    query += ' AND a.business_type = ?';
    params.push(business_type);
  }

  if (business_classification) {
    query += ' AND a.business_classification = ?';
    params.push(business_classification);
  }

  if (organization_type) {
    query += ' AND a.organization_type = ?';
    params.push(organization_type);
  }

  if (special_need) {
    query += ' AND a.special_need = ?';
    params.push(special_need);
  }

  if (accounting_method && accounting_method !== 'both') {
    query += " AND (a.accounting_method IS NULL OR a.accounting_method = '' OR a.accounting_method = 'both' OR a.accounting_method = ?)";
    params.push(accounting_method);
  }

  if (search) {
    query += ' AND (a.name LIKE ? OR a.short_description LIKE ? OR a.name_en LIKE ? OR a.short_description_en LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY a.featured DESC, a.sort_order ASC, a.created_at DESC';

  const apps = await db.prepare(query).bind(...params).all<any>();

  // Attach latest version to each app
  const appList = await Promise.all((apps.results || []).map(async (app) => {
    const latestVersion = await db.prepare(`
      SELECT * FROM application_versions
      WHERE application_id = ? AND is_latest = 1 AND is_active = 1
      ORDER BY created_at DESC LIMIT 1
    `).bind(app.id).first<any>();

    return {
      ...app,
      latest_version: latestVersion || null,
    };
  }));

  return c.json({ applications: appList });
});

// Single App Detail by Slug
app.get('/apps/:slug', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const slug = c.req.param('slug');

  const app = await db.prepare(`
    SELECT a.*, 
           c.name as category_name, c.slug as category_slug,
           p.name as platform_name, p.slug as platform_slug,
           (SELECT COUNT(*) FROM app_downloaders WHERE app_slug = a.slug) as download_count
    FROM applications a
    LEFT JOIN application_categories c ON a.category_id = c.id
    LEFT JOIN application_platforms p ON a.platform_id = p.id
    WHERE a.slug = ? OR a.id = ?
  `).bind(slug, slug).first<any>();

  if (!app) {
    return c.json({ error: 'Aplikasi tidak ditemukan' }, 404);
  }

  const versions = await db.prepare(`
    SELECT * FROM application_versions
    WHERE application_id = ?
    ORDER BY is_latest DESC, created_at DESC
  `).bind(app.id).all<any>();

  const latestVersion = (versions.results || []).find((v: any) => v.is_latest === 1) || (versions.results || [])[0] || null;

  return c.json({
    application: {
      ...app,
      latest_version: latestVersion,
      versions: versions.results || [],
    },
  });
});

// Create Application (Admin)
app.post('/apps', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const body = await c.req.json();
  const {
    name,
    slug,
    short_description,
    full_description,
    name_en,
    short_description_en,
    full_description_en,
    icon_url,
    category_id,
    business_type,
    business_classification,
    organization_type,
    special_need,
    accounting_method = 'cash_basis',
    platform_id,
    is_offline = 1,
    is_online = 0,
    system_requirements,
    status = 'draft',
    featured = 0,
    sort_order = 0,
  } = body;

  if (!name || !slug || !short_description || !category_id || !platform_id) {
    return c.json({ error: 'Nama, slug, deskripsi singkat, kategori, dan platform harus diisi.' }, 400);
  }

  // Check unique slug
  const existing = await db.prepare('SELECT id FROM applications WHERE slug = ?').bind(slug).first();
  if (existing) {
    return c.json({ error: 'Slug sudah digunakan oleh aplikasi lain.' }, 400);
  }

  const appId = generateId('app');

  await db.prepare(`
    INSERT INTO applications (
      id, name, slug, short_description, full_description,
      name_en, short_description_en, full_description_en, icon_url,
      category_id, business_type, business_classification, organization_type,
      special_need, accounting_method,
      platform_id, is_offline, is_online, system_requirements, status, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    appId, name, slug, short_description, full_description || short_description,
    name_en || null, short_description_en || null, full_description_en || null, icon_url || null,
    category_id, business_type || null, business_classification || null, organization_type || null,
    special_need || null, accounting_method || 'cash_basis',
    platform_id, is_offline ? 1 : 0, is_online ? 1 : 0, system_requirements || 'Android 7.0+ atau browser modern',
    status, featured ? 1 : 0, sort_order || 0
  ).run();

  return c.json({ message: 'Aplikasi berhasil dibuat', id: appId });
});

// Update Application (Admin)
app.put('/apps/:id', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const id = c.req.param('id');
  const body = await c.req.json();

  const {
    name,
    slug,
    short_description,
    full_description,
    name_en,
    short_description_en,
    full_description_en,
    icon_url,
    category_id,
    business_type,
    business_classification,
    organization_type,
    special_need,
    accounting_method,
    platform_id,
    is_offline,
    is_online,
    system_requirements,
    status,
    featured,
    sort_order,
  } = body;

  // Validate slug conflict
  if (slug) {
    const existing = await db.prepare('SELECT id FROM applications WHERE slug = ? AND id != ?').bind(slug, id).first();
    if (existing) {
      return c.json({ error: 'Slug sudah digunakan oleh aplikasi lain.' }, 400);
    }
  }

  await db.prepare(`
    UPDATE applications SET
      name = COALESCE(?, name),
      slug = COALESCE(?, slug),
      short_description = COALESCE(?, short_description),
      full_description = COALESCE(?, full_description),
      name_en = COALESCE(?, name_en),
      short_description_en = COALESCE(?, short_description_en),
      full_description_en = COALESCE(?, full_description_en),
      icon_url = COALESCE(?, icon_url),
      category_id = COALESCE(?, category_id),
      business_type = ?,
      business_classification = ?,
      organization_type = ?,
      special_need = ?,
      accounting_method = COALESCE(?, accounting_method),
      platform_id = COALESCE(?, platform_id),
      is_offline = COALESCE(?, is_offline),
      is_online = COALESCE(?, is_online),
      system_requirements = COALESCE(?, system_requirements),
      status = COALESCE(?, status),
      featured = COALESCE(?, featured),
      sort_order = COALESCE(?, sort_order),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    name ?? null,
    slug ?? null,
    short_description ?? null,
    full_description ?? null,
    name_en ?? null,
    short_description_en ?? null,
    full_description_en ?? null,
    icon_url ?? null,
    category_id ?? null,
    business_type || null,
    business_classification || null,
    organization_type || null,
    special_need || null,
    accounting_method ?? null,
    platform_id ?? null,
    is_offline ?? null,
    is_online ?? null,
    system_requirements ?? null,
    status ?? null,
    featured ?? null,
    sort_order ?? null,
    id
  ).run();

  return c.json({ message: 'Aplikasi berhasil diperbarui' });
});

// Delete Application (Admin)
app.delete('/apps/:id', requireAdmin, async (c) => {
  const db = c.env.DB;
  const bucket = c.env.APK_BUCKET;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const id = c.req.param('id');

  // Find all file keys to clean from R2 or Backblaze B2
  const versions = await db.prepare('SELECT file_key FROM application_versions WHERE application_id = ?').bind(id).all<any>();
  if (versions.results) {
    for (const v of versions.results) {
      if (v.file_key && v.file_key !== 'web') {
        if (bucket) {
          try {
            await bucket.delete(v.file_key);
          } catch (e) {
            console.error('Failed to delete file from R2:', v.file_key, e);
          }
        } else if (isB2Configured(c.env)) {
          try {
            await b2DeleteFileByName(c.env, v.file_key);
          } catch (e) {
            console.error('Failed to delete file from Backblaze B2:', v.file_key, e);
          }
        }
      }
    }
  }

  await db.prepare('DELETE FROM applications WHERE id = ?').bind(id).run();

  return c.json({ message: 'Aplikasi dan seluruh versi berhasil dihapus' });
});

// --- APK UPLOAD & VERSION MANAGEMENT ---

// Upload APK OR Add Website Link Version (Admin)
app.post('/apps/:id/versions', requireAdmin, async (c) => {
  const db = c.env.DB;
  const bucket = c.env.APK_BUCKET;
  if (!db) {
    return c.json({ error: 'D1 Database tidak terhubung' }, 500);
  }

  const appId = c.req.param('id');
  const app = await db.prepare('SELECT id, slug, name FROM applications WHERE id = ?').bind(appId).first<any>();
  if (!app) {
    return c.json({ error: 'Aplikasi tidak ditemukan' }, 404);
  }

  const contentType = c.req.header('content-type') || '';

  // Branch A: Website URL Link (JSON)
  if (contentType.includes('application/json')) {
    const body = await c.req.json();
    const externalUrl = (body.external_url as string)?.trim();
    const versionNumber = (body.version_number as string)?.trim() || '1.0.0';
    const releaseNotes = (body.release_notes as string)?.trim() || 'Tautan aplikasi web.';
    const isLatest = body.is_latest === true || body.is_latest === 'true' || body.is_latest === 1 || body.is_latest === '1';

    if (!externalUrl || (!externalUrl.startsWith('http://') && !externalUrl.startsWith('https://'))) {
      return c.json({ error: 'URL website harus valid dan diawali dengan http:// atau https://' }, 400);
    }

    if (isLatest) {
      await db.prepare('UPDATE application_versions SET is_latest = 0 WHERE application_id = ?').bind(appId).run();
    }

    const versionId = generateId('ver');
    await db.prepare(`
      INSERT INTO application_versions (
        id, application_id, version_number, file_name, file_key,
        file_size, sha256_hash, download_url, release_notes, is_latest, is_active
      ) VALUES (?, ?, ?, 'web-access', 'web', 0, '', ?, ?, ?, 1)
    `).bind(
      versionId, appId, versionNumber, externalUrl, releaseNotes, isLatest ? 1 : 0
    ).run();

    return c.json({
      message: 'Link website aplikasi berhasil disimpan ke database.',
      version: {
        id: versionId,
        application_id: appId,
        version_number: versionNumber,
        file_name: 'web-access',
        file_key: 'web',
        file_size: 0,
        sha256_hash: '',
        download_url: externalUrl,
        release_notes: releaseNotes,
        is_latest: isLatest ? 1 : 0,
        is_active: 1,
        created_at: new Date().toISOString(),
      },
    });
  }

  // Branch B: File Upload (.apk / .zip / .exe) to R2 or Backblaze B2
  const useB2 = !bucket && isB2Configured(c.env);
  if (!bucket && !useB2) {
    return c.json({ error: 'Penyimpanan file (R2 / Backblaze B2) belum terhubung.' }, 500);
  }

  // Parse multipart form
  const body = await c.req.parseBody();
  const file = body['file'];
  const versionNumber = (body['version_number'] as string)?.trim();
  const releaseNotes = (body['release_notes'] as string)?.trim() || 'Pembaruan rilis awal.';
  const isLatest = body['is_latest'] === 'true' || body['is_latest'] === '1';

  if (!file || !(file instanceof File)) {
    return c.json({ error: 'File APK tidak ditemukan dalam request.' }, 400);
  }

  if (!versionNumber) {
    return c.json({ error: 'Nomor versi (misal 1.0.0) harus diisi.' }, 400);
  }

  // Max upload size validation
  const maxMb = parseInt(c.env.MAX_UPLOAD_SIZE_MB || '50', 10);
  if (file.size > maxMb * 1024 * 1024) {
    return c.json({ error: `Ukuran file melebihi batas konfigurasi ${maxMb} MB.` }, 400);
  }

  // Validate filename and extension
  const originalName = file.name || 'app-release.apk';
  const ext = originalName.split('.').pop()?.toLowerCase();
  if (ext !== 'apk' && ext !== 'zip' && ext !== 'exe') {
    return c.json({ error: 'Format file tidak didukung. Harap unggah file dengan ekstensi .apk, .zip, atau .exe.' }, 400);
  }

  // Read array buffer for checksum & magic bytes verification
  const arrayBuffer = await file.arrayBuffer();

  // Validate ZIP / APK magic bytes (PK\x03\x04 = 0x50 0x4B 0x03 0x04)
  if (ext === 'apk' || ext === 'zip') {
    const bytes = new Uint8Array(arrayBuffer.slice(0, 4));
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4B || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
      return c.json({ error: 'File APK korup atau bukan merupakan arsip paket Android yang valid.' }, 400);
    }
  }

  // Calculate SHA-256 Checksum
  const sha256 = await calculateSha256(arrayBuffer);

  // Generate unique R2 key
  const versionId = generateId('ver');
  const safeFileName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fileKey = `apks/${app.slug}/${versionId}_${safeFileName}`;

  const contentTypeHeader = ext === 'apk' ? 'application/vnd.android.package-archive' : 'application/octet-stream';

  // Upload to R2 Bucket or Backblaze B2 Private Bucket
  if (bucket) {
    await bucket.put(fileKey, arrayBuffer, {
      httpMetadata: {
        contentType: contentTypeHeader,
        contentDisposition: `attachment; filename="${safeFileName}"`,
      },
      customMetadata: {
        sha256: sha256,
        version: versionNumber,
        appId: appId,
      },
    });
  } else {
    try {
      await b2UploadFile(c.env, fileKey, arrayBuffer, contentTypeHeader);
    } catch (err: any) {
      return c.json({ error: err?.message || 'Gagal mengunggah file ke Backblaze B2.' }, 502);
    }
  }

  // If marked as latest, unmark other versions for this app
  if (isLatest) {
    await db.prepare('UPDATE application_versions SET is_latest = 0 WHERE application_id = ?').bind(appId).run();
  }

  // Download URL path served by Cloudflare Worker
  const downloadUrl = `/api/download/${app.slug}/${versionId}`;

  // Store metadata in Cloudflare D1
  await db.prepare(`
    INSERT INTO application_versions (
      id, application_id, version_number, file_name, file_key,
      file_size, sha256_hash, download_url, release_notes, is_latest, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).bind(
    versionId, appId, versionNumber, safeFileName, fileKey,
    file.size, sha256, downloadUrl, releaseNotes, isLatest ? 1 : 0
  ).run();

  return c.json({
    message: bucket
      ? 'File APK berhasil diunggah ke Cloudflare R2 dan metadata tersimpan di D1.'
      : 'File APK berhasil diunggah ke Backblaze B2 dan metadata tersimpan di D1.',
    version: {
      id: versionId,
      version_number: versionNumber,
      file_name: safeFileName,
      file_size: file.size,
      sha256_hash: sha256,
      download_url: downloadUrl,
      is_latest: isLatest,
    },
  });
});

// Update Version Status (Admin)
app.put('/apps/:id/versions/:versionId', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const { id: appId, versionId } = c.req.param();
  const body = await c.req.json();
  const { is_latest, is_active, release_notes } = body;

  if (is_latest === 1 || is_latest === true) {
    await db.prepare('UPDATE application_versions SET is_latest = 0 WHERE application_id = ?').bind(appId).run();
  }

  await db.prepare(`
    UPDATE application_versions SET
      is_latest = COALESCE(?, is_latest),
      is_active = COALESCE(?, is_active),
      release_notes = COALESCE(?, release_notes)
    WHERE id = ? AND application_id = ?
  `).bind(
    is_latest !== undefined ? (is_latest ? 1 : 0) : null,
    is_active !== undefined ? (is_active ? 1 : 0) : null,
    release_notes || null,
    versionId, appId
  ).run();

  return c.json({ message: 'Status versi berhasil diperbarui' });
});

// Delete Version (Admin)
app.delete('/apps/:id/versions/:versionId', requireAdmin, async (c) => {
  const db = c.env.DB;
  const bucket = c.env.APK_BUCKET;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const { id: appId, versionId } = c.req.param();

  const version = await db.prepare('SELECT file_key FROM application_versions WHERE id = ? AND application_id = ?')
    .bind(versionId, appId).first<any>();

  if (!version) {
    return c.json({ error: 'Versi tidak ditemukan' }, 404);
  }

  if (version.file_key && version.file_key !== 'web') {
    if (bucket) {
      try {
        await bucket.delete(version.file_key);
      } catch (e) {
        console.error('Failed to delete file from R2:', e);
      }
    } else if (isB2Configured(c.env)) {
      try {
        await b2DeleteFileByName(c.env, version.file_key);
      } catch (e) {
        console.error('Failed to delete file from Backblaze B2:', e);
      }
    }
  }

  await db.prepare('DELETE FROM application_versions WHERE id = ?').bind(versionId).run();

  return c.json({ message: 'Versi dan file berhasil dihapus secara permanen' });
});

// --- DOWNLOAD DELIVERY & LOGGING ---

// Stream file from Cloudflare R2 or Backblaze B2
app.get('/download/:slug/:versionId', async (c) => {
  const db = c.env.DB;
  const bucket = c.env.APK_BUCKET;
  const useB2 = !bucket && isB2Configured(c.env);
  if (!db || (!bucket && !useB2)) {
    return c.text('Penyimpanan file belum terhubung.', 500);
  }

  const { slug, versionId } = c.req.param();

  const app = await db.prepare('SELECT id, name FROM applications WHERE slug = ?').bind(slug).first<any>();
  if (!app) {
    return c.text('Aplikasi tidak ditemukan.', 404);
  }

  const version = await db.prepare(`
    SELECT * FROM application_versions WHERE id = ? AND application_id = ? AND is_active = 1
  `).bind(versionId, app.id).first<any>();

  if (!version) {
    return c.text('Versi aplikasi tidak ditemukan atau telah dinonaktifkan.', 404);
  }

  // Record download log
  const recordDownload = async () => {
    try {
      const ip = c.req.header('CF-Connecting-IP') || '127.0.0.1';
      const ua = c.req.header('User-Agent') || 'Unknown';
      const logId = generateId('dl');
      await db.prepare(`
        INSERT INTO download_logs (id, application_id, version_id, ip_hash, user_agent)
        VALUES (?, ?, ?, ?, ?)
      `).bind(logId, app.id, version.id, ip, ua).run();
    } catch (err) {
      console.error('Failed to log download:', err);
    }
  };

  if (bucket) {
    const object = await bucket.get(version.file_key);
    if (!object) {
      return c.text('File fisik tidak ditemukan di penyimpanan.', 404);
    }
    await recordDownload();

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Content-Disposition', `attachment; filename="${version.file_name}"`);
    headers.set('Content-Type', 'application/vnd.android.package-archive');
    if (version.sha256_hash) headers.set('X-File-SHA256', version.sha256_hash);

    return new Response(object.body as any, { headers });
  }

  // Stream from Backblaze B2 Private Bucket
  const b2Res = await b2DownloadFile(c.env, version.file_key);
  if (!b2Res.ok) {
    return c.text('File fisik tidak ditemukan di Backblaze B2.', b2Res.status === 404 ? 404 : 502);
  }
  await recordDownload();

  const headers = new Headers();
  const contentLength = b2Res.headers.get('content-length');
  if (contentLength) headers.set('Content-Length', contentLength);
  headers.set('Content-Disposition', `attachment; filename="${version.file_name}"`);
  headers.set(
    'Content-Type',
    version.file_name?.endsWith('.apk') ? 'application/vnd.android.package-archive' : 'application/octet-stream'
  );
  if (version.sha256_hash) headers.set('X-File-SHA256', version.sha256_hash);

  return new Response(b2Res.body, { headers });
});

// --- CONTACT & MESSAGES ---

// Submit Contact Message (Public)
app.post('/contact', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const body = await c.req.json();
  const { name, email, subject, message } = body;

  if (!name || !email || !subject || !message) {
    return c.json({ error: 'Semua bidang wajib diisi.' }, 400);
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return c.json({ error: 'Format alamat email tidak valid.' }, 400);
  }

  const msgId = generateId('msg');
  await db.prepare(`
    INSERT INTO contact_messages (id, name, email, subject, message)
    VALUES (?, ?, ?, ?, ?)
  `).bind(msgId, name.trim(), email.trim(), subject.trim(), message.trim()).run();

  return c.json({ message: 'Pesan Anda telah berhasil dikirim. Tim Kasara akan segera menghubungi Anda.' });
});

// List Messages (Admin)
app.get('/contact', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const messages = await db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  return c.json({ messages: messages.results || [] });
});

// Update Message Status (Admin)
app.put('/contact/:id/status', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const id = c.req.param('id');
  const { status } = await c.req.json();

  await db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').bind(status, id).run();
  return c.json({ message: 'Status pesan berhasil diubah' });
});

// --- SITE SETTINGS & DASHBOARD STATS ---

// Get Site Settings
app.get('/settings', async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ settings: {} });

  const rows = await db.prepare('SELECT key, value FROM site_settings').all<any>();
  const settings: Record<string, string> = {};
  for (const r of rows.results || []) {
    settings[r.key] = r.value;
  }
  return c.json({ settings });
});

// Update Site Settings (Admin)
app.put('/settings', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const body = await c.req.json();
  for (const [key, val] of Object.entries(body)) {
    await db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `).bind(key, String(val)).run();
  }

  return c.json({ message: 'Pengaturan berhasil diperbarui' });
});

// Admin Dashboard Analytics
app.get('/admin/stats', requireAdmin, async (c) => {
  const db = c.env.DB;
  if (!db) return c.json({ error: 'Database binding tidak tersedia' }, 500);

  const appsCount = await db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft
    FROM applications
  `).first<any>();

  const versionsCount = await db.prepare(`
    SELECT COUNT(*) as total_versions, COALESCE(SUM(file_size), 0) as total_bytes
    FROM application_versions
  `).first<any>();

  const downloadsCount = await db.prepare('SELECT COUNT(*) as total FROM app_downloaders').first<any>();
  const unreadCount = await db.prepare("SELECT COUNT(*) as total FROM contact_messages WHERE status = 'unread'").first<any>();

  return c.json({
    stats: {
      totalApps: appsCount?.total || 0,
      publishedApps: appsCount?.published || 0,
      draftApps: appsCount?.draft || 0,
      totalVersions: versionsCount?.total_versions || 0,
      totalStorageBytes: versionsCount?.total_bytes || 0,
      totalDownloads: downloadsCount?.total || 0,
      unreadMessages: unreadCount?.total || 0,
    },
  });
});

// ============================================================================
// APP DOWNLOADERS (DATA PENGUNDUH APK)
// ============================================================================
app.post('/downloaders', async (c) => {
  const db = c.env.DB;
  const body = await c.req.json().catch(() => ({}));

  const fullName = String(body.full_name || '').trim();
  const whatsapp = String(body.whatsapp || '').trim();
  const city = String(body.city || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const appSlug = String(body.app_slug || '').trim();
  const appName = String(body.app_name || '').trim();
  const versionNumber = String(body.version_number || '').trim();

  if (!fullName || !whatsapp || !city || !email || !appSlug) {
    return c.json({ error: 'Nama, Nomor WA, Kota, dan Gmail wajib diisi.' }, 400);
  }

  const id = `dl_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  const downloadedAt = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO app_downloaders (id, full_name, whatsapp, city, email, app_slug, app_name, version_number, downloaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, fullName, whatsapp, city, email, appSlug, appName || appSlug, versionNumber, downloadedAt)
    .run();

  return c.json(
    {
      downloader: {
        id,
        full_name: fullName,
        whatsapp,
        city,
        email,
        app_slug: appSlug,
        app_name: appName || appSlug,
        version_number: versionNumber,
        downloaded_at: downloadedAt,
      },
    },
    201
  );
});

app.get('/admin/downloaders', requireAdmin, async (c) => {
  const db = c.env.DB;
  const { results } = await db
    .prepare(
      `SELECT id, full_name, whatsapp, city, email, app_slug, app_name, version_number, downloaded_at
       FROM app_downloaders
       ORDER BY downloaded_at DESC`
    )
    .all();

  return c.json({ downloaders: results || [] });
});

app.delete('/admin/downloaders/:id', requireAdmin, async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');
  await db.prepare('DELETE FROM app_downloaders WHERE id = ?').bind(id).run();
  return c.json({ success: true });
});

export const onRequest = handle(app);
