/*  Lottieのテンプレートの一覧。templateId から、表示するものを決める
    テンプレートを足すときは、バックエンドの src/schema/signage_template.ts と、ここの両方に足す
*/
import type { ReactNode } from "react";
import { qrUrlOf, type SignageWork } from "../api/signageWorks";
import RecruitTopic from "./recruit/RecruitTopic";
import { parseRecruitValues } from "./recruit/values";

/*  作品を、学内トピックスの1枚の中身にする
    知らないテンプレート、値の形が違う、visible が false のときは null を返し、出さない
*/
export function renderWorkTopic(work: SignageWork): ReactNode | null {
	switch (work.templateId) {
		case "recruit": {
			const values = parseRecruitValues(work.values);
			if (!values?.visible) return null;
			return <RecruitTopic title={work.title} values={values} qrUrl={qrUrlOf(work.id)} />;
		}
		default:
			return null;
	}
}
