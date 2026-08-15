/*
  線上排行榜設定：部署後將下方空字串改成 HTTPS API 網址。
  API 規格：
  GET  -> 回傳 { leaderboard: [{ name, score, avatar, runId }] }
  POST -> 接收 { name, score, avatar, runId }，回傳更新後相同格式
  未設定或連線失敗時，遊戲會自動使用目前裝置的本機排行榜。
*/
window.WIND_LION_LEADERBOARD_API = '';
