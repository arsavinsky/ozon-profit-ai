const OZON_BASE = 'https://api-seller.ozon.ru';

async function callOzon(path, clientId, apiKey, body = {}) {
  const response = await fetch(`${OZON_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Client-Id': String(clientId).trim(),
      'Api-Key': String(apiKey).trim(),
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  return { response, data };
}

function getError(data, status) {
  return data?.message || data?.error?.message || data?.error || data?.details || `Ozon API вернул HTTP ${status}`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Метод не поддерживается' });
  }

  const { clientId, apiKey } = req.body || {};
  if (!String(clientId || '').trim() || !String(apiKey || '').trim()) {
    return res.status(400).json({ ok: false, error: 'Введите Client-Id и Api-Key' });
  }

  try {
    // Универсальная проверка ключа. Метод не меняет данные кабинета.
    const { response, data } = await callOzon('/v1/warehouse/list', clientId, apiKey, {});

    if (!response.ok) {
      return res.status(response.status === 401 || response.status === 403 ? 401 : 400).json({
        ok: false,
        error: getError(data, response.status),
        ozonStatus: response.status,
        hint: response.status === 401 || response.status === 403
          ? 'Проверьте Client-Id, Api-Key и права созданного ключа Seller API.'
          : 'Ключ принят сервером, но Ozon отклонил запрос. Проверьте права ключа и статус кабинета.',
        details: data
      });
    }

    const warehouses = Array.isArray(data?.result) ? data.result.length : null;
    return res.status(200).json({
      ok: true,
      message: 'Кабинет Ozon успешно подключён',
      warehouses,
      data
    });
  } catch (error) {
    console.error('Ozon connection error:', error);
    return res.status(500).json({
      ok: false,
      error: 'Сервер приложения не смог обратиться к Ozon API',
      details: error?.message || String(error),
      hint: 'Проверьте, что проект развёрнут на Vercel и файл api/ozon-test.js загружен в репозиторий.'
    });
  }
};
