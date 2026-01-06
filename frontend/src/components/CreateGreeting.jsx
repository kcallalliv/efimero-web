import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const anniversaryColors = [
  { name: 'Noche', bg1: '#0b1020', bg2: '#1b1030', accent: '#ff4d8d' },
  { name: 'Pasión', bg1: '#2b0505', bg2: '#4a0e0e', accent: '#ff3333' },
  { name: 'Místico', bg1: '#1a0b2e', bg2: '#310e5e', accent: '#a855f7' },
  { name: 'Dorado', bg1: '#1a1408', bg2: '#3d2b0f', accent: '#ffd700' },
];

const themes = [
  { id: 'cumpleanos', label: 'Cumpleaños', icon: 'celebration', color: 'from-[#ff9a9e] via-[#fad0c4] to-[#fad0c4]', desc: 'Explosión de color y alegría inmediata.', badge: 'FIESTA' },
  { id: 'aniversario', label: 'Aniversario', icon: 'favorite', color: 'from-[#251435] via-[#4d1c4a] to-[#fe6f8d]', desc: 'Sofisticado, romántico y envolvente.', badge: 'ROMANCE' },
  { id: 'felicitacion', label: 'Felicitación', icon: 'auto_awesome', color: 'from-[#facc15] via-[#fb923c] to-[#fb7185]', desc: 'Energía para celebrar logros y victorias.', badge: 'LOGROS' },
];

const templateStyles = {
  cumpleanos: [
    { id: 'cosmic', title: 'Fiesta Cósmica', gradient: 'from-[#0f172a] via-[#1d4ed8] to-[#8b5cf6]', description: 'Constelaciones, destellos neón y confeti flotante.' },
    { id: 'sunrise', title: 'Amanecer Pop', gradient: 'from-[#ff9a9e] via-[#fad0c4] to-[#fad0c4]', description: 'Cálido, alegre y súper fotogénico.' },
  ],
  aniversario: [
    { id: 'velvet', title: 'Velvet Love', gradient: 'from-[#1b1030] via-[#2f143f] to-[#fe6f8d]', description: 'Luces bajas, brillo íntimo y elegancia moderna.' },
    { id: 'golden', title: 'Bruma Dorada', gradient: 'from-[#1a1408] via-[#3d2b0f] to-[#d97706]', description: 'Texturas doradas y aire editorial.' },
  ],
  felicitacion: [
    { id: 'trophy', title: 'Trofeo Brillante', gradient: 'from-[#0f766e] via-[#22c55e] to-[#bef264]', description: 'Vibrante, lleno de cintas y badges.' },
    { id: 'comic', title: 'Comic Boom', gradient: 'from-[#facc15] via-[#fb923c] to-[#f97316]', description: 'Tipografías audaces y explosiones gráficas.' },
  ],
};

const inspirationLibrary = {
  cumpleanos: [
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1520854221050-0f4caff449fb?auto=format&fit=crop&w=1200&q=80',
  ],
  aniversario: [
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1528838063470-07f5e5f74f7f?auto=format&fit=crop&w=1200&q=80',
  ],
  felicitacion: [
    'https://images.unsplash.com/photo-1500099817043-86d46000d58f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1508919801845-fc2ae1bc1d1d?auto=format&fit=crop&w=1200&q=80',
  ],
};

const moods = [
  { id: 'epic', label: 'Épico', icon: 'auto_awesome' },
  { id: 'sweet', label: 'Dulce', icon: 'favorite' },
  { id: 'funny', label: 'Divertido', icon: 'sentiment_satisfied' },
];

export default function CreateGreeting() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({ 
    type: 'cumpleanos', 
    recipient_name: '', 
    sender_name: '', 
    message: '',
    since_date: new Date().toISOString().split('T')[0], 
    bg_config: anniversaryColors[0],
    template_style: templateStyles['cumpleanos'][0].id,
    image_url: inspirationLibrary['cumpleanos'][0],
    mood: moods[0].id,
  });

  const currentTemplates = useMemo(() => templateStyles[formData.type] || [], [formData.type]);

  const handleImageUpload = (file) => {
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setFormData({ ...formData, image_url: reader.result });
      setUploading(false);
    };
    reader.onerror = () => setUploading(false);
    reader.readAsDataURL(file);
  };

  const handleThemeSelect = (themeId) => {
    const templates = templateStyles[themeId] || [];
    setFormData({
      ...formData,
      type: themeId,
      template_style: templates[0]?.id || '',
      image_url: inspirationLibrary[themeId]?.[0] || formData.image_url,
      bg_config: formData.bg_config?.name ? formData.bg_config : anniversaryColors[0]
    });
    setStep(2);
  };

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

      <div className="hidden lg:flex lg:w-1/2 p-10 xl:p-16 flex-col justify-between relative overflow-hidden">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          <p className="text-primary font-black tracking-[8px] text-xs uppercase">Momentos Efímeros</p>
          <h1 className="text-6xl xl:text-7xl font-black leading-tight italic drop-shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
            Diseña saludos que vibren, <span className="text-primary">emocionen</span> y se recuerden.
          </h1>
          <div className="flex flex-wrap gap-2 text-white/60 text-sm">
            <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10">Responsive</span>
            <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10">Plantillas animadas</span>
            <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10">Compartible al instante</span>
          </div>
        </motion.div>

        <div className="space-y-4">
          <p className="text-white/40 text-sm max-w-sm">Los mensajes se autodestruyen en 15 días. Cada saludo es una pieza efímera diseñada solo para ese momento.</p>
          <div className="flex gap-2">
            {[1,2,3].map(i => <div key={i} className={`h-1 rounded-full transition-all ${step === i ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`} />)}
          </div>
        </div>
      </div>

      {/* Hero compacto para mobile */}
      <div className="lg:hidden px-4 pt-6 pb-2">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0b122b] via-[#1c1147] to-[#ff2c92] p-6 border border-white/10 shadow-xl">
          <div className="absolute -left-6 -top-10 w-36 h-36 bg-white/10 blur-3xl rounded-full" />
          <div className="absolute right-0 bottom-0 w-40 h-40 bg-primary/30 blur-3xl rounded-full" />
          <div className="relative space-y-3">
            <p className="text-[11px] uppercase tracking-[6px] text-white/60">Momentos Efímeros</p>
            <h2 className="text-3xl font-black leading-tight">Crea saludos hermosos, rápidos y efímeros.</h2>
            <p className="text-white/80 text-sm">Diseños 2026 con microinteracciones, colores vibrantes y full responsive.</p>
            <div className="flex gap-2 flex-wrap">
              <Badge>CTA brillantes</Badge>
              <Badge>Listo para móvil</Badge>
              <Badge>Plantillas creativas</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <motion.div 
          layout
          className="w-full max-w-[1200px] bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col min-h-[640px]"
        >
          <div className="p-6 sm:p-8 border-b border-white/5 flex items-center gap-4 justify-between flex-wrap">
            <div className="flex items-center gap-4">
              {step > 1 && step < 3 && (
                <button onClick={() => setStep(step - 1)} className="size-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <span className="material-symbols-outlined">arrow_back</span>
                </button>
              )}
              <div>
                <p className="text-xs uppercase tracking-[6px] text-white/40">Paso {step} de 3</p>
                <h3 className="font-black text-xl sm:text-2xl">{step === 3 ? "¡Listo!" : "Crea tu saludo inmersivo"}</h3>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              <span className="px-3 py-2 rounded-full bg-white/5 text-xs text-white/60 border border-white/10">Diseño adaptativo</span>
              <span className="px-3 py-2 rounded-full bg-white/5 text-xs text-white/60 border border-white/10">Guardado seguro</span>
              <div className="flex-1 min-w-[180px] h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary via-[#8b5cf6] to-cyan-400 transition-all"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex-1 overflow-y-auto no-scrollbar">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 items-center">
                    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1a1f3f] via-[#302163] to-[#fe2a8c] p-8 sm:p-10 shadow-2xl border border-white/10">
                      <div className="absolute -left-10 -top-16 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
                      <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-primary/20 rounded-full blur-3xl" />
                      <div className="relative space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 border border-white/20 text-xs uppercase tracking-[4px] text-white/70">
                          <span className="material-symbols-outlined text-base text-white">auto_awesome</span>
                          Nuevo look
                        </div>
                        <h4 className="text-3xl sm:text-4xl font-black leading-tight">Momentos Efímeros ahora luce más vistoso, centrado y expresivo.</h4>
                        <p className="text-white/80 max-w-2xl text-sm sm:text-base">Diseña saludos que vibren y se adapten a cualquier pantalla. Colores amigables, contraste cuidado y microinteracciones que inspiran a tocar.</p>
                        <div className="flex flex-wrap gap-2 text-xs text-white/80">
                          <Badge>Animaciones suaves</Badge>
                          <Badge>CTA brillantes</Badge>
                          <Badge>Layout centrado</Badge>
                          <Badge>Modo móvil optimizado</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 shadow-xl space-y-3">
                      <div className="flex items-center gap-2 text-white/80">
                        <span className="material-symbols-outlined text-primary">palette</span>
                        <p className="text-sm font-semibold">Cómo escoger tu estilo</p>
                      </div>
                      <ul className="text-white/60 text-sm space-y-2 list-disc list-inside">
                        <li>Elige el motivo y mira cómo cambia el color, iconografía y energía.</li>
                        <li>Los botones ahora son tarjetas con brillo, sombras y barras de progreso.</li>
                        <li>Prueba en móvil: todo queda centrado y con toque “tap friendly”.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {themes.map(t => (
                      <motion.button 
                        key={t.id} 
                        whileHover={{ y: -4, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleThemeSelect(t.id)}
                        className="group relative overflow-hidden p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-primary transition-all text-left flex flex-col gap-5 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
                      >
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity bg-gradient-to-br from-primary/40 via-transparent to-white/10" />
                        <div className="flex items-center gap-3 relative z-10">
                          <div className={`size-14 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                            <span className="material-symbols-outlined text-3xl text-white">{t.icon}</span>
                          </div>
                          <div>
                            <p className="font-black text-lg flex items-center gap-2">{t.label} <span className="px-2 py-1 rounded-full text-[10px] bg-white/10 text-white/70">{t.badge}</span></p>
                            <p className="text-white/40 text-xs">{t.desc}</p>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden relative z-10">
                          <div className="h-full w-1/2 bg-primary/70 group-hover:w-full transition-all"></div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-white/60 relative z-10">
                          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">vibration</span> Vibra emocional</span>
                          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">phone_iphone</span> Responsive</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                  <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
                    <div className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <InputChip label="Destinatario" placeholder="Ej. Mi persona favorita" value={formData.recipient_name} onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })} />
                        <InputChip label="De parte de" placeholder="Tu nombre" value={formData.sender_name} onChange={(e) => setFormData({ ...formData, sender_name: e.target.value })} />
                      </div>

                      <div className="group">
                        <Label>Mensaje con emoción</Label>
                        <textarea className="w-full min-h-[140px] rounded-2xl bg-white/5 border border-white/10 p-6 text-white text-lg focus:ring-2 focus:ring-primary/50 outline-none transition-all" placeholder="Escribe aquí tu sorpresa..." value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
                        <p className="text-white/30 text-xs mt-2">Consejo UX: inicia con el nombre del destinatario y cierra con una promesa o guiño futuro.</p>
                      </div>

                      {formData.type === 'aniversario' && (
                        <motion.div initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-6">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <Label>Fecha de inicio</Label>
                              <input type="date" className="w-full h-12 rounded-xl bg-white/10 border-none px-4 text-white" value={formData.since_date} onChange={e => setFormData({...formData, since_date: e.target.value})} />
                            </div>
                            <div>
                              <Label>Estilo Visual</Label>
                              <div className="flex gap-3 flex-wrap">
                                {anniversaryColors.map(col => (
                                  <button key={col.name} onClick={() => setFormData({...formData, bg_config: col})} style={{ background: col.bg2 }} className={`size-10 rounded-full border-4 ${formData.bg_config?.name === col.name ? 'border-primary' : 'border-transparent'} transition-all`} />
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <Label>Mood del mensaje</Label>
                          <div className="flex gap-2 flex-wrap">
                            {moods.map(m => (
                              <button key={m.id} onClick={() => setFormData({ ...formData, mood: m.id })} className={`px-4 py-2 rounded-full border ${formData.mood === m.id ? 'border-primary bg-primary/20 text-white' : 'border-white/10 text-white/70'} flex items-center gap-2`}>
                                <span className="material-symbols-outlined text-sm">{m.icon}</span> {m.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-3">
                          <Label>Imagen o cover (URL)</Label>
                          <input className="w-full h-12 rounded-2xl bg-white/5 border border-white/10 px-4 text-white placeholder:text-white/40" placeholder="Pega un enlace de imagen" value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} />
                          <div className="flex gap-2 overflow-auto no-scrollbar">
                            {(inspirationLibrary[formData.type] || []).map((img) => (
                              <button key={img} onClick={() => setFormData({ ...formData, image_url: img })} className="relative rounded-xl overflow-hidden border border-white/10 min-w-[120px] h-[70px]">
                                <img src={img} className="object-cover w-full h-full" alt="inspiración" />
                                {formData.image_url === img && <span className="absolute inset-0 bg-primary/40 border-2 border-primary"></span>}
                              </button>
                            ))}
                          </div>
                          <div className="border border-dashed border-white/20 rounded-2xl p-3 flex flex-col sm:flex-row gap-3 items-center">
                            <input id="file-input" type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                            <label htmlFor="file-input" className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm cursor-pointer hover:bg-white/20 transition">Subir imagen</label>
                            <p className="text-white/50 text-xs flex-1">Puedes subir una imagen (se enviará como base64) o pegar un URL. {uploading ? "Cargando..." : ""}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <Label>Estética de la tarjeta</Label>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {currentTemplates.map((tpl) => (
                            <motion.button key={tpl.id} whileHover={{ scale: 1.01 }} onClick={() => setFormData({ ...formData, template_style: tpl.id })} className={`p-4 rounded-2xl border ${formData.template_style === tpl.id ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'} flex flex-col gap-2`}>
                              <div className={`h-20 rounded-xl bg-gradient-to-br ${tpl.gradient}`} />
                              <p className="font-bold text-sm">{tpl.title}</p>
                              <p className="text-white/40 text-xs leading-relaxed">{tpl.description}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <PreviewCard data={formData} />
                    </div>
                  </div>

                  <button 
                    onClick={handleSubmit} 
                    disabled={loading}
                    className="w-full h-18 py-5 bg-primary text-white rounded-full font-black text-lg shadow-[0_20px_40px_rgba(238,43,140,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-30"
                  >
                    {loading ? "PREPARANDO..." : "GENERAR SALUDO ✨"}
                  </button>
                </motion.div>
              )}

              {step === 3 && (
                <div className="text-center py-10 space-y-8">
                  <span className="material-symbols-outlined text-8xl text-green-400 drop-shadow-[0_0_20px_rgba(74,222,128,0.3)]">verified</span>
                  <h2 className="text-4xl font-black italic">¡Magia Creada!</h2>
                  <p className="text-white/60 text-sm max-w-md mx-auto">Comparte el enlace o cópialo. El saludo se verá increíble en móvil y desktop.</p>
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

const Label = ({ children }) => (
  <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1 mb-2 block">{children}</label>
);

const Badge = ({ children }) => (
  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] uppercase tracking-[2px]">{children}</span>
);

const InputChip = ({ label, ...props }) => (
  <div className="group">
    <Label>{label}</Label>
    <input className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-6 text-white text-base focus:ring-2 focus:ring-primary/50 outline-none transition-all" {...props} />
  </div>
);

const PreviewCard = ({ data }) => {
  const template = templateStyles[data.type]?.find(t => t.id === data.template_style);
  const gradient = template ? template.gradient : 'from-primary to-pink-600';
  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white/60 text-sm">
          <span className="material-symbols-outlined text-primary">visibility</span>
          Vista previa instantánea
        </div>
        <span className="text-[10px] uppercase tracking-[3px] text-white/50">{data.mood}</span>
      </div>
      <div className={`rounded-3xl p-6 bg-gradient-to-br ${gradient} relative overflow-hidden min-h-[220px]`}>
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
        <div className="relative flex flex-col h-full gap-3 text-white drop-shadow-lg">
          <p className="text-xs uppercase tracking-[4px] opacity-80">{data.type}</p>
          <h3 className="text-3xl font-black leading-tight">{data.recipient_name || 'Nombre aquí'}</h3>
          <p className="text-white/80 leading-relaxed italic max-h-24 overflow-hidden">"{data.message || 'Añade un mensaje que haga sonreír o suspirar'}"</p>
          <div className="flex items-center gap-3 mt-auto">
            {data.image_url && <img src={data.image_url} alt="preview" className="w-12 h-12 rounded-2xl object-cover border border-white/40" />}
            <div>
              <p className="text-white/70 text-xs">De</p>
              <p className="font-bold">{data.sender_name || 'Tú'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
