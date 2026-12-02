// 定时触发必应壁纸更新：调 GitHub API 触发 wujinpai/bingwallpaper 的 update-archive 工作流。
// 由本项目 edgeone.json 的 schedules 按北京时间定时触发（GET 方法）。
// GitHub token 存在本项目环境变量 GITHUB_TOKEN 里，不进仓库。
export default async function onRequest(context) {
  if (context.request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 });
  }
  const token = (context.env && context.env.GITHUB_TOKEN) || '';
  if (!token) {
    return new Response(JSON.stringify({ ok: false, error: 'GITHUB_TOKEN not set' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  try {
    const res = await fetch('https://api.github.com/repos/wujinpai/bingwallpaper/actions/workflows/update-archive.yml/dispatches', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'bingwallpaper-cron',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
    const text = await res.text();
    return new Response(JSON.stringify({ ok: res.ok, status: res.status, body: text.slice(0, 200) }), {
      status: res.ok ? 200 : 500,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e && e.message ? e.message : e) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
