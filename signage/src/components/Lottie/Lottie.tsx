import { useEffect, useRef } from "react";
// light版は SVG での描画だけで、式(expressions)を動かさない。テンプレートは式を使わずに作る
import lottie, { type AnimationItem } from "lottie-web/build/player/lottie_light";

type LottieProps = {
	// Lottie の JSON(テンプレートのフォルダから import したもの)
	animationData: unknown;
	className?: string;
	loop?: boolean;
	autoplay?: boolean;
	// 縦横の比を保たずに、枠いっぱいに伸ばすとき(進み具合のバーなど)
	stretch?: boolean;
	// 読み込んだあとに、再生の操作をするために受け取る
	onLoad?: (animation: AnimationItem) => void;
};

/*  Lottie のアニメーションを再生する
    animationData が変わったときだけ作り直す。再生の操作は onLoad で受け取ったものから行う
*/
function Lottie({ animationData, className, loop = false, autoplay = true, stretch = false, onLoad }: LottieProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	// onLoad が変わるたびに作り直さないよう、最新のものを ref に持つ
	const onLoadRef = useRef(onLoad);
	useEffect(() => {
		onLoadRef.current = onLoad;
	}, [onLoad]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const animation = lottie.loadAnimation({
			container,
			renderer: "svg",
			loop,
			autoplay,
			animationData,
			rendererSettings: stretch ? { preserveAspectRatio: "none" } : undefined,
		});
		const handleLoaded = () => onLoadRef.current?.(animation);
		animation.addEventListener("DOMLoaded", handleLoaded);
		return () => {
			animation.removeEventListener("DOMLoaded", handleLoaded);
			animation.destroy();
		};
	}, [animationData, loop, autoplay, stretch]);

	return <div ref={containerRef} className={className} aria-hidden="true" />;
}

export default Lottie;
