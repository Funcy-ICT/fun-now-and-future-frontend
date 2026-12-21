import type { SignageValues } from "../../api/signageWorks";

// 協力者の募集(recruit)の値。バックエンドの src/schema/signage_template.ts と同じ形。
// 種類と選択肢はデザインが決まるまでの仮なので、バックエンドが変えたら、ここも合わせる
export const RECRUIT_MESSAGES = ["needed", "almost", "completed", "closed", "unavailable"] as const;
export type RecruitMessage = (typeof RECRUIT_MESSAGES)[number];

export type RecruitValues = {
	// false なら、掲載期間内でも出さない
	visible: boolean;
	// 目標に対する割合。0から1
	progress: number;
	// 出す文の種類
	message: RecruitMessage;
};

const isRecruitMessage = (value: unknown): value is RecruitMessage =>
	typeof value === "string" && (RECRUIT_MESSAGES as readonly string[]).includes(value);

/*  値の形を確かめる。形が違えば null を返し、その作品は出さない(バックエンドの一覧と同じ扱い) */
export function parseRecruitValues(values: SignageValues): RecruitValues | null {
	const { visible, progress, message } = values;
	if (typeof visible !== "boolean") return null;
	if (typeof progress !== "number" || Number.isNaN(progress)) return null;
	if (!isRecruitMessage(message)) return null;
	return { visible, progress: Math.min(1, Math.max(0, progress)), message };
}
