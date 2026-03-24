"use client";
import { useState, useCallback } from "react";
import { CATEGORIES } from "@/lib/rapp";
import { format } from "date-fns";

type Block = {
  id: string;
  date: string;
  startTime: number;
  endTime: number;
  category: string;
  note?: string;
};

type Props = {
  date: string;
  blocks: Block[];
  onAdd: (block: Omit<Block, "id">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

// 30-min slots from 5:00 to 24:00 = 38 slots
const SLOT_START = 5 * 60; // 5:00 AM
const SLOT_END = 24 * 60;  // midnight
const SLOT_SIZE = 30;
const SLOTS = Array.from({ length: (SLOT_END - SLOT_START) / SLOT_SIZE }, (_, i) => SLOT_START + i * SLOT_SIZE);

function minutesToTime(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function TimeGrid({ date, blocks, onAdd, onDelete }: Props) {
  const [selecting, setSelecting] = useState(false);
  const [selectStart, setSelectStart] = useState<number | null>(null);
  const [selectEnd, setSelectEnd] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("working");
  const [note, setNote] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  // Find block occupying a slot
  const getBlockAtSlot = (slot: number) =>
    blocks.find((b) => b.startTime <= slot && b.endTime > slot);

  const handleSlotMouseDown = (slot: number) => {
    if (getBlockAtSlot(slot)) return;
    setSelecting(true);
    setSelectStart(slot);
    setSelectEnd(slot + SLOT_SIZE);
  };

  const handleSlotMouseEnter = (slot: number) => {
    if (!selecting || selectStart === null) return;
    setSelectEnd(slot + SLOT_SIZE);
  };

  const handleMouseUp = () => {
    if (selecting && selectStart !== null && selectEnd !== null) {
      setShowModal(true);
    }
    setSelecting(false);
  };

  const handleAdd = async () => {
    if (selectStart === null || selectEnd === null) return;
    const start = Math.min(selectStart, selectEnd - SLOT_SIZE);
    const end = Math.max(selectStart + SLOT_SIZE, selectEnd);
    await onAdd({ date, startTime: start, endTime: end, category: selectedCategory, note });
    setShowModal(false);
    setSelectStart(null);
    setSelectEnd(null);
    setNote("");
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await onDelete(id);
    setDeleting(null);
  };

  const isSelected = (slot: number) => {
    if (selectStart === null || selectEnd === null) return false;
    const s = Math.min(selectStart, selectEnd - SLOT_SIZE);
    const e = Math.max(selectStart + SLOT_SIZE, selectEnd);
    return slot >= s && slot < e;
  };

  return (
    <div className="select-none">
      {/* Hour labels */}
      <div className="flex mb-1 pl-0">
        <div className="w-10 flex-shrink-0" />
        <div className="flex flex-1 overflow-hidden">
          {SLOTS.filter((_, i) => i % 2 === 0).map((slot) => (
            <div
              key={slot}
              className="text-[10px] text-[#475569] font-mono-custom"
              style={{ flex: "0 0 calc(100% / " + SLOTS.length / 2 * 2 + ")", minWidth: 0 }}
            >
              {minutesToTime(slot)}
            </div>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div
        className="flex h-10 rounded-lg overflow-hidden border border-[#1a2035] cursor-crosshair"
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="w-10 flex-shrink-0 flex items-center justify-center text-[10px] text-[#475569] font-mono-custom bg-[#0c0f1a] border-r border-[#1a2035]">
          {format(new Date(date + "T12:00:00"), "d")}
        </div>
        <div className="flex flex-1">
          {SLOTS.map((slot) => {
            const block = getBlockAtSlot(slot);
            const cat = block ? CATEGORIES[block.category] : null;
            const sel = isSelected(slot);
            const isFirstOfBlock = block && block.startTime === slot;

            return (
              <div
                key={slot}
                className="relative flex-1 border-r border-[#1a2035]/40 transition-opacity"
                style={{
                  backgroundColor: block
                    ? cat?.color
                    : sel
                    ? "rgba(79,142,247,0.3)"
                    : "transparent",
                  opacity: deleting === block?.id ? 0.3 : 1,
                }}
                onMouseDown={() => handleSlotMouseDown(slot)}
                onMouseEnter={() => handleSlotMouseEnter(slot)}
                onDoubleClick={() => block && handleDelete(block.id)}
                title={block ? `${cat?.label} | ${minutesToTime(block.startTime)}–${minutesToTime(block.endTime)}${block.note ? " | " + block.note : ""}\n(double-click to delete)` : minutesToTime(slot)}
              >
                {isFirstOfBlock && block && (
                  <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[9px] text-white/80 font-mono-custom whitespace-nowrap overflow-hidden pointer-events-none">
                    {cat?.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add block modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0c0f1a] border border-[#1a2035] rounded-2xl p-6 w-80 shadow-2xl animate-slide-up">
            <h3 className="font-display font-bold text-white text-base mb-1">Add Time Block</h3>
            <p className="text-[#94a3b8] text-xs mb-4 font-mono-custom">
              {selectStart !== null && selectEnd !== null
                ? `${minutesToTime(Math.min(selectStart, selectEnd - SLOT_SIZE))} → ${minutesToTime(Math.max(selectStart + SLOT_SIZE, selectEnd))}`
                : ""}
            </p>

            <div className="grid grid-cols-3 gap-1.5 mb-4 max-h-48 overflow-y-auto">
              {Object.entries(CATEGORIES).map(([key, cat]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-all ${
                    selectedCategory === key
                      ? "ring-1 ring-white/20 bg-[#1a2035]"
                      : "hover:bg-[#111520]"
                  }`}
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="truncate text-[#94a3b8]">{cat.label}</span>
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-[#111520] border border-[#1a2035] text-white text-xs rounded-lg px-3 py-2 mb-4 outline-none focus:border-[#4f8ef7] transition-colors"
            />

            <div className="flex gap-2">
              <button
                onClick={() => { setShowModal(false); setSelectStart(null); setSelectEnd(null); }}
                className="flex-1 py-2 rounded-lg text-xs text-[#94a3b8] hover:text-white bg-[#111520] hover:bg-[#1a2035] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="flex-1 py-2 rounded-lg text-xs text-white bg-[#4f8ef7] hover:bg-[#3a7ae8] transition-all font-medium"
              >
                Add Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
