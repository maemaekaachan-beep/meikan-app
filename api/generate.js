// api/generate.js
// Vercelのサーバーレス関数として動作します。
// 環境変数 ANTHROPIC_API_KEY をVercelのプロジェクト設定に登録してください。

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, rows } = req.body;

  if (!name || !Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'invalid request body' });
  }

  const rowsText = rows
    .map(r => `${r.label}${r.sub ? '（' + r.sub + '）' : ''}：${r.val}画・${r.level}`)
    .join('\n');

  const prompt = `あなたは経験豊かな姓名鑑定士です。以下の鑑定結果をもとに、「${name}」という名前について、格式のある丁寧な文体で、鑑定文を100〜160字程度で書いてください。

【鑑定結果】
${rowsText}

【執筆ルール】
- 鑑定士が依頼者に語りかけるような、少し古風で丁寧な文体（「〜でしょう」「〜と見受けられます」など）
- 個々の画数の意味を機械的に並べるのではなく、全体を通した一つのまとまった文章にすること
- 断定しすぎず、前向きで励みになるような結びにすること
- 見出しや箇条書きは使わず、地の文のみで出力すること`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Anthropic API error:', errText);
      return res.status(502).json({ error: 'upstream error' });
    }

    const data = await response.json();
    const textBlock = data.content.find(b => b.type === 'text');
    const text = textBlock ? textBlock.text : '';

    return res.status(200).json({ text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
}
