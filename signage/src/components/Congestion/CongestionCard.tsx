import busIcon from "../../assets/figma/bus.svg";
import diningIcon from "../../assets/figma/dining.svg";
import personAvailable from "../../assets/figma/person-available.svg";
import personBusy from "../../assets/figma/person-busy.svg";
import personCrowded from "../../assets/figma/person-crowded.svg";
import personInactive from "../../assets/figma/person-inactive.svg";
import styles from "./CongestionCard.module.css";

const PERSON_COUNT = 10;
const MAX_LEVEL = 5;

const LEVEL_LABELS: Record<number, string> = {
  1: "空いています",
  2: "やや空いています",
  3: "やや混んでいます",
  4: "混んでいます",
  5: "混んでいます",
};

type CongestionCardProps = {
  kind: "bus" | "dining";
  level: number | null;
  waitTime?: string;
};

function CongestionCard({ kind, level, waitTime }: CongestionCardProps) {
  const validLevel =
    level !== null && Number.isInteger(level) && level >= 1 && level <= MAX_LEVEL
      ? level
      : null;
  const tone = validLevel === null
    ? "unavailable"
    : validLevel <= 2
      ? "available"
      : validLevel === 3
        ? "busy"
        : "crowded";
  const filled = validLevel === null ? 0 : Math.round((validLevel / MAX_LEVEL) * PERSON_COUNT);
  const activePerson = tone === "available"
    ? personAvailable
    : tone === "busy"
      ? personBusy
      : personCrowded;
  const headingId = `${kind}-heading`;

  return (
    <section className={`${styles.card} ${styles[tone]}`} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        <img className={styles.headingIcon} src={kind === "bus" ? busIcon : diningIcon} alt="" />
        {kind === "bus" ? "バス停の混雑状況" : "食堂の混雑状況"}
      </h2>
      <p className={styles.status} role="status">
        {validLevel === null ? "データを取得できません" : LEVEL_LABELS[validLevel]}
      </p>
      <div className={styles.people} aria-hidden="true">
        {Array.from({ length: PERSON_COUNT }, (_, index) => (
          <img key={index} className={styles.person} src={index < filled ? activePerson : personInactive} alt="" />
        ))}
      </div>
      <p className={styles.waitTime}>
        <span>待ち時間の目安</span>
        <strong>{validLevel === null ? "—" : waitTime ?? "—"}</strong>
      </p>
    </section>
  );
}

export default CongestionCard;
