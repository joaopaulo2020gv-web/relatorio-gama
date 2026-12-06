const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'gama-secret-key-super-safe';

// Listar todas as empresas clientes
exports.listCompanies = (req, res) => {
  db.all(
    `SELECT c.*, 
     pl.name as promo_link_name,
     pl.slug as promo_link_slug,
     pl.source as promo_link_source,
     (SELECT name FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_name,
     (SELECT username FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_username,
     (SELECT email FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_email,
     (SELECT COUNT(*) FROM users WHERE company_id = c.id AND role = 'pilot') as pilot_count,
     (SELECT COUNT(*) FROM reports WHERE company_id = c.id) as report_count
     FROM companies c 
     LEFT JOIN promo_links pl ON c.promo_link_id = pl.id
     ORDER BY c.created_at DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao listar empresas.' });
      }
      return res.json({ companies: rows });
    }
  );
};

// Criar nova empresa + usuário administrador inicial dessa empresa
exports.createCompany = async (req, res) => {
  const { 
    name, 
    cnpj, 
    phone,
    referral_code,
    checkout_link,
    plan_name, 
    plan_expires_at, 
    admin_name, 
    admin_username, 
    admin_password,
    admin_email
  } = req.body;

  if (!name || !admin_name || !admin_username || !admin_password) {
    return res.status(400).json({ error: 'Nome da empresa, nome do admin, usuário e senha são obrigatórios.' });
  }

  // Obter um cliente do pool do PostgreSQL para executar a transação com segurança
  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Inserir Empresa
    const companyRes = await client.query(
      `INSERT INTO companies (name, cnpj, phone, referral_code, checkout_link, plan_name, plan_status, plan_expires_at) 
       VALUES ($1, $2, $3, $4, $5, $6, 'active', $7) RETURNING id`,
      [name, cnpj || '', phone || '', referral_code || '', checkout_link || '', plan_name || 'Básico', plan_expires_at || '']
    );

    const companyId = companyRes.rows[0].id;

    // 2. Hash da senha do administrador
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(admin_password, salt);

    // 3. Inserir Usuário Administrador
    await client.query(
      `INSERT INTO users (username, password, role, company_id, name, email) 
       VALUES ($1, $2, 'admin', $3, $4, $5)`,
      [admin_username, hashedPassword, companyId, admin_name, admin_email ? admin_email.trim().toLowerCase() : '']
    );

    await client.query("COMMIT");

    return res.status(201).json({ 
      message: 'Empresa e administrador cadastrados com sucesso!',
      company_id: companyId
    });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error('Erro na transação de criar empresa:', err);
    // Verificar se o erro foi de usuário já existente no PostgreSQL
    if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('users_username_key')) {
      return res.status(400).json({ error: 'O nome de usuário do administrador já está em uso.' });
    }
    return res.status(500).json({ error: 'Erro ao cadastrar empresa e administrador.' });
  } finally {
    client.release();
  }
};

// Atualizar plano e status da empresa, incluindo os dados de seu administrador principal
exports.updateCompany = async (req, res) => {
  const { id } = req.params;
  const { 
    name, 
    cnpj, 
    phone,
    referral_code,
    checkout_link,
    plan_name, 
    plan_status, 
    plan_expires_at,
    admin_name,
    admin_username,
    admin_password,
    admin_email
  } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'O nome da empresa é obrigatório.' });
  }

  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Atualizar dados da empresa
    await client.query(
      `UPDATE companies 
       SET name = $1, cnpj = $2, plan_name = $3, plan_status = $4, plan_expires_at = $5,
           phone = $6, referral_code = $7, checkout_link = $8
       WHERE id = $9`,
      [name, cnpj || '', plan_name || 'Básico', plan_status || 'active', plan_expires_at || '', phone || '', referral_code || '', checkout_link || '', id]
    );

    // 2. Se as informações do administrador principal foram enviadas, atualizamos também
    if (admin_name || admin_username) {
      // Buscar o ID do usuário administrador principal dessa empresa
      const adminRes = await client.query(
        `SELECT id FROM users WHERE company_id = $1 AND role = 'admin' LIMIT 1`,
        [id]
      );

      if (adminRes.rows.length > 0) {
        const adminUserId = adminRes.rows[0].id;

        if (admin_password && admin_password.trim() !== '') {
          // Atualiza incluindo a nova senha
          const salt = bcrypt.genSaltSync(10);
          const hashedPassword = bcrypt.hashSync(admin_password, salt);
          await client.query(
            `UPDATE users 
             SET name = $1, username = $2, password = $3, email = $4 
             WHERE id = $5`,
            [admin_name, admin_username, hashedPassword, admin_email ? admin_email.trim().toLowerCase() : '', adminUserId]
          );
        } else {
          // Atualiza sem mexer na senha
          await client.query(
            `UPDATE users 
             SET name = $1, username = $2, email = $3 
             WHERE id = $4`,
            [admin_name, admin_username, admin_email ? admin_email.trim().toLowerCase() : '', adminUserId]
          );
        }
      } else {
        // Caso não exista administrador cadastrado (cenário atípico), criamos um novo
        if (admin_name && admin_username && admin_password) {
          const salt = bcrypt.genSaltSync(10);
          const hashedPassword = bcrypt.hashSync(admin_password, salt);
          await client.query(
            `INSERT INTO users (username, password, role, company_id, name, email) 
             VALUES ($1, $2, 'admin', $3, $4, $5)`,
            [admin_username, hashedPassword, id, admin_name, admin_email ? admin_email.trim().toLowerCase() : '']
          );
        }
      }
    }

    await client.query("COMMIT");
    return res.json({ message: 'Empresa e administrador atualizados com sucesso!' });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error('Erro na transação de atualizar empresa:', err);
    
    // Tratar violação de chave única de nome de usuário do admin
    if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('users_username_key')) {
      return res.status(400).json({ error: 'O nome de usuário do administrador já está em uso.' });
    }
    return res.status(500).json({ error: 'Erro ao atualizar empresa e administrador.' });
  } finally {
    client.release();
  }
};

// Excluir empresa (em cascata)
exports.deleteCompany = (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM companies WHERE id = ?`, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao excluir empresa.' });
    }
    return res.json({ message: 'Empresa excluída com sucesso!' });
  });
};

// Acessar painel como administrador da empresa cliente (Impersonate)
exports.impersonateCompany = (req, res) => {
  const { companyId } = req.params;

  db.get(
    `SELECT u.*, c.name as company_name, c.cnpj, c.logo_url 
     FROM users u
     JOIN companies c ON u.company_id = c.id
     WHERE u.company_id = ? AND u.role = 'admin'
     LIMIT 1`,
    [companyId],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao buscar dados do administrador da empresa.' });
      }
      if (!user) {
        return res.status(404).json({ error: 'Nenhum administrador encontrado para esta empresa.' });
      }

      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          role: user.role, 
          company_id: user.company_id,
          name: user.name,
          company_name: user.company_name,
          cnpj: user.cnpj,
          impersonated: true 
        },
        JWT_SECRET,
        { expiresIn: '1d' }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          company_id: user.company_id,
          name: user.name,
          company_name: user.company_name,
          cnpj: user.cnpj,
          logo_url: user.logo_url,
          impersonated: true
        }
      });
    }
  );
};

// Estatísticas globais do sistema
exports.getSystemStats = (req, res) => {
  db.get(
    `SELECT 
      (SELECT COUNT(*) FROM companies) as total_companies,
      (SELECT COUNT(*) FROM companies WHERE plan_status = 'active') as active_companies,
      (SELECT COUNT(*) FROM users WHERE role = 'pilot') as total_pilots,
      (SELECT COUNT(*) FROM reports) as total_reports`,
    [],
    (err, stats) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao obter estatísticas.' });
      }
      return res.json({ stats });
    }
  );
};

// ==========================================
// MÉTODOS DE GERENCIAMENTO DE PLANOS
// ==========================================

// Listar todos os planos
exports.listPlans = (req, res) => {
  db.all(
    `SELECT * FROM plans ORDER BY id ASC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao listar planos.' });
      }
      return res.json({ plans: rows });
    }
  );
};

// Criar um novo plano
exports.createPlan = (req, res) => {
  const { name, description, max_devices, max_pilots, checkout_link } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'O nome do plano é obrigatório.' });
  }

  const limitDevices = parseInt(max_devices, 10) || 1;
  const limitPilots = max_pilots !== undefined && max_pilots !== null && !isNaN(parseInt(max_pilots, 10))
    ? parseInt(max_pilots, 10)
    : 999;

  db.run(
    `INSERT INTO plans (name, description, max_devices, max_pilots, checkout_link) VALUES (?, ?, ?, ?, ?)`,
    [name, description || '', limitDevices, limitPilots, checkout_link || ''],
    function (err) {
      if (err) {
        if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('plans_name_key')) {
          return res.status(400).json({ error: 'Já existe um plano com este nome.' });
        }
        return res.status(500).json({ error: 'Erro ao criar plano.' });
      }
      return res.status(201).json({ message: 'Plano criado com sucesso!', plan_id: this.lastID });
    }
  );
};

// Editar um plano existente
exports.updatePlan = async (req, res) => {
  const { id } = req.params;
  const { name, description, max_devices, max_pilots, checkout_link } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'O nome do plano é obrigatório.' });
  }

  const limitDevices = parseInt(max_devices, 10) || 1;
  const limitPilots = max_pilots !== undefined && max_pilots !== null && !isNaN(parseInt(max_pilots, 10))
    ? parseInt(max_pilots, 10)
    : 999;

  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");

    // Buscar o nome antigo do plano
    const planRes = await client.query(`SELECT name FROM plans WHERE id = $1`, [id]);
    if (planRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: 'Plano não encontrado.' });
    }
    const oldName = planRes.rows[0].name;

    // Atualizar a tabela de planos
    await client.query(
      `UPDATE plans SET name = $1, description = $2, max_devices = $3, max_pilots = $4, checkout_link = $5 WHERE id = $6`,
      [name, description || '', limitDevices, limitPilots, checkout_link || '', id]
    );

    // Se o nome mudou, atualizar a tabela de empresas que usavam este plano
    if (oldName !== name) {
      await client.query(
        `UPDATE companies SET plan_name = $1 WHERE plan_name = $2`,
        [name, oldName]
      );
    }

    await client.query("COMMIT");
    return res.json({ message: 'Plano atualizado com sucesso!' });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error('Erro ao atualizar plano:', err);
    if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('plans_name_key')) {
      return res.status(400).json({ error: 'Já existe um plano com este nome.' });
    }
    return res.status(500).json({ error: 'Erro ao atualizar plano.' });
  } finally {
    client.release();
  }
};

// Excluir um plano
exports.deletePlan = async (req, res) => {
  const { id } = req.params;

  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");

    // Buscar o plano
    const planRes = await client.query(`SELECT name FROM plans WHERE id = $1`, [id]);
    if (planRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: 'Plano não encontrado.' });
    }
    const planName = planRes.rows[0].name;

    // Verificar se existem empresas usando este plano
    const companyRes = await client.query(`SELECT COUNT(*) as count FROM companies WHERE plan_name = $1`, [planName]);
    const count = parseInt(companyRes.rows[0].count, 10);
    if (count > 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ 
        error: `Não é possível excluir o plano pois há ${count} empresa(s) vinculada(s) a ele.` 
      });
    }

    // Excluir o plano
    await client.query(`DELETE FROM plans WHERE id = $1`, [id]);

    await client.query("COMMIT");
    return res.json({ message: 'Plano excluído com sucesso!' });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error('Erro ao excluir plano:', err);
    return res.status(500).json({ error: 'Erro ao excluir plano.' });
  } finally {
    client.release();
  }
};

// Atualizar usuário e senha do próprio SuperAdmin
exports.updateSuperAdminProfile = (req, res) => {
  const { id } = req.user;
  const { username, password, name } = req.body;

  if (!username || !name) {
    return res.status(400).json({ error: 'Usuário e Nome são obrigatórios.' });
  }

  if (password && password.trim() !== '') {
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    db.run(
      `UPDATE users SET username = ?, password = ?, name = ? WHERE id = ? AND role = 'superadmin'`,
      [username, hashedPassword, name, id],
      function(err) {
        if (err) {
          if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('users_username_key')) {
            return res.status(400).json({ error: 'O nome de usuário já está em uso.' });
          }
          return res.status(500).json({ error: 'Erro ao atualizar credenciais do SuperAdmin.' });
        }
        return res.json({ message: 'Credenciais do SuperAdmin atualizadas com sucesso!' });
      }
    );
  } else {
    db.run(
      `UPDATE users SET username = ?, name = ? WHERE id = ? AND role = 'superadmin'`,
      [username, name, id],
      function(err) {
        if (err) {
          if (err.message.includes('unique constraint') || err.message.includes('UNIQUE constraint') || err.message.includes('users_username_key')) {
            return res.status(400).json({ error: 'O nome de usuário já está em uso.' });
          }
          return res.status(500).json({ error: 'Erro ao atualizar credenciais do SuperAdmin.' });
        }
        return res.json({ message: 'Credenciais do SuperAdmin atualizadas com sucesso!' });
      }
    );
  }
};

// ==========================================
// GESTÃO DE LINKS DE DIVULGAÇÃO / TESTE GRÁTIS (UTM)
// ==========================================

// Normalizar slug (ex: "TikTok Bio 2026" -> "tiktok-bio-2026")
function normalizeSlug(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Listar todos os links promocionais com contagem de leads
exports.listPromoLinks = (req, res) => {
  db.all(
    `SELECT pl.*,
      (SELECT COUNT(*) FROM companies c WHERE c.promo_link_id = pl.id OR (c.promo_link_id IS NULL AND LOWER(c.referral_code) = LOWER(pl.slug))) as leads_count,
      (SELECT COUNT(*) FROM companies c WHERE (c.promo_link_id = pl.id OR (c.promo_link_id IS NULL AND LOWER(c.referral_code) = LOWER(pl.slug))) AND c.plan_status = 'active') as active_leads_count
     FROM promo_links pl
     ORDER BY pl.created_at DESC`,
    [],
    (err, rows) => {
      if (err) {
        console.error('Erro ao listar links promocionais:', err);
        return res.status(500).json({ error: 'Erro ao listar links de divulgação.' });
      }
      return res.json({ links: rows || [] });
    }
  );
};

// Criar novo link de divulgação / teste grátis
exports.createPromoLink = (req, res) => {
  const { name, slug, source, trial_days, plan_name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'O nome da campanha é obrigatório.' });
  }

  const cleanSlug = normalizeSlug(slug || name);
  if (!cleanSlug) {
    return res.status(400).json({ error: 'Informe um código (slug) válido para o link.' });
  }

  const parsedDays = parseInt(trial_days, 10);
  if (isNaN(parsedDays) || parsedDays < 1 || parsedDays > 365) {
    return res.status(400).json({ error: 'O tempo de teste grátis deve ser entre 1 e 365 dias.' });
  }

  db.run(
    `INSERT INTO promo_links (name, slug, source, trial_days, plan_name, is_active)
     VALUES (?, ?, ?, ?, ?, TRUE)`,
    [name.trim(), cleanSlug, (source || cleanSlug).trim(), parsedDays, plan_name || 'Básico'],
    function (err) {
      if (err) {
        if (err.message.includes('unique') || err.message.includes('UNIQUE') || err.message.includes('promo_links_slug_key')) {
          return res.status(400).json({ error: `Já existe um link com o código "${cleanSlug}". Escolha outro.` });
        }
        console.error('Erro ao criar link promocional:', err);
        return res.status(500).json({ error: 'Erro ao criar link de divulgação.' });
      }
      return res.status(201).json({
        message: 'Link de teste grátis criado com sucesso!',
        id: this.lastID,
        slug: cleanSlug
      });
    }
  );
};

// Atualizar link de divulgação
exports.updatePromoLink = (req, res) => {
  const { id } = req.params;
  const { name, slug, source, trial_days, plan_name, is_active } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'O nome da campanha é obrigatório.' });
  }

  const cleanSlug = normalizeSlug(slug || name);
  if (!cleanSlug) {
    return res.status(400).json({ error: 'Informe um código (slug) válido para o link.' });
  }

  const parsedDays = parseInt(trial_days, 10);
  if (isNaN(parsedDays) || parsedDays < 1 || parsedDays > 365) {
    return res.status(400).json({ error: 'O tempo de teste grátis deve ser entre 1 e 365 dias.' });
  }

  const activeVal = typeof is_active === 'boolean' ? is_active : true;

  db.run(
    `UPDATE promo_links
     SET name = ?, slug = ?, source = ?, trial_days = ?, plan_name = ?, is_active = ?
     WHERE id = ?`,
    [name.trim(), cleanSlug, (source || cleanSlug).trim(), parsedDays, plan_name || 'Básico', activeVal, id],
    function (err) {
      if (err) {
        if (err.message.includes('unique') || err.message.includes('UNIQUE') || err.message.includes('promo_links_slug_key')) {
          return res.status(400).json({ error: `Já existe outro link com o código "${cleanSlug}".` });
        }
        console.error('Erro ao atualizar link promocional:', err);
        return res.status(500).json({ error: 'Erro ao atualizar link de divulgação.' });
      }
      return res.json({ message: 'Link atualizado com sucesso!' });
    }
  );
};

// Excluir link de divulgação (mantém histórico dos leads nas empresas)
exports.deletePromoLink = (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM promo_links WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error('Erro ao excluir link promocional:', err);
      return res.status(500).json({ error: 'Erro ao excluir link de divulgação.' });
    }
    return res.json({ message: 'Link removido com sucesso!' });
  });
};

// Listar todos os leads (empresas) que se cadastraram por um link específico
exports.getPromoLinkLeads = (req, res) => {
  const { id } = req.params;

  db.get(`SELECT * FROM promo_links WHERE id = ?`, [id], (err, link) => {
    if (err || !link) {
      return res.status(404).json({ error: 'Link não encontrado.' });
    }

    db.all(
      `SELECT c.id, c.name, c.cnpj, c.phone, c.plan_name, c.plan_status, c.plan_expires_at, c.utm_source, c.referral_code, c.created_at,
        (SELECT name FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_name,
        (SELECT username FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_username,
        (SELECT email FROM users WHERE company_id = c.id AND role = 'admin' LIMIT 1) as admin_email,
        (SELECT COUNT(*) FROM reports WHERE company_id = c.id) as report_count
       FROM companies c
       WHERE c.promo_link_id = ? OR (c.promo_link_id IS NULL AND LOWER(c.referral_code) = LOWER(?))
       ORDER BY c.created_at DESC`,
      [link.id, link.slug],
      (leadsErr, leads) => {
        if (leadsErr) {
          console.error('Erro ao buscar leads do link:', leadsErr);
          return res.status(500).json({ error: 'Erro ao buscar leads deste link.' });
        }
        return res.json({ link, leads: leads || [] });
      }
    );
  });
};
