import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ChatInputProps {
  onSubmit: (text: string) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSubmit,
  disabled = false,
  placeholder = "What did you eat? e.g. 2 eggs, avocado toast...",
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text || disabled || loading) return;
    setError(null);
    setLoading(true);
    try {
      await onSubmit(text);
      setValue("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 pb-6 md:pb-4 md:relative md:bottom-auto md:p-0">
      <motion.form
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto rounded-2xl bg-surface-elevated border border-white/10 shadow-xl overflow-hidden"
      >
        <div className="flex gap-2 p-2">
          <textarea
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={placeholder}
            rows={1}
            disabled={disabled || loading}
            className="flex-1 min-h-[44px] max-h-32 resize-none bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-0 disabled:opacity-60"
          />
          <motion.button
            type="submit"
            disabled={!value.trim() || disabled || loading}
            whileTap={{ scale: 0.98 }}
            className="self-end px-4 py-2.5 rounded-xl bg-accent-primary text-white font-medium disabled:opacity-50 disabled:pointer-events-none hover:bg-indigo-600 transition-colors"
          >
            {loading ? "..." : "Add"}
          </motion.button>
        </div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-2 text-sm text-red-400"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.form>
    </div>
  );
}
