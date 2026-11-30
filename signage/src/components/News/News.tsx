import styles from "./News.module.css";
import { useEffect, useState } from "react";
import newsIcon from "../../assets/figma/news.svg";
import newsQr from "../../assets/figma/news-qr.png";
import { getNews, type NewsAsset } from "../../api/api";

const FETCH_INTERVAL_MS = 5 * 60 * 1000;
const SLIDE_INTERVAL_MS = 10 * 1000;
// Figmaの既存QRコードに設定されているリンク先。
const NEWS_URL = "https://www.fun.ac.jp/";

function TopicMedia({ item }: { item: NewsAsset }) {
  const { url, contentType } = item.media;
  if (contentType.startsWith("image/")) {
    return <img className={styles.media} src={url} alt={item.title} />;
  }
  if (contentType.startsWith("video/")) {
    return <video className={styles.media} src={url} autoPlay muted loop playsInline />;
  }
  return null;
}

function News() {
  const [news, setNews] = useState<NewsAsset[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    const fetchNews = () => {
      getNews(controller.signal)
        .then((response) => {
          if (controller.signal.aborted) return;
          setNews(response.assets);
          setStatus("ready");
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.error("ニュースの取得に失敗しました", error);
          setStatus("error");
        });
    };

    fetchNews();
    const intervalId = setInterval(fetchNews, FETCH_INTERVAL_MS);
    return () => {
      clearInterval(intervalId);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (news.length <= 1) return;
    const intervalId = setInterval(() => {
      setIndex((i) => (i + 1) % news.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [news.length]);

  const current = news.length > 0 ? news[index % news.length] : null;

  return (
    <div className={styles.news}>
      <section className={styles.topics} aria-labelledby="news-heading">
        <h2 id="news-heading" className={styles.heading}>
          <img className={styles.headingIcon} src={newsIcon} alt="" />
          学内トピックス
        </h2>

        {current ? (
          <article key={current.id} className={styles.topic}>
            <div className={styles.topicText}>
              {current.tag && <span className={styles.tag}>{current.tag}</span>}
              <h3 className={styles.topicTitle}>{current.title}</h3>
              <p className={styles.topicDescription}>{current.description}</p>
            </div>
            <div className={styles.topicMedia}>
              <TopicMedia item={current} />
            </div>
          </article>
        ) : (
          <p className={styles.empty} role="status">
            {status === "loading"
              ? "ニュースを読み込んでいます"
              : status === "error"
                ? "ニュースを取得できません"
                : "現在お知らせはありません"}
          </p>
        )}
      </section>

      <section className={styles.recruit} aria-labelledby="news-details-heading">
        <div className={styles.recruitText}>
          <h2 id="news-details-heading" className={styles.recruitHeading}>
            <a href={NEWS_URL} target="_blank" rel="noopener noreferrer">
              ニュースを詳しくみる →
            </a>
          </h2>
          <p className={styles.recruitBody}>
            サークル・イベント・プロジェクトの
            <br />
            活動を、学内に届けよう。
          </p>
        </div>
        <a className={styles.qrLink} href={NEWS_URL} target="_blank" rel="noopener noreferrer">
          <img className={styles.qr} src={newsQr} alt="公立はこだて未来大学のウェブサイトを開くQRコード" />
        </a>
      </section>
    </div>
  );
}

export default News;
