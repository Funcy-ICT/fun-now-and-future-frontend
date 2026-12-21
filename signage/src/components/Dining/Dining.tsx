import { useEffect, useState } from "react";
import { fetchDiningCongestion, type CongestionStatus } from "../../api/api";
import CongestionCard from "../Congestion/CongestionCard";

const FETCH_INTERVAL_MS = 60 * 1000;

// 既存の混雑レベル別の待ち時間目安を維持する。
const WAIT_TIMES: Record<number, string> = {
  1: "0〜3分",
  2: "3〜5分",
  3: "5〜10分",
  4: "10〜15分",
  5: "15分以上",
};

function Dining() {
  const [congestion, setCongestion] = useState<CongestionStatus | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCongestion = () => {
      fetchDiningCongestion(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setCongestion(data);
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.error("食堂の混雑度の取得に失敗しました", error);
          setCongestion(null);
        });
    };

    fetchCongestion();
    const intervalId = setInterval(fetchCongestion, FETCH_INTERVAL_MS);
    return () => {
      clearInterval(intervalId);
      controller.abort();
    };
  }, []);

  const level = congestion?.stale ? null : congestion?.level ?? null;

  return (
    <CongestionCard kind="dining" level={level} waitTime={level === null ? undefined : WAIT_TIMES[level]} />
  );
}

export default Dining;
