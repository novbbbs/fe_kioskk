import { useState, useEffect, useRef } from 'react';
import { QrCode, HelpCircle } from 'lucide-react';

interface TicketDetail {
  code: string;
  is_redeem: boolean | number;
  customerName?: string;
  customerWhatsapp?: string;
  invoiceNumber?: string;
  orderDate?: string;
  productName?: string;
  productVariant?: string;
  visitDateLabel?: string;
  visitDateRaw?: string;
  bookingCode?: string;
  salesperson?: string;
  discountText?: string;
  pricePerTicket?: string;
  quantityText?: string;
  paymentNote?: string;
}

const DEFAULT_TICKET_DATA: TicketDetail = {
  code: '',
  is_redeem: false,
  customerName: 'Fafa',
  customerWhatsapp: '088806650914',
  invoiceNumber: 'SAL/5008/10/IGS26/SALE',
  orderDate: '28/10/2026',
  productName: 'Saloka Web Saloka At Night Weekend',
  productVariant: 'Reguler At Night – Weekend',
  visitDateLabel: '31 Oktober 2026',
  visitDateRaw: '31/10/2026',
  bookingCode: '202610312156474',
  salesperson: 'KIOSK',
  discountText: '0%',
  pricePerTicket: 'Rp 85.000,00',
  quantityText: '1 Tiket',
  paymentNote: '*Total Pembayaran: Rp 85.000,00 (1 Tiket belum dicetak)',
};

export default function KioskPage() {
  const [currentTime, setCurrentTime] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewMode, setViewMode] = useState<'scanner' | 'result'>('scanner');
  const [ticketCodeInput, setTicketCodeInput] = useState('');
  const [ticketDetail, setTicketDetail] = useState<TicketDetail>(DEFAULT_TICKET_DATA);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const ticketCodeInputRef = useRef<HTMLInputElement | null>(null);

  // Status sudah digunakan otomatis dibaca dari is_redeem
  const isRedeemed = Boolean(ticketDetail.is_redeem);

  // Auto focus ke field cek tiket saat di mode scanner
  useEffect(() => {
    if (viewMode === 'scanner') {
      const focusTimer = setTimeout(() => {
        ticketCodeInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(focusTimer);
    }
  }, [viewMode]);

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

  const playScanChime = (type: 'scan' | 'success' | 'alert') => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      console.log('AudioContext blocked or not supported on device.');
    }
  };

  // Ganti isi fungsi ini dengan fetch API backend Anda, lalu set `is_redeem` dari response API
  const fetchTicketByCode = async (code: string): Promise<TicketDetail> => {
    const simulatedIsRedeem = code.toUpperCase().endsWith('-USED');

    return {
      ...DEFAULT_TICKET_DATA,
      code,
      is_redeem: simulatedIsRedeem,
    };
  };

  const triggerScanSuccess = async (rawCode?: string) => {
    const finalCode = rawCode ? rawCode.trim() : '';
    if (!finalCode || isProcessing) {
      ticketCodeInputRef.current?.focus();
      return;
    }

    setIsProcessing(true);
    playScanChime('scan');

    try {
      const data = await fetchTicketByCode(finalCode);
      const redeemed = Boolean(data.is_redeem);

      setTimeout(() => {
        setTicketDetail({ ...data, is_redeem: redeemed });
        setTicketCodeInput('');
        setIsProcessing(false);
        setViewMode('result');
        playScanChime(redeemed ? 'alert' : 'success');
      }, 650);
    } catch {
      setIsProcessing(false);
      playScanChime('alert');
    }
  };

  const resetScannerView = () => {
    setTicketCodeInput('');
    setViewMode('scanner');
    setIsProcessing(false);
  };

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex flex-col justify-between p-2.5 sm:p-3.5 relative transition-colors duration-500 ${
        isDarkMode ? 'bg-[#03050a]' : 'bg-slate-100'
      }`}
    >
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
            isDarkMode ? 'blur-[3px] brightness-[0.28] contrast-110' : 'blur-[2px] brightness-90'
          }`}
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCe8Gt2IpdQf0anguvPZZV0YXe640878XtG3YHkC1vcflg0UC8zOlMF_9kk3gphyCmIaNPYE4jRoMsIC4oS8iCQlmdVgj9sy950tvAsZJwZ-VtXBDsFF55VhWvO_Mjjwc8bA6EFyyc5Db6SsMHgM0WzUoAlLGROhcbJYZpdOYIGdzz7hpah9u8Htwr4pP5zHcySAlGb7aw8j3QqhIhAaeQMj9S7XAznt2FqGzP-83A"
        />
        <div
          className={`absolute inset-0 transition-colors duration-500 bg-gradient-to-b ${
            isDarkMode
              ? 'from-[#03060d]/85 via-[#050914]/80 to-[#02040a]/90'
              : 'from-white/30 to-white/30'
          }`}
        ></div>
      </div>

      {/* TOP SYSTEM BAR */}
      <aside
        className={`relative z-25 w-full max-w-5xl mx-auto flex items-center justify-between px-4 py-1.5 rounded-xl border shadow-md text-xs backdrop-blur-md shrink-0 transition-colors duration-500 ${
          isDarkMode
            ? 'bg-[#090e1a]/90 border-slate-800/90 text-slate-200'
            : 'bg-white/75 border-white/80 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="font-bold tracking-wider uppercase text-[11px]">
            LOKASCAN | Saloka Park Tuntang, Semarang
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-medium text-[11px] opacity-85">{currentTime || '10:04:06'} WIB</span>
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold cursor-pointer backdrop-blur-sm transition-colors ${
              isDarkMode
                ? 'bg-[#11192c] border-slate-700 text-amber-300 hover:bg-[#18233d]'
                : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
            }`}
          >
            {isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="relative z-20 w-full max-w-5xl mx-auto flex-1 flex flex-col items-center justify-center my-2 overflow-hidden">
        {/* STATE 1: SCANNER VIEW */}
        {viewMode === 'scanner' && (
          <div
            className={`w-full rounded-3xl shadow-2xl overflow-hidden border transition-all duration-500 ${
              isDarkMode
                ? 'border-slate-800/90 text-slate-100 shadow-black/70'
                : 'border-white/80 text-slate-900'
            }`}
          >
            {/* 1. HEADER SECTION */}
            <header
              className={`backdrop-blur-md px-5 py-3 sm:px-6 border-b flex items-center justify-between transition-colors duration-500 ${
                isDarkMode
                  ? 'bg-[#0c1322]/95 border-slate-800'
                  : 'bg-white/80 border-white/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center border shadow-xs shrink-0 p-1 ${
                    isDarkMode
                      ? 'border-emerald-500/30 bg-emerald-950/70'
                      : 'border-emerald-200 bg-emerald-50/90'
                  }`}
                >
                  <img
                    src="/saloka.png"
                    alt="Logo Saloka"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://lh3.googleusercontent.com/aida-public/AB6AXuBYZ8P3bTHn8oEIZlSxJ12vUYddyXogo-Hn4AeMTrjYl914i7MeBQiTuSMb3lDUvP1IUmmvhofU1nfBPCyF0LWgeC1Egf53obcQXFpdgA_LdALx7WBlVP_OhcDMnUTXzd_YfoJo3bvPpB22Od4UprvZbx0t4f6PQqDWftHOeu8gaOr0HAnaaBZYgrYw3VewkgQ6zGudMcr59JAYA6rpeUE-7xcWMOWWY8GS4HbZs7g';
                    }}
                  />
                </div>

                <div className="flex flex-col justify-center leading-none">
                  <span
                    style={{ fontSize: '12.5px' }}
                    className={`font-extrabold tracking-wider uppercase ${
                      isDarkMode ? 'text-emerald-400' : 'text-[#065f46]'
                    }`}
                  >
                    SALOKA THEME PARK
                  </span>
                  <span
                    style={{ fontSize: '13.5px', marginTop: '2px' }}
                    className={`font-black tracking-tight uppercase ${
                      isDarkMode ? 'text-white' : 'text-black'
                    }`}
                  >
                    CHECK TICKET MU
                  </span>
                </div>
              </div>

              <div
                className={`px-3.5 py-1.5 rounded-full border shadow-2xs flex items-center gap-2 shrink-0 ${
                  isDarkMode
                    ? 'bg-emerald-950/75 border-emerald-700/60'
                    : 'bg-emerald-50/95 border-emerald-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span
                  className={`text-[11px] font-bold tracking-wide ${
                    isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
                  }`}
                >
                  Scanner Siap / Online
                </span>
              </div>
            </header>

            {/* 2. BODY SECTION */}
            <div
              className={`px-5 py-5 sm:px-7 sm:py-6 flex flex-col justify-center items-center transition-all duration-500 backdrop-blur-md ${
                isDarkMode ? 'bg-[#070b14]/92' : 'bg-white/55'
              }`}
            >
              {/* Konten Utama Scanner */}
              <div className="w-full flex flex-col justify-center items-center space-y-3.5">
                {/* Kotak Scanner Optik */}
                <div className="flex flex-col items-center w-full max-w-lg">
                  <div
                    className={`relative w-full max-w-sm h-36 sm:h-44 rounded-2xl p-4 shadow-inner border flex flex-col items-center justify-center overflow-visible transition-colors ${
                      isDarkMode
                        ? 'bg-[#04070e]/95 border-slate-800/90'
                        : 'bg-white/65 border-white/80'
                    }`}
                  >
                    <div className="absolute top-3 left-3 w-5 h-5 border-t-[3px] border-l-[3px] border-[#009753] rounded-tl-md pointer-events-none"></div>
                    <div className="absolute top-3 right-3 w-5 h-5 border-t-[3px] border-r-[3px] border-[#009753] rounded-tr-md pointer-events-none"></div>
                    <div className="absolute bottom-3 left-3 w-5 h-5 border-b-[3px] border-l-[3px] border-[#009753] rounded-bl-md pointer-events-none"></div>
                    <div className="absolute bottom-3 right-3 w-5 h-5 border-b-[3px] border-r-[3px] border-[#009753] rounded-br-md pointer-events-none"></div>

                    {isProcessing && (
                      <div
                        className={`absolute inset-0 backdrop-blur-[2px] z-30 flex items-center justify-center rounded-2xl ${
                          isDarkMode ? 'bg-emerald-950/60' : 'bg-emerald-700/30'
                        }`}
                      >
                        <span className="text-xs font-black uppercase text-white bg-emerald-900 border border-emerald-500/40 px-4 py-1.5 rounded-full animate-pulse">
                          MEMVERIFIKASI...
                        </span>
                      </div>
                    )}

                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-11 h-11 rounded-xl border shadow-xs mb-2 overflow-hidden flex items-center justify-center ${
                          isDarkMode
                            ? 'border-emerald-500/30 bg-[#0d1628] text-emerald-400'
                            : 'border-emerald-200 bg-white/95 text-emerald-600'
                        }`}
                      >
                        <QrCode className="w-6 h-6" />
                      </div>
                      <span
                        className={`text-[10px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full border ${
                          isDarkMode
                            ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60'
                            : 'bg-emerald-100/95 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        SENSOR SCANNER OPTIK AKTIF
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 text-center">
                    <h2
                      style={{
                        fontSize: '16px',
                        color: isDarkMode ? '#f1f5f9' : '#000000',
                      }}
                      className={`font-extrabold tracking-wide uppercase ${
                        isDarkMode ? 'text-slate-100' : 'text-black'
                      }`}
                    >
                      ARAHKAN BARCODE / QR CODE TIKET
                    </h2>
                  </div>
                </div>

                {/* Form Input Kode Tiket */}
                <div className="w-full max-w-lg">
                  <form
                    className="relative flex items-center"
                    onSubmit={(e) => {
                      e.preventDefault();
                      triggerScanSuccess(ticketCodeInput);
                    }}
                  >
                    <input
                      ref={ticketCodeInputRef}
                      type="text"
                      autoFocus
                      value={ticketCodeInput}
                      onChange={(e) => setTicketCodeInput(e.target.value)}
                      className={`w-full pl-4 pr-32 py-2.5 border rounded-xl text-sm font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#009753] shadow-xs transition-colors ${
                        isDarkMode
                          ? 'bg-[#04070e] border-slate-700/90 text-white placeholder-slate-500'
                          : 'bg-white/90 border-slate-300/90 text-black placeholder-slate-400'
                      }`}
                      placeholder="Masukkan atau scan kode tiket..."
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 px-5 py-1.5 bg-[#009753] hover:bg-[#007f46] text-white rounded-lg text-xs font-extrabold cursor-pointer"
                    >
                      Cek Tiket
                    </button>
                  </form>
                </div>

                {/* Panduan Pengecekan */}
                <div
                  className={`w-full max-w-lg border rounded-2xl p-3 shadow-xs transition-colors ${
                    isDarkMode
                      ? 'bg-[#0b1120]/95 border-slate-800/90'
                      : 'bg-white/70 border-white/80'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 mb-2 pb-1.5 border-b ${
                      isDarkMode ? 'border-slate-800' : 'border-slate-200/80'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                      <HelpCircle className="w-2.5 h-2.5" />
                    </span>
                    <span
                      className={`text-[10.5px] font-black uppercase tracking-wider ${
                        isDarkMode ? 'text-emerald-400' : 'text-emerald-950'
                      }`}
                    >
                      PANDUAN PENGECEKAN
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div
                      className={`border rounded-xl p-2.5 shadow-2xs transition-colors ${
                        isDarkMode
                          ? 'bg-[#060a14] border-slate-800'
                          : 'bg-white/95 border-slate-100'
                      }`}
                    >
                      <p
                        className={`text-xs font-extrabold ${
                          isDarkMode ? 'text-emerald-300' : 'text-emerald-950'
                        }`}
                      >
                        1. Siapkan Tiket
                      </p>
                      <p
                        className={`text-[10.5px] leading-snug mt-0.5 ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        E-tiket HP atau fisik Saloka
                      </p>
                    </div>
                    <div
                      className={`border rounded-xl p-2.5 shadow-2xs transition-colors ${
                        isDarkMode
                          ? 'bg-[#060a14] border-slate-800'
                          : 'bg-white/95 border-slate-100'
                      }`}
                    >
                      <p
                        className={`text-xs font-extrabold ${
                          isDarkMode ? 'text-emerald-300' : 'text-emerald-950'
                        }`}
                      >
                        2. Dekatkan Kode
                      </p>
                      <p
                        className={`text-[10.5px] leading-snug mt-0.5 ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        Posisikan ke kaca scanner optik
                      </p>
                    </div>
                    <div
                      className={`border rounded-xl p-2.5 shadow-2xs transition-colors ${
                        isDarkMode
                          ? 'bg-[#060a14] border-slate-800'
                          : 'bg-white/95 border-slate-100'
                      }`}
                    >
                      <p
                        className={`text-xs font-extrabold ${
                          isDarkMode ? 'text-emerald-300' : 'text-emerald-950'
                        }`}
                      >
                        3. Lihat Hasil
                      </p>
                      <p
                        className={`text-[10.5px] leading-snug mt-0.5 ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        Nama & status gate langsung terbuka
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STATE 2: DETAIL VERIFIKASI TIKET */}
        {viewMode === 'result' && (
          <div
            className={`w-full rounded-3xl shadow-2xl overflow-hidden border transition-all duration-500 ${
              isDarkMode
                ? 'border-slate-800/90 text-slate-100 shadow-black/70'
                : 'border-white/80 text-slate-900'
            }`}
          >
            <header
              className={`backdrop-blur-md px-5 py-3 sm:px-6 border-b flex items-center justify-between transition-colors duration-500 ${
                isDarkMode
                  ? 'bg-[#0c1322]/95 border-slate-800'
                  : 'bg-white/80 border-white/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center border shadow-xs shrink-0 p-1 ${
                    isDarkMode
                      ? 'border-emerald-500/30 bg-emerald-950/70'
                      : 'border-emerald-200 bg-emerald-50/90'
                  }`}
                >
                  <img
                    src="/saloka.png"
                    alt="Logo Saloka"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://lh3.googleusercontent.com/aida-public/AB6AXuBYZ8P3bTHn8oEIZlSxJ12vUYddyXogo-Hn4AeMTrjYl914i7MeBQiTuSMb3lDUvP1IUmmvhofU1nfBPCyF0LWgeC1Egf53obcQXFpdgA_LdALx7WBlVP_OhcDMnUTXzd_YfoJo3bvPpB22Od4UprvZbx0t4f6PQqDWftHOeu8gaOr0HAnaaBZYgrYw3VewkgQ6zGudMcr59JAYA6rpeUE-7xcWMOWWY8GS4HbZs7g';
                    }}
                  />
                </div>
                <div className="flex flex-col justify-center leading-none">
                  <span
                    style={{ fontSize: '12.5px' }}
                    className={`font-extrabold tracking-wider uppercase ${
                      isDarkMode ? 'text-emerald-400' : 'text-[#065f46]'
                    }`}
                  >
                    SALOKA THEME PARK
                  </span>
                  <span
                    style={{ fontSize: '13.5px', marginTop: '2px' }}
                    className={`font-black tracking-tight uppercase ${
                      isDarkMode ? 'text-white' : 'text-black'
                    }`}
                  >
                    TIKET MU
                  </span>
                </div>
              </div>

              <div
                className={`px-3.5 py-1.5 rounded-full border shadow-2xs flex items-center gap-2 shrink-0 ${
                  isDarkMode
                    ? 'bg-emerald-950/75 border-emerald-700/60'
                    : 'bg-emerald-50/95 border-emerald-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span
                  className={`text-[11px] font-bold tracking-wide ${
                    isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
                  }`}
                >
                  Scanner Siap / Online
                </span>
              </div>
            </header>

            <div
              className={`p-5 sm:p-6 flex flex-col justify-between transition-all duration-500 backdrop-blur-md ${
                isDarkMode ? 'bg-[#070b14]/92' : 'bg-white/55'
              }`}
            >
              <section
                className={`px-4 py-3 rounded-2xl text-white flex items-center justify-between shadow-md shrink-0 ${
                  isRedeemed ? 'bg-red-600/90' : 'bg-[#009753]/90'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl shadow-sm flex items-center justify-center font-black text-xl shrink-0 ${
                      isDarkMode ? 'bg-[#060a14]' : 'bg-white/95'
                    } ${isRedeemed ? 'text-red-500' : 'text-[#009753]'}`}
                  >
                    {isRedeemed ? '✕' : '✓'}
                  </div>
                  <div>
                    <div className="text-[9px] uppercase font-bold tracking-wider bg-black/30 px-2 py-0.5 rounded-full w-fit mb-0.5">
                      STATUS SCAN TIKET
                    </div>
                    <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide leading-none">
                      {isRedeemed ? 'SUDAH DIGUNAKAN' : 'BELUM DIGUNAKAN'}
                    </h2>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      {isRedeemed
                        ? 'Tiket sudah pernah digunakan.'
                        : 'Tiket Masuk Wahana Aktif & Valid untuk 1 Orang'}
                    </p>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 flex-1">
                {/* KOLOM 1 */}
                <div
                  className={`rounded-2xl p-3.5 border flex flex-col justify-between text-left transition-colors ${
                    isDarkMode
                      ? 'bg-[#0c1322]/95 border-slate-800 text-slate-100'
                      : 'bg-white/90 border-white/80 text-slate-900'
                  }`}
                >
                  <div>
                    <div
                      className={`flex justify-between items-center text-[10px] font-bold uppercase pb-1.5 border-b ${
                        isDarkMode
                          ? 'border-slate-800 text-slate-400'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>1. PEMILIK & PEMESAN TIKET</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div>
                        <p
                          className={`text-[9px] font-bold uppercase ${
                            isDarkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          NAMA PELANGGAN
                        </p>
                        <p
                          className={`text-sm font-extrabold mt-0.5 ${
                            isDarkMode ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {ticketDetail.customerName || '-'}
                        </p>
                      </div>
                      <div>
                        <p
                          className={`text-[9px] font-bold uppercase ${
                            isDarkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          NOMOR WHATSAPP
                        </p>
                        <p
                          className={`text-xs font-mono font-semibold mt-0.5 ${
                            isDarkMode ? 'text-slate-200' : 'text-slate-900'
                          }`}
                        >
                          {ticketDetail.customerWhatsapp || '-'}
                        </p>
                      </div>
                      <div>
                        <p
                          className={`text-[9px] font-bold uppercase ${
                            isDarkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          NOMOR INVOICE
                        </p>
                        <p
                          className={`text-xs font-mono font-medium mt-0.5 ${
                            isDarkMode ? 'text-slate-200' : 'text-slate-900'
                          }`}
                        >
                          {ticketDetail.invoiceNumber || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-3 border rounded-xl p-2 flex items-center justify-between ${
                      isDarkMode
                        ? 'border-slate-800 bg-[#060a14]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        isDarkMode ? 'text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      Tanggal Pemesanan
                    </span>
                    <span
                      className={`text-xs font-extrabold ${
                        isDarkMode ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {ticketDetail.orderDate || '-'}
                    </span>
                  </div>
                </div>

                {/* KOLOM 2 */}
                <div
                  className={`rounded-2xl p-3.5 border flex flex-col justify-between text-left transition-colors ${
                    isDarkMode
                      ? 'bg-[#0c1322]/95 border-slate-800 text-slate-100'
                      : 'bg-white/90 border-white/80 text-slate-900'
                  }`}
                >
                  <div>
                    <div
                      className={`flex justify-between items-center text-[10px] font-bold uppercase pb-1.5 border-b ${
                        isDarkMode
                          ? 'border-slate-800 text-slate-400'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>2. PRODUK & JADWAL KUNJUNGAN</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div>
                        <p
                          className={`text-[9px] font-bold uppercase ${
                            isDarkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          NAMA PRODUK
                        </p>
                        <p
                          className={`text-xs sm:text-sm font-extrabold mt-0.5 leading-snug ${
                            isDarkMode ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {ticketDetail.productName || '-'}
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${
                            isDarkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          {ticketDetail.productVariant || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p
                      className={`text-[9px] font-bold uppercase mb-1 ${
                        isDarkMode ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      TANGGAL KEDATANGAN / JATUH TEMPO
                    </p>
                    <div
                      className={`border rounded-xl p-2.5 flex items-center justify-between ${
                        isDarkMode
                          ? 'border-emerald-700/50 bg-emerald-950/60'
                          : 'border-emerald-200 bg-emerald-50/95'
                      }`}
                    >
                      <div>
                        <p
                          className={`text-xs sm:text-sm font-extrabold ${
                            isDarkMode ? 'text-emerald-300' : 'text-emerald-950'
                          }`}
                        >
                          {ticketDetail.visitDateLabel || '-'}
                        </p>
                        <p
                          className={`text-[11px] font-mono ${
                            isDarkMode ? 'text-emerald-400' : 'text-emerald-800'
                          }`}
                        >
                          {ticketDetail.visitDateRaw || '-'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-white font-extrabold text-[10px] ${
                          isRedeemed ? 'bg-red-600' : 'bg-emerald-600'
                        }`}
                      >
                        {isRedeemed ? 'TERPAKAI' : 'VALID'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* KOLOM 3 */}
                <div
                  className={`rounded-2xl p-3.5 border flex flex-col justify-between text-left transition-colors ${
                    isDarkMode
                      ? 'bg-[#0c1322]/95 border-slate-800 text-slate-100'
                      : 'bg-white/90 border-white/80 text-slate-900'
                  }`}
                >
                  <div>
                    <div
                      className={`flex justify-between items-center text-[10px] font-bold uppercase pb-1.5 border-b ${
                        isDarkMode
                          ? 'border-slate-800 text-slate-400'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>3. KODE BOOKING & RINCIAN</span>
                    </div>
                    <div className="mt-2 space-y-2">
                      <div>
                        <p
                          className={`text-[9px] font-bold uppercase ${
                            isDarkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          KODE BOOKING KIOSK
                        </p>
                        <p
                          className={`text-xs sm:text-sm font-mono font-extrabold mt-0.5 ${
                            isDarkMode ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {ticketDetail.bookingCode || '-'}
                        </p>
                      </div>
                      <div
                        className={`flex items-center justify-between text-xs pt-1.5 border-t ${
                          isDarkMode
                            ? 'border-slate-800 text-slate-300'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="font-medium">
                          SALESPERSON: {ticketDetail.salesperson || 'KIOSK'}
                        </span>
                        <span
                          className={`font-bold ${
                            isDarkMode ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          Diskon:{' '}
                          <strong
                            className={
                              isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
                            }
                          >
                            {ticketDetail.discountText || '0%'}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-3 pt-1.5 border-t ${
                      isDarkMode ? 'border-slate-800' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-baseline">
                      <span
                        className={`text-[9px] font-bold uppercase ${
                          isDarkMode ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        HARGA PER TIKET
                      </span>
                      <span
                        className={`text-[10px] ${
                          isDarkMode ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        Jumlah: {ticketDetail.quantityText || '1 Tiket'}
                      </span>
                    </div>
                    <p
                      className={`text-base font-black mt-0.5 ${
                        isDarkMode ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {ticketDetail.pricePerTicket || 'Rp 0'}
                    </p>
                    <p
                      className={`text-[9.5px] italic mt-0.5 ${
                        isDarkMode ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {ticketDetail.paymentNote || ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div
                className={`mt-3 pt-2.5 border-t flex items-center justify-end shrink-0 ${
                  isDarkMode ? 'border-slate-800' : 'border-slate-200/70'
                }`}
              >
                <button
                  type="button"
                  onClick={resetScannerView}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm cursor-pointer flex items-center justify-center"
                >
                  <span>Selesai / Scan Tiket Berikutnya</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER KIOSK GUIDE BAR COMPACT */}
      <footer
        className={`relative z-25 w-full max-w-5xl mx-auto border rounded-xl px-4 py-1.5 shadow-md flex items-center justify-between text-xs shrink-0 backdrop-blur-md transition-colors duration-500 ${
          isDarkMode
            ? 'bg-[#050a14]/95 border-slate-800 text-white shadow-lg'
            : 'bg-white/75 border-white/80 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center font-bold shrink-0 text-[10px] ${
              isDarkMode
                ? 'bg-emerald-950 border-emerald-500/40 text-emerald-400'
                : 'bg-emerald-100 border-emerald-300 text-emerald-700'
            }`}
          >
            i
          </div>
          <div className="flex-1 leading-tight">
            <p
              className={`font-bold text-[10.5px] ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              Arahkan barcode tiket Anda ke scanner di bawah layar untuk memeriksa tiket lainnya.
            </p>
            <p
              className={`text-[10px] font-medium ${
                isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              Silakan melangkah maju melewati gate turnstile setelah lampu indikator berwarna hijau.
            </p>
          </div>
        </div>
        <div
          className={`px-3 py-1 rounded-full border shadow-2xs flex items-center gap-1.5 shrink-0 ${
            isDarkMode
              ? 'bg-emerald-950/90 border-emerald-700/60'
              : 'bg-emerald-50/95 border-emerald-200'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span
            className={`text-[10.5px] font-bold tracking-wide ${
              isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
            }`}
          >
            Scanner Siap / Online
          </span>
        </div>
      </footer>
    </div>
  );
}