const webpush = require('web-push');
const db = require('../database/db');

// Função auxiliar para configurar o web-push de forma assíncrona
let webpushConfigured = false;
async function configureWebPush() {
  if (webpushConfigured) return true;
  
  return new Promise((resolve) => {
    db.all(
      "SELECT key, value FROM global_settings WHERE key IN ('vapid_public_key', 'vapid_private_key')",
      [],
      (err, rows) => {
        if (err || !rows || rows.length < 2) {
          console.error("Erro ao carregar chaves VAPID do banco de dados:", err);
          return resolve(false);
        }
        
        const publicKey = rows.find(r => r.key === 'vapid_public_key')?.value;
        const privateKey = rows.find(r => r.key === 'vapid_private_key')?.value;
        
        if (publicKey && privateKey) {
          webpush.setVapidDetails(
            'mailto:suporte@agroskan.com',
            publicKey,
            privateKey
          );
          webpushConfigured = true;
          console.log("Web Push configurado com chaves do banco!");
          resolve(true);
        } else {
          resolve(false);
        }
      }
    );
  });
}

// Retorna a chave pública VAPID para o frontend
exports.getVapidPublicKey = async (req, res) => {
  db.get(
    "SELECT value FROM global_settings WHERE key = 'vapid_public_key'",
    [],
    (err, row) => {
      if (err || !row) {
        return res.status(500).json({ error: 'Chave pública VAPID não encontrada.' });
      }
      return res.json({ publicKey: row.value });
    }
  );
};

// Registra ou atualiza a inscrição push do usuário logado
exports.subscribe = async (req, res) => {
  const { subscription } = req.body;
  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: 'Dados de inscrição push inválidos.' });
  }

  const userId = req.user.id;
  const endpoint = subscription.endpoint;
  const p256dh = subscription.keys ? subscription.keys.p256dh : '';
  const auth = subscription.keys ? subscription.keys.auth : '';

  if (!p256dh || !auth) {
    return res.status(400).json({ error: 'Chaves de criptografia push ausentes.' });
  }

  // Tentar inserir. Se já existir o endpoint, atualiza o userId e as chaves associadas
  db.run(
    `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth)
     VALUES (?, ?, ?, ?)
     ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth`,
    [userId, endpoint, p256dh, auth],
    (err) => {
      if (err) {
        console.error('Erro ao salvar inscrição push no banco:', err);
        return res.status(500).json({ error: 'Erro ao salvar inscrição push.' });
      }
      return res.status(201).json({ success: true, message: 'Inscrição push salva com sucesso!' });
    }
  );
};

// Dispara uma notificação de teste para o próprio usuário
exports.testPush = async (req, res) => {
  const userId = req.user.id;
  
  const payload = {
    title: 'AgroSkan',
    body: 'Teste de Notificação Push concluído com sucesso! 🚀',
    url: '/'
  };

  try {
    const sentCount = await exports.sendPushToUser(userId, payload);
    return res.json({ 
      success: true, 
      message: `Notificação enviada para ${sentCount} dispositivo(s).` 
    });
  } catch (err) {
    console.error('Erro ao enviar push de teste:', err);
    return res.status(500).json({ error: 'Falha ao disparar push de teste.' });
  }
};

// Envia uma notificação push para todas as inscrições ativas de um determinado usuário
exports.sendPushToUser = async (userId, payload) => {
  await configureWebPush();
  
  return new Promise((resolve) => {
    db.all(
      "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?",
      [userId],
      async (err, rows) => {
        if (err) {
          console.error(`Erro ao buscar inscrições push para o usuário ${userId}:`, err);
          return resolve(0);
        }
        
        if (!rows || rows.length === 0) {
          return resolve(0);
        }

        let successCount = 0;
        const pushPayload = JSON.stringify(payload);

        for (const row of rows) {
          const pushSubscription = {
            endpoint: row.endpoint,
            keys: {
              p256dh: row.p256dh,
              auth: row.auth
            }
          };

          try {
            await webpush.sendNotification(pushSubscription, pushPayload);
            successCount++;
          } catch (pushErr) {
            console.error('Erro ao disparar web-push para dispositivo:', pushErr.statusCode, pushErr.message);
            // Se o status for 410 (Gone) ou 404, a inscrição expirou/não existe mais, removemos do banco
            if (pushErr.statusCode === 410 || pushErr.statusCode === 404) {
              db.run("DELETE FROM push_subscriptions WHERE endpoint = ?", [row.endpoint]);
            }
          }
        }
        resolve(successCount);
      }
    );
  });
};
