import React, { useState } from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

type Props = { values: number[]; color: string; grid: string; dotFill: string };

const HEIGHT = 130;
const PAD_X = 14;
const PAD_Y = 14;

// line chart of the last scores (0-100)
export default function ScoreTrend({ values, color, grid, dotFill }: Props) {
  const [w, setW] = useState(0);

  const innerW = Math.max(w - PAD_X * 2, 1);
  const innerH = HEIGHT - PAD_Y * 2;
  const pts = values.map((v, i) => ({
    x: PAD_X + (values.length === 1 ? innerW / 2 : (i * innerW) / (values.length - 1)),
    y: PAD_Y + (1 - Math.min(100, Math.max(0, v)) / 100) * innerH,
  }));

  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  const first = pts[0];
  const area = pts.length > 1 ? `${line} L${last.x.toFixed(1)},${HEIGHT - PAD_Y} L${first.x.toFixed(1)},${HEIGHT - PAD_Y} Z` : "";

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
      {w > 0 ? (
        <Svg width={w} height={HEIGHT}>
          {[0, 50, 100].map((g) => {
            const y = PAD_Y + (1 - g / 100) * innerH;
            return <Line key={g} x1={PAD_X} x2={w - PAD_X} y1={y} y2={y} stroke={grid} strokeWidth={1} strokeDasharray="4 6" />;
          })}
          {area ? <Path d={area} fill={color} opacity={0.12} /> : null}
          <Path d={line} stroke={color} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {pts.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === pts.length - 1 ? 6 : 4}
              fill={i === pts.length - 1 ? color : dotFill}
              stroke={color}
              strokeWidth={2.5}
            />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}