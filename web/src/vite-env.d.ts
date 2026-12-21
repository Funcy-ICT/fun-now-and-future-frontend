/// <reference types="vite/client" />

// import.meta.envに型を付ける。名前を打ち間違えたら、型エラーにする
interface ImportMetaEnv {
	// appのurl。ローカルではhttp://localhost:8080
	readonly VITE_API_BASE_URL: string;
	// Auth0のテナントのドメイン(https://と末尾の/は付けない)
	readonly VITE_AUTH0_DOMAIN: string;
	// Auth0に登録した、投稿画面のSingle Page Applicationのクライアントid
	readonly VITE_AUTH0_CLIENT_ID: string;
	// Auth0に登録したAPIの識別子。バックエンドのAUTH0_AUDIENCEと同じ値にする
	readonly VITE_AUTH0_AUDIENCE: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
