import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

export default function ViewGreeting() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState(false);
  const [displayText, setDisplayText] = useState("");
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    axios.get(`/api/greetings/${code}`)
      .then(res => setData(res.data))
      .catch(() => setError(true));
  }, [code]);

  // Contador
  useEffect(() => {
    if (data?.type === 'aniversario' && data.content.since_date) {
      const timer = setInterval(() => {
        const diff = Math.max(0, Date.now() - new Date(data.content.since_date).getTime());
        const sec = Math.floor(diff / 1000);
        setTimeLeft({
          days: Math.floor(sec / 86400),
          hours: Math.floor((sec % 86400) / 3600),
          mins: Math.floor((sec % 3600) / 60),
          secs: sec % 60
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [data]);

  // Typewriter
  useEffect(() => {
    if (isEnvelopeOpen && data) {
      let index = 0;
      const interval = setInterval(() => {
        setDisplayText(data.content.message.slice(0, index));
        index++;
        if (index > data.content.message.length) clearInterval(interval);
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isEnvelopeOpen, data]);

  if (error) return <div className="h-screen flex items-center justify-center text-white">No encontrado o expirado.</div>;
  if (!data) return <div className="h-screen flex items-center justify-center text-white">Cargando...</div>;

  const annivStyle = data.content.bg_config || { bg1: '#0b1020', bg2: '#1b1030', accent: '#ff4d8d' };

  if (!opened) {
    return (
      <div 
        style={data.type === 'aniversario' ? { background: `linear-gradient(135deg, ${annivStyle.bg1}, ${annivStyle.bg2})` } : {}}
        className="fixed inset-0 flex flex-col items-center justify-center bg-slate-900 cursor-pointer"
        onClick={() => setOpened(true)}
      >
        <motion.div animate={{ y: [0, -30, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-9xl mb-10 drop-shadow-2xl">📩</motion.div>
        <h2 className="text-4xl font-black text-white uppercase tracking-widest italic">{data.content.recipient_name}</h2>
        <p className="text-white opacity-40 mt-4 animate-pulse">Toca para descubrir tu sorpresa</p>
      </div>
    );
  }

  // DISEÑO ANIVERSARIO PREMIUM
  if (data.type === 'aniversario') {
    return (
      <div style={{ background: `linear-gradient(160deg, ${annivStyle.bg1}, ${annivStyle.bg2})` }} className="min-h-screen w-full flex items-center justify-center p-4">
        <main className="w-full max-w-4xl grid md:grid-cols-12 gap-6 relative z-10">
          <motion.section initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} className="md:col-span-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 text-center shadow-2xl">
             <h1 className="text-6xl md:text-8xl font-black mb-4 leading-none text-white uppercase italic">Aniversario</h1>
             <p className="text-2xl" style={{ color: annivStyle.accent }}>Para: {data.content.recipient_name}</p>
             <div className="grid grid-cols-4 gap-4 mt-12 max-w-lg mx-auto">
                <CounterPill num={timeLeft.days} label="Días" />
                <CounterPill num={timeLeft.hours} label="Hrs" />
                <CounterPill num={timeLeft.mins} label="Min" />
                <CounterPill num={timeLeft.secs} label="Seg" />
             </div>
          </motion.section>

          <section onClick={() => setIsEnvelopeOpen(true)} className="md:col-span-12 bg-white/5 backdrop-blur-lg border border-white/10 p-10 rounded-[3rem] min-h-[300px] flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all shadow-xl">
             {!isEnvelopeOpen ? <div className="text-center opacity-40"><span className="material-symbols-outlined text-7xl">drafts</span><p className="font-bold tracking-widest mt-4 uppercase">Abrir Carta</p></div> : 
             <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl italic leading-relaxed text-center font-light text-white/90">"{displayText}"</motion.p>}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-16 rounded-[4rem] shadow-2xl text-center max-w-md border-4 border-primary">
        <h1 className="text-6xl font-black mb-6 text-primary">{data.type.toUpperCase()}</h1>
        <p className="text-2xl italic text-gray-700 font-light">"{data.content.message}"</p>
        <p className="mt-10 font-bold opacity-30 tracking-[5px] uppercase text-xs">— {data.content.sender_name}</p>
      </div>
    </div>
  );
}

const CounterPill = ({ num, label }) => (
  <div className="bg-white/10 border border-white/10 p-5 rounded-3xl text-center backdrop-blur-md">
    <div className="text-3xl font-black text-white">{num}</div>
    <div className="text-[10px] uppercase font-bold opacity-40 tracking-widest">{label}</div>
  </div>
);