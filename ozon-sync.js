module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok:false, error:'Метод не поддерживается' });
  const { clientId, apiKey, date } = req.body || {};
  if (!clientId || !apiKey || !date) return res.status(400).json({ok:false,error:'Не хватает данных'});
  try {
    const r = await fetch('https://api-seller.ozon.ru/v1/finance/accrual/by-day', {
      method:'POST', headers:{'Client-Id':String(clientId),'Api-Key':String(apiKey),'Content-Type':'application/json'},
      body:JSON.stringify({date_from:`${date}T00:00:00Z`,date_to:`${date}T23:59:59Z`,page:1,page_size:1000})
    });
    const data = await r.json().catch(()=>({}));
    if (!r.ok) return res.status(400).json({ok:false,error:data.message||data.error||`Ozon API: ${r.status}`});
    return res.status(200).json({ok:true,raw:data});
  } catch(e){return res.status(500).json({ok:false,error:e.message||'Ошибка синхронизации'});}
}
