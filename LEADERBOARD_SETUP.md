# 線上排行榜設定

目前遊戲會先將前十名保存在玩家的瀏覽器。網站正式部署後，只要提供一個 HTTPS 排行榜 API，並將網址填入 `leaderboard-config.js`，即可讓不同裝置共用排行榜。

## API 規格

- `POST <API網址>`：新增或更新一筆完成成績。
- 請只接受以下欄位：`runId`、`name`、`avatar`、`score`。
- 回傳格式：`{"leaderboard":[{"runId":"...","name":"小獺","avatar":"scope","score":12000}]}`。
- 伺服器必須依 `score` 由高至低排序，只回傳前 10 名。

## 必要安全規則

- `name` 最多 5 字，僅能作為遊戲暱稱，不收集真實姓名。
- `score` 必須是非負整數，後端仍須驗證，不能完全信任瀏覽器送出的分數。
- 不儲存班級、學號、Email、IP 位址或其他學生個資。
- API 必須設定允許遊戲網站網域使用的 CORS 規則，並加入基本送分頻率限制。

## 啟用方式

打開 `leaderboard-config.js`，填入正式 API 網址：

```js
window.WIND_LION_LEADERBOARD_API = 'https://你的網域/api/leaderboard';
```

尚未填入網址或 API 暫時無法連線時，遊戲會自動顯示本機排行榜，不會影響遊玩與結局。
