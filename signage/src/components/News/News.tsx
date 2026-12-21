import styles from "./News.module.css";
import { useEffect, useState } from "react";
import newsIcon from "../../assets/figma/news.svg";
import postQr from "../../assets/figma/post-qr.png";
import { getNews, type NewsAsset } from "../../api/api";
import { useSignageWorks } from "../../hooks/useSignageWorks";
import { renderWorkTopic } from "../../templates";

const FETCH_INTERVAL_MS = 5 * 60 * 1000;
const SLIDE_INTERVAL_MS = 10 * 1000;
// 投稿画面(Firebase Hostingにデプロイしたweb)のURL。QRコードもこのURLで作っている
const POST_URL = "https://fun-now-and-future-510007.web.app/";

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
  // Lottieの作品(動的サイネージ)。画像のニュースと同じく、学内トピックスの1枚として順に出す
  const works = useSignageWorks();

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

  // 出せない作品(知らないテンプレート、値の形が違う、visible が false)は除く
  const workTopics = works.flatMap((work) => {
    const node = renderWorkTopic(work);
    return node === null ? [] : [{ id: work.id, node }];
  });
  const topicCount = workTopics.length + news.length;

  useEffect(() => {
    if (topicCount <= 1) return;
    const intervalId = setInterval(() => {
      setIndex((i) => (i + 1) % topicCount);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [topicCount]);

  // 作品を先に、そのあとに画像のニュースを並べる
  const position = topicCount > 0 ? index % topicCount : 0;
  const currentWork = position < workTopics.length ? workTopics[position] : null;
  const current = topicCount > 0 && !currentWork ? news[position - workTopics.length] : null;

  return (
    <div className={styles.news}>
      <section className={styles.topics} aria-labelledby="news-heading">
        <h2 id="news-heading" className={styles.heading}>
          <img className={styles.headingIcon} src={newsIcon} alt="" />
          学内トピックス
        </h2>

        {currentWork ? (
          // 値が変わっても作り直さないよう、keyは作品のidにする(進み具合がアニメーションでつながる)
          <article key={`work-${currentWork.id}`} className={styles.topic}>
            {currentWork.node}
          </article>
        ) : current ? (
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
            <a href={POST_URL} target="_blank" rel="noopener noreferrer">
              ニュースを投稿する →
            </a>
          </h2>
          <p className={styles.recruitBody}>
            サークル・イベント・プロジェクトの
            <br />
            活動を、学内に届けよう。
          </p>
        </div>
        <a className={styles.qrLink} href={POST_URL} target="_blank" rel="noopener noreferrer">
          <img className={styles.qr} src={postQr} alt="ニュースの投稿画面を開くQRコード" />
        </a>
      </section>
    </div>
  );
}

export default News;
