# 私隱與權限
- 會議、逐字稿存瀏覽器 localStorage；錄音只喺記憶體播放/下載，唔上傳。
- 咪高峰只在用戶撳錄音/即時轉文字時請求。
- AI Agent Key 只存 sessionStorage，匯出 JSON 剔除 key/token/secret 欄位；傳送前預覽並確認。
- 版本檢查只 GET 同源 version.json，唔傳用戶資料；離線靜默。
- 冇廣告版、免費、任何人都可以用：唔賣廣告、冇廣告位、冇廣告追蹤。
