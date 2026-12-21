import { useEffect, useState } from "react";
<<<<<<< HEAD
import { BusFront } from "lucide-react";
=======
>>>>>>> origin/main
import { getCongestion, type CongestionStatus } from "../../api/api";
import CongestionCard from "../Congestion/CongestionCard";

// TODO: バックエンドで定義されているバス停のlocation IDに合わせる
const LOCATION = "bus";
const FETCH_INTERVAL_MS = 60 * 1000;
<<<<<<< HEAD
const PERSON_COUNT = 10;
const MAX_LEVEL = 5;

const LEVEL_LABELS: Record<number, string> = {
  1: "空いています",
  2: "やや空いています",
  3: "やや混んでいます",
  4: "混んでいます",
  5: "大変混んでいます",
};

// 人型アイコン
function Person({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 36"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="10" cy="5" r="4.5" />
      <rect x="3" y="11" width="14" height="13" rx="4" />
      <rect x="4.5" y="20" width="4.5" height="16" rx="1.5" />
      <rect x="11" y="20" width="4.5" height="16" rx="1.5" />
    </svg>
  );
}
=======
>>>>>>> origin/main

function Bus() {
  const [congestion, setCongestion] = useState<CongestionStatus | null>(null);

  // 混雑情報を取得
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

    // 初回取得
    fetchCongestion();

    // 60秒ごとに更新
    const intervalId = setInterval(fetchCongestion, FETCH_INTERVAL_MS);
<<<<<<< HEAD

    // コンポーネント終了時にタイマーを解除
    return () => clearInterval(intervalId);
  }, []);

  // 現在の混雑レベル
  const level = congestion?.level ?? null;

  // 混雑レベルを10人のアイコンに変換
  const filled =
    level === null
      ? 0
      : Math.round((level / MAX_LEVEL) * PERSON_COUNT);

  return (
    <section className={styles.bus}>
      {/* 見出し */}
      <h2 className={styles.heading}>
  <BusFront
    className={styles.headingIcon}
    strokeWidth={2.4}
    aria-hidden="true"
  />
  バス停の混雑状況
</h2>

      <div className={styles.body}>
        {level === null ? (
          <p className={styles.unavailable}>
            データを取得できません
          </p>
        ) : (
          <>
            {/* 混雑状況 */}
            <p className={styles.label}>
              {LEVEL_LABELS[level] ?? "—"}
            </p>

            {/* 人型アイコン10人 */}
            <div className={styles.people} aria-hidden="true">
              {Array.from({ length: PERSON_COUNT }, (_, i) => (
                <Person
                  key={i}
                  className={
                    i < filled
                      ? styles.personActive
                      : styles.person
                  }
                />
              ))}
            </div>

            {/* 待ち時間 */}
            <div className={styles.waitTime}>
              <span>待ち時間の目安</span>
              <strong>0～3分</strong>
            </div>
          </>
        )}
      </div>
    </section>
  );
=======
    return () => {
      clearInterval(intervalId);
      controller.abort();
    };
  }, []);

  const level = congestion?.stale ? null : congestion?.level ?? null;

  // バスの待ち時間はAPI未提供のため、推測値を表示しない。
  return <CongestionCard kind="bus" level={level} />;
>>>>>>> origin/main
}

export default Bus;