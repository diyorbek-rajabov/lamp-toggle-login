import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Lamp from "./components/Lamp.jsx";
import LoginForm from "./components/LoginForm.jsx";

export default function App() {
  const [isOn, setIsOn] = useState(false);

  return (
    <main className="flex min-h-[100dvh] w-full justify-center">
      <div className="relative flex w-full max-w-[1100px] flex-col px-6 md:px-10">
        <p className="relative z-10 pt-8 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#3a3a3a] select-none">
          Pull the string to toggle login
        </p>

        <div className="flex flex-1 flex-col items-center justify-center gap-10 py-10 md:flex-row md:gap-[120px] md:py-0">
          <Lamp isOn={isOn} onToggle={() => setIsOn((v) => !v)} />

          {/* fixed-size slot so the lamp never shifts when the card appears */}
          <div className="relative z-10 flex min-h-[470px] w-[300px] items-center justify-center">
            <AnimatePresence>{isOn && <LoginForm key="login" />}</AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  );
}
