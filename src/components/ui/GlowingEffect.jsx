

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";


const GlowingEffect = memo(
    ({
        blur = 0,
        inactiveZone = 0.7,
        spread = 20,
        variant = "default",
        glow = false,
        className,
        borderWidth = 1,
        disabled = true,
    }) => {
        const [angle, setAngle] = useState(0);
        const containerRef = useRef(null);
        const lastPosition = useRef({ x: 0, y: 0 });
        const animationFrameRef = useRef(0);

        const boundsRef = useRef(null);
        const targetAngleRef = useRef(0);

        const handleMove = useCallback(
            (e) => {
                if (!containerRef.current) return;

                // Initialize bounds if missing
                if (!boundsRef.current) {
                    const rect = containerRef.current.getBoundingClientRect();
                    boundsRef.current = {
                        left: rect.left + window.scrollX,
                        top: rect.top + window.scrollY,
                        width: rect.width,
                        height: rect.height,
                    };
                }

                // const { left: absoluteLeft, top: absoluteTop } = boundsRef.current;

                // Calculate viewport position dynamically without reflow
                // const left = absoluteLeft - window.scrollX;
                // const top = absoluteTop - window.scrollY;

                const mouseX = e?.clientX ?? lastPosition.current.x;
                const mouseY = e?.clientY ?? lastPosition.current.y;

                if (e) {
                    lastPosition.current = { x: mouseX, y: mouseY };
                }

                if (disabled) return;

                const rect = containerRef.current.getBoundingClientRect();
                const x = mouseX - rect.left;
                const y = mouseY - rect.top;
                const newCenter = [rect.width / 2, rect.height / 2];
                const calculatedAngle = Math.atan2(y - newCenter[1], x - newCenter[0]) * 180 / Math.PI;

                const distance = Math.sqrt(Math.pow(x - newCenter[0], 2) + Math.pow(y - newCenter[1], 2));

                if (distance < inactiveZone) {
                    targetAngleRef.current = 0;
                } else {
                    targetAngleRef.current = calculatedAngle;
                }
            },
            [inactiveZone, disabled]
        );

        useEffect(() => {
            if (disabled) return;

            const animate = () => {
                const target = targetAngleRef.current;
                setAngle(prev => {
                    const diff = target - prev;
                    if (Math.abs(diff) < 0.1) return target;
                    return prev + diff * 0.1;
                });
                animationFrameRef.current = requestAnimationFrame(animate);
            };

            animationFrameRef.current = requestAnimationFrame(animate);

            return () => cancelAnimationFrame(animationFrameRef.current);
        }, [disabled]);

        useEffect(() => {
            if (disabled) return;

            const updateBounds = () => {
                if (containerRef.current) {
                    const rect = containerRef.current.getBoundingClientRect();
                    boundsRef.current = {
                        left: rect.left + window.scrollX,
                        top: rect.top + window.scrollY,
                        width: rect.width,
                        height: rect.height,
                    };
                }
            };

            const handleScroll = () => {
                handleMove(null);
            };

            const handleResize = () => {
                updateBounds();
                handleMove(null);
            };

            const handlePointerMove = (e) => {
                handleMove(e);
            };

            window.addEventListener("scroll", handleScroll, { passive: true });
            window.addEventListener("resize", handleResize, { passive: true });
            document.body.addEventListener("pointermove", handlePointerMove, {
                passive: true,
            });

            updateBounds();

            return () => {
                window.removeEventListener("scroll", handleScroll);
                window.removeEventListener("resize", handleResize);
                document.body.removeEventListener("pointermove", handlePointerMove);
            };
        }, [handleMove, disabled]);

        return (
            <>
                <div
                    className={cn(
                        "pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity",
                        glow && "opacity-100",
                        variant === "white" && "border-white",
                        disabled && "!block"
                    )}
                />
                <div
                    ref={containerRef}
                    style={{
                        "--blur": `${blur}px`,
                        "--spread": spread,
                        "--start": angle,
                        "--active": "1", // Always active if enabled? Or based on distance?
                        "--glowingeffect-border-width": `${borderWidth}px`,
                        "--repeating-conic-gradient-times": "5",
                        "--gradient":
                            variant === "white"
                                ? `repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  var(--black),
                  var(--black) calc(25% / var(--repeating-conic-gradient-times))
                )`
                                : `repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  #dd7bbb 0%,
                  #d79f1e calc(25% / var(--repeating-conic-gradient-times)),
                  #5a922c calc(50% / var(--repeating-conic-gradient-times)), 
                  #4c7894 calc(75% / var(--repeating-conic-gradient-times)),
                  #dd7bbb calc(100% / var(--repeating-conic-gradient-times))
                )`,
                    }}
                    className={cn(
                        "pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity",
                        glow && "opacity-100",
                        blur > 0 && "blur-[var(--blur)] ",
                        className,
                        disabled && "!hidden"
                    )}
                >
                    <div
                        className={cn(
                            "glow",
                            "rounded-[inherit]",
                            'after:content-[""] after:rounded-[inherit] after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))]',
                            "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
                            "after:[background:var(--gradient)] after:[background-attachment:fixed]",
                            "after:opacity-[var(--active)] after:transition-opacity after:duration-300",
                            "after:[mask-clip:padding-box,border-box]",
                            "after:[mask-composite:intersect]",
                            "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]",
                            "will-change-[mask-image]"
                        )}
                    />
                </div>
            </>
        );
    }
);

GlowingEffect.displayName = "GlowingEffect";

export { GlowingEffect };
