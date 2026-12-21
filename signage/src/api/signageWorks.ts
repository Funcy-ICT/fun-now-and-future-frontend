/*  Lottieの作品(動的サイネージ)の API。設計はバックエンドの ADR 0021 と issue #128
    バックエンドの feature/dynamic-signage がまだ main に入っておらず、@fnaf/api-types に型が無いので、ここに型を写している。
    型が配られたら、api.ts と同じく InferResponseType で取るように直す
*/
import { USE_DEMO_DATA } from "./api";
import { demoSignageState, demoSignageWorks } from "./demo";

// テンプレートに渡す値。項目はテンプレートごとに決まる(templates/ で確かめる)
export type SignageValues = Record<string, number | boolean | string>;

// GET /signage/works の1件
export type SignageWork = {
	id: string;
	templateId: string;
	title: string;
	values: SignageValues;
	publishUntil: string | null;
};

// GET /signage/state の1件
export type SignageState = {
	id: string;
	values: SignageValues;
	updatedAt: string;
};

export type SignageWorksResponse = { works: SignageWork[] };
export type SignageStateResponse = { works: SignageState[] };

// サイネージの api と同じく、開発時は相対パスで Vite の proxy を使う(/signage は proxy に入っている)
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "/").replace(/\/$/, "");

// QRコードの飛び先。app の GET /qr/{id} が、読まれた記録を付けてから決まったページへ転送する
const QR_BASE = (import.meta.env.VITE_QR_BASE_URL ?? "https://app-638313186296.asia-northeast1.run.app").replace(/\/$/, "");

export const qrUrlOf = (workId: string) => `${QR_BASE}/qr/${encodeURIComponent(workId)}`;

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
	const response = await fetch(`${API_BASE}${path}`, { signal });
	if (!response.ok) {
		throw new Error(`${path} を取得できませんでした: ${response.status}`);
	}
	return response.json() as Promise<T>;
}

/*  掲載中の作品の一覧。5分ごとに読む */
export async function getSignageWorks(signal?: AbortSignal): Promise<SignageWorksResponse> {
	if (USE_DEMO_DATA) return demoSignageWorks();
	return getJson<SignageWorksResponse>("/signage/works", signal);
}

/*  作品の今の値。10秒ごとに読む。一覧に無い id は使わない */
export async function getSignageState(signal?: AbortSignal): Promise<SignageStateResponse> {
	if (USE_DEMO_DATA) return demoSignageState();
	return getJson<SignageStateResponse>("/signage/state", signal);
}
