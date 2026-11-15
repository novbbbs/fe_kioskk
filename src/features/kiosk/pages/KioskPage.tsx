import { useState, useEffect } from 'react';
import { QrCode, HelpCircle } from 'lucide-react';

export default function KioskPage() {
  const [currentTime, setCurrentTime] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewMode, setViewMode] = useState<'scanner' | 'result'>('scanner');
  const [ticketCodeInput, setTicketCodeInput] = useState('SAL/26/10/031763');
  const [autoResetSeconds, setAutoResetSeconds] = useState(10);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isRedeemed, setIsRedeemed] = useState(false);

  // Realtime Clock Updater
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };
    updateClock();
    const clockInterval = setInterval(updateClock, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // Auto Reset Countdown Timer
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (viewMode === 'result') {
      if (autoResetSeconds > 0) {
        timer = setTimeout(() => {
          setAutoResetSeconds(prev => prev - 1);
        }, 1000);
      } else {
        resetScannerView();
      }
    }
    return () => clearTimeout(timer);
  }, [viewMode, autoResetSeconds]);

  const playScanChime = (type: 'scan' | 'success' | 'alert') => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'scan') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(1318.51, audioCtx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.45);
      } else if (type === 'alert') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch {
      console.log("AudioContext blocked or not supported on device.");
    }
  };

  const triggerScanSuccess = (rawCode?: string) => {
    if (isProcessing) return;
    setIsProcessing(true);

    const finalCode = (rawCode && rawCode.trim().length > 0) ? rawCode.trim() : 'SAL/26/10/031763';
    setTicketCodeInput(finalCode);
    setIsRedeemed(false);

    playScanChime('scan');

    setTimeout(() => {
      setIsProcessing(false);
      setViewMode('result');
      setAutoResetSeconds(10);
      playScanChime('success');
    }, 650);
  };

  const resetScannerView = () => {
    setViewMode('scanner');
    setIsProcessing(false);
    setAutoResetSeconds(10);
  };

  const toggleRedeemStatus = () => {
    setIsRedeemed(!isRedeemed);
    playScanChime(isRedeemed ? 'success' : 'alert');
  };

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col justify-between p-2 sm:p-2.5 relative transition-colors duration-500 ${isDarkMode ? 'bg-[#081726]' : 'bg-slate-100'}`}>
      
      {/* CSS Reset & Global Layout */}
      <style>{`
        html, body, #root {
          margin: 0;
          padding: 0;
          width: 100vw;
          height: 100vh;
          overflow: hidden !important;
        }
      `}</style>

      {/* Background Scenic Saloka Park */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <img 
          alt="Pemandangan Saloka Theme Park" 
          className={`w-full h-full object-cover object-center scale-105 filter transition-all duration-700 ${
            isDarkMode ? 'blur-[3px] brightness-[0.72] saturate-[1.1]' : 'blur-[2px] brightness-90'
          }`} 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCe8Gt2IpdQf0anguvPZZV0YXe640878XtG3YHkC1vcflg0UC8zOlMF_9kk3gphyCmIaNPYE4jRoMsIC4oS8iCQlmdVgj9sy950tvAsZJwZ-VtXBDsFF55VhWvO_Mjjwc8bA6EFyyc5Db6SsMHgM0WzUoAlLGROhcbJYZpdOYIGdzz7hpah9u8Htwr4pP5zHcySAlGb7aw8j3QqhIhAaeQMj9S7XAznt2FqGzP-83A"
        />
        <div className={`absolute inset-0 transition-colors duration-500 bg-gradient-to-b ${isDarkMode ? 'from-[#081726]/85 via-[#061e1b]/75 to-[#081726]/95 mix-blend-multiply' : 'from-white/30 to-white/30'}`}></div>
      </div>

      {/* TOP SYSTEM BAR */}
      <aside className={`relative z-25 w-full max-w-4xl mx-auto flex items-center justify-between px-3.5 py-1 rounded-xl border shadow-md text-xs backdrop-blur-md shrink-0 ${
        isDarkMode ? 'bg-slate-900/90 border-slate-700 text-slate-300' : 'bg-white/60 border-white/80 text-slate-700'
      }`}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="font-bold tracking-wider uppercase text-[9px]">LOKASCAN | Saloka Park Tuntang,Semarang</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-[9px] opacity-80">{currentTime || '10:04:06'} WIB</span>
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`px-2 py-0.5 rounded-lg border text-[9px] font-bold cursor-pointer ${
              isDarkMode ? 'bg-slate-800 border-slate-600 text-amber-400' : 'bg-white/80 border-slate-200 text-slate-700'
            }`}
          >
            {isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="relative z-20 w-full max-w-4xl mx-auto flex-1 flex flex-col items-center justify-center my-1 overflow-hidden">
        
        {/* STATE 1: SCANNER VIEW */}
        {viewMode === 'scanner' && (
          <div className="w-full rounded-3xl shadow-2xl overflow-hidden border border-white/80 text-slate-900 transition-all duration-500">
            
            {/* 1. HEADER SECTION */}
            <header className="bg-white px-4 py-2 sm:px-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center border border-emerald-200 bg-emerald-50 shadow-xs shrink-0 p-0.5">
                  <img 
                    src="/saloka.png" 
                    alt="Logo Saloka" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYZ8P3bTHn8oEIZlSxJ12vUYddyXogo-Hn4AeMTrjYl914i7MeBQiTuSMb3lDUvP1IUmmvhofU1nfBPCyF0LWgeC1Egf53obcQXFpdgA_LdALx7WBlVP_OhcDMnUTXzd_YfoJo3bvPpB22Od4UprvZbx0t4f6PQqDWftHOeu8gaOr0HAnaaBZYgrYw3VewkgQ6zGudMcr59JAYA6rpeUE-7xcWMOWWY8GS4HbZs7g';
                    }}
                  />
                </div>

                <div className="flex flex-col justify-center leading-none">
                  <span style={{ fontSize: '11px', color: '#065f46' }} className="font-extrabold tracking-wider uppercase">
                    SALOKA THEME PARK
                  </span>
                  <span style={{ fontSize: '11px', color: '#000000', marginTop: '1px' }} className="font-black tracking-tight uppercase">
                    CHECK TICKET MU
                  </span>
                </div>
              </div>

              <div className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 shadow-2xs flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] font-bold text-emerald-800 tracking-wide">Scanner Siap / Online</span>
              </div>
            </header>

            {/* 2. BODY SECTION */}
            <div className={`p-3 sm:p-4 flex flex-col justify-between transition-all duration-500 ${
              isDarkMode ? 'bg-white' : 'bg-white/40 backdrop-blur-md'
            }`}>
              
              {/* Dummy Status Banner (Transparan) untuk menyamakan tinggi persis dengan Banner Status di Result */}
              <section className="px-3.5 py-2 rounded-xl text-white opacity-0 pointer-events-none mb-1.5 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl font-black text-base shrink-0">✓</div>
                  <div>
                    <div className="text-[7.5px] uppercase font-bold">STATUS SCAN TIKET</div>
                    <h2 className="text-sm font-black uppercase">BELUM DIGUNAKAN</h2>
                  </div>
                </div>
              </section>

              {/* Konten Utama Scanner (Lebar Dibatasi dengan max-w-lg agar tidak kelebaran) */}
              <div className="flex-1 flex flex-col justify-center items-center my-0.5 space-y-2">
                
                {/* Kotak Scanner Optik */}
                <div className="flex flex-col items-center w-full max-w-lg">
                  <div className={`relative w-full h-20 sm:h-44 rounded-2xl p-2.5 shadow-inner border flex flex-col items-center justify-center overflow-visible ${
                    isDarkMode ? 'bg-slate-50 border-slate-200' : 'bg-emerald-50/40 border-emerald-200/60'
                  }`}>
                    <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-[2.5px] border-l-[2.5px] border-[#009753] rounded-tl-sm pointer-events-none"></div>
                    <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-[2.5px] border-r-[2.5px] border-[#009753] rounded-tr-sm pointer-events-none"></div>
                    <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-[2.5px] border-l-[2.5px] border-[#009753] rounded-bl-sm pointer-events-none"></div>
                    <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-[2.5px] border-r-[2.5px] border-[#009753] rounded-br-sm pointer-events-none"></div>

                    {isProcessing && (
                      <div className="absolute inset-0 bg-emerald-700/30 backdrop-blur-[2px] z-30 flex items-center justify-center rounded-2xl">
                        <span className="text-[9.5px] font-black uppercase text-white bg-emerald-950 px-2.5 py-1 rounded-full animate-pulse">
                          MEMVERIFIKASI...
                        </span>
                      </div>
                    )}

                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-7 h-7 rounded-lg border border-emerald-200 bg-white/90 shadow-xs mb-1 overflow-hidden flex items-center justify-center text-emerald-600">
                        <QrCode className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-[7.5px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-full border bg-emerald-100/90 text-emerald-800 border-emerald-200">
                        SENSOR SCANNER OPTIK AKTIF
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 text-center">
                    <h2 style={{ color: '#000000', fontSize: '13.5px' }} className="font-bold tracking-wide uppercase">
                      ARAHKAN BARCODE / QR CODE TIKET
                    </h2>
                  </div>
                </div>

                {/* Form Input Kode Tiket */}
                <div className="w-full max-w-lg">
                  <form 
                    className="relative flex items-center" 
                    onSubmit={(e) => { e.preventDefault(); triggerScanSuccess(ticketCodeInput); }}
                  >
                    <input 
                      type="text" 
                      value={ticketCodeInput}
                      onChange={(e) => setTicketCodeInput(e.target.value)}
                      style={{ color: '#000000' }}
                      className={`w-full pl-3 pr-24 py-1.5 border border-slate-300 rounded-xl text-[11px] font-semibold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#009753] placeholder-slate-400 shadow-xs ${
                        isDarkMode ? 'bg-white' : 'bg-white/80'
                      }`}
                      placeholder="KODE TIKET..."
                    />
                    <button 
                      type="submit" 
                      className="absolute right-1 px-3.5 py-1 bg-[#009753] hover:bg-[#007f46] text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                    >
                      Cek Tiket
                    </button>
                  </form>
                </div>

                {/* Panduan Pengecekan */}
                <div className={`w-full max-w-lg border rounded-xl p-2 shadow-xs ${
                  isDarkMode ? 'bg-slate-50 border-slate-200' : 'bg-white/50 border-slate-200/60'
                }`}>
                  <div className="flex items-center gap-1.5 mb-1 pb-1 border-b border-slate-200/60">
                    <span className="w-3 h-3 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[8px] font-bold">
                      <HelpCircle className="w-2 h-2" />
                    </span>
                    <span className="text-[8px] font-black uppercase tracking-wider text-emerald-900">
                      PANDUAN PENGECEKAN
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className={`border border-slate-200 rounded-lg p-1.5 shadow-2xs ${isDarkMode ? 'bg-white' : 'bg-white/80'}`}>
                      <p className="text-[8px] font-extrabold text-emerald-900">1. Siapkan Tiket</p>
                      <p className="text-[7px] leading-tight mt-0.2 text-slate-700">E-tiket HP atau fisik Saloka</p>
                    </div>
                    <div className={`border border-slate-200 rounded-lg p-1.5 shadow-2xs ${isDarkMode ? 'bg-white' : 'bg-white/80'}`}>
                      <p className="text-[8px] font-extrabold text-emerald-900">2. Dekatkan Kode</p>
                      <p className="text-[7px] leading-tight mt-0.2 text-slate-700">Posisikan ke kaca scanner optik</p>
                    </div>
                    <div className={`border border-slate-200 rounded-lg p-1.5 shadow-2xs ${isDarkMode ? 'bg-white' : 'bg-white/80'}`}>
                      <p className="text-[8px] font-extrabold text-emerald-900">3. Lihat Hasil</p>
                      <p className="text-[7px] leading-tight mt-0.2 text-slate-700">Nama & status gate langsung terbuka</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Dummy Action Buttons Row (Transparan) untuk menyamakan tinggi tombol bawah */}
              <div className="mt-1.5 pt-1 border-t border-slate-200 flex items-center justify-between opacity-0 pointer-events-none shrink-0">
                <button className="px-3 py-1 rounded-xl text-white font-black text-[10px]">Buka Gate Turnstile</button>
                <button className="px-3 py-1 rounded-xl text-white font-bold text-[10px]">Selesai</button>
              </div>

            </div>
          </div>
        )}

        {/* STATE 2: DETAIL VERIFIKASI TIKET */}
        {viewMode === 'result' && (
          <div className="w-full rounded-3xl shadow-2xl overflow-hidden border border-white/80 text-slate-900 transition-all duration-500">
            
            <header className="bg-white px-4 py-2.5 sm:px-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center border border-emerald-200 bg-emerald-50 shadow-xs shrink-0 p-0.5">
                  <img 
                    src="/saloka.png" 
                    alt="Logo Saloka" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYZ8P3bTHn8oEIZlSxJ12vUYddyXogo-Hn4AeMTrjYl914i7MeBQiTuSMb3lDUvP1IUmmvhofU1nfBPCyF0LWgeC1Egf53obcQXFpdgA_LdALx7WBlVP_OhcDMnUTXzd_YfoJo3bvPpB22Od4UprvZbx0t4f6PQqDWftHOeu8gaOr0HAnaaBZYgrYw3VewkgQ6zGudMcr59JAYA6rpeUE-7xcWMOWWY8GS4HbZs7g';
                    }}
                  />
                </div>
                <div className="flex flex-col justify-center leading-none">
                  <span style={{ fontSize: '12px', color: '#065f46' }} className="font-extrabold tracking-wider uppercase">
                    SALOKA THEME PARK
                  </span>
                  <span style={{ fontSize: '12px', color: '#000000', marginTop: '1px' }} className="font-black tracking-tight uppercase">
                    TIKET MU
                  </span>
                </div>
              </div>

              <div className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 shadow-2xs flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] font-bold text-emerald-800 tracking-wide">Scanner Siap / Online</span>
              </div>
            </header>

            <div className={`p-4 sm:p-5 flex flex-col justify-between transition-all duration-500 ${
              isDarkMode ? 'bg-white' : 'bg-white/40 backdrop-blur-md'
            }`}>
              
              <section className={`px-3.5 py-2.5 rounded-xl text-white flex items-center justify-between shadow-md shrink-0 ${isRedeemed ? 'bg-red-600' : 'bg-[#009753]'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#009753] font-black text-lg shrink-0">
                    {isRedeemed ? '✕' : '✓'}
                  </div>
                  <div>
                    <div className="text-[7.5px] uppercase font-bold tracking-wider bg-black/15 px-2 py-0.5 rounded-full w-fit mb-0.5">STATUS SCAN TIKET</div>
                    <h2 className="text-base sm:text-lg font-black uppercase tracking-wide leading-none">{isRedeemed ? 'SUDAH DIGUNAKAN' : 'BELUM DIGUNAKAN'}</h2>
                    <p className="text-[9.5px] text-emerald-100 mt-0.5">{isRedeemed ? 'Tiket sudah pernah digunakan.' : 'Tiket Masuk Wahana Aktif & Valid untuk 1 Orang'}</p>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mt-2.5 flex-1">
                
                {/* KOLOM 1 */}
                <div className={`rounded-xl p-2.5 border border-slate-200 flex flex-col justify-between text-left ${isDarkMode ? 'bg-slate-50' : 'bg-white/80'}`}>
                  <div>
                    <div className="flex justify-between items-center text-[9px] font-bold uppercase pb-1 border-b border-slate-200 text-slate-500">
                      <span>1. PEMILIK & PEMESAN TIKET</span>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <div>
                        <p className="text-[8px] font-bold uppercase text-slate-600">NAMA PELANGGAN</p>
                        <p className="text-xs font-extrabold text-slate-900 mt-0.2">Fafa</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-bold uppercase text-slate-600">EMAIL TERDAFTAR</p>
                        <p className="text-[10px] font-semibold text-slate-900 break-all mt-0.2">fafauziahputri@gmail.com</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-bold uppercase text-slate-600">NOMOR INVOICE</p>
                        <p className="text-[9.5px] font-mono font-medium text-slate-900 mt-0.2">SAL/5008/10/IGS26/SALE</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 border border-slate-200 bg-white rounded-lg p-1.5 flex items-center justify-between">
                    <span className="text-[8.5px] font-bold uppercase text-slate-700">Tanggal Pemesanan</span>
                    <span className="text-[10px] font-extrabold text-slate-900">28/10/2026</span>
                  </div>
                </div>

                {/* KOLOM 2 */}
                <div className={`rounded-xl p-2.5 border border-slate-200 flex flex-col justify-between text-left ${isDarkMode ? 'bg-slate-50' : 'bg-white/80'}`}>
                  <div>
                    <div className="flex justify-between items-center text-[9px] font-bold uppercase pb-1 border-b border-slate-200 text-slate-500">
                      <span>2. PRODUK & JADWAL KUNJUNGAN</span>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <div>
                        <p className="text-[8px] font-bold uppercase text-slate-600">NAMA PRODUK</p>
                        <p className="text-[10.5px] font-extrabold text-slate-900 mt-0.2 leading-tight">Saloka Web Saloka At Night Weekend</p>
                        <p className="text-[9.5px] text-slate-700 mt-0.2">Reguler At Night – Weekend</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <p className="text-[8px] font-bold uppercase text-slate-600 mb-0.5">TANGGAL KEDATANGAN / JATUH TEMPO</p>
                    <div className="border border-emerald-200 bg-emerald-50/80 rounded-lg p-2 flex items-center justify-between">
                      <div>
                        <p className="text-[10.5px] font-extrabold text-emerald-950">31 Oktober 2026</p>
                        <p className="text-[9px] font-mono text-emerald-800">31/10/2026</p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-extrabold text-[9px]">VALID</span>
                    </div>
                  </div>
                </div>

                {/* KOLOM 3 */}
                <div className={`rounded-xl p-2.5 border border-slate-200 flex flex-col justify-between text-left ${isDarkMode ? 'bg-slate-50' : 'bg-white/80'}`}>
                  <div>
                    <div className="flex justify-between items-center text-[9px] font-bold uppercase pb-1 border-b border-slate-200 text-slate-500">
                      <span>3. KODE BOOKING & RINCIAN</span>
                    </div>
                    <div className="mt-1.5 space-y-1.5">
                      <div>
                        <p className="text-[8px] font-bold uppercase text-slate-600">KODE BOOKING KIOSK</p>
                        <p className="text-[10.5px] font-mono font-extrabold text-slate-900 mt-0.2">202610312156474</p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-200 text-slate-700">
                        <span className="font-medium">SALESPERSON: KIOSK</span>
                        <span className="font-bold text-slate-900">Diskon: <strong className="text-emerald-700">0%</strong></span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-1 border-t border-slate-200">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[8px] font-bold uppercase text-slate-600">HARGA PER TIKET</span>
                      <span className="text-[8.5px] text-slate-700">Jumlah: 1 Tiket</span>
                    </div>
                    <p className="text-sm font-black text-slate-900 mt-0.2">Rp 85.000,00</p>
                    <p className="text-[8px] italic text-slate-600 mt-0.2">*Total Pembayaran: Rp 85.000,00 (1 Tiket belum dicetak)</p>
                  </div>
                </div>

              </div>

              {/* Action Buttons Row */}
              <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center justify-between shrink-0">
                <button 
                  onClick={toggleRedeemStatus}
                  className={`px-3 py-1.5 rounded-xl text-white font-black text-[10.5px] shadow-sm cursor-pointer transition-all ${
                    isRedeemed ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#009753]'
                  }`}
                >
                  {isRedeemed ? 'Batalkan Redeem (Reset)' : 'Buka Gate Turnstile (Redeem)'}
                </button>

                <button 
                  onClick={resetScannerView}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <span>Selesai / Scan Tiket Berikutnya</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-800 font-mono text-[9.5px]">{autoResetSeconds}s</span>
                </button>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* FOOTER KIOSK GUIDE BAR COMPACT */}
      <footer className="relative z-25 w-full max-w-4xl mx-auto bg-[#081829] border border-slate-700 rounded-xl px-3 py-1 shadow-lg flex items-center justify-between text-white text-xs shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-4.5 h-4.5 rounded-md bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold shrink-0 text-[8.5px]">
            i
          </div>
          <div className="flex-1 leading-tight">
            <p className="font-bold text-[8px]">
              Arahkan barcode tiket Anda ke scanner di bawah layar untuk memeriksa tiket lainnya.
            </p>
            <p className="text-[8px] text-emerald-400">
              Silakan melangkah maju melewati gate turnstile setelah lampu indikator berwarna hijau.
            </p>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-700/60 shadow-xs flex items-center gap-1.5 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[9px] font-bold text-emerald-300 tracking-wide">Scanner Siap / Online</span>
        </div>
      </footer>
    </div>
  );
}