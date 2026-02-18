import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Limits {
  limit_calories: number;
  limit_protein: number;
  limit_carbs: number;
  limit_fat: number;
}

interface LimitEditorModalProps {
  initial: Limits;
  onSave: (limits: Limits) => Promise<void>;
  onClose: () => void;
}

export function LimitEditorModal({ initial, onSave, onClose }: LimitEditorModalProps) {
  const [cal, setCal] = useState(String(initial.limit_calories));
  const [protein, setProtein] = useState(String(initial.limit_protein));
  const [carbs, setCarbs] = useState(String(initial.limit_carbs));
  const [fat, setFat] = useState(String(initial.limit_fat));
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        limit_calories: Number(cal) || 2000,
        limit_protein: Number(protein) || 150,
        limit_carbs: Number(carbs) || 250,
        limit_fat: Number(fat) || 65,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-2xl bg-surface-elevated border border-white/10 p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Edit daily limits</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Calories (kcal)</label>
              <input
                type="number"
                min={0}
                value={cal}
                onChange={(e) => setCal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Protein (g)</label>
              <input
                type="number"
                min={0}
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Carbs (g)</label>
              <input
                type="number"
                min={0}
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Fat (g)</label>
              <input
                type="number"
                min={0}
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-accent-primary"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-accent-primary text-white font-medium hover:bg-indigo-600 disabled:opacity-50 transition-colors"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
