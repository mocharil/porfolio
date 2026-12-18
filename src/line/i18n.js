// Two languages: English (content.js) and Bahasa Indonesia (content.id.js, plus the interface words below).
// The visitor's choice is remembered; a first visit follows the browser's language.
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as EN from './content';
import * as ID from './content.id';

const UI = {
  en: {
    skip: 'Skip to content',
    heroTitle: 'From raw data to working AI.',
    heroText: 'I’m {name}, AI Lead at PT Kaldu Sari Nabati Indonesia. Ride the line through the work that got me here.',
    summaryBtn: '30-second summary', tourBtn: 'Take the 1-minute tour', driveBtn: 'Drive the train', cv: 'Download CV', cvPdf: 'Download CV (PDF)',
    preferReading: 'Prefer reading?', openList: 'Open the list view',
    tourOf: 'Tour {at} of {total}', stopTour: 'Stop tour',
    scrollMouse: 'Scroll down to move the train', scrollTouch: 'Swipe up to move the train',
    loading: 'Loading the 3D city', building: 'Building the city', almost: 'Almost there',
    stations: 'Stations', drive: 'Drive', exitDrive: 'Exit drive', list: 'List', view: '\u00a0view', summary: 'Summary',
    lang: 'Bahasa Indonesia', langShort: 'ID', night: 'Night', day: 'Day', toNight: 'Switch to night', toDay: 'Switch to day',
    seeWork: 'See the work', next: 'Next: {name}', back: 'Back: {name}', emailMe: 'Email me', close: 'Close',
    first: '1st', galiWin: 'Sectors Hackathon 2026, with Gali', otherResults: 'Other results',
    workedOn: 'What I worked on', builtWith: 'Built with', builtWithColon: 'Built with:', askThis: 'Ask about this',
    caseStudy: 'Case study', challenge: 'Challenge', task: 'My role', action: 'What I did', result: 'Result',
    copyLink: 'Copy link', copied: 'Link copied', saying: 'What people say',
    listLead: 'AI Lead. Physics background, working in data and AI since 2018.',
    // Summary card
    sumLabel: 'The 30-second summary', yearsIn: '{n}+ years in data and AI', impact: 'Impact in numbers', career: 'Career', strengths: 'What I do best',
    tools: 'Main tools', education: 'Education', certifications: 'Certifications', openStation: 'Open {name}', fullStory: 'See the full story on the line',
    // Chat
    ask: 'Ask my AI assistant', chatHello: 'Hi, I am the AI that drives this train. Ask me about Aril’s work. I can be wrong, so check anything important.',
    checking: 'Checking the line…', yourQuestion: 'Your question', send: 'Send', bestAt: 'What is Aril best at?', contact: 'How can I contact Aril?',
    offlineStop: 'The assistant is offline right now, but this page has an answer.', offline: 'The assistant is offline right now. You can email Aril at {email}.', open: 'Open {name}',
    // Pins and map
    driveTo: 'Drive to {name}', goTo: 'Go to {name}', waiting: 'Passenger waiting', mapTitle: 'Line map', closeMap: 'Close map', expand: 'Expand',
    lake: 'Lake', city: 'City centre', mountain: 'Coal mountain', tunnel: 'Tunnel', ahead: '{d} ahead.', waitingHere: 'A passenger is waiting here.',
    stampGot: 'Stamp collected.', visited: 'Visited.', clickDrive: 'Click to drive here', mapAria: 'The train and the stations, seen from above',
    // Drive
    driving: 'Driving controls', reverse: ', reverse', autopilot: 'Autopilot to', nextStation: 'Next station', delivered: 'Passengers delivered',
    visitedOf: '{n} of {total} stations visited', driveToPick: 'Drive to…', driveToLabel: 'Drive to a station', brake: 'Brake', go: 'Go', horn: 'Horn', map: 'Map',
    autoDetails: 'Auto details: {state}', on: 'on', off: 'off', autoTitle: 'Open a station’s details when the train stops there', exit: 'Exit',
    hint: 'Hold <kbd>W</kbd> to go and <kbd>S</kbd> to brake, <kbd>H</kbd> for the horn. <kbd>M</kbd> for the map. Drag to look around, scroll to zoom, or pick a station to drive there.',
    stampsAria: '{n} of {total} stamps collected', notYet: 'Not collected yet',
    rules: 'Each passenger describes a station without naming it. Stop at the right one to collect a stamp and turn more of the raw-data cargo into gold. Deliver all eight for the golden ticket.',
    ticketLabel: 'The Data Line · Golden ticket', ticketTitle: 'Every passenger delivered.',
    ticketText: 'You matched eight problems to the work that solved them, from reading receipts to running AI agents. The cargo is all gold now, and so is your train.',
    ticketNote: 'If this is the kind of work you need, Aril would like to hear from you.', emailAril: 'Email Aril', ticketSubject: 'Golden ticket from The Data Line',
    keepDriving: 'Keep driving', playAgain: 'Play again',
    stampOf: 'Stamp collected · {n} of {total}', cargoGold: '{n} of {total} wagons’ worth of cargo is now gold.', nextPassenger: 'Take the next passenger',
    ticketEarned: 'Golden ticket earned', allDelivered: 'All eight passengers delivered. Thanks for riding the whole line.',
    notThis: 'Not this station', hintColon: 'Hint: {text}', onBoard: 'Passenger on board · find their station', needHint: 'Need a hint?',
    wantsRide: 'A passenger wants a ride', takePassenger: 'Take passenger', questOf: 'Passenger quest · {n} of {total}',
    waitingAt: 'Someone is waiting at <strong>{name}</strong>, marked with ! on the map. Stop there to pick them up.',
  },
  id: {
    skip: 'Langsung ke konten',
    heroTitle: 'Dari data mentah ke AI yang bekerja.',
    heroText: 'Saya {name}, AI Lead di PT Kaldu Sari Nabati Indonesia. Naiki jalur ini dan lihat pekerjaan yang membawa saya ke sini.',
    summaryBtn: 'Ringkasan 30 detik', tourBtn: 'Tur 1 menit', driveBtn: 'Kemudikan kereta', cv: 'Unduh CV', cvPdf: 'Unduh CV (PDF)',
    preferReading: 'Lebih suka membaca?', openList: 'Buka tampilan daftar',
    tourOf: 'Tur {at} dari {total}', stopTour: 'Hentikan tur',
    scrollMouse: 'Scroll ke bawah untuk menjalankan kereta', scrollTouch: 'Geser ke atas untuk menjalankan kereta',
    loading: 'Memuat kota 3D', building: 'Membangun kota', almost: 'Hampir selesai',
    stations: 'Stasiun', drive: 'Kemudi', exitDrive: 'Keluar', list: 'Daftar', view: '', summary: 'Ringkasan',
    lang: 'English', langShort: 'EN', night: 'Malam', day: 'Siang', toNight: 'Ganti ke malam', toDay: 'Ganti ke siang',
    seeWork: 'Lihat detail', next: 'Berikutnya: {name}', back: 'Kembali: {name}', emailMe: 'Email saya', close: 'Tutup',
    first: 'Juara 1', galiWin: 'Sectors Hackathon 2026, dengan Gali', otherResults: 'Hasil lainnya',
    workedOn: 'Yang saya kerjakan', builtWith: 'Dibangun dengan', builtWithColon: 'Dibangun dengan:', askThis: 'Tanya soal ini',
    caseStudy: 'Studi kasus', challenge: 'Tantangan', task: 'Peran saya', action: 'Yang saya lakukan', result: 'Hasil',
    copyLink: 'Salin link', copied: 'Link tersalin', saying: 'Kata mereka',
    listLead: 'AI Lead. Latar belakang Fisika, berkarier di data dan AI sejak 2018.',
    sumLabel: 'Ringkasan 30 detik', yearsIn: '{n}+ tahun di data dan AI', impact: 'Dampak dalam angka', career: 'Karier', strengths: 'Keahlian utama',
    tools: 'Tools utama', education: 'Pendidikan', certifications: 'Sertifikasi', openStation: 'Buka {name}', fullStory: 'Lihat cerita lengkapnya di jalur',
    ask: 'Tanya asisten AI saya', chatHello: 'Halo, saya AI yang mengemudikan kereta ini. Tanyakan soal pekerjaan Aril. Saya bisa salah, jadi cek hal yang penting.',
    checking: 'Mengecek jalur…', yourQuestion: 'Pertanyaan Anda', send: 'Kirim', bestAt: 'Aril paling jago di bidang apa?', contact: 'Bagaimana cara menghubungi Aril?',
    offlineStop: 'Asisten sedang offline, tapi halaman ini punya jawabannya.', offline: 'Asisten sedang offline. Anda bisa email Aril di {email}.', open: 'Buka {name}',
    driveTo: 'Kemudikan ke {name}', goTo: 'Ke {name}', waiting: 'Penumpang menunggu', mapTitle: 'Peta jalur', closeMap: 'Tutup peta', expand: 'Perbesar',
    lake: 'Danau', city: 'Pusat kota', mountain: 'Gunung batu bara', tunnel: 'Terowongan', ahead: '{d} lagi.', waitingHere: 'Ada penumpang menunggu di sini.',
    stampGot: 'Stempel sudah didapat.', visited: 'Sudah dikunjungi.', clickDrive: 'Klik untuk ke sini', mapAria: 'Kereta dan stasiun, dilihat dari atas',
    driving: 'Kontrol kemudi', reverse: ', mundur', autopilot: 'Autopilot ke', nextStation: 'Stasiun berikutnya', delivered: 'Penumpang diantar',
    visitedOf: '{n} dari {total} stasiun dikunjungi', driveToPick: 'Kemudikan ke…', driveToLabel: 'Kemudikan ke stasiun', brake: 'Rem', go: 'Maju', horn: 'Klakson', map: 'Peta',
    autoDetails: 'Detail otomatis: {state}', on: 'nyala', off: 'mati', autoTitle: 'Buka detail stasiun saat kereta berhenti di sana', exit: 'Keluar',
    hint: 'Tahan <kbd>W</kbd> untuk maju dan <kbd>S</kbd> untuk mengerem, <kbd>H</kbd> untuk klakson. <kbd>M</kbd> untuk peta. Geser untuk melihat sekeliling, scroll untuk zoom, atau pilih stasiun untuk ke sana.',
    stampsAria: '{n} dari {total} stempel terkumpul', notYet: 'Belum didapat',
    rules: 'Setiap penumpang menyebut sebuah stasiun tanpa menyebut namanya. Berhenti di stasiun yang tepat untuk mendapat stempel dan mengubah lebih banyak muatan data mentah menjadi emas. Antar kedelapannya untuk tiket emas.',
    ticketLabel: 'The Data Line · Tiket emas', ticketTitle: 'Semua penumpang sudah diantar.',
    ticketText: 'Anda mencocokkan delapan masalah dengan pekerjaan yang menyelesaikannya, dari membaca struk sampai menjalankan AI agent. Muatannya kini emas semua, begitu juga kereta Anda.',
    ticketNote: 'Kalau pekerjaan seperti ini yang Anda butuhkan, Aril senang mendengar dari Anda.', emailAril: 'Email Aril', ticketSubject: 'Tiket emas dari The Data Line',
    keepDriving: 'Lanjut mengemudi', playAgain: 'Main lagi',
    stampOf: 'Stempel didapat · {n} dari {total}', cargoGold: 'Muatan {n} dari {total} gerbong kini emas.', nextPassenger: 'Ambil penumpang berikutnya',
    ticketEarned: 'Tiket emas didapat', allDelivered: 'Kedelapan penumpang sudah diantar. Terima kasih sudah menaiki seluruh jalur.',
    notThis: 'Bukan stasiun ini', hintColon: 'Petunjuk: {text}', onBoard: 'Penumpang di dalam · cari stasiunnya', needHint: 'Butuh petunjuk?',
    wantsRide: 'Ada penumpang yang ingin ikut', takePassenger: 'Ambil penumpang', questOf: 'Misi penumpang · {n} dari {total}',
    waitingAt: 'Seseorang menunggu di <strong>{name}</strong>, bertanda ! di peta. Berhenti di sana untuk menjemputnya.',
  },
};

// Objects merge field by field; lists merge item by item; a missing or null value keeps the English one.
function merge(base, over) {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base) && Array.isArray(over)) return base.map((b, i) => merge(b, over[i]));
  if (base && typeof base === 'object' && typeof over === 'object' && !Array.isArray(over)) {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = merge(base[k], over[k]);
    return out;
  }
  return over;
}

const PACKS = {
  en: { STOPS: EN.STOPS, MISSIONS: EN.MISSIONS, SUMMARY: EN.SUMMARY },
  id: {
    STOPS: EN.STOPS.map(s => merge(s, ID.STOPS[s.id])),
    MISSIONS: merge(EN.MISSIONS, ID.MISSIONS),
    SUMMARY: merge(EN.SUMMARY, ID.SUMMARY),
  },
};

const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : text);
const Lang = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('en');
  useEffect(() => {
    const saved = localStorage.getItem('line.lang');
    const pick = saved === 'en' || saved === 'id' ? saved : /^(id|ms)\b/i.test(navigator.language || '') ? 'id' : 'en';
    if (pick !== 'en') setLangState(pick);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback(next => { setLangState(next); localStorage.setItem('line.lang', next); }, []);
  const value = useMemo(() => ({
    lang, setLang, ...PACKS[lang], ME: EN.ME, TESTIMONIALS: EN.TESTIMONIALS, EDUCATION: EN.EDUCATION, CERTIFICATIONS: EN.CERTIFICATIONS,
    t: (key, vars) => fill(UI[lang][key] ?? UI.en[key] ?? key, vars),
  }), [lang, setLang]);
  return createElement(Lang.Provider, { value }, children);
}

export const useLang = () => useContext(Lang);
