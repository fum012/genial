// Envío de correo mediante Microsoft Graph (OAuth client credentials).
const { Setting } = require('../models');

// Node 18+ trae fetch global; en Node 16 (Plesk) usamos node-fetch v2 (CommonJS).
const fetchFn = global.fetch ? global.fetch.bind(global) : require('node-fetch');

async function getEmailConfig() {
  const row = await Setting.findByPk('email');
  return (row && row.data) || {};
}

function assertConfig(c) {
  const missing = ['tenant', 'clientId', 'secretId', 'senderEmail'].filter((k) => !c?.[k]);
  if (missing.length) throw new Error(`Faltan datos de configuración de email: ${missing.join(', ')}.`);
}

async function getToken(c) {
  const res = await fetchFn(
    `https://login.microsoftonline.com/${encodeURIComponent(c.tenant)}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: c.clientId,
        client_secret: c.secretId,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials',
      }),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || 'No se pudo autenticar con Microsoft Graph.');
  return data.access_token;
}

async function sendMail(config, { subject, html, to, replyTo }) {
  assertConfig(config);
  const token = await getToken(config);
  const recipient = to || config.recipientEmail;
  if (!recipient) throw new Error('No hay destinatario configurado.');

  const message = {
    subject,
    body: { contentType: 'HTML', content: html },
    toRecipients: [{ emailAddress: { address: recipient } }],
  };
  if (replyTo) message.replyTo = [{ emailAddress: { address: replyTo } }];
  if (config.senderAlias) message.from = { emailAddress: { address: config.senderEmail, name: config.senderAlias } };

  const res = await fetchFn(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(config.senderEmail)}/sendMail`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, saveToSentItems: false }),
    }
  );
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Microsoft Graph devolvió ${res.status}: ${txt.slice(0, 300)}`);
  }
  return true;
}

function escapeHtml(s = '') {
  return String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

// Aviso de un mensaje de contacto (best-effort: no lanza).
async function notifyContact(msg) {
  try {
    const config = await getEmailConfig();
    if (!config.tenant || !config.recipientEmail) return { sent: false };
    const html = `
      <h2>Nuevo mensaje de contacto — Genial Solutions</h2>
      <p><b>Nombre:</b> ${escapeHtml(msg.name)}</p>
      <p><b>Email:</b> ${escapeHtml(msg.email)}</p>
      ${msg.phone ? `<p><b>Teléfono:</b> ${escapeHtml(msg.phone)}</p>` : ''}
      ${msg.subject ? `<p><b>Asunto:</b> ${escapeHtml(msg.subject)}</p>` : ''}
      <p><b>Mensaje:</b></p><p style="white-space:pre-line">${escapeHtml(msg.message)}</p>`;
    await sendMail(config, { subject: `Contacto web: ${msg.subject || msg.name}`, html, replyTo: msg.email });
    return { sent: true };
  } catch (err) {
    console.error('No se pudo enviar el email de contacto:', err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { getEmailConfig, sendMail, notifyContact };
