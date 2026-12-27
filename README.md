# 會記通 MeetingNote HK v1.1.0

廣東話優先會議紀錄工具：錄音／即時廣東話轉文字、音檔上載、逐字稿匯入、講者分離、決議／待辦／負責人／期限本機抽取、會議範本、搜尋、複製跟進訊息（按負責人分組、唔包逐字稿、只複製唔自動傳送）、跨會議未完成待辦一覽、Markdown/TXT/CSV/JSON 匯出、列印存 PDF。

- 一般模式大字大掣；進階模式本機 Whisper＋最多 5 個自帶 AI Agent（本地 Ollama/LM Studio、免費優先，Key 只存工作階段、匯出剔除、傳送前預覽）。
- 繁體中文（香港）／简体中文／English 即時切換並記住選擇。
- 私隱：會議與錄音只存用戶裝置，不上傳、不追蹤；無 Key 本機功能照用。
- 冇廣告版、免費、任何人都可以用：唔賣廣告、冇廣告位、冇付費牆，教會模式一樣冇廣告。
- 无广告版、免费、任何人都可用：不卖广告、无广告位、无付费墙。
- Ad-free and free for everyone: no ads, no ad slots, no paywall.
- 新版本溫和提示（同源 version.json，可稍後 7 日／跳過此版，離線靜默）。
- 名稱候選：會記通 MeetingNote HK（推薦）／議事精靈 MinutesMate／會聲紀要 EchoMinutes。商標／域名／社交未正式查冊。
- 誠實限制：即時語音辨識視瀏覽器支援（Chrome/Edge 較佳，zh-HK）；本機 Whisper 首次需下載模型、廣東話準確度有限要校對；講者分離靠標籤／人手修正，未做聲紋自動分離。

開 `index.html` 或經 GitHub Pages 使用。測試：`node tests/run-tests.mjs`

## 授權

MIT License 開源，冇廣告版、免費、任何人都可以用。見 [LICENSE](LICENSE)。
