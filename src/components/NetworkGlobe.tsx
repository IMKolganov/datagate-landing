import { useEffect, useRef } from "react";
import land from "../constants/land.json";
import styles from "./NetworkGlobe.module.css";

const rad = Math.PI / 180;
function point(lat: number, lon: number) {
    const radius = Math.cos(lat * rad);
    return [radius * Math.sin(lon * rad), Math.sin(lat * rad), radius * Math.cos(lon * rad)];
}

// Natural Earth 1:110m land sampled at roughly two degrees per dot.
const dots = land.flatMap(([lat, ...row]) => row.map((lon) => point(lat, lon)));
// Illustrative routes, independent of production traffic.
const hubs = [
    [51, -1],
    [35, 33],
    [19, 73],
    [1, 104],
    [35, 140],
    [-34, 151],
    [38, -122],
    [41, -74],
    [-23, -46],
    [6, 3],
    [-34, 18],
].map(([lat, lon]) => point(lat, lon));
const routes = [
    [0, 1],
    [0, 7],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 3],
    [6, 7],
    [7, 8],
    [8, 9],
    [9, 0],
    [9, 10],
    [10, 2],
    [1, 9],
    [4, 6],
];

function draw(ctx: CanvasRenderingContext2D, time: number) {
    const angle = 0.46 + time * 0.037;
    const c = Math.cos(angle),
        s = Math.sin(angle);
    function project([x, y, z]: number[]) {
        const d = x * s + z * c;
        return [270 + 186 * (x * c - z * s), 230 - 186 * (y * 0.94 - d * 0.342), y * 0.342 + d * 0.94];
    }
    function circle(x: number, y: number, radius: number) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.lineWidth = 1;
    ctx.clearRect(0, 0, 540, 460);
    const ocean = ctx.createRadialGradient(205, 128, 20, 270, 230, 186);
    ocean.addColorStop(0, "#18457b");
    ocean.addColorStop(0.85, "#061630");
    ocean.addColorStop(1, "#164581");
    circle(270, 230, 186);
    ctx.fillStyle = ocean;
    ctx.fill();
    ctx.strokeStyle = "#56bfff";
    ctx.stroke();
    ctx.fillStyle = "#62baff";
    ctx.beginPath();
    for (const dot of dots) {
        const [x, y, z] = project(dot);
        if (z <= 0) continue;
        const r = 0.55 + 1.32 * z;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    const nodes = hubs.map(project);
    routes.forEach(([a, b], i) => {
        const [x, y, d] = nodes[a],
            [u, v, e] = nodes[b];
        if (Math.min(d, e) <= 0) return;
        ctx.globalAlpha = Math.min(1, Math.min(d, e) * 6);
        const mx = (x + u) / 2 + (v - y) * 0.26,
            my = (y + v) / 2 - Math.abs(u - x) * 0.35;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(mx, my, u, v);
        ctx.strokeStyle = "#58edffad";
        ctx.lineWidth = 1.35;
        ctx.stroke();
        const t = (time * 0.31 + i * 0.27) % 1,
            q = 1 - t;
        circle(q * q * x + 2 * q * t * mx + t * t * u, q * q * y + 2 * q * t * my + t * t * v, 2.4);
        ctx.fillStyle = "#fff";
        ctx.fill();
    });
    for (const [x, y, d] of nodes) {
        if (d <= 0) continue;
        ctx.globalAlpha = Math.min(1, d * 6);
        circle(x, y, 10);
        ctx.fillStyle = "#32f4ff4d";
        ctx.fill();
        circle(x, y, 4);
        ctx.fillStyle = "white";
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

export function NetworkGlobe({ festive = false }: { festive?: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const elapsed = useRef(0);
    useEffect(() => {
        const el = canvas.current!;
        const ctx = el.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        draw(ctx, elapsed.current);
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let visible = false;
        let frame = 0,
            last = 0;
        function tick(now: number) {
            if (now - last >= 40) {
                elapsed.current += Math.min(60, now - last) / 1000;
                last = now;
                draw(ctx!, elapsed.current);
            }
            frame = requestAnimationFrame(tick);
        }
        function syncRotation() {
            cancelAnimationFrame(frame);
            if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncRotation();
        });
        reducedMotion.addEventListener("change", syncRotation);
        observer.observe(el);
        return () => {
            reducedMotion.removeEventListener("change", syncRotation);
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);
    return (
        <div className={styles.globe}>
            {festive && (
                <div aria-hidden="true" className={styles.trimmings}>
                    <span className={styles.ornament} />
                    <svg className={styles.bow} viewBox="-70 -30 140 86">
                        <defs>
                            <linearGradient id="ribbon" x2="0" y2="1">
                                <stop stopColor="#ff8792" />
                                <stop offset=".35" stopColor="#f33650" />
                                <stop offset="1" stopColor="#990f39" />
                            </linearGradient>
                        </defs>
                        {[1, -1].map(side => (
                            <g key={side} transform={`scale(${side} 1)`}>
                                <path fill="url(#ribbon)" d="M0 5Q15 36 42 53L40 34L60 32Q28 23 10 0Z" />
                                <path fill="url(#ribbon)" d="M4 -4C49 -42 62 -31 65 6S22 13 4 9Z" />
                                <path fill="#920d32" d="M13 4Q53 -11 61 8Q61 24 13 4" />
                            </g>
                        ))}
                        <rect x="-12" y="-10" width="24" height="26" rx="8" fill="url(#ribbon)" />
                    </svg>
                    <i /><i /><i /><i />
                </div>
            )}
            <canvas aria-hidden="true" ref={canvas} width="1080" height="920" />
        </div>
    );
}
