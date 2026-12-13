# FORMOSA CITY 好友連線測試版

這是最多四人的位置同步原型。玩家透過邀請網址加入，房號放在網址片段。僅將邀請交給信任的人。伺服器只在記憶體保留連線中的遊戲狀態，沒有帳號、聊天或持久存檔。AI、車輛所有權、碰撞、時間與任務由各玩家獨立運算。任何持有連結的人都可以加入。

## 本機測試

從儲存庫根目錄在兩個終端機執行以下指令，使用 Python 3.11 以上的虛擬環境。

第一個終端機啟動網站。

    python -m http.server 8124 --bind 127.0.0.1 --directory formosa-city

第二個終端機啟動單一 WebSocket 服務。

    python -m pip install -r formosa-multiplayer/requirements.txt
    HOST=127.0.0.1 PORT=8125 GAME_ORIGIN=http://127.0.0.1:8124 python formosa-multiplayer/server.py

在兩個瀏覽器開啟 http://127.0.0.1:8124/ ，按「進入城市」。第一位在「好友連線」建立房間，複製邀請網址。第二位在「好友連線」貼上網址並加入。青色標記代表好友。

## 部署

使用單一服務執行 python formosa-multiplayer/server.py，設定 GAME_ORIGIN 為遊戲網址的 origin，不含結尾斜線。靜態站的 relay 設定預設留空，取得服務網址後再填入 wss 網址及 /play 路徑。請勿將測試房間用於競賽或涉及金錢的遊戲。
