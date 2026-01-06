import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

export default function ViewGreeting() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState(false);
  const [displayText, setDisplayText] = useState("");
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    axios.get(`/api/greetings/${code}`)
      .then(res => setData(res.data))
      .catch(() => setError(true));
  }, [code]);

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

  useEffect(() => {
    if (opened && data?.type !== 'aniversario') {
      setIsEnvelopeOpen(true);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  }, [opened, data]);

  useEffect(() => {
    if (isEnvelopeOpen && data) {
      let index = 0;
      const interval = setInterval(() => {
        setDisplayText(data.content.message.slice(0, index));
        index++;
        if (index > data.content.message.length) clearInterval(interval);
      }, 35);
      return () => clearInterval(interval);
    }
  }, [isEnvelopeOpen, data]);

  useEffect(() => {
    if (isEnvelopeOpen && data?.type === 'aniversario') {
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
    }
  }, [isEnvelopeOpen, data]);

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const title = data?.content?.recipient_name ? `Para ${data.content.recipient_name}` : 'Saludo efímero';
    const text = data?.content?.message || 'Mira este saludo efímero ✨';
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        setShareMessage("Compartido con éxito");
      } else {
        await navigator.clipboard.writeText(url);
        setShareMessage("Enlace copiado");
      }
      setTimeout(() => setShareMessage(""), 2500);
    } catch (err) {
      setShareMessage("No se pudo compartir");
      setTimeout(() => setShareMessage(""), 2500);
    }
  };

  if (error) return <div className="h-screen flex items-center justify-center text-white">No encontrado o expirado.</div>;
  if (!data) return <div className="h-screen flex items-center justify-center text-white">Cargando...</div>;

  const annivStyle = data.content.bg_config || { bg1: '#0b1020', bg2: '#1b1030', accent: '#ff4d8d' };
  const templateGradientMap = {
    cosmic: 'from-[#0f172a] via-[#1d4ed8] to-[#8b5cf6]',
    sunrise: 'from-[#ff9a9e] via-[#fad0c4] to-[#fad0c4]',
    velvet: 'from-[#1b1030] via-[#2f143f] to-[#fe6f8d]',
    golden: 'from-[#1a1408] via-[#3d2b0f] to-[#d97706]',
    trophy: 'from-[#0f766e] via-[#22c55e] to-[#bef264]',
    comic: 'from-[#facc15] via-[#fb923c] to-[#f97316]',
  };
  const cardGradient = templateGradientMap[data.content.template_style] || 'from-primary to-pink-500';

  const CoverScreen = () => (
    <div 
      style={data.type === 'aniversario' ? { background: `linear-gradient(135deg, ${annivStyle.bg1}, ${annivStyle.bg2})` } : {}}
      className="fixed inset-0 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm cursor-pointer px-6 text-center"
      onClick={() => setOpened(true)}
    >
      <motion.div animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-8xl sm:text-9xl mb-10 drop-shadow-2xl">📩</motion.div>
      <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-widest italic">{data.content.recipient_name}</h2>
      <p className="text-white opacity-50 mt-4 animate-pulse text-sm sm:text-base">Toca para descubrir tu sorpresa</p>
    </div>
  );

  if (!opened) {
    return <CoverScreen />;
  }

  if (data.type === 'aniversario') {
    return (
      <div style={{ background: `linear-gradient(160deg, ${annivStyle.bg1}, ${annivStyle.bg2})` }} className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -left-10 top-10 w-52 h-52 bg-white/10 blur-3xl rounded-full" />
          <div className="absolute right-2/12 bottom-4 w-72 h-72 bg-primary/20 blur-3xl rounded-full" />
        </div>
        <ActionBar onShare={handleShare} shareMessage={shareMessage} tone="light" />
        <main className="w-full max-w-5xl grid lg:grid-cols-5 gap-6 relative z-10 text-white">
          <motion.section initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-10 sm:p-12 shadow-2xl space-y-6">
             <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="uppercase tracking-[8px] text-xs text-white/60">Aniversario</p>
                <h1 className="text-5xl sm:text-6xl font-black leading-none italic">Amor infinito</h1>
              </div>
              <span className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/70 text-xs">{data.content.mood || 'romántico'}</span>
             </div>

             <div className="grid grid-cols-4 gap-3 max-w-lg">
                <CounterPill num={timeLeft.days} label="Días" />
                <CounterPill num={timeLeft.hours} label="Hrs" />
                <CounterPill num={timeLeft.mins} label="Min" />
                <CounterPill num={timeLeft.secs} label="Seg" />
             </div>

             <div className="h-1 rounded-full bg-white/10">
                <div className="h-full bg-white/60 rounded-full w-3/4"></div>
             </div>

             <div onClick={() => setIsEnvelopeOpen(true)} className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-[2rem] min-h-[220px] flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all shadow-xl">
                {!isEnvelopeOpen ? <div className="text-center opacity-60"><span className="material-symbols-outlined text-6xl">drafts</span><p className="font-bold tracking-widest mt-4 uppercase">Abrir Carta</p></div> : 
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl sm:text-3xl italic leading-relaxed text-center font-light text-white/90">"{displayText}"</motion.p>}
             </div>

             <p className="text-white/70 text-sm text-center">Para {data.content.recipient_name} • De {data.content.sender_name}</p>
          </motion.section>

          <motion.section initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 bg-white/10 backdrop-blur-xl border border-white/10 rounded-[3rem] p-8 shadow-2xl space-y-6">
            {data.content.image_url && (
              <div className="rounded-2xl overflow-hidden border border-white/20 shadow-xl">
                <img src={data.content.image_url} alt="Recuerdo" className="w-full h-60 object-cover" />
              </div>
            )}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <p className="text-white/70 text-sm uppercase tracking-[4px]">Desde</p>
              <p className="text-2xl font-black" style={{ color: annivStyle.accent }}>{new Date(data.content.since_date || new Date()).toLocaleDateString()}</p>
              <p className="text-white/60 text-sm">Cada segundo desde esa fecha suma en el contador de recuerdos.</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <span className="px-3 py-2 rounded-full bg-white/10 border border-white/20 text-xs">Diseño {data.content.template_style || 'velvet'}</span>
              <span className="px-3 py-2 rounded-full bg-white/10 border border-white/20 text-xs">Autodestrucción en 15 días</span>
            </div>
          </motion.section>
        </main>
      </div>
    );
  }

  const MessageCard = (
    <div className={`rounded-[2rem] p-8 sm:p-10 bg-gradient-to-br ${cardGradient} text-white shadow-2xl relative overflow-hidden`}>
      <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="uppercase tracking-[6px] text-xs text-white/70">{data.type}</p>
          <span className="px-3 py-2 rounded-full bg-white/20 text-xs backdrop-blur-sm">{data.content.mood || 'emocionante'}</span>
        </div>
        <h2 className="text-4xl sm:text-5xl font-black leading-tight">{data.content.recipient_name}</h2>
        <p className="text-lg sm:text-xl leading-relaxed font-light italic">"{displayText || data.content.message}"</p>
        <p className="text-white/80 text-sm">De {data.content.sender_name}</p>
      </div>
    </div>
  );

  if (data.type === 'cumpleanos') {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-10 left-10 w-60 h-60 bg-primary/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 right-6 w-80 h-80 bg-indigo-600/30 blur-3xl rounded-full" />
        </div>
        <ActionBar onShare={handleShare} shareMessage={shareMessage} />
        <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-6 p-4 sm:p-8 relative z-10">
          <div className="lg:col-span-3 space-y-6">
            {MessageCard}
            <div className="grid sm:grid-cols-2 gap-4">
              <InfoTile icon="cake" label="Sorpresa" value="Listo para compartir" />
              <InfoTile icon="phone_iphone" label="Mobile friendly" value="Optimizado para pantallas pequeñas" />
            </div>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {data.content.image_url && (
              <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <img src={data.content.image_url} alt="Celebración" className="w-full h-72 object-cover" />
              </div>
            )}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <p className="text-white/70 text-sm uppercase tracking-[4px]">Plantilla</p>
              <p className="text-xl font-black">{data.content.template_style || 'cosmic'}</p>
              <p className="text-white/50 text-sm">Texturas dinámicas, confeti virtual y colores vibrantes para un cumpleaños inolvidable.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-amber-50 via-rose-50 to-white text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-12 left-12 w-64 h-64 bg-amber-200 blur-3xl rounded-full" />
        <div className="absolute bottom-0 right-10 w-72 h-72 bg-rose-200 blur-3xl rounded-full" />
      </div>
      <ActionBar onShare={handleShare} shareMessage={shareMessage} tone="dark" />
      <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-6 p-4 sm:p-8 relative z-10">
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl bg-white shadow-2xl p-6 sm:p-10 border border-amber-100">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="px-3 py-2 rounded-full bg-amber-100 text-amber-700 text-xs uppercase tracking-[4px]">Felicitación</span>
              <span className="text-xs text-amber-600">Mood: {data.content.mood || 'brillante'}</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-amber-900 mt-2">{data.content.recipient_name}</h2>
            <p className="text-lg sm:text-xl text-amber-800 leading-relaxed italic mt-4">"{displayText || data.content.message}"</p>
            <p className="text-amber-600 text-sm mt-6">Con admiración, {data.content.sender_name}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <InfoTile icon="military_tech" label="Logro" value="Celebración premium" light />
            <InfoTile icon="share" label="Compartir" value="Listo para redes" light />
            <InfoTile icon="timer" label="Vigencia" value="15 días activos" light />
          </div>
        </div>
        <div className="lg:col-span-2 space-y-4">
          {data.content.image_url && (
            <div className="rounded-3xl overflow-hidden border border-amber-100 shadow-xl">
              <img src={data.content.image_url} alt="Motivación" className="w-full h-72 object-cover" />
            </div>
          )}
          <div className="p-5 rounded-2xl bg-white shadow-xl border border-amber-100 space-y-2">
            <p className="text-xs uppercase tracking-[4px] text-amber-600">Plantilla</p>
            <p className="font-black text-amber-900 text-lg">{data.content.template_style || 'trophy'}</p>
            <p className="text-amber-700 text-sm">Ilustraciones audaces, cintas y luces para que la persona sienta orgullo inmediato.</p>
          </div>
        </div>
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

const InfoTile = ({ icon, label, value, light }) => (
  <div className={`rounded-2xl p-4 ${light ? 'bg-white shadow-lg border border-amber-100' : 'bg-white/10 border border-white/10'} flex items-center gap-3`}>
    <span className={`material-symbols-outlined ${light ? 'text-amber-500' : 'text-white/70'}`}>{icon}</span>
    <div>
      <p className={`text-xs uppercase tracking-[3px] ${light ? 'text-amber-500' : 'text-white/60'}`}>{label}</p>
      <p className={`font-bold ${light ? 'text-amber-900' : 'text-white'}`}>{value}</p>
    </div>
  </div>
);

const ActionBar = ({ onShare, shareMessage, tone = "dark" }) => (
  <div className="fixed top-4 left-0 right-0 flex justify-center px-4 z-50 pointer-events-none">
    <div className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-full border shadow-lg backdrop-blur-xl ${
      tone === "dark" ? 'bg-white text-amber-900 border-amber-100' : 'bg-white/10 text-white border-white/20'
    }`}>
      <button onClick={onShare} className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold ${
        tone === "dark" ? 'bg-amber-100 text-amber-800' : 'bg-white/20 text-white'
      }`}>
        <span className="material-symbols-outlined text-base">share</span>
        Compartir
      </button>
      <span className={`text-xs ${tone === "dark" ? 'text-amber-700' : 'text-white/80'}`}>
        {shareMessage || 'Comparte este saludo en segundos'}
      </span>
    </div>
  </div>
);
