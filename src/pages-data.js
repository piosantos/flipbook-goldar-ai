export const pagesData = [
  {
    title: "Golongan Darah Manusia",
    subtitle: "ABO · Rhesus · Genetika · Transfusi",
    visualType: "blood-chips",
    content: "<p>Flipbook ini membahas golongan darah secara mendalam namun tetap sesuai untuk Biologi SMA. Fokus utamanya adalah hubungan antara <strong>antigen</strong>, <strong>antibodi</strong>, sistem <strong>ABO</strong>, faktor <strong>Rh</strong>, pewarisan, dan kecocokan transfusi.</p><p>Gunakan tombol berikutnya, sebelumnya, daftar halaman, atau tombol panah pada keyboard.</p>",
    remember: "Golongan darah adalah contoh langsung bahwa konsep genetika, imunologi, dan sistem peredaran darah saling terhubung."
  },
  {
    title: "Mengapa Golongan Darah Penting?",
    subtitle: "Dari donor darah sampai keselamatan pasien",
    visualType: "rbc",
    visualProps: { labels: ["A"], rh: true },
    content: "<p>Golongan darah penting karena tubuh mengenali sel darah melalui penanda biologis di permukaannya. Jika darah yang masuk tidak cocok, sistem imun dapat bereaksi terhadap darah donor.</p><ul><li><strong>Transfusi:</strong> memilih darah donor yang aman.</li><li><strong>Kehamilan:</strong> memahami risiko inkompatibilitas Rh.</li><li><strong>Genetika:</strong> mempelajari pewarisan sifat dari orang tua.</li></ul>",
    remember: "Tidak semua darah aman diberikan ke semua orang. Kecocokan ditentukan oleh antigen dan antibodi."
  },
  {
    title: "Darah dan Sel Darah Merah",
    subtitle: "Eritrosit sebagai pembawa penanda golongan darah",
    visualType: "rbc",
    visualProps: { labels: [], rh: false },
    content: "<p>Darah tersusun dari plasma, sel darah merah, sel darah putih, dan keping darah. Golongan darah paling sering dipelajari melalui <strong>sel darah merah</strong> atau eritrosit.</p><p>Permukaan eritrosit dapat memiliki molekul tertentu yang berperan sebagai penanda. Penanda inilah yang disebut antigen golongan darah.</p>",
    remember: "Dalam pembahasan ABO dan Rh, fokus utamanya adalah penanda pada permukaan eritrosit."
  },
  {
    title: "Antigen dan Antibodi",
    subtitle: "Dua konsep kunci sistem golongan darah",
    visualType: "antibody",
    content: "<p><strong>Antigen</strong> adalah penanda yang dapat dikenali sistem imun. Pada golongan darah, antigen berada di permukaan sel darah merah.</p><p><strong>Antibodi</strong> adalah protein imun di plasma yang dapat mengenali antigen asing. Jika antibodi bertemu antigen yang dianggap tidak cocok, reaksi imun dapat terjadi.</p>",
    remember: "Antigen berada di permukaan sel. Antibodi berada di plasma dan dapat bereaksi terhadap antigen asing.",
    quiz: {
      id: "q1",
      question: "Antigen golongan darah terutama ditemukan di mana?",
      options: ["Permukaan eritrosit", "Inti sel darah merah", "Dinding pembuluh darah"],
      correctIndex: 0,
      note: "Pilih jawaban."
    }
  },
  {
    title: "Sistem ABO",
    subtitle: "A, B, AB, dan O",
    visualType: "abo-table",
    content: "<p>Sistem ABO membagi darah berdasarkan ada atau tidaknya antigen A dan B pada eritrosit.</p><div class='table-wrap'><table><thead><tr><th>Golongan</th><th>Antigen</th></tr></thead><tbody><tr><td>A</td><td>A</td></tr><tr><td>B</td><td>B</td></tr><tr><td>AB</td><td>A dan B</td></tr><tr><td>O</td><td>Tidak memiliki antigen A/B</td></tr></tbody></table></div>",
    remember: "ABO ditentukan oleh antigen A dan B, bukan oleh hurufnya saja."
  },
  {
    title: "Antibodi pada Sistem ABO",
    subtitle: "Yang tidak dimiliki tubuh sering dikenali sebagai asing",
    visualType: "antibody",
    content: "<div class='table-wrap'><table><thead><tr><th>Golongan</th><th>Antigen Eritrosit</th><th>Antibodi Plasma</th></tr></thead><tbody><tr><td>A</td><td>A</td><td>anti-B</td></tr><tr><td>B</td><td>B</td><td>anti-A</td></tr><tr><td>AB</td><td>A dan B</td><td>tidak ada anti-A/anti-B utama</td></tr><tr><td>O</td><td>tidak ada A/B</td><td>anti-A dan anti-B</td></tr></tbody></table></div><p>Prinsip ini menjelaskan mengapa darah tertentu cocok atau tidak cocok saat transfusi.</p>",
    remember: "Golongan A memiliki anti-B, sedangkan golongan B memiliki anti-A.",
    quiz: {
      id: "q2",
      question: "Golongan darah O memiliki antibodi apa?",
      options: ["Tidak punya antibodi", "Anti-A dan anti-B", "Hanya anti-D"],
      correctIndex: 1,
      note: "Pilih jawaban."
    }
  },
  {
    title: "Golongan Darah A",
    subtitle: "Antigen A, antibodi anti-B",
    visualType: "rbc",
    visualProps: { labels: ["A"], rh: false },
    content: "<p>Orang dengan golongan darah A memiliki antigen A pada eritrosit. Plasma darahnya memiliki antibodi anti-B.</p><p>Artinya, darah B atau AB dapat memicu reaksi karena membawa antigen B yang dikenali oleh anti-B.</p>",
    remember: "Golongan A tidak aman menerima sel darah merah yang membawa antigen B."
  },
  {
    title: "Golongan Darah B",
    subtitle: "Antigen B, antibodi anti-A",
    visualType: "rbc",
    visualProps: { labels: ["B"], rh: false },
    content: "<p>Golongan darah B memiliki antigen B pada eritrosit. Plasma darahnya memiliki antibodi anti-A.</p><p>Karena memiliki anti-A, penerima B tidak cocok menerima sel darah merah yang membawa antigen A.</p>",
    remember: "Golongan B bereaksi terhadap antigen A."
  },
  {
    title: "Golongan Darah AB",
    subtitle: "Memiliki antigen A dan B",
    visualType: "rbc",
    visualProps: { labels: ["A", "B"], rh: false },
    content: "<p>Golongan darah AB memiliki antigen A dan B pada eritrosit. Dalam sistem ABO, plasma AB tidak memiliki antibodi anti-A atau anti-B utama.</p><p>Karena itu, dalam model transfusi sel darah merah sederhana, AB sering disebut penerima universal ABO.</p>",
    remember: "AB memiliki kedua antigen ABO: A dan B."
  },
  {
    title: "Golongan Darah O",
    subtitle: "Tidak memiliki antigen A/B",
    visualType: "rbc",
    visualProps: { labels: [], rh: false },
    content: "<p>Golongan darah O tidak memiliki antigen A maupun B pada eritrosit. Namun plasmanya memiliki antibodi anti-A dan anti-B.</p><p>Dalam model transfusi sel darah merah sederhana, O− sering disebut donor universal karena tidak membawa antigen A, B, atau RhD.</p>",
    remember: "O bukan berarti tidak punya antibodi; justru O memiliki anti-A dan anti-B."
  },
  {
    title: "Faktor Rhesus / Rh",
    subtitle: "Positif atau negatif berdasarkan antigen RhD",
    visualType: "rbc",
    visualProps: { labels: [], rh: true },
    content: "<p>Selain ABO, darah juga dikelompokkan berdasarkan faktor Rhesus atau Rh. Dalam pembelajaran SMA, fokus paling umum adalah antigen <strong>RhD</strong>.</p><ul><li><strong>Rh positif (+):</strong> eritrosit memiliki antigen RhD.</li><li><strong>Rh negatif (−):</strong> eritrosit tidak memiliki antigen RhD.</li></ul>",
    remember: "A+ berarti golongan ABO A dan Rh positif. A− berarti ABO A dan Rh negatif."
  },
  {
    title: "Delapan Golongan Darah Umum",
    subtitle: "Kombinasi ABO dan Rh",
    visualType: "full-blood-table",
    content: "<p>ABO memiliki empat kelompok utama: A, B, AB, dan O. Jika dikombinasikan dengan Rh positif atau negatif, terbentuk delapan golongan darah umum.</p><div class='table-wrap'><table><thead><tr><th>ABO</th><th>Rh+</th><th>Rh−</th></tr></thead><tbody><tr><td>A</td><td>A+</td><td>A−</td></tr><tr><td>B</td><td>B+</td><td>B−</td></tr><tr><td>AB</td><td>AB+</td><td>AB−</td></tr><tr><td>O</td><td>O+</td><td>O−</td></tr></tbody></table></div>",
    remember: "Simbol + dan − merujuk pada faktor Rh, bukan banyaknya darah."
  },
  {
    title: "Kecocokan Transfusi",
    subtitle: "Model sederhana untuk transfusi sel darah merah",
    visualType: "compatibility-tool",
    content: "<p>Transfusi sel darah merah harus memperhatikan antigen donor dan antibodi penerima. Jika antibodi penerima mengenali antigen donor sebagai asing, reaksi transfusi dapat terjadi.</p><p>Gunakan alat interaktif di samping untuk mengecek kombinasi donor-penerima.</p>",
    remember: "Dalam praktik medis, kecocokan tidak cukup dilihat dari tabel; tetap perlu pemeriksaan laboratorium dan crossmatch."
  },
  {
    title: "Mengapa Darah Bisa Menggumpal?",
    subtitle: "Aglutinasi akibat antigen-antibodi",
    visualType: "agglutination-svg",
    content: "<p><strong>Aglutinasi</strong> adalah penggumpalan sel darah merah akibat reaksi antigen-antibodi. Dalam konteks transfusi, aglutinasi dapat menandakan ketidakcocokan darah.</p><p>Misalnya, antibodi anti-A dalam plasma penerima dapat bereaksi dengan antigen A pada darah donor.</p>",
    remember: "Aglutinasi adalah tanda bahwa sistem imun mengenali sesuatu sebagai tidak cocok atau asing."
  },
  {
    title: "Genetika ABO",
    subtitle: "IA, IB, dan i",
    visualType: "genetics-table",
    content: "<p>Golongan darah ABO diwariskan melalui alel. Dalam model SMA, ada tiga alel utama: <strong>IA</strong>, <strong>IB</strong>, dan <strong>i</strong>.</p><ul><li>IA menghasilkan antigen A.</li><li>IB menghasilkan antigen B.</li><li>i tidak menghasilkan antigen A/B.</li></ul><p>IA dan IB bersifat kodominan, sedangkan i bersifat resesif.</p>",
    remember: "AB muncul karena IA dan IB sama-sama terekspresi."
  },
  {
    title: "Contoh Persilangan ABO",
    subtitle: "A heterozigot × B heterozigot",
    visualType: "punnett-table",
    content: "<p>Misalnya satu orang tua bergolongan darah A heterozigot dan satu orang tua bergolongan darah B heterozigot.</p><p><strong>IAi × IBi</strong> menghasilkan empat kemungkinan genotipe anak: IAIB, IAi, IBi, dan ii.</p><p>Kemungkinan fenotipe anak: AB, A, B, atau O.</p>",
    remember: "Orang tua A dan B masih dapat memiliki anak bergolongan darah O jika keduanya membawa alel i.",
    quiz: {
      id: "q3",
      question: "Persilangan IAi × IBi dapat menghasilkan anak bergolongan darah apa saja?",
      options: ["A dan B saja", "AB saja", "A, B, AB, dan O"],
      correctIndex: 2,
      note: "Pilih jawaban."
    }
  },
  {
    title: "Genetika Rh Sederhana",
    subtitle: "Model dominan-resesif untuk SMA",
    visualType: "rhesus-table",
    content: "<p>Dalam model pembelajaran sederhana, Rh positif sering dijelaskan sebagai sifat dominan terhadap Rh negatif.</p><p>Model ini membantu membaca pola pewarisan dasar. Namun, sistem Rh sebenarnya lebih kompleks daripada satu pasang alel saja.</p>",
    remember: "Gunakan model D/d untuk pembelajaran dasar, tetapi jangan menyederhanakan realitas klinis secara berlebihan."
  },
  {
    title: "Kehamilan dan Rh",
    subtitle: "Mengapa status Rh ibu dan janin diperhatikan",
    visualType: "maternal-svg",
    content: "<p>Rh penting dalam kehamilan. Jika ibu Rh− mengandung janin Rh+, tubuh ibu dapat membentuk antibodi terhadap antigen Rh dalam kondisi tertentu.</p><p>Antibodi tersebut dapat menjadi risiko pada kehamilan berikutnya bila menyerang sel darah merah janin.</p>",
    remember: "Topik Rh dalam kehamilan harus dijelaskan hati-hati: ini bukan diagnosis, tetapi konsep imunologi dasar."
  },
  {
    title: "Simulasi Uji Golongan Darah",
    subtitle: "Anti-A, Anti-B, dan Anti-D",
    visualType: "blood-typing-simulator",
    content: "<p>Uji golongan darah dapat disimulasikan dengan tiga serum penguji: anti-A, anti-B, dan anti-D.</p><ul><li>Menggumpal dengan anti-A: ada antigen A.</li><li>Menggumpal dengan anti-B: ada antigen B.</li><li>Menggumpal dengan anti-D: Rh positif.</li></ul>",
    remember: "Untuk tugas sekolah, gunakan simulasi. Pengambilan darah asli harus mengikuti SOP, izin, alat steril, dan pengawasan guru/laboratorium."
  },
  {
    title: "Studi Kasus Transfusi",
    subtitle: "Pasien A+ membutuhkan darah",
    visualType: "compatibility-tool",
    content: "<div class='case-card'><h3>Kasus</h3><p>Seorang pasien bergolongan darah A+ membutuhkan transfusi sel darah merah. Tersedia donor O−, O+, A−, A+, B−, dan AB+.</p></div><p>Menurut model transfusi sel darah merah, pasien A+ dapat menerima O−, O+, A−, dan A+. Darah B− dan AB+ tidak cocok karena membawa antigen B.</p>",
    remember: "Penerima A+ dapat menerima A atau O, dengan Rh positif maupun negatif dalam model sederhana."
  },
  {
    title: "Mitos vs Fakta",
    subtitle: "Apa yang boleh dan tidak boleh disimpulkan",
    visualType: "myths-table",
    content: "<p>Dalam sains, klaim harus dibedakan antara fakta biologis, penyederhanaan pembelajaran, dan mitos populer.</p><p>Golongan darah memang penting secara medis, tetapi tidak boleh digunakan untuk menilai kepribadian seseorang.</p>",
    remember: "Pembelajaran biologi harus memisahkan data ilmiah dari kepercayaan populer."
  },
  {
    title: "Kuis Akhir",
    subtitle: "Uji pemahaman sebelum selesai",
    visualType: "final-quiz",
    content: "<p>Jawab pertanyaan berikut secara mandiri, lalu buka bagian jawaban untuk mengecek. Jika banyak yang salah, ulangi halaman antigen-antibodi, ABO, Rh, transfusi, dan genetika.</p>",
    remember: "Kuis bukan hanya untuk nilai, tetapi untuk menemukan konsep yang belum kuat."
  },
  {
    title: "Rangkuman Konsep",
    subtitle: "Peta cepat materi golongan darah",
    visualType: "mindmap-svg",
    content: "<ul><li>ABO ditentukan oleh antigen A dan B.</li><li>Rh ditentukan terutama oleh ada/tidaknya antigen RhD dalam model dasar.</li><li>Antibodi penerima menentukan risiko reaksi terhadap darah donor.</li><li>Genotipe ABO menjelaskan kemungkinan golongan darah anak.</li><li>Transfusi nyata harus melalui pemeriksaan medis.</li></ul>",
    remember: "Kunci materi ini: antigen, antibodi, pewarisan, dan kecocokan."
  },
  {
    title: "Glosarium",
    subtitle: "Istilah penting",
    visualType: "glossary",
    content: "<p>Gunakan glosarium ini saat membaca ulang flipbook atau mengerjakan soal. Banyak kesalahan konsep terjadi karena istilah antigen dan antibodi tertukar.</p>",
    remember: "Jika bingung, kembali ke definisi. Definisi yang tepat membuat tabel ABO jauh lebih mudah dipahami."
  },
  {
    title: "Daftar Pustaka dan Catatan",
    subtitle: "Sumber rujukan untuk guru/siswa",
    visualType: "references",
    content: "<p>Flipbook ini dirancang sebagai media belajar. Gunakan buku paket, modul guru, dan sumber medis/pendidikan tepercaya untuk verifikasi akhir jika akan dipakai sebagai bahan ajar resmi.</p><p>Catatan penting: tabel transfusi dalam flipbook adalah penyederhanaan untuk <strong>transfusi sel darah merah</strong>. Transfusi plasma, trombosit, dan praktik klinis memiliki aturan tambahan.</p>",
    remember: "Akurasi sains lebih penting daripada tampilan visual. Pastikan istilah dan tabel tidak tertukar."
  }
];
