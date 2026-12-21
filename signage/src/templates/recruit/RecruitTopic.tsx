import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web/build/player/lottie_light";
import Lottie from "../../components/Lottie/Lottie";
import { QRCodeSVG } from "qrcode.react";
import styles from "./RecruitTopic.module.css";
import progressAnimation from "./progress.json";
import celebrateAnimation from "./celebrate.json";
import type { RecruitMessage, RecruitValues } from "./values";

// 値の message ごとの文。値に自由な文は入れられない(審査を通らない)ので、文はここに持つ。
// デザインと文が決まるまでの仮
const TEXTS: Record<RecruitMessage, { lead: string; body: string }> = {
	needed: {
		lead: "協力者を募集しています",
		body: "QRコードを読み取って、食堂で並んだ時間を教えてください。",
	},
	almost: {
		lead: "目標まで、あと少しです！",
		body: "QRコードを読み取って、食堂で並んだ時間を教えてください。",
	},
	completed: {
		lead: "ご協力ありがとうございました！",
		body: "この時間帯のデータが集まりました。",
	},
	closed: {
		lead: "ただいま食堂の営業時間外です",
		body: "次の営業時間に、ご協力をお願いします。",
	},
	unavailable: {
		lead: "協力者を募集しています",
		body: "QRコードを読み取って、実験の説明をご覧ください。",
	},
};

// 進み具合のアニメーションは、フレーム0で0%、100で100%
const PROGRESS_LAST_FRAME = 100;
// 0%から100%まで、およそ1秒で伸びるようにする(アニメーションは30fpsで100フレーム)
const PROGRESS_SPEED = 3;

/*  進み具合のバー。値が変わると、前の値から新しい値までアニメーションする */
function ProgressBar({ progress }: { progress: number }) {
	const [animation, setAnimation] = useState<AnimationItem | null>(null);
	const shownFrame = useRef(0);

	// 再生が終わったら、目標のフレームでぴったり止める(最後のフレームの手前で止まることがあるため)
	useEffect(() => {
		if (!animation) return;
		animation.setSpeed(PROGRESS_SPEED);
		const stopAtTarget = () => animation.goToAndStop(shownFrame.current, true);
		animation.addEventListener("complete", stopAtTarget);
		return () => animation.removeEventListener("complete", stopAtTarget);
	}, [animation]);

	useEffect(() => {
		const lottie = animation;
		if (!lottie) return;
		const target = Math.round(progress * PROGRESS_LAST_FRAME);
		if (target === shownFrame.current) {
			lottie.goToAndStop(target, true);
		} else {
			// 前のフレームから新しいフレームへ再生する(減るときは逆に再生される)
			lottie.playSegments([shownFrame.current, target], true);
		}
		shownFrame.current = target;
	}, [progress, animation]);

	return (
		<div className={styles.progress}>
			<Lottie
				className={styles.progressBar}
				animationData={progressAnimation}
				autoplay={false}
				stretch
				onLoad={setAnimation}
			/>
			<span className={styles.progressLabel}>{Math.round(progress * 100)}%</span>
		</div>
	);
}

type RecruitTopicProps = {
	title: string;
	values: RecruitValues;
	qrUrl: string;
};

/*  協力者の募集。学内トピックスの1枚として、左に文と進み具合、右にQRコードかお祝いを出す */
function RecruitTopic({ title, values, qrUrl }: RecruitTopicProps) {
	const { message, progress } = values;
	const text = TEXTS[message];
	// 食堂が閉まっているときと、データが取れていないときは、進み具合を出さない
	const showProgress = message === "needed" || message === "almost" || message === "completed";
	const completed = message === "completed";

	return (
		<>
			<div className={styles.text}>
				<span className={styles.tag}>協力者募集</span>
				<h3 className={styles.title}>{title}</h3>
				<p className={styles.lead}>{text.lead}</p>
				<p className={styles.body}>{text.body}</p>
				{showProgress && <ProgressBar progress={progress} />}
			</div>
			<div className={styles.media}>
				{completed ? (
					<Lottie className={styles.celebrate} animationData={celebrateAnimation} loop autoplay />
				) : (
					<div className={styles.qr}>
						<QRCodeSVG value={qrUrl} size={256} marginSize={2} title="実験の説明を開くQRコード" />
						<span className={styles.qrCaption}>スマホで読み取る</span>
					</div>
				)}
			</div>
		</>
	);
}

export default RecruitTopic;
