import { useState, useRef } from "react";
import type { MouseEvent } from "react";

interface Pill {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

interface Drawing {
  startX: number;
  startY: number;
  width: number;
  height: number;
}

interface Dragging {
  id: string;
  startX: number;
  startY: number;
}

const MIN_PILL_SIZE = 40;
const MIN_PART_SIZE = 20;
const BORDER_RADIUS = 20;

function generateRandomColor() {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return `rgb(${r},${g},${b})`;
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function App() {
  const [pills, setPills] = useState<Pill[]>([]);
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const [splitLines, setSplitLines] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const y = e.clientY - bounds.top;
    setSplitLines({ x, y });

    if (drawing) {
      const width = Math.max(MIN_PILL_SIZE, x - drawing.startX);
      const height = Math.max(MIN_PILL_SIZE, y - drawing.startY);
      setDrawing({ ...drawing, width, height });
    }
  };

const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.target !== containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - bounds.left;
    const startY = e.clientY - bounds.top;
    setDrawing({ startX, startY, width: MIN_PILL_SIZE, height: MIN_PILL_SIZE });
  };

  const handleMouseUp = () => {
    if (drawing) {
      const newPill: Pill = {
        id: generateId(),
        x: drawing.startX,
        y: drawing.startY,
        width: drawing.width,
        height: drawing.height,
        color: generateRandomColor(),
      };
      setPills((prev) => [...prev, newPill]);
      setDrawing(null);
    }
  };

  const handleSplit = () => {
    setPills((prevPills) => {
      let newPills: Pill[] = [];
      prevPills.forEach((pill) => {
        const xLine = splitLines.x;
        const yLine = splitLines.y;
        const intersectsX = xLine > pill.x && xLine < pill.x + pill.width;
        const intersectsY = yLine > pill.y && yLine < pill.y + pill.height;

        if (intersectsX) {
          const leftWidth = xLine - pill.x;
          const rightWidth = pill.width - leftWidth;
          if (leftWidth >= MIN_PART_SIZE && rightWidth >= MIN_PART_SIZE) {
            newPills.push(
              { ...pill, id: generateId(), width: leftWidth },
              { ...pill, id: generateId(), x: xLine, width: rightWidth }
            );
          } else {
            newPills.push({ ...pill });
          }
        } else if (intersectsY) {
          const topHeight = yLine - pill.y;
          const bottomHeight = pill.height - topHeight;
          if (topHeight >= MIN_PART_SIZE && bottomHeight >= MIN_PART_SIZE) {
            newPills.push(
              { ...pill, id: generateId(), height: topHeight },
              { ...pill, id: generateId(), y: yLine, height: bottomHeight }
            );
          } else {
            newPills.push({ ...pill });
          }
        } else {
          newPills.push(pill);
        }
      });
      return newPills;
    });
  };

  const startDrag = (e: React.MouseEvent<HTMLDivElement>, id: string) => {
    if (!containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - bounds.left;
    const startY = e.clientY - bounds.top;
    setDragging({ id, startX, startY });
  };

  const handleDrag = (e: MouseEvent<HTMLDivElement>) => {
    if (!dragging || !containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const y = e.clientY - bounds.top;
    const dx = x - dragging.startX;
    const dy = y - dragging.startY;

    setPills((prev) =>
      prev.map((pill) => {
        if (pill.id === dragging.id) {
          return {
            ...pill,
            x: pill.x + dx,
            y: pill.y + dy,
          };
        }
        return pill;
      })
    );
    setDragging({ ...dragging, startX: x, startY: y });
  };

  const stopDrag = () => {
    setDragging(null);
  };

  return (
    <>
      <h1 className="p-10 font-bold text-xl font-mono text-slate-600">
        live long and prosper
      </h1>
      <div
        ref={containerRef}
        className="relative w-full h-[90vh] bg-slate-100"
        onMouseMove={(e) => {
          handleMouseMove(e);
          handleDrag(e);
        }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onClick={handleSplit}
        onMouseLeave={stopDrag}
      >

        <div
          className="absolute bg-black opacity-30 w-px h-full pointer-events-none"
          style={{ left: splitLines.x }}
        />
        <div
          className="absolute bg-black opacity-30 h-px w-full pointer-events-none"
          style={{ top: splitLines.y }}
        />

        {pills.map((pill) => (
          <div
            key={pill.id}
            onMouseDown={(e) => startDrag(e, pill.id)}
            onMouseUp={stopDrag}
            className="absolute border border-black cursor-move"
            style={{
              left: pill.x,
              top: pill.y,
              width: pill.width,
              height: pill.height,
              backgroundColor: pill.color,
              borderRadius: BORDER_RADIUS,
            }}
          ></div>
        ))}

        {drawing && (
          <div
            className="absolute border-2 border-dashed border-blue-500 bg-blue-200/30"
            style={{
              left: drawing.startX,
              top: drawing.startY,
              width: drawing.width,
              height: drawing.height,
              borderRadius: BORDER_RADIUS,
            }}
          ></div>
        )}
      </div>
    </>
  );
}

export default App;
