import { useEffect, useState } from "react";
import styles from "./Header.module.css";
import logo from "../../assets/figma/funnect-logo.svg";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function formatDateTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAYS[date.getDay()]}）${hours}:${minutes}`;
}

function Header() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <h1 className={styles.title}>
          <img className={styles.logo} src={logo} alt="Funnect" />
        </h1>
        <p className={styles.subtitle}>サブタイトル</p>
      </div>
      <time className={styles.clock} dateTime={now.toISOString()}>
        {formatDateTime(now)}
      </time>
    </header>
  );
}

export default Header;
