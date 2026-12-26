// 隱私說明（PRD 第 12 節）。
// 網址是 #/privacy，公開之後這個連結可以直接給商店或測試者。
// 寫的每一條都必須和程式實際行為一致；不確定的事不要寫進來。

/** 內容最後更新的日期。改動內容時要一起改 */
export const PRIVACY_UPDATED = '2026-12-26'

/** 客服信箱。產品負責人提供之後填這裡（PRD 第 18 節） */
export const CONTACT_EMAIL = 'chengailab1120@gmail.com'

export default function Privacy({ onBack }: { onBack: () => void }) {
  return (
    <section className="page prose">
      <h1 className="page-title">隱私說明</h1>
      <p className="note">最後更新：{PRIVACY_UPDATED}</p>

      <p className="lead">
        這個程式不會把你的任何資料送到伺服器，因為它根本沒有伺服器。以下是逐項說明。
      </p>

      <h2 className="sec">會留下什麼，留在哪裡</h2>
      <ul className="plain note-list">
        <li>
          <b>用餐紀錄、滑卡紀錄、偏好設定、口袋名單</b>，全部存在這台裝置、這個瀏覽器的本機儲存
          （IndexedDB）裡，不會上傳，也不會同步到其他裝置。
        </li>
        <li>
          <b>清除瀏覽器資料會一併消失</b>，這也表示沒有任何人（包含開發者）能替你還原。建議到「設定 →
          我的資料」定期匯出備份。
        </li>
        <li>
          <b>滑卡紀錄超過 60 天會自動刪除</b>。用餐紀錄不會自動刪，由你自己決定什麼時候清。
        </li>
      </ul>

      <h2 className="sec">不會收集什麼</h2>
      <ul className="plain note-list">
        <li>不取得定位。開地圖是用「附近＋食物名稱」當關鍵字，位置是由地圖本身判斷的。</li>
        <li>不讀取通訊錄、相簿、相機、麥克風。</li>
        <li>不要求姓名、電話、電子郵件，也沒有註冊或登入。</li>
        <li>不使用 Cookie，沒有任何流量統計或分析服務，也不做跨網站追蹤。</li>
        <li>不記錄你開啟程式的時間用來分析行為，畫面上的統計都只是讀本機那幾筆紀錄算出來的。</li>
      </ul>

      <h2 className="sec">會連到外面的三個地方</h2>
      <ul className="plain note-list">
        <li>
          <b>Google 字型</b>：畫面的字型（Huninn）從 Google Fonts 載入，這會讓 Google 取得你的 IP
          位址。擋掉或離線時會改用系統內建字型，功能不受影響。
        </li>
        <li>
          <b>Google 地圖</b>：按「打開地圖」會離開這個程式、跳到 Google 地圖，從那一刻起適用 Google
          自己的隱私權政策。送出去的只有搜尋關鍵字。
        </li>
        <li>
          <b>分享連結</b>：你主動分享時，連結裡只有一個食物代碼（例如 ramen），
          不含姓名、紀錄、偏好或任何可以認出你的資訊。分享圖也只有食物、角色和產品名稱。
        </li>
      </ul>

      <h2 className="sec">店名是你自己打的</h2>
      <p className="note">
        口袋名單的店名完全由你自訂，可以是招牌、代號或只有你看得懂的簡稱。程式不會上網查證這家店是否存在，
        也不會記錄你去過哪裡。營業時間與店況請依實際店家情況為主。
      </p>

      <h2 className="sec">不是醫療或過敏建議</h2>
      <p className="note">
        「不吃牛／豬／海鮮／辣」和「只吃素」是偏好篩選，<b>不等於過敏標示</b>，也不保證餐點符合任何飲食戒律。
        會過敏或有宗教飲食需求，請直接向店家確認。口味報告不計算熱量，也不評論健康、身材或飲食好壞。
      </p>

      <h2 className="sec">使用年齡</h2>
      <p className="note">本程式供 18 歲以上使用者使用。</p>

      <h2 className="sec">怎麼把資料全部刪掉</h2>
      <p className="note">
        到「設定 → 刪除全部資料」按兩段確認，或直接清除這個瀏覽器的網站資料。兩種方式都是立即、
        不可復原的，也不需要通知任何人。
      </p>

      <h2 className="sec">有問題找誰</h2>
      <p className="note">
        {CONTACT_EMAIL ? (
          <>
            聯絡信箱：<a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
          </>
        ) : (
          '聯絡信箱尚未設定，公開前會補上。'
        )}
      </p>

      <h2 className="sec">內容有變動的話</h2>
      <p className="note">
        這份說明如果有修改，上面的「最後更新」日期會跟著改。因為不會蒐集使用者的帳號或信箱，無法主動通知，
        重大變動會在程式內顯示。
      </p>

      <button className="btn-text" onClick={onBack}>
        回到設定
      </button>
    </section>
  )
}
