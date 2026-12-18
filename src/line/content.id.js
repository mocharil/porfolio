// Bahasa Indonesia. Each entry overrides the English text in content.js with the same shape:
// objects merge field by field, and lists merge item by item, so numbers, logos and links stay in content.js.

export const SUMMARY = {
  headline: 'AI Lead yang membawa AI dari pilot sampai produksi.',
  background: 'Latar belakang Fisika. Data scientist sejak 2018, kini memimpin AI.',
  impact: [
    { label: 'akurasi klasifikasi item di Paper.id, naik dari 76%' },
    { label: 'lebih cepat memeriksa mutasi rekening, Paper.id' },
    { label: 'efisiensi audit di Bukalapak, dari dashboard otomatis' },
    { label: 'situs hukum dibuat bisa dicari di Telkom' },
    { value: 'Juara 1', label: 'Sectors Hackathon 2026, dengan Gali' },
    { label: 'peserta di 14 webinar data science, nilai 4,8 / 5' },
  ],
  strengths: [
    'Platform agentic AI dan MLOps di Google Cloud',
    'Document AI: OCR, klasifikasi dan verifikasi identitas',
    'NLP, social listening dan network analysis',
    'Analitik fraud dan audit',
    'Roadmap AI, tata kelola dan membina tim',
  ],
};

export const MISSIONS = [
  { ask: 'Saya punya tumpukan struk dan mutasi rekening yang miring-miring. Di mana Aril mengajari mesin membacanya?', hint: 'Cari gerbang pemindai di atas ban berjalan penuh dokumen.', thanks: 'Paper.id: OCR untuk struk, invoice dan mutasi rekening, dan klasifikasi item naik dari 76% ke 93%.' },
  { ask: 'Ada akun yang tampak wajar sendiri-sendiri tapi ternyata satu jaringan fraud. Siapa yang bisa melacaknya?', hint: 'Papan bukti dengan kaca pembesar.', thanks: 'Bukalapak: network analysis yang membongkar sindikat fraud, dan dashboard audit yang menaikkan efisiensi 70%.' },
  { ask: 'Saya perlu membandingkan peraturan dari lebih dari 60 situs pemerintah, paragraf demi paragraf.', hint: 'Gedung hukum berpilar, dengan layar yang menampilkan dua teks berdampingan.', thanks: 'Telkom: scraping, OCR khusus dan mesin pencari yang menandai peraturan yang tumpang tindih atau saling menyalin.' },
  { ask: 'Antar saya ke tempat karier data Aril dimulai, menilai risiko kredit dari perilaku online.', hint: 'Ada kubus merah berputar di atap.', thanks: 'Indonesia Indicator, 2018: social scoring, profiling kampanye dan network analysis.' },
  { ask: 'Brand saya tiba-tiba trending dan saya tidak tahu kenapa. Siapa yang memantau media sosial untuk saya?', hint: 'Antena parabola besar yang menangkap postingan berbentuk balon chat.', thanks: 'Moskal.id: social listening dengan chatbot AI yang menjawab pertanyaan dan menulis laporan. Aril adalah co-founder dan CTO.' },
  { ask: 'Perusahaan batu bara terbuka mana yang cadangannya masih ada? Antar saya ke pemenang hackathon.', hint: 'Daki gunung yang relnya melingkar.', thanks: 'Gali: juara 1 Sectors Hackathon 2026. Aturan tetap yang menghitung, Gemini yang menjelaskan.' },
  { ask: 'Perusahaan kami menjalankan banyak AI agent. Siapa yang menjaga agar semuanya ter-deploy, aman dan tercatat?', hint: 'Robot-robot yang bekerja di sekitar menara orkestrator.', thanks: 'Indosat: ACE Platform di Google Cloud, lolos security review, dengan akses per aplikasi dan agent registry.' },
  { ask: 'Pemberhentian terakhir saya: di mana Aril memimpin AI hari ini?', hint: 'Pabrik wafer dengan lengan robot.', thanks: 'Nabati: Aril adalah AI Lead, membawa AI dari pilot ke produksi di seluruh bisnis.' },
];

export const STOPS = {
  nabati: {
    when: 'Des 2026 – sekarang',
    card: {
      text: 'Saya memimpin AI di Nabati: memilih masalah yang layak diselesaikan dengan AI, lalu memastikan solusinya benar-benar dipakai sehari-hari.',
      points: ['Menyusun roadmap AI bersama tim bisnis', 'Mengawal solusi dari pilot sampai produksi', 'Menetapkan standar AI yang aman dan berguna'],
    },
    detail: {
      intro: 'AI lead yang baik menghabiskan waktu yang sama banyaknya untuk memilih masalah yang tepat dan untuk membangun jawabannya. Inilah cakupan peran ini.',
      flowTitle: 'Bagaimana ide menjadi solusi yang berjalan',
      flow: ['Masalah bisnis', 'Cek nilai dan data', 'Prototipe', 'Evaluasi', 'Rilis', 'Monitoring'],
      projectsTitle: 'Tanggung jawab saya',
      projects: [
        { name: 'Roadmap AI', text: 'Bersama tim bisnis mencari use case, lalu mengurutkannya berdasarkan nilai, kesiapan data dan usaha.' },
        { name: 'Dari pilot ke produksi', text: 'Setiap solusi melewati jalur yang sama: prototipe kecil, evaluasi yang jelas, rilis terkendali dan monitoring setelah peluncuran.' },
        { name: 'Arsitektur dan pemakaian ulang', text: 'Memilih model, platform dan pola yang bisa dipakai bersama, seperti agent, pemrosesan dokumen dan pencarian atas pengetahuan perusahaan.' },
        { name: 'Tata kelola', text: 'Memastikan akses, privasi data dan review manusia sudah beres sebelum AI menyentuh proses nyata.' },
        { name: 'Orang', text: 'Membina engineer, me-review desain mereka dan membantu tim non-teknis memakai AI dengan percaya diri.' },
      ],
      note: 'Stasiun ini dibuka Desember 2026. Hasilnya akan ditambahkan seiring berjalan.',
    },
    ask: 'Apa yang dilakukan Aril sebagai AI Lead?',
  },
  indosat: {
    when: 'Mei 2026 – Des 2026',
    card: {
      text: 'Saya bekerja di MLOps, membantu tim-tim memindahkan AI mereka ke ACE Platform yang berjalan di Google Cloud.',
      points: ['Memperbaiki platform sampai lolos review ISR internal', 'Memisahkan akses per aplikasi untuk Gemini Enterprise', 'Membantu tim governance memantau agent registry'],
    },
    detail: {
      intro: 'Membangun agent itu bagian yang mudah. Menjalankan banyak agent untuk perusahaan besar butuh platform yang mudah di-deploy, aman dan terpantau.',
      star: {
        challenge: 'Tim-tim di Indosat membangun aplikasi dan agent AI, dan butuh satu jalur yang andal ke produksi, di platform yang masih harus lolos security review internal.',
        task: 'Sebagai Senior Agentic AI Platform Engineer di MLOps: membuat ACE Platform mudah dipakai untuk deploy, cukup aman untuk lolos review, dan terpantau oleh tim governance.',
        action: 'Mendampingi tim yang deploy di ACE Platform di Google Cloud, memperbaiki dan menyempurnakan platform, memisahkan akses Gemini Enterprise per aplikasi, dan membantu governance memantau agent registry.',
        result: 'ACE Platform lolos review ISR internal, akses menjadi per aplikasi, dan saya masuk 10 besar Satu Innovation 2026.',
      },
      flowTitle: 'Jalur sebuah aplikasi AI',
      flow: ['Tim membangun aplikasi AI', 'Deploy di ACE Platform', 'Atur akses per aplikasi', 'Daftarkan agent', 'Monitoring'],
      projects: [
        { name: 'Dukungan deployment', text: 'Membantu tim di seluruh perusahaan deploy di ACE Platform, platform AI di atas Google Cloud, supaya mereka bisa fokus ke use case-nya.' },
        { name: 'Siap untuk security review', text: 'Mengerjakan perbaikan dan penyempurnaan ACE Platform sampai lolos review ISR internal.' },
        { name: 'Akses per aplikasi untuk Gemini Enterprise', text: 'Menangani permintaan izin dan memisahkan akses per aplikasi, supaya orang hanya bisa membuka aplikasi yang memang untuknya.' },
        { name: 'Tata kelola agent', text: 'Mendukung tim governance dalam monitoring, termasuk registry yang mencatat agent apa saja yang ada.' },
        { name: 'Satu Innovation 2026', metric: '10 besar', text: 'Masuk 10 besar ajang inovasi internal Indosat.' },
      ],
    },
    ask: 'Apa yang Aril kerjakan di Indosat?',
  },
  moskal: {
    when: 'Jun 2025 – sekarang',
    link: { label: 'Kunjungi moskal.id' },
    card: {
      text: 'Moskal memantau media sosial dan berita, lalu menunjukkan topik yang sedang naik, siapa penggeraknya dan bagaimana sentimennya.',
      points: ['Memimpin produk dari arsitektur pertama sampai peluncuran', 'Membangun chatbot AI yang menjawab pertanyaan dan menulis laporan'],
    },
    detail: {
      intro: 'Brand baru tahu ada masalah saat isunya sudah trending. Moskal mengubah postingan publik yang tersebar menjadi gambaran langsung yang bisa ditindaklanjuti.',
      star: {
        challenge: 'Brand baru tahu ada masalah saat isunya sudah trending, dan sinyalnya tersebar di X, Instagram, TikTok, YouTube, berita dan lainnya.',
        task: 'Sebagai co-founder dan CTO: merancang dan membangun produk yang mengubah postingan itu menjadi gambaran langsung yang bisa ditindaklanjuti brand.',
        action: 'Membangun pipeline untuk jutaan interaksi publik per hari, clustering tren dan topik, pemeringkatan influencer, dan chatbot AI yang menjawab pertanyaan dan menulis laporan.',
        result: 'Membawa produk dari arsitektur pertama sampai peluncuran. Saya memegang arsitektur, roadmap dan desain dashboard.',
      },
      flowTitle: 'Dari postingan ke keputusan',
      flow: ['Kumpulkan postingan dan berita', 'Bersihkan dan indeks', 'Baca sentimen dan topik', 'Peringkat influencer', 'Dashboard dan chatbot'],
      projects: [
        { name: 'Pengumpulan data', text: 'Pipeline yang mengumpulkan postingan publik dari X, Instagram, TikTok, YouTube, LinkedIn, Reddit dan situs berita, dirancang untuk jutaan interaksi per hari.' },
        { name: 'Tren dan topik', text: 'Tren kata kunci dan cluster topik menunjukkan apa yang dibicarakan orang dan seberapa cepat tumbuhnya, dengan filter untuk mempersempit.' },
        { name: 'Pemantauan influencer', text: 'Menemukan key opinion leader dalam sebuah percakapan dan mengukur engagement di sekitarnya.' },
        { name: 'Chatbot AI dan laporan', text: 'Menggabungkan analisis sentimen dengan generative AI, sehingga pengguna bisa bertanya atau mendapat laporan tertulis tanpa menyusun query.' },
        { name: 'Strategi produk dan teknologi', text: 'Sebagai CTO saya menetapkan arsitektur, roadmap dan desain dashboard, dan ikut menyusun rencana go-to-market.' },
      ],
    },
    ask: 'Bagaimana Moskal.id bekerja?',
  },
  paper: {
    when: 'Jun 2023 – Mei 2026',
    card: {
      stat: [null, 'akurasi klasifikasi item, naik dari 76%'],
      points: ['Memangkas waktu pemrosesan mutasi rekening 98%', 'Membangun OCR untuk struk, invoice dan mutasi rekening', 'Memverifikasi dokumen dan identitas untuk KYC'],
    },
    detail: {
      intro: 'Invoice, struk dan mutasi rekening datang dalam segala bentuk. Tugas saya mengubahnya menjadi data yang bisa dipercaya tim finance dan operasional.',
      star: {
        challenge: 'Invoice, struk dan mutasi rekening datang dalam segala bentuk, dan tim finance serta operasional memeriksa banyak di antaranya secara manual.',
        task: 'Sebagai Senior Data Scientist untuk AI Product Enablement: mengubah dokumen itu menjadi data yang bisa dipercaya, dan mengotomatiskan pemeriksaan yang lambat.',
        action: 'Membangun OCR untuk struk, invoice dan mutasi rekening, meningkatkan klasifikasi item, menambah verifikasi KYC dan KYB, mengotomatiskan rekonsiliasi, dan membangun dashboard mutasi rekening yang didukung Gemini.',
        result: 'Klasifikasi item naik dari 76% ke 93%, pemeriksaan mutasi rekening 98% lebih cepat, dan deteksi error 98,33% lebih cepat.',
      },
      flowTitle: 'Bagaimana sebuah dokumen diproses',
      flow: ['Dokumen masuk', 'OCR membacanya', 'Cek tanda tangan dan stempel', 'Klasifikasi item', 'Siap untuk tim'],
      projects: [
        { name: 'Klasifikasi item', metric: '76% ke 93%', text: 'Meningkatkan model yang mengelompokkan item invoice, termasuk memprediksi akun yang cocok dari nama item.' },
        { name: 'Analisis mutasi rekening', metric: '98% lebih cepat', text: 'Dashboard interaktif yang didukung Gemini, menggantikan pemeriksaan manual mutasi rekening yang lambat.' },
        { name: 'OCR dokumen', text: 'Merancang skema data dan merilis API OCR untuk struk, invoice dan mutasi rekening, plus alat anotasi untuk terus memperbaikinya.' },
        { name: 'Verifikasi dokumen dan identitas', text: 'Model yang mendeteksi tanda tangan, stempel dan meterai, menilai kejelasan KTP, dan membandingkan wajah untuk KYC dan KYB.' },
        { name: 'Rekonsiliasi dan sumber dana', text: 'Pencocokan otomatis sebelum dan sesudah pencairan, dan pemilihan sumber dana otomatis, untuk mengurangi kesalahan manual.' },
        { name: 'Script lama jadi cepat', metric: '98,33% lebih cepat', text: 'Membangun ulang deteksi error, membuat proses tabel master segment 80% lebih cepat, dan merilis askquinta, library Python untuk otomasi bersama.' },
        { name: 'Conversational AI', text: 'Chatbot yang memakai Model Context Protocol dan retrieval untuk menjawab dari data perusahaan.' },
      ],
    },
    ask: 'Apa yang Aril bangun di Paper.id?',
  },
  bukalapak: {
    when: 'Jan 2022 – Jun 2023',
    card: {
      stat: [null, 'efisiensi audit, dari dashboard otomatis'],
      text: 'Fraud jarang bekerja sendiri. Saya memakai network analysis untuk menghubungkan akun mencurigakan dan menemukan sindikat di baliknya.',
    },
    detail: {
      intro: 'Auditor hanya bisa memeriksa sedikit transaksi secara manual. Saya memakai data untuk menunjukkan ke tim di mana harus melihat lebih dulu.',
      star: {
        challenge: 'Auditor hanya bisa memeriksa sedikit transaksi secara manual, dan jaringan fraud bersembunyi di balik akun yang tampak wajar satu per satu.',
        task: 'Sebagai Assistant Manager Audit Data Analytics: menunjukkan ke tim audit di mana harus melihat lebih dulu.',
        action: 'Mengotomatiskan pemeriksaan rutin di Redash dan Looker, menghubungkan akun menjadi sindikat dengan network analysis, dan memimpin sisi data pada kasus fraud.',
        result: 'Efisiensi audit naik 70%, sindikat fraud dan account farming terbongkar, dan kesalahan perhitungan biaya payment gateway ditemukan lalu diperbaiki.',
      },
      flowTitle: 'Dari transaksi ke sebuah kasus',
      flow: ['Data transaksi', 'Dashboard otomatis', 'Hubungkan akun', 'Temukan cluster', 'Review audit'],
      projects: [
        { name: 'Dashboard audit', text: 'Mengotomatiskan pemeriksaan rutin tim di Redash dan Looker, menaikkan efisiensi audit 70%.' },
        { name: 'Deteksi sindikat fraud', text: 'Network analysis yang menghubungkan akun berdasarkan perilaku, membongkar sindikat dan account farming yang tampak wajar satu per satu.' },
        { name: 'Investigasi fraud', text: 'Memimpin sisi data untuk kasus fraud internal dan eksternal.' },
        { name: 'Review biaya pembayaran', text: 'Menemukan kesalahan perhitungan biaya payment gateway dan membantu memperbaikinya.' },
        { name: 'Jawaban audit otomatis', text: 'Sistem yang menjawab permintaan data audit yang umum tanpa menunggu analis.' },
      ],
    },
    ask: 'Bagaimana Aril mendeteksi fraud di Bukalapak?',
  },
  gali: {
    role: 'Proyek hackathon, juara 1',
    link: { label: 'Lihat kodenya di GitHub' },
    card: {
      text: 'Gali menilai perusahaan batu bara Indonesia dari apa yang ada di dalam tanah: cadangan, izin, biaya dan pasar ekspor, bukan sekadar grafik saham.',
      points: ['Mencakup 9 perusahaan batu bara terbuka', 'Aturan tetap yang menghitung setiap skor, bukan AI', 'Asisten Gemini menjelaskan hasil beserta sumbernya'],
    },
    detail: {
      intro: 'Gali artinya menggali. Dua perusahaan batu bara bisa punya grafik saham mirip, padahal salah satunya hampir kehabisan cadangan atau izin. Gali membuat hal itu terlihat.',
      star: {
        challenge: 'Dua perusahaan batu bara bisa punya grafik saham mirip, padahal salah satunya hampir kehabisan cadangan atau izin, dan data pasar tidak menunjukkannya.',
        task: 'Untuk Sectors Hackathon: membangun alat yang menilai perusahaan batu bara terbuka dari apa yang ada di dalam tanah.',
        action: 'Menghitung umur cadangan, nilai berbasis cadangan, jatuh tempo izin, kurva biaya dan stres ekspor dengan aturan tetap, dan menambahkan asisten Gemini yang menjelaskan setiap hasil dengan sumber yang sudah dicek.',
        result: 'Juara 1 Sectors Hackathon 2026, mencakup 9 perusahaan batu bara terbuka.',
      },
      flowTitle: 'Dari tambang ke dashboard',
      flow: ['Data Sectors API', 'Cache dan hubungkan entitas', 'Hitung metrik', 'Cek kewajaran', 'Publikasikan', 'Dashboard dan asisten'],
      projectsTitle: 'Apa yang diukur',
      projects: [
        { name: 'Umur cadangan', text: 'Berapa tahun lagi batu bara tersisa dengan tingkat produksi sekarang.' },
        { name: 'Nilai berbasis cadangan', text: 'Membandingkan nilai yang ada di dalam tanah dengan harga yang dibayar pasar.' },
        { name: 'Jatuh tempo izin', text: 'Berapa bagian area tambang yang izinnya habis dalam 1, 3 dan 5 tahun.' },
        { name: 'Biaya dan titik impas', text: 'Posisi tiap perusahaan di kurva biaya, dan harga batu bara yang dibutuhkan untuk bertahan.' },
        { name: 'Uji stres ekspor', text: 'Seberapa rentan perusahaan saat satu negara tujuan membeli lebih sedikit.' },
        { name: 'Scenario Studio', text: 'Ubah harga, permintaan atau umur izin dan lihat bagaimana nilai dan peringkat bergerak.' },
      ],
      extra: { title: 'Menjaga AI tetap jujur', text: 'Angka berasal dari kode yang tetap, tidak pernah dari model. Gemini hanya menjelaskannya, sumbernya dicek, dan jawaban tanpa dasar ditolak. Data yang hilang tetap kosong, tidak ditebak.' },
      note: 'Gali adalah alat analisis, bukan saran investasi.',
    },
    ask: 'Apa itu Gali dan kenapa menang?',
  },
  awards: {
    name: 'Aula Penghargaan',
    when: 'Hackathon dan kompetisi',
    awards: [{}, {}, {}, {}, { name: 'Telkomsel Tech Titans, ML' }],
    detail: {
      intro: 'Kompetisi adalah tempat saya menguji ide dengan cepat, di bawah tenggat, melawan tim-tim yang kuat.',
      projectsTitle: 'Semua hasil',
      projects: [
        { metric: 'Juara 1', text: 'Gali, analitik berbasis kondisi lapangan untuk perusahaan batu bara Indonesia. Dibangun di atas Sectors API dengan Python, Next.js dan Gemini.' },
        { metric: '3 besar', text: 'November 2024. Memimpin tim yang memakai percakapan publik dan data kota untuk membantu Jakarta memahami masalahnya. Dibangun dengan FastAPI dan BigQuery.' },
        { metric: '10 besar', text: 'Desember 2024, oleh Hack2skill. Solusi generative AI dengan Gemini, Vertex AI dan Document AI.' },
        { metric: '10 besar', text: 'Ajang inovasi internal Indosat.' },
        { metric: '20 besar', text: 'Hackathon inovasi kesehatan oleh BPJS Kesehatan.' },
        { metric: '30 besar', text: 'Dua kali di 2021: machine learning di Series 3 dan data science di Series 1. Juga 100 besar data analytics di 2020.' },
      ],
    },
    ask: 'Hackathon apa saja yang pernah Aril menangkan?',
  },
  telkom: {
    when: 'Jan 2020 – Des 2021',
    card: {
      stat: [null, 'situs hukum dibuat bisa dicari dan dibandingkan'],
      points: ['OCR khusus untuk PDF hukum hasil scan', 'Cek kemiripan dan plagiarisme per paragraf', 'Mesin pencari dan dashboard untuk membandingkan peraturan'],
    },
    detail: {
      intro: 'Peraturan di Indonesia tersebar di puluhan situs pemerintah, kebanyakan berupa PDF hasil scan. Saya membangun sistem yang mengumpulkan, membaca, dan membandingkannya paragraf demi paragraf.',
      star: {
        challenge: 'Peraturan di Indonesia tersebar di 60+ situs pemerintah, kebanyakan berupa PDF hasil scan, sehingga membandingkannya lambat.',
        task: 'Sebagai Data Scientist: membangun sistem yang mengumpulkan, membaca dan membandingkannya.',
        action: 'Membangun scraper, OCR khusus, indeks Elasticsearch, dan cek kemiripan serta plagiarisme per paragraf, di balik API pencarian dan dashboard.',
        result: 'Peraturan dari 60+ situs bisa dicari dan dibandingkan paragraf demi paragraf, dan analisis media sosialnya mencapai kepuasan pengguna 80%.',
      },
      flowTitle: 'Mesin pencari hukum',
      flow: ['60+ situs hukum', 'Kumpulkan PDF', 'OCR khusus', 'Strukturkan dan indeks', 'Analisis tiap paragraf', 'Dashboard pencarian'],
      projects: [
        { name: 'Analitik hukum dari ujung ke ujung', metric: '60+ situs', text: 'Memimpin seluruh pipeline: ekstraksi, transformasi, pemodelan dan deployment ke produksi.' },
        { name: 'Mengumpulkan dokumen', text: 'Scraper yang mengumpulkan dokumen hukum berbentuk PDF dari lebih dari 60 situs, masing-masing dengan tata letak sendiri.' },
        { name: 'OCR khusus', text: 'Model OCR yang menarik teks dan metadata dari PDF yang rumit, termasuk halaman hasil scan.' },
        { name: 'Model data dan indeks', text: 'Mengubah hasil OCR menjadi skema terstruktur dan mengindeksnya di Elasticsearch, sehingga setiap paragraf cepat ditemukan.' },
        { name: 'Analisis per paragraf', text: 'Kemiripan, sentimen, skor relevansi dan cek plagiarisme di setiap paragraf, untuk menandai peraturan yang tumpang tindih atau saling menyalin.' },
        { name: 'Mesin pencari dan dashboard', text: 'Merancang microservice, API pencarian dan dashboard tempat pengguna mencari, menyaring dan membandingkan teks hukum berdampingan.' },
        { name: 'Analisis media sosial', text: 'Analisis sentimen dan jaringan di media sosial untuk memantau opini publik dan mendukung keputusan strategis.' },
      ],
    },
    ask: 'Apa yang Aril bangun di Telkom?',
  },
  indicator: {
    when: 'Mar 2018 – Des 2019',
    role: 'Data Scientist, pekerjaan pertama saya di bidang data',
    card: {
      text: 'Di sinilah jalur ini dimulai. Saya membaca percakapan publik di internet untuk memahami orang, brand dan kampanye.',
      points: ['Social scoring yang memperkirakan risiko kredit dari perilaku online', 'Profiling kampanye dan brand dengan analisis sentimen', 'Network analysis untuk menemukan akun yang berpengaruh'],
    },
    detail: {
      intro: 'Pekerjaan pertama saya di bidang data. Indonesia Indicator mengubah berita dan media sosial menjadi insight untuk brand, lembaga dan kampanye. Saya membangun model yang membaca perilaku online orang.',
      star: {
        challenge: 'Pemberi pinjaman, brand dan kampanye ingin memahami orang dari apa yang mereka katakan dan lakukan di internet.',
        task: 'Di pekerjaan data pertama saya: membangun model yang membaca perilaku online itu.',
        action: 'Membangun sistem social scoring untuk risiko kredit, analisis sentimen untuk kampanye dan brand, network analysis akun berpengaruh, dan mesin laporan otomatis.',
        result: 'Perilaku online diubah menjadi skor risiko kredit dan laporan rutin otomatis untuk brand dan kampanye.',
      },
      flowTitle: 'Dari aktivitas online ke insight',
      flow: ['Postingan dan berita', 'Kumpulkan dan bersihkan', 'Sentimen dan topik', 'Jaringan akun', 'Skor dan laporan'],
      projects: [
        { name: 'Social scoring', text: 'Sistem skor yang memperkirakan risiko kredit dari pola perilaku online, untuk mendukung keputusan pinjaman.' },
        { name: 'Profiling kampanye politik', text: 'Analisis sentimen media sosial yang menunjukkan ke kampanye bagaimana publik melihat mereka, dan ke mana opini bergerak.' },
        { name: 'Analisis brand', text: 'Mengukur bagaimana orang membicarakan brand dan akun mana yang menggerakkan percakapan.' },
        { name: 'Network analysis', text: 'Memetakan siapa berbicara dengan siapa, untuk menemukan akun berpengaruh dan komunitas di sekitar sebuah topik.' },
      ],
    },
    ask: 'Bagaimana Aril memulai karier di bidang data?',
  },
  next: {
    name: 'Ujung jalur',
    when: 'Terima kasih sudah ikut',
    title: 'Pemberhentian berikutnya: proyek Anda?',
    card: {
      text: 'Itulah seluruh jalurnya, dari data media sosial di 2018 sampai memimpin AI hari ini. Kalau Anda ingin berdiskusi soal AI, data atau sebuah proyek, saya senang mendengarnya.',
      points: ['Proyek sampingan: ECLIP untuk Jawa Barat, kerja manual berkurang 70%', 'Mengajar: 14 webinar data science, nilai 4,8 dari 5'],
    },
    detail: {
      intro: 'Pekerjaan di luar jalur utama: proyek pemerintah dan banyak mengajar.',
      projectsTitle: 'Di sepanjang jalan',
      projects: [
        { name: 'ECLIP untuk Jawa Barat', metric: '-70% kerja manual', text: '2023, project lead bersama Plabs. Memantau 300+ situs berita dan menyusun draf laporan harian dan mingguan untuk pemerintah provinsi.' },
        { name: 'Mengajar', text: '2023. Membawakan 14 webinar data science bersama Glints untuk 500+ peserta, plus kelas bersama Rumah Siap Kerja, Edspert dan Pintarin AI.' },
      ],
    },
    ask: 'Bagaimana cara menghubungi Aril?',
  },
};
