// 隱私說明（PRD 第 12 節）。
// 網址是 #/privacy，公開之後這個連結可以直接給商店或測試者。
// 寫的每一條都必須和程式實際行為一致；不確定的事不要寫進來。
// 兩種語言的內容必須講同一件事，翻譯時不得放寬或省略任何一條。

import { t } from '../i18n'

/** 內容最後更新的日期。改動內容時要一起改 */
export const PRIVACY_UPDATED = '2026-12-26'

/** 客服信箱。產品負責人提供之後填這裡（PRD 第 18 節） */
export const CONTACT_EMAIL = 'chengailab1120@gmail.com'

export default function Privacy({ onBack }: { onBack: () => void }) {
  return (
    <section className="page prose">
      <h1 className="page-title">{t('privacy.title')}</h1>
      <p className="note">{t('privacy.updated', PRIVACY_UPDATED)}</p>

      <p className="lead">{t('privacy.lead')}</p>

      <h2 className="sec">{t('privacy.keepTitle')}</h2>
      <ul className="plain note-list">
        <li>
          <b>{t('privacy.keep1Label')}</b>
          {t('privacy.keep1')}
        </li>
        <li>
          <b>{t('privacy.keep2Label')}</b>
          {t('privacy.keep2')}
        </li>
        <li>
          <b>{t('privacy.keep3Label')}</b>
          {t('privacy.keep3')}
        </li>
      </ul>

      <h2 className="sec">{t('privacy.noneTitle')}</h2>
      <ul className="plain note-list">
        <li>{t('privacy.none1')}</li>
        <li>{t('privacy.none2')}</li>
        <li>{t('privacy.none3')}</li>
        <li>{t('privacy.none4')}</li>
        <li>{t('privacy.none5')}</li>
      </ul>

      <h2 className="sec">{t('privacy.outTitle')}</h2>
      <ul className="plain note-list">
        <li>
          <b>{t('privacy.out1Label')}</b>
          {t('privacy.out1')}
        </li>
        <li>
          <b>{t('privacy.out2Label')}</b>
          {t('privacy.out2')}
        </li>
        <li>
          <b>{t('privacy.out3Label')}</b>
          {t('privacy.out3')}
        </li>
      </ul>

      <h2 className="sec">{t('privacy.shopTitle')}</h2>
      <p className="note">{t('privacy.shop')}</p>

      <h2 className="sec">{t('privacy.allergyTitle')}</h2>
      <p className="note">
        {t('privacy.allergyA')}
        <b>{t('privacy.allergyB')}</b>
        {t('privacy.allergyC')}
      </p>

      <h2 className="sec">{t('privacy.ageTitle')}</h2>
      <p className="note">{t('privacy.age')}</p>

      <h2 className="sec">{t('privacy.deleteTitle')}</h2>
      <p className="note">{t('privacy.delete')}</p>

      <h2 className="sec">{t('privacy.contactTitle')}</h2>
      <p className="note">
        {CONTACT_EMAIL ? (
          <>
            {t('privacy.contact')}
            <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
          </>
        ) : (
          t('privacy.contactNone')
        )}
      </p>

      <h2 className="sec">{t('privacy.changeTitle')}</h2>
      <p className="note">{t('privacy.change')}</p>

      <button className="btn-text" onClick={onBack}>
        {t('privacy.back')}
      </button>
    </section>
  )
}
