import { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  PanResponder,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "../../Theme";

const HIT_SLOP = 30;
const SPRING_STIFFNESS = 440;
const SPRING_DAMPING = 11;
const SETTLE_EPSILON = 0.25;

const distanceToSegment = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
};

const buildQuadraticPath = (x1, y1, cx, cy, x2, y2) =>
  `M ${x1} ${y1} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2} ${y2}`;

const ElasticRibbonOverlay = ({
  windowWidth,
  heroHeight,
  onDragStateChange,
}) => {
  const { colors } = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const ribbonColor = colors.primary;

  // Anchor 1: flush with top screen edge above "Bill" in AppTopBar
  const x1 = Math.round(windowWidth * 0.46);
  const y1 = 0;

  // Anchor 2: flush with left screen edge partway down the top Dashboard image
  const x2 = 0;
  const y2 = Math.round(76 + heroHeight * 0.42);

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  const overlayHeight = Math.max(windowHeight, y2 + 300);

  const pathRef = useRef(null);
  const rafRef = useRef(null);
  const onDragChangeRef = useRef(onDragStateChange);
  onDragChangeRef.current = onDragStateChange;

  const dragStartRef = useRef({ x: midX, y: midY });

  // Mutable physics state (zero React re-renders on native during drag/spring)
  const physRef = useRef({
    cx: midX,
    cy: midY,
    vx: 0,
    vy: 0,
    isDragging: false,
  });

  // Web fallback state for SVG path updates
  const [webPathD, setWebPathD] = useState(() =>
    buildQuadraticPath(x1, y1, midX, midY, x2, y2),
  );

  const updatePath = (cx, cy) => {
    const d = buildQuadraticPath(x1, y1, cx, cy, x2, y2);
    if (Platform.OS === "web") {
      setWebPathD(d);
    } else if (pathRef.current?.setNativeProps) {
      pathRef.current.setNativeProps({ d });
    }
  };

  // Sync resting geometry if screen dimensions change
  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    physRef.current = {
      cx: midX,
      cy: midY,
      vx: 0,
      vy: 0,
      isDragging: false,
    };
    updatePath(midX, midY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x1, y1, x2, y2]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startSnapBack = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    let lastTime = Date.now();

    const step = () => {
      const now = Date.now();
      const dt = Math.min((now - lastTime) / 1000, 1 / 60);
      lastTime = now;

      const p = physRef.current;
      if (p.isDragging) return;

      const dx = p.cx - midX;
      const dy = p.cy - midY;

      const ax = -SPRING_STIFFNESS * dx - SPRING_DAMPING * p.vx;
      const ay = -SPRING_STIFFNESS * dy - SPRING_DAMPING * p.vy;

      p.vx += ax * dt;
      p.vy += ay * dt;
      p.cx += p.vx * dt;
      p.cy += p.vy * dt;

      const dist = Math.hypot(p.cx - midX, p.cy - midY);
      const speed = Math.hypot(p.vx, p.vy);

      if (dist < SETTLE_EPSILON && speed < SETTLE_EPSILON) {
        p.cx = midX;
        p.cy = midY;
        p.vx = 0;
        p.vy = 0;
        updatePath(midX, midY);
        rafRef.current = null;
        return;
      }

      updatePath(p.cx, p.cy);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          return (
            distanceToSegment(locationX, locationY, x1, y1, x2, y2) <= HIT_SLOP
          );
        },
        onMoveShouldSetPanResponder: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          return (
            distanceToSegment(locationX, locationY, x1, y1, x2, y2) <= HIT_SLOP
          );
        },
        onPanResponderGrant: (evt) => {
          if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
          physRef.current.isDragging = true;
          physRef.current.vx = 0;
          physRef.current.vy = 0;
          onDragChangeRef.current?.(true);

          const { locationX, locationY } = evt.nativeEvent;
          dragStartRef.current = { x: locationX, y: locationY };
          physRef.current.cx = 2 * locationX - midX;
          physRef.current.cy = 2 * locationY - midY;
          updatePath(physRef.current.cx, physRef.current.cy);
        },
        onPanResponderMove: (_, gestureState) => {
          const px = dragStartRef.current.x + gestureState.dx;
          const py = dragStartRef.current.y + gestureState.dy;
          physRef.current.cx = 2 * px - midX;
          physRef.current.cy = 2 * py - midY;
          updatePath(physRef.current.cx, physRef.current.cy);
        },
        onPanResponderRelease: () => {
          physRef.current.isDragging = false;
          onDragChangeRef.current?.(false);
          startSnapBack();
        },
        onPanResponderTerminate: () => {
          physRef.current.isDragging = false;
          onDragChangeRef.current?.(false);
          startSnapBack();
        },
        onPanResponderTerminationRequest: () => false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [x1, y1, x2, y2],
  );

  const restingPath = buildQuadraticPath(x1, y1, midX, midY, x2, y2);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.overlay, { width: windowWidth, height: overlayHeight }]}
    >
      {/* Visual SVG layer (non-blocking, full-screen height for unlimited stretching) */}
      <Svg
        pointerEvents="none"
        width={windowWidth}
        height={overlayHeight}
        style={StyleSheet.absoluteFill}
      >
        <Path
          ref={pathRef}
          d={Platform.OS === "web" ? webPathD : restingPath}
          stroke={ribbonColor}
          strokeWidth={2}
          strokeLinecap="butt"
          fill="none"
        />
      </Svg>

      {/* Targeted touch capture layer covering only the top-left ribbon corner */}
      <View
        {...panResponder.panHandlers}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: x1 + HIT_SLOP,
          height: y2 + HIT_SLOP,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 20,
  },
});

export default ElasticRibbonOverlay;
