import styles from "./Decorations.module.css";

const bulbs = ["#ffd17a", "#ffe4a1", "#ffbd58", "#ffeebc", "#ffc45e", "#ffdf91"];

export function Decorations({ home }: { home: boolean }) {
    return (
        <div aria-hidden="true" className={styles.decorations} data-home={home || undefined}>
            <svg width="100%" height="44">
                <defs>
                    <pattern id="festive-lights" width="300" height="44" patternUnits="userSpaceOnUse">
                        <path d="M0 1 Q150 37 300 1" stroke="#aa885d" strokeOpacity=".7" strokeWidth="1" fill="none" />
                        {bulbs.map((color, i) => {
                            const t = (i + 0.5) / bulbs.length;
                            const y = 1 + 72 * t * (1 - t);
                            return (
                                <g key={color} transform={`translate(${300 * t} ${y}) rotate(${15 - i * 6})`}>
                                    <rect x="-2.5" width="5" height="5" rx="1" fill="#a47837" />
                                    <ellipse cy="10" rx="3.3" ry="5" fill={color}
                                        style={{ filter: `drop-shadow(0 1px 6px ${color})` }} />
                                    <ellipse cy="9" rx="1.6" ry="3" fill="white" opacity=".8" />
                                </g>
                            );
                        })}
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#festive-lights)" />
            </svg>
            <div className={styles.snow} />
        </div>
    );
}

const pineHeights = [82, 55, 66, 43, 48, 37, 59, 52, 74, 61, 93, 70, 47, 57, 35, 44, 60, 50, 78, 64];

export function WinterForest() {
    return (
        <svg aria-hidden="true" className={styles.forest} width="100%" height="100">
            <defs>
                <path id="winter-pine" d="M0 -100L-7 -74L-4 -76L-12 -57L-7 -59L-17 -38L-10 -41L-23 -17L-14 -20L-26 0H26L14 -20L23 -17L10 -41L17 -38L7 -59L12 -57L4 -76L7 -74Z" />
                <pattern id="winter-ridge" width="400" height="100" patternUnits="userSpaceOnUse">
                    {pineHeights.map((height, i) => (
                        <use key={i} href="#winter-pine" transform={`translate(${10 + i * 20} 100) scale(1 ${height / 100})`} />
                    ))}
                </pattern>
            </defs>
            <rect width="100%" height="100" fill="url(#winter-ridge)" opacity=".34" />
            <rect width="calc(100% + 116px)" height="100" fill="url(#winter-ridge)" transform="translate(-116 26)" opacity=".72" />
        </svg>
    );
}
