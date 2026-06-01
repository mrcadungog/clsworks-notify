const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: CORS });
    }
    try {
      const body = await request.json();
      const message = formatMessage(body);
      if (!message) return resp({ ok: false, error: 'Unknown source/type' }, 400);

      const token = (env.TELEGRAM_TOKEN || '').trim();
      const chatId = (env.TELEGRAM_CHAT_ID || '').trim();
      const tgUrl = 'https://api.telegram.org/bot' + token + '/sendMessage';
      const tgRes = await fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML'
        })
      });
      const tgJson = await tgRes.json();
      if (!tgJson.ok) return resp({ ok: false, error: tgJson.description || 'Telegram error' }, 500);
      return resp({ ok: true });
    } catch (e) {
      return resp({ ok: false, error: e.message }, 500);
    }
  }
};

function resp(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, CORS)
  });
}

function esc(s) {
  return String(s || '-').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatMessage(body) {
  var source = body.source;
  var type = body.type;
  var d = body.data || {};
  if (!source || !d) return null;

  if (source === 'pickleplay') {
    var msg = '\u{1F3D3} <b>New Booking — Star PicklePlay Court</b>\n\n';
    msg += '\u{1F464} <b>Name:</b> ' + esc(d.name) + '\n';
    msg += '\u{1F4DE} <b>Contact:</b> ' + esc(d.phone) + '\n';
    msg += '\u{1F4C5} <b>Date:</b> ' + esc(d.date) + '\n';
    msg += '⏰ <b>Shift:</b> ' + esc(d.shift) + '\n';
    msg += '\u{1F550} <b>Time:</b> ' + esc(d.startTime) + ' (' + esc(d.duration) + ' hr)\n';
    msg += '\u{1F465} <b>Players:</b> ' + esc(d.players) + '\n';
    if (d.notes) msg += '\u{1F4DD} <b>Notes:</b> ' + esc(d.notes) + '\n';
    msg += '\n<i>Log in to admin panel to confirm.</i>';
    return msg;
  }

  if (source === 'sasaban' && type === 'inquiry') {
    var msg2 = '\u{1F4E9} <b>New Inquiry — Sasaban Airconditioning</b>\n\n';
    msg2 += '\u{1F464} <b>Name:</b> ' + esc(d.customerName) + '\n';
    msg2 += '\u{1F4DE} <b>Contact:</b> ' + esc(d.phone) + '\n';
    msg2 += '\u{1F4E7} <b>Email:</b> ' + esc(d.email) + '\n';
    msg2 += '\u{1F527} <b>Interest:</b> ' + esc(d.interest) + '\n';
    msg2 += '\u{1F4E6} <b>Product:</b> ' + esc(d.product) + '\n';
    msg2 += '\u{1F4AC} <b>Message:</b> ' + esc(d.message) + '\n';
    msg2 += '\n<i>Log in to admin panel to reply.</i>';
    return msg2;
  }

  if (source === 'sasaban' && type === 'booking') {
    var msg3 = '\u{1F4C5} <b>New Booking Request — Sasaban Airconditioning</b>\n\n';
    msg3 += '\u{1F464} <b>Name:</b> ' + esc(d.customerName) + '\n';
    msg3 += '\u{1F4DE} <b>Contact:</b> ' + esc(d.phone) + '\n';
    msg3 += '\u{1F527} <b>Service:</b> ' + esc(d.serviceType) + '\n';
    msg3 += '\u{1F4C5} <b>Preferred Date:</b> ' + esc(d.preferredDate) + '\n';
    msg3 += '⏰ <b>Preferred Time:</b> ' + esc(d.preferredTime) + '\n';
    msg3 += '\u{1F4DD} <b>Notes:</b> ' + esc(d.notes) + '\n';
    msg3 += '\n<i>Log in to admin panel to confirm.</i>';
    return msg3;
  }

  return null;
}
