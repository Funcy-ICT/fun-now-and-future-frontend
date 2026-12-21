/*  センサーのデータが取れるまで、画面を確かめるためのデモデータ
    VITE_USE_DEMO_DATA=true のときだけ api.ts から使う。本物のデータに切り替えたら、このファイルは消してよい
*/
import type { CongestionResponse, NewsResponse } from "./api";
import type { SignageStateResponse, SignageValues, SignageWorksResponse } from "./signageWorks";

// 日本時間の、その日の0時からの分
function minutesInJapan(now: Date): number {
	const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
	return jst.getUTCHours() * 60 + jst.getUTCMinutes();
}

// [開始の分, 終了の分, 混雑度] の時間帯。どれにも当たらない時間は混雑度1
type Peak = readonly [from: number, until: number, level: number];

const PEAKS: Record<string, readonly Peak[]> = {
	// 食堂: 昼休みに一番混む
	cafeteria: [
		[11 * 60, 11 * 60 + 50, 2],
		[11 * 60 + 50, 12 * 60 + 10, 4],
		[12 * 60 + 10, 12 * 60 + 50, 5],
		[12 * 60 + 50, 13 * 60 + 30, 3],
		[17 * 60 + 30, 19 * 60, 2],
	],
	// バス停: 朝の到着と、夕方の帰りに混む
	bus: [
		[8 * 60, 9 * 60, 3],
		[16 * 60 + 10, 16 * 60 + 40, 3],
		[16 * 60 + 40, 18 * 60, 4],
		[18 * 60, 19 * 60, 2],
	],
};

// 5分ごとに±1だけ揺らし、画面が動いて見えるようにする(同じ5分の間は同じ値)
function wobble(location: string, windowIndex: number): number {
	let hash = windowIndex;
	for (const char of location) hash = (hash * 31 + char.charCodeAt(0)) | 0;
	return (Math.abs(hash) % 3) - 1;
}

export function demoCongestion(location: string, now = new Date()): CongestionResponse {
	const minutes = minutesInJapan(now);
	const base = PEAKS[location]?.find(([from, until]) => from <= minutes && minutes < until)?.[2] ?? 1;
	const windowMs = 5 * 60 * 1000;
	const windowIndex = Math.floor(now.getTime() / windowMs);
	const level = Math.min(5, Math.max(1, base + wobble(location, windowIndex)));

	return {
		status: "success",
		data: {
			location,
			windowStart: new Date(windowIndex * windowMs).toISOString(),
			uniqueDeviceCount: level * 8 + (Math.abs(wobble(location, windowIndex + 1)) * 3),
			level,
			stale: false,
		},
	};
}

// 画像は public/demo に置いている
const demoImage = (name: string) => `${import.meta.env.BASE_URL}demo/${name}`;

export function demoNews(): NewsResponse {
	return {
		assets: [
			{
				id: "demo-event",
				tag: "イベント",
				title: "秋の成果発表会を開催します",
				description: "プロジェクト学習の成果を展示します。どなたでも見学できます。",
				media: { url: demoImage("event.png"), contentType: "image/png" },
				publishUntil: null,
			},
			{
				id: "demo-recruit",
				tag: "募集",
				title: "サークルのメンバーを募集中",
				description: "ものづくりが好きな人、一緒に活動しませんか。見学はいつでも歓迎です。",
				media: { url: demoImage("recruit.png"), contentType: "image/png" },
				publishUntil: null,
			},
			{
				id: "demo-notice",
				tag: "お知らせ",
				title: "図書館の開館時間が変わります",
				description: "試験期間中は、平日22時まで開館します。",
				media: { url: demoImage("notice.png"), contentType: "image/png" },
				publishUntil: null,
			},
		],
	};
}

// ---- Lottieの作品(動的サイネージ)のデモ ----

const DEMO_WORK_ID = "demo-recruit";

export function demoSignageWorks(): SignageWorksResponse {
	return {
		works: [
			{
				id: DEMO_WORK_ID,
				templateId: "recruit",
				title: "食堂の待ち時間の実験に協力してください",
				values: { visible: true, progress: 0.35, message: "needed" },
				publishUntil: null,
			},
		],
	};
}

// 値が変わると表示が変わることを見せるため、40秒ごとに状態を進める
// (学内トピックスは10秒ごとに切り替わるので、作品が出るたびに違う状態になる)
const DEMO_STATES: SignageValues[] = [
	{ visible: true, progress: 0.35, message: "needed" },
	{ visible: true, progress: 0.85, message: "almost" },
	{ visible: true, progress: 1, message: "completed" },
	{ visible: true, progress: 0.6, message: "closed" },
	{ visible: true, progress: 0, message: "unavailable" },
];

// ?demo-state=completed のように付けると、その状態で止める(表示を確かめるため)
function fixedDemoState(): number {
	const fixed = new URLSearchParams(window.location.search).get("demo-state");
	return DEMO_STATES.findIndex((state) => state.message === fixed);
}

export function demoSignageState(now = new Date()): SignageStateResponse {
	const fixed = fixedDemoState();
	const phase = fixed >= 0 ? fixed : Math.floor(now.getTime() / 40_000) % DEMO_STATES.length;
	return { works: [{ id: DEMO_WORK_ID, values: DEMO_STATES[phase], updatedAt: now.toISOString() }] };
}
