# 私隱與權限
- 會議、逐字稿存瀏覽器 localStorage；錄音只喺記憶體播放/下載，唔上傳。
- 咪高峰只在用戶撳錄音/即時轉文字時請求。
- AI Agent Key 只存 sessionStorage，匯出 JSON 剔除 key/token/secret 欄位；傳送前預覽並確認。
- 版本檢查只 GET 同源 version.json，唔傳用戶資料；離線靜默。
- 廣告示範位可關閉；教會模式永不顯示。未接真廣告、無假發布商編號。
