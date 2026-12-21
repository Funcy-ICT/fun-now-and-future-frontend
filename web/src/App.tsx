import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import './App.css'
import {
  CONSENT_VERSION,
  PR_ASSET_CONTENT_TYPES,
  PR_ASSET_DESCRIPTION_MAX_LENGTH,
  PR_ASSET_MAX_FILE_BYTES,
  PR_ASSET_TAGS,
  PR_ASSET_TITLE_MAX_LENGTH,
  submitPrAsset,
  type PrAssetSubmitForm,
} from './api/api'

type Tag = PrAssetSubmitForm['tag']

// 日本時間の今日(YYYY-MM-DD)。掲載開始日の初期値にする
const todayInJapan = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())

const isTag = (value: string): value is Tag => (PR_ASSET_TAGS as readonly string[]).includes(value)

function App() {
  const { isLoading, isAuthenticated, user, error: authError, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0()

  // フォーム用ステート
  const [title, setTitle] = useState('')
  const [tag, setTag] = useState<Tag | ''>('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [startDate, setStartDate] = useState(todayInJapan)
  const [endDate, setEndDate] = useState('')
  const [consented, setConsented] = useState(false)

  // UI管理ステート
  const [page, setPage] = useState<'form' | 'review' | 'done'>('form')
  const [message, setMessage] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // 選び直したときと画面を閉じたときに、プレビューのurlを解放する
  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  // 画像選択処理
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!(PR_ASSET_CONTENT_TYPES as readonly string[]).includes(file.type)) {
      setImage(null)
      setImagePreview(null)
      setMessage('画像はJPEGかPNGのファイルを選択してください。')
      event.target.value = ''
      return
    }

    if (file.size > PR_ASSET_MAX_FILE_BYTES) {
      setImage(null)
      setImagePreview(null)
      setMessage('画像のサイズは10MB以下にしてください。')
      event.target.value = ''
      return
    }

    setImage(file)
    setImagePreview(URL.createObjectURL(file))
    setMessage('')
  }

  // 確認画面へ進む処理
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')

    if (!title.trim() || !description.trim() || !tag) {
      setMessage('必須項目を入力してください。')
      return
    }

    if (!image) {
      setMessage('画像を選択してください。')
      return
    }

    if (!startDate) {
      setMessage('掲載開始日を選択してください。')
      return
    }

    if (endDate && endDate < startDate) {
      setMessage('掲載終了日は開始日以降の日付にしてください。')
      return
    }

    if (endDate && endDate < todayInJapan()) {
      setMessage('掲載終了日は今日以降の日付にしてください。')
      return
    }

    if (!consented) {
      setMessage('掲載についての確認事項に同意してください。')
      return
    }

    setPage('review')
    window.scrollTo(0, 0)
  }

  // 投稿確定処理。appのPOST /pr-assetsに送る
  const handleConfirm = async () => {
    if (!image || !tag || submitting) return

    setSubmitting(true)
    setMessage('')
    try {
      const token = await getAccessTokenSilently()
      if (!token) throw new Error('ログインの情報を取得できませんでした。ログインし直してください。')
      const form: PrAssetSubmitForm = {
        file: image,
        tag,
        title: title.trim(),
        description: description.trim(),
        publishFrom: startDate,
        consentVersion: CONSENT_VERSION,
        // 終了日を空にしたときは、無期限にする
        ...(endDate ? { publishUntil: endDate } : {}),
      }
      await submitPrAsset(form, token)
      setPage('done')
      window.scrollTo(0, 0)
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : '投稿できませんでした。時間をおいてもう一度お試しください。')
    } finally {
      setSubmitting(false)
    }
  }

  // 入力フォームのリセット
  const handleReset = () => {
    setTitle('')
    setTag('')
    setDescription('')
    setImage(null)
    setImagePreview(null)
    setStartDate(todayInJapan())
    setEndDate('')
    setConsented(false)
    setMessage('')
    setPage('form')

    window.scrollTo(0, 0)
  }

  // 上部ステップナビゲーション
  const renderStepNav = () => (
    <nav className="step-nav" aria-label="申請ステップ">
      <div className={`step-item ${page === 'form' ? 'active' : ''}`}>
        1 入力する
      </div>
      <div className={`step-item ${page === 'review' ? 'active' : ''}`}>
        2 確認する
      </div>
      <div className={`step-item ${page === 'done' ? 'active' : ''}`}>
        3 申請完了
      </div>
    </nav>
  )

  // ログインしている人と、ログアウトのボタン
  const renderAccount = () => (
    <div className="account-bar">
      <span className="account-email">{user?.email}</span>
      <button
        type="button"
        className="link-button"
        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
      >
        ログアウト
      </button>
    </div>
  )

  // 0. ログイン画面。投稿には大学のGoogleアカウントでのログインが要る
  if (isLoading || !isAuthenticated) {
    return (
      <main className="app-container">
        <header className="page-header">
          <p className="header-tag">SHARE YOUR NEWS</p>
          <h1>
            あなたの活動を、
            <br />
            学内に届けよう。
          </h1>
          <p className="header-desc">
            伝えたいニュースを入力して、掲載を申請できます。
          </p>
        </header>

        <section className="form-card">
          {isLoading ? (
            <p className="field-hint" role="status">読み込んでいます…</p>
          ) : (
            <>
              <p className="submit-note-text">
                投稿するには、大学のGoogleアカウント（@fun.ac.jp）でログインしてください。
              </p>
              {authError && <p className="error-message">ログインできませんでした: {authError.message}</p>}
              <button type="button" className="btn-primary" onClick={() => loginWithRedirect()}>
                ログインして投稿する →
              </button>
            </>
          )}
        </section>
      </main>
    )
  }

  // 1. 入力画面 (1 入力する)
  if (page === 'form') {
    return (
      <main className="app-container">
        {renderAccount()}
        <header className="page-header">
          <p className="header-tag">SHARE YOUR NEWS</p>
          <h1>
            あなたの活動を、
            <br />
            学内に届けよう。
          </h1>
          <p className="header-desc">
            伝えたいニュースを入力して、掲載を申請できます。
          </p>
        </header>

        {renderStepNav()}

        <section className="form-card">
          <p className="required-note">＊は入力が必要な項目です</p>

          <form onSubmit={handleSubmit}>
            {/* 1 伝えたいことを入力する */}
            <fieldset className="section-block">
              <legend className="section-title">1 本文を入力する</legend>

              <div className="form-group">
                <label htmlFor="title">
                  タイトル <span className="req">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder="プロジェクト成果展示のお知らせ"
                  value={title}
                  maxLength={PR_ASSET_TITLE_MAX_LENGTH}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <p className="field-hint">
                  {PR_ASSET_TITLE_MAX_LENGTH}字まで（{title.length}/{PR_ASSET_TITLE_MAX_LENGTH}）
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="category">
                  カテゴリ <span className="req">*</span>
                </label>
                <div className="select-wrapper">
                  <select
                    id="category"
                    value={tag}
                    onChange={(e) => setTag(isTag(e.target.value) ? e.target.value : '')}
                    required
                  >
                    <option value="" disabled>
                      選択してください
                    </option>
                    {PR_ASSET_TAGS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="field-hint">
                  ニュースに合うカテゴリを選んでください。
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  伝えたいこと <span className="req">*</span>
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="学生たちのアイデアと挑戦を、展示を通じて届けます。"
                  value={description}
                  maxLength={PR_ASSET_DESCRIPTION_MAX_LENGTH}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
                <p className="field-hint">
                  活動内容や参加方法を、{PR_ASSET_DESCRIPTION_MAX_LENGTH}字以内で書いてください（{description.length}/{PR_ASSET_DESCRIPTION_MAX_LENGTH}）。
                </p>
              </div>
            </fieldset>

            {/* 2 写真を選ぶ */}
            <fieldset className="section-block">
              <legend className="section-title">
                2 写真を選ぶ <span className="req">*</span>
              </legend>
              {imagePreview ? (
                <div className="image-preview-wrapper">
                  <img src={imagePreview} alt="プレビュー" />
                  <label htmlFor="image-input" className="btn-secondary mt-12">
                    画像を修正・変更する
                  </label>
                </div>
              ) : (
                <label htmlFor="image-input" className="btn-secondary">
                  画像を選択する
                </label>
              )}
              <input
                id="image-input"
                type="file"
                accept={PR_ASSET_CONTENT_TYPES.join(',')}
                className="hidden-file-input"
                onChange={handleImageChange}
              />
              <p className="field-hint">JPEGかPNGで、10MBまでの画像を選んでください。</p>
            </fieldset>

            {/* 3 掲載希望期間を選ぶ */}
            <fieldset className="section-block">
              <legend className="section-title">3 掲載希望期間を選ぶ</legend>

              <div className="form-group">
                <label htmlFor="startDate">
                  掲載開始日 <span className="req">*</span>
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endDate">掲載終了日</label>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <p className="field-hint">
                  イベントの開催日とは別に、情報を載せたい期間を選んでください。空欄にすると、期限なしで掲載します。
                </p>
              </div>
            </fieldset>

            {/* 4 掲載について確認する */}
            <fieldset className="section-block">
              <legend className="section-title">
                4 掲載について確認する <span className="req">*</span>
              </legend>
              <ul className="consent-list">
                <li>投稿する画像の権利を持っていること</li>
                <li>画像に写っている人の同意を得ていること</li>
                <li>
                  ログインしたメールアドレス（{user?.email}）を、この投稿についての連絡先として保存すること
                </li>
              </ul>
              <label className="consent-check">
                <input
                  type="checkbox"
                  checked={consented}
                  onChange={(e) => setConsented(e.target.checked)}
                />
                上記に同意して投稿する
              </label>
            </fieldset>

            {message && <p className="error-message">{message}</p>}

            <p className="submit-note-text">
              掲載する内容と画像を確認してから申請してください。
            </p>

            <button type="submit" className="btn-primary">
              掲載イメージを確認する →
            </button>
          </form>
        </section>

        <section className="notice-card">
          <h3>運営の確認をお待ちください</h3>
          <p>
            内容を確認してから、サイネージに掲載します。申請した時点では公開されません。
          </p>
        </section>
      </main>
    )
  }

  // 2. 確認画面 (2 確認する)
  if (page === 'review') {
    return (
      <main className="app-container">
        {renderAccount()}
        <header className="page-header">
          <p className="header-tag">CHECK YOUR NEWS</p>
          <h1>掲載イメージを確認する</h1>
          <p className="header-desc">
            内容と見え方を確認して、掲載を申請してください。
          </p>
        </header>

        {renderStepNav()}

        {/* サイネージでの見え方 */}
        <section className="preview-card-section">
          <h2>サイネージでの見え方</h2>
          <div className="signage-preview-box">
            <span className="badge-red">学内トピックス</span>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="サイネージプレビュー"
                className="preview-img"
              />
            )}
            <span className="badge-tag">{tag}</span>
            <h3 className="preview-title">{title || 'タイトル未設定'}</h3>
            <p className="preview-desc">{description}</p>
          </div>
          <p className="field-hint mt-8">写真・タイトルを中心に表示します。</p>
        </section>

        <hr className="divider" />

        {/* 申請する内容詳細 */}
        <section className="review-details">
          <h2>申請する内容</h2>

          <div className="detail-item">
            <span className="detail-label">カテゴリ</span>
            <p className="detail-val">{tag}</p>
          </div>

          <div className="detail-item">
            <span className="detail-label">掲載希望期間</span>
            <p className="detail-val">
              {startDate} ～ {endDate || '期限なし'}
            </p>
          </div>

          <div className="detail-item">
            <span className="detail-label">伝えたいこと</span>
            <p className="detail-val whitespace-pre">{description}</p>
          </div>

          <div className="detail-item">
            <span className="detail-label">連絡先</span>
            <p className="detail-val">{user?.email}</p>
          </div>

          <div className="notice-card inner-notice">
            <h3>運営の確認をお待ちください</h3>
            <p>
              内容を確認してから、サイネージに掲載します。申請した時点では公開されません。
            </p>
          </div>

          {message && <p className="error-message">{message}</p>}

          <button
            type="button"
            className="btn-secondary btn-full"
            disabled={submitting}
            onClick={() => {
              setMessage('')
              setPage('form')
              window.scrollTo(0, 0)
            }}
          >
            内容を修正する
          </button>

          <button
            type="button"
            className="btn-primary mt-12"
            disabled={submitting}
            onClick={handleConfirm}
          >
            {submitting ? '送信しています…' : '掲載を申請する'}
          </button>
        </section>
      </main>
    )
  }

  // 3. 完了画面 (3 申請完了)
  return (
    <div className="dark-theme-wrapper">
      <main className="app-container">
        {renderStepNav()}

        <section className="done-card">
          <div className="done-check-icon" aria-hidden="true">
            ✓
          </div>
          <h2>
            掲載申請を
            <br />
            受け付けました
          </h2>
          <p className="done-desc">
            ニュースを届けてくれて、ありがとうございます。運営が内容を確認してから掲載します。
          </p>

          <hr className="divider-light" />

          <div className="next-flow">
            <h3>このあとの流れ</h3>
            <ol>
              <li>運営が内容を確認します</li>
              <li>確認が済んだら、サイネージに掲載します</li>
            </ol>
          </div>

          <div className="alert-box">
            <p>申請したニュースは、まだ公開されていません。</p>
          </div>

          <button
            type="button"
            className="btn-secondary btn-full mt-12"
            onClick={handleReset}
          >
            続けてニュースを投稿する
          </button>
        </section>
      </main>
    </div>
  )
}

export default App
