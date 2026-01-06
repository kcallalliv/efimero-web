import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const anniversaryColors = [
  { name: 'Noche', bg1: '#0b1020', bg2: '#1b1030', accent: '#ff4d8d' },
  { name: 'Pasión', bg1: '#2b0505', bg2: '#4a0e0e', accent: '#ff3333' },
  { name: 'Místico', bg1: '#1a0b2e', bg2: '#310e5e', accent: '#a855f7' },
  { name: 'Dorado', bg1: '#1a1408', bg2: '#3d2b0f', accent: '#ffd700' },
];

const themes = [
  { id: 'cumpleanos', label: 'Cumpleaños', icon: 'celebration', color: 'from-pink-500 to-rose-600', desc: 'Para un día lleno de alegría.' },
  { id: 'aniversario', label: 'Aniversario', icon: 'favorite', color: 'from-purple-600 to-indigo-700', desc: 'Celebra el tiempo juntos.' },
  { id: 'felicitacion', label: 'Felicitación', icon: 'auto_awesome', color: 'from-amber-400 to-orange-600', desc: 'Reconoce sus logros.' },
];

export default function CreateGreeting() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  
  // UN SOLO ESTADO UNIFICADO (Corregido)
  const [formData, setFormData] = useState({ 
    type: 'cumpleanos', 
    recipient_name: '', 
    sender_name: '', 
    message: '',
    since_date: new Date().toISOString().split('T')[0], 
    bg_config: anniversaryColors[0] 
  });

  const handleSubmit = async () => {
    if (!formData.recipient_name || !formData.message) return alert("Por favor completa los campos.");
    setLoading(true);
    try {
      const res = await axios.post('/api/greetings', {
        type: formData.type,
        content: { ...formData, theme: formData.type }
      });
      setGeneratedLink(`${window.location.origin}${res.data.url}`);
      setStep(3);
    } catch (error) { 
      alert("Error al conectar con el servidor.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row overflow-hidden font-display">
      <div className="mesh-gradient" />

      {/* SECCIÓN IZQUIERDA: Visual/Inspiradora (Solo visible en Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 p-16 flex-col justify-between relative overflow-hidden">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="text-primary font-black tracking-widest text-sm uppercase">Momentos Efímeros</h2>
          <h1 className="text-7xl font-black mt-6 leading-none italic">Crea una <br/> sorpresa <br/> inolvidable.</h1>
        </motion.div>
        
        <div className="space-y-4">
          <p className="text-white/40 text-sm max-w-xs">Los mensajes se autodestruyen en 15 días, haciendo cada saludo único y temporal.</p>
          <div className="flex gap-2">
            {[1,2,3].map(i => <div key={i} className={`h-1 rounded-full transition-all ${step === i ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`} />)}
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA: Formulario (Adaptable) */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div 
          layout
          className="w-full max-w-[540px] bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col min-h-[600px]"
        >
          {/* Header del Formulario */}
          <div className="p-8 border-b border-white/5 flex items-center gap-4">
            {step > 1 && step < 3 && (
              <button onClick={() => setStep(step - 1)} className="size-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
            )}
            <h3 className="font-bold text-lg">{step === 3 ? "¡Listo!" : "Nuevo Saludo"}</h3>
          </div>

          <div className="p-8 flex-1 overflow-y-auto no-scrollbar">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <div>
                    <h4 className="text-2xl font-black">Elige el motivo</h4>
                    <p className="text-white/40 text-sm">Cada tema tiene su propia animación mágica.</p>
                  </div>
                  <div className="grid gap-4">
                    {themes.map(t => (
                      <button 
                        key={t.id} 
                        onClick={() => { setFormData({...formData, type: t.id}); setStep(2); }}
                        className={`group p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-primary transition-all text-left flex items-center gap-4`}
                      >
                        <div className={`size-14 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                          <span className="material-symbols-outlined text-3xl text-white">{t.icon}</span>
                        </div>
                        <div>
                          <p className="font-bold text-lg">{t.label}</p>
                          <p className="text-white/30 text-xs">{t.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                  <div className="space-y-6">
                    <div className="group">
                      <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1 mb-2 block">Destinatario</label>
                      <input className="w-full h-16 rounded-2xl bg-white/5 border border-white/10 px-6 text-white text-lg focus:ring-2 focus:ring-primary/50 outline-none transition-all" placeholder="Ej. Mi persona favorita" value={formData.recipient_name} onChange={e => setFormData({...formData, recipient_name: e.target.value})} />
                    </div>

                    <div className="group">
                      <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1 mb-2 block">Mensaje Especial</label>
                      <textarea className="w-full min-h-[140px] rounded-2xl bg-white/5 border border-white/10 p-6 text-white text-lg focus:ring-2 focus:ring-primary/50 outline-none transition-all" placeholder="Escribe aquí tu sorpresa..." value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
                    </div>

                    {formData.type === 'aniversario' && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-6">
                        <div>
                          <label className="text-[10px] font-black uppercase text-primary tracking-widest mb-3 block">Fecha de Inicio</label>
                          <input type="date" className="w-full h-12 rounded-xl bg-white/10 border-none px-4 text-white" value={formData.since_date} onChange={e => setFormData({...formData, since_date: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase text-primary tracking-widest mb-3 block">Estilo Visual</label>
                          <div className="flex gap-3">
                            {anniversaryColors.map(col => (
                              <button key={col.name} onClick={() => setFormData({...formData, bg_config: col})} style={{ background: col.bg2 }} className={`size-10 rounded-full border-4 ${formData.bg_config.name === col.name ? 'border-primary' : 'border-transparent'} transition-all`} />
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    <div className="group">
                      <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1 mb-2 block">De parte de</label>
                      <input className="w-full h-16 rounded-2xl bg-white/5 border border-white/10 px-6 text-white" placeholder="Tu nombre" value={formData.sender_name} onChange={e => setFormData({...formData, sender_name: e.target.value})} />
                    </div>
                  </div>

                  <button 
                    onClick={handleSubmit} 
                    disabled={loading}
                    className="w-full h-18 py-5 bg-primary text-white rounded-full font-black text-xl shadow-[0_20px_40px_rgba(238,43,140,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-30"
                  >
                    {loading ? "PREPARANDO..." : "GENERAR SALUDO ✨"}
                  </button>
                </motion.div>
              )}

              {step === 3 && (
                <div className="text-center py-10 space-y-8">
                  <span className="material-symbols-outlined text-8xl text-green-400 drop-shadow-[0_0_20px_rgba(74,222,128,0.3)]">verified</span>
                  <h2 className="text-4xl font-black italic">¡Magia Creada!</h2>
                  <div className="bg-white/5 p-6 rounded-3xl border border-white/10 break-all text-xs font-mono text-white/50">{generatedLink}</div>
                  <button onClick={() => {navigator.clipboard.writeText(generatedLink); alert("Copiado!");}} className="w-full py-5 bg-white text-black rounded-full font-black text-lg">COPIAR ENLACE</button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}