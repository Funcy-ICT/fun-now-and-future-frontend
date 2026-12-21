import styles from "./App.module.css";
import Header from "./components/Header/Header";
import News from "./components/News/News";
import Bus from "./components/Bus/Bus";
import Dining from "./components/Dining/Dining";
import { USE_DEMO_DATA } from "./api/api";

function App() {
  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
        <News />
        <div className={styles.side}>
          <Bus />
          <Dining />
        </div>
      </main>
      {/* 本物のデータと見間違えないよう、デモのときは印を出す */}
      {USE_DEMO_DATA && <div className={styles.demoBadge}>デモデータを表示中</div>}
    </div>
  );
}

export default App;
