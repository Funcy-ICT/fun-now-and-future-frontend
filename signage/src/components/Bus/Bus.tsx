import { useEffect, useState } from "react";
import { getCongestion, type CongestionStatus } from "../../api/api";
import CongestionCard from "../Congestion/CongestionCard";

// TODO: バックエンドで定義されているバス停のlocation IDに合わせる
const LOCATION = "bus";
const FETCH_INTERVAL_MS = 60 * 1000;

function Bus() {
  const [congestion, setCongestion] = useState<CongestionStatus | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchCongestion = () => {
      getCongestion(LOCATION, controller.signal)
        .then((response) => {
          if (!controller.signal.aborted) setCongestion(response.data);
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.error("バス停の混雑度の取得に失敗しました", error);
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

  // バスの待ち時間はAPI未提供のため、推測値を表示しない。
  return <CongestionCard kind="bus" level={level} />;
}

export default Bus;
