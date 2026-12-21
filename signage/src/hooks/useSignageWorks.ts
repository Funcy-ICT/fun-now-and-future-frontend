import { useEffect, useState } from "react";
import { getSignageState, getSignageWorks, type SignageValues, type SignageWork } from "../api/signageWorks";

const WORKS_INTERVAL_MS = 5 * 60 * 1000;
const STATE_INTERVAL_MS = 10 * 1000;

/*  掲載中のLottieの作品を、今の値を入れて返す
    一覧は5分ごと、値は10秒ごとに読む。値に無い作品(一度も値を変えていない)は、一覧の値を使う
*/
export function useSignageWorks(): SignageWork[] {
	const [works, setWorks] = useState<SignageWork[]>([]);
	const [values, setValues] = useState<Map<string, SignageValues>>(new Map());

	useEffect(() => {
		const controller = new AbortController();
		const fetchWorks = () => {
			getSignageWorks(controller.signal)
				.then((response) => {
					if (!controller.signal.aborted) setWorks(response.works);
				})
				.catch((error) => {
					// 取れなかったときは、前の一覧のまま出し続ける
					if (!controller.signal.aborted) console.error("作品の一覧の取得に失敗しました", error);
				});
		};
		const fetchState = () => {
			getSignageState(controller.signal)
				.then((response) => {
					if (controller.signal.aborted) return;
					setValues(new Map(response.works.map((work) => [work.id, work.values])));
				})
				.catch((error) => {
					if (!controller.signal.aborted) console.error("作品の値の取得に失敗しました", error);
				});
		};

		fetchWorks();
		fetchState();
		const worksId = setInterval(fetchWorks, WORKS_INTERVAL_MS);
		const stateId = setInterval(fetchState, STATE_INTERVAL_MS);
		return () => {
			clearInterval(worksId);
			clearInterval(stateId);
			controller.abort();
		};
	}, []);

	return works.map((work) => ({ ...work, values: values.get(work.id) ?? work.values }));
}
