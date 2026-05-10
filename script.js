// ==========================================
// PENGATURAN AWAL & NAVIGASI LAYAR
// ==========================================
// Memori untuk menyimpan status musik
let isMuted = true;
let currentSong = "lagu1";

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { 
        goToScreen('screen-login'); 
        
        // --- TAMBAHAN KODE UNTUK AUTO-PLAY MUSIK ---
        const audio = document.getElementById('bgMusic');
        audio.src = "lagu1.mp3"; // Pasang kaset lagu pertama
        currentSong = "lagu1";
        audio.volume = 0.3; // Atur volume

        // Coba putar lagunya
        audio.play().then(() => {
            // Jika berhasil berputar otomatis
            isMuted = false;
            document.getElementById("btnMute").innerHTML = "🔊";
        }).catch(e => {
            // Jika dicegah oleh browser
            console.log("Browser menahan auto-play sampai pemain nge-klik sesuatu.");
        });
        
    }, 5000); // 5000 milidetik = 5 detik setelah logo UNESA
    
    generatePlayerInputs(); 
});

function goToScreen(screenId) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
    
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('active');
    }
    let audio = document.getElementById("bgMusic");

    // --- LOGIKA GANTI BACKGROUND & LAGU ---
    if (screenId === 'screen-game-board') {
        // Layar Permainan
        document.body.style.backgroundImage = "none";
        document.body.style.backgroundColor = "#dcedc8"; 
        
        // Ganti ke Lagu 2
        if (currentSong !== "lagu2") {
            audio.src = "lagu2.mp3"; // Ganti kaset ke lagu 2
            currentSong = "lagu2";
            if (!isMuted) audio.play(); // Putar hanya jika tidak sedang di-mute
        }
    } else {
        // Layar Menu Lainnya
        document.body.style.backgroundImage = "url('wp2.png')";
        document.body.style.backgroundColor = "transparent";

        // Ganti kembali ke Lagu 1
        if (currentSong !== "lagu1") {
            audio.src = "lagu1.mp3"; // Ganti kaset ke lagu 1
            currentSong = "lagu1";
            if (!isMuted) audio.play(); // Putar hanya jika tidak sedang di-mute
        }
    }
}

//     // Jika masuk ke layar permainan, matikan foto dan jadikan background hijau
//     if (screenId === 'screen-game-board') {
//         document.body.style.backgroundImage = "none";
//         document.body.style.backgroundColor = "#72be75"; 
//     } else {
//         // Jika di layar lain, nyalakan kembali foto dari galeri
//         document.body.style.backgroundImage = "url('wp2.png')";
//         document.body.style.backgroundColor = "transparent";
//     }
// }

function masukHome() {
    const input = document.getElementById('inputKelompok').value;
    const pin = document.getElementById('inputPin').value; // Mengambil ketikan dari kolom PIN
    
    // 1. Pengecekan kolom kelompok kosong
    if (input.trim() === "") { 
        alert("Silakan isi nomor kelompok dan PIN dulu ya!"); 
        return; 
    }

    // 2. Pengecekan PIN Rahasia
    // Kamu bisa mengganti tulisan "unesa123" dengan password buatanmu sendiri
    if (pin !== "UNESA123") {
        alert("Yah, PIN kamu salah! Silakan coba lagi.");
        return; // Menghentikan proses agar layar tidak pindah ke menu utama
    }
    
    // 3. Jika Kelompok sudah diisi dan PIN benar, jalankan perintah di bawah ini
    const audio = document.getElementById('bgMusic');
    audio.volume = 0.3; 
    isMuted = false;
    audio.play().catch(e => console.log("Auto-play dicegah."));
    
    goToScreen('screen-home'); // Pindah ke menu utama
    
    document.getElementById("bgMusic").play();
    document.getElementById("btnMute").innerHTML = "🔊";
}

function keluarKeMenu() {
    let yakin = confirm("Yakin ingin keluar? Progres permainan ini akan hilang.");
    if (yakin) { goToScreen('screen-game-menu'); }
}

// ==========================================
// PENGATURAN PEMAIN
// ==========================================
const tokenColors = ["#f44336", "#2196f3", "#4caf50", "#ffeb3b", "#9c27b0", "#ff9800", "#00bcd4"];
let players = [];
let currentPlayerIndex = 0;
let pendingTargetPosition = 1;

function generatePlayerInputs() {
    const count = parseInt(document.getElementById('jumlahPemain').value);
    const container = document.getElementById('playerInputsContainer');
    container.innerHTML = ''; 

    for (let i = 0; i < count; i++) {
        const div = document.createElement('div');
        div.className = 'player-row';
        div.innerHTML = `<span class="color-dot" style="background-color: ${tokenColors[i]}"></span>
            <input type="text" id="pName${i}" class="input-field" style="margin:0; padding:8px; font-size:14px;" value="Pemain ${i+1}">`;
        container.appendChild(div);
    }
}

// ==========================================
// PAPAN ULAR TANGGA & LOGIKA ACAK
// ==========================================
const boardLayout = [
    60, 59, 58, 57, 56, 55, 54, 53, 52, 51,
    41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
    40, 39, 38, 37, 36, 35, 34, 33, 32, 31,
    21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
    20, 19, 18, 17, 16, 15, 14, 13, 12, 11,
     1,  2,  3,  4,  5,  6,  7,  8,  9, 10 
];

let snakesAndLadders = {};
const squareElements = {};

function acakUlarTangga() {
    snakesAndLadders = {};
    let kotakTerpakai = new Set([1, 60]); 

    function getKotakAcak(min, max) {
        let k;
        do { k = Math.floor(Math.random() * (max - min + 1)) + min; } 
        while (kotakTerpakai.has(k));
        kotakTerpakai.add(k);
        return k;
    }

    for (let i = 0; i < 4; i++) { // 4 Tangga
        let bawah = getKotakAcak(2, 45); 
        let atas = getKotakAcak(bawah + 8, 59); 
        snakesAndLadders[bawah] = atas;
        kotakTerpakai.add(atas);
    }

    for (let i = 0; i < 3; i++) { // 3 Ular
        let kepala = getKotakAcak(15, 59); 
        let ekor = getKotakAcak(2, kepala - 8); 
        snakesAndLadders[kepala] = ekor;
        kotakTerpakai.add(ekor);
    }
}

// ==========================================
// AREA UNTUK MENGEDIT SOAL (KOTAK 1 - 60)
// ==========================================
const bankSoal = {
    1: { soal: "Urutkan organ pencernaan manusia yang benar dari mulut hingga anus adalah…", opsi: ["Mulut - lambung - kerongkongan - usus halus - usus besar - anus", "Mulut - kerongkongan - lambung - usus halus - usus besar - anus", "Mulut - kerongkongan - usus besar - lambung - usus halus - anus", "Mulut - lambung - usus halus - kerongkongan - usus besar - anus", "Mulut - usus halus - lambung - kerongkongan - usus besar - anus"], benar: "Mulut - kerongkongan - lambung - usus halus - usus besar - anus" },
    2: { soal: "Kerongkongan berfungsi menyerap nutrisi. Pernyataan tersebut adalah...", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    3: { soal: "<br><br> <img src='soal3.jpg' width='200'> <br><br> Nomor 3 pada gambar tersebut menunjukkan organ…", opsi: ["Kerongkongan", "Lambung", "Usus Halus", "Usus Besar", "Rektum"], benar: "Lambung" },
    4: { soal: "Usus	besar	berperan	dalam	penyerapan	air	dan pembentukan feses.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    5: { soal: "Fungsi utama gigi dalam proses pencernaan adalah…", opsi: ["Mengunyah makanan", "Menyerap nutrisi", "Menghasilkan enzim", "Menyimpan makanan", "Mendorong makanan ke lambung"], benar: "Mengunyah makanan" },
    6: { soal: "Penyerapan zat makanan paling banyak terjadi di…", opsi: ["Lambung", "Usus besar", "Usus halus", "Mulut", "Kerongkongan"], benar: "Usus halus" },
    7: { soal: "Pankreas tidak berperan dalam sistem pencernaan.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    8: { soal: "Duodenum merupakan bagian dari usus halus.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    9: { soal: "<br><br> <img src='soal9.png' width='200'> <br><br> Apakah nama organ yang bertanda huruf A beserta fungsinya?", opsi: ["Usus besar, menyerap air", "Pankreas, menghasilkan enzim pencernaan", "Lambung, mencerna protein", "Hati, menghasilkan empedu", "Usus halus, mencerna lemak dan protein"], benar: "Hati, menghasilkan empedu" },
    10: { soal: "Zat yang dihasilkan lambung untuk membantu pencernaan adalah…", opsi: ["Insulin", "Empedu", "Asam klorida", "Amilase", "Laktase"], benar: "Asam klorida" },
    11: { soal: "Kerongkongan tidak memiliki peran aktif karena makanan bergerak hanya karena gravitasi.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    12: { soal: "Kerongkongan memiliki gerakan peristaltik yang berfungsi untuk…", opsi: ["Menghancurkan makanan", "Menyerap zat makanan", "Menyaring racun", "Menghasilkan enzim", "Mendorong makanan ke lambung"], benar: "Mendorong makanan ke lambung" },
    13: { soal: "Saat makanan pertama kali masuk ke dalam mulut, kelenjar ludah akan menghasilkan air liur yang membantu proses pencernaan. Hal ini terjadi karena…", opsi: ["Mengandung enzim yang memulai pemecahan karbohidrat", "Mengandung asam kuat untuk menghancurkan makanan", "Menyerap zat makanan", "Mengemulsikan lemak", "Menghasilkan hormon"], benar: "Mengandung enzim yang memulai pemecahan karbohidrat" },
    14: { soal: "Dalam proses pencernaan, beberapa organ bekerja sama untuk mengolah zat makanan tertentu. Kerja sama antara hati dan usus halus terutama terjadi pada proses…", opsi: ["Penghancuran makanan secara mekanik", "Penyerapan air", "Pencernaan lemak", "Pencernaan protein", "Pengeluaran feses"], benar: "Pencernaan lemak" },
    15: { soal: "Struktur bagian dalam usus halus (jejunum dan ileum) memiliki banyak lipatan dan tonjolan halus yang disebut vili seperti terdapat pada gambar. Apa fungsi dari vili tersebut? <br><br> <img src='soal15.jpg' width='200'> <br><br> ", opsi: ["Memperluas	permukaan	bidang	penyerapan	sari makanan", "Menghasilkan enzim amilase dan tripsin", "Memperlambat jalannya makanan agar pencernaan lebih sempurna", "Menyaring bakteri berbahaya agar tidak masuk ke aliran darah", "Membantu pergerakan sisa makanan menuju usus besar"], benar: "Memperluas	permukaan	bidang	penyerapan	sari makanan" },
    16: { soal: "Hati menghasilkan empedu yang kemudian disimpan di kantung empedu. Apa peran empedu dalam proses pencernaan di usus halus?", opsi: ["Mengubah glukosa menjadi glikogen", "Menetralkan racun yang terbawa bersama makanan", "Mencerna karbohidrat menjadi disakarida", "Mengemulsikan lemak agar mudah dicerna oleh lipase", "Memicu pengeluaran hormon insulin."], benar: "Mengemulsikan lemak agar mudah dicerna oleh lipase" },
    17: { soal: "Rektum merupakan bagian akhir dari usus besar. Apa fungsi utama rektum sebelum proses defekasi terjadi?", opsi: ["Sebagai tempat penyimpanan sementara feses", "Mengatur keseimbangan garam dalam tubuh", "Menghasilkan pelumas berupa minyak untuk feses", "Menyerap kembali vitamin yang larut dalam lemak", "Mencerna sisa serat yang belum hancur."], benar: "Sebagai tempat penyimpanan sementara feses" },
    18: { soal: "Sfingter pilorus adalah otot berbentuk cincin yang mengatur keluarnya makanan dari lambung menuju usus halus secara bertahap.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    19: { soal: "Lapisan mukosa lambung menghasilkan lendir yang berfungsi mencegah dinding lambung terkorosi oleh asam klorida (HCl) sendiri.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    20: { soal: "Perhatikan pasangan organ pencernaan dan fungsinya berikut: 1.	Mulut mencerna amilum. 2.	Lambung mencerna protein. 3. Usus besar mencerna protein. 4.	Mulut mencerna karbohidrat. 5.	Usus halus merupakan tempat utama pencernaan lemak. Berdasarkan pemahaman anda tentang fungsi organ pencernaan, pasangan yang tidak tepat ditunjukkan oleh pernyataan nomor ....", opsi: ["1", "2", "3", "4", "5"], benar: "3" },
    21: { soal: "Soobin mengonsumsi roti sambil terburu-buru sehingga makanan langsung ditelan tanpa dikunyah dengan baik. Kondisi tersebut menyebabkan proses pencernaan di tahap berikutnya menjadi kurang maksimal karena...", opsi: ["Makanan tidak mengalami pemecahan awal dan tidak bercampur optimal dengan enzim saliva", "Lambung	tidak mampu menghasilkan enzim pencernaan", "Usus halus tidak dapat menyerap nutrisi", "Pankreas tidak menghasilkan enzim", "Empedu tidak dapat diproduksi"], benar: "Makanan tidak mengalami pemecahan awal dan tidak bercampur optimal dengan enzim saliva" },
    22: { soal: "Di dalam lambung, makanan yang telah ditelan akan mengalami proses pengadukan oleh otot-otot dinding lambung. Tujuan utama dari proses tersebut adalah...", opsi: ["Menyerap zat makanan secara langsung ke dalam darah", "Mencampurkan makanan dengan enzim dan asam lambung agar mudah dicerna", "Menghasilkan hormon pencernaan", "Mengubah glukosa menjadi energi", "Menyerap air dari makanan"], benar: "Mencampurkan makanan dengan enzim dan asam lambung agar mudah dicerna" },
    23: { soal: "Selain pencernaan kimiawi, usus halus juga melakukan gerakan segmentasi sebagai bagian dari pencernaan mekanik.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    24: { soal: "Kerongkongan melakukan pencernaan kimiawi dengan bantuan enzim", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    25: { soal: "Cairan empedu yang dihasilkan hati berfungsi untuk mencerna lemak secara kimiawi dengan memutus ikatan molekul lemak menjadi asam lemak.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    26: { soal: "Manakah urutan proses pencernaan sepotong daging ayam (sumber protein dan lemak) yang benar secara kimiawi??", opsi: ["Mulut (mekanik) -> Lambung (mekanik) -> Usus Halus (mekanik).", "Lambung (HCI) -> Usus Besar (E. coli).", "Usus Halus (empedu) -> Usus Besar (penyerapan).", "Lambung (pepsin) -> Usus Halus (tripsin dan lipase).", "Mulut (ptialin) -> Lambung (pepsin) -> Usus Halus (lipase)."], benar: "Lambung (pepsin) -> Usus Halus (tripsin dan lipase" },
    27: { soal: "<br><br> <img src='soal27.jpg' width='200'> <br><br> Dalam kegiatan praktikum, peserta didik mengamati model sistem pencernaan manusia yang diberi nomor 1-5. Peserta didik diminta mengidentifikasi organ yang menunjukkan adanya dua jenis proses pencernaan sekaligus, yaitu pencernaan mekanis (seperti pengunyahan atau pengadukan) dan pencernaan kimiawi (oleh enzim). Berdasarkan hasil pengamatan tersebut, pasangan organ yang melakukan kedua proses tersebut secara bersamaan ditunjukkan oleh nomor…", opsi: ["1 dan 2", "2 dan 5", "1 dan 3", "3 dan 4", "4 dan 5"], benar: "1 dan 3" },
    28: { soal: "Di dalam usus besar, sisa makanan tidak lagi mengalami pencernaan kimiawi oleh enzim manusia. Namun, terjadi proses penting yaitu...", opsi: ["Pencernaan lemak oleh enzim lipase yang tersisa.", "Penyerapan kembali air dan pembusukan sisa makanan oleh bakteri E. coli.", "Penyerapan asam amino hasil pencernaan protein.", "Pembentukan kim dari makanan yang kasar.", "Ekskresi cairan empedu yang sudah tidak terpakai. "], benar: "Penyerapan kembali air dan pembusukan sisa makanan oleh bakteri E. coli." },
    29: { soal: "Bagian usus halus yang berfungsi sebagai tempat muara saluran pankreas dan empedu serta lokasi utama pencernaan kimiawi adalah...", opsi: ["Duodenum (Usus 12 jari)", "Ileum (Usus penyerapan)", "jejunum (Usus kosong)", "Kolon asenden", "Sekum"], benar: "Duodenum (Usus 12 jari)" },
    30: { soal: "Di lambung, protein akan mulai dicerna secara kimiawi menjadi pepton. Proses ini dapat berlangsung dengan optimal apabila...", opsi: ["Makanan dikunyah dengan sangat halus di usus", "Kondisi lambung dalam keadaan basa.", "Terdapat empedu dari kantong empedu.", "Terdapat empedu dari kantong empedu.", "Asam klorida (HCI) mengaktifkan pepsinogen menjadi pepsin."], benar: "Asam klorida (HCI) mengaktifkan pepsinogen menjadi pepsin." },
    31: { soal: "Perhatikan organ bertanda X pada gambar sistem pencernaan. Jika dibandingkan dengan organ lain seperti mulut dan lambung, organ X memiliki peran lebih kompleks dalam pencernaan karbohidrat. Analisislah alasan yang paling tepat terkait hal tersebut! <br><br> <img src='soal31.jpg' width='200'> <br><br>", opsi: ["Menghasilkan enzim protease dalam jumlah besar", "Memiliki enzim disakarida yang memecah gula menjadi monosakarida", "Menyerap air lebih banyak dibanding organ lain", "Menghancurkan makanan secara mekanik", "Menghasilkan asam klorida untuk mengaktifkan enzim"], benar: "Memiliki enzim disakarida yang memecah gula menjadi monosakarida" },
    32: { soal: "Hoshi mengonsumsi makanan tinggi protein. Enzim yang paling berperan dalam proses pencernaan tersebut di lambung adalah…", opsi: ["Amilase-menguraikan pati", "Laktase-menguraikan laktosa", "Lipase-menguraikan lemak", "Pepsin-menguraikan protein", "Maltase-menguraikan maltosa"], benar: "Pepsin-menguraikan protein" },
    33: { soal: "Joshua mengalami intoleransi laktosa. Berdasarkan kondisi tersebut, analisis yang tepat adalah…", opsi: ["Kekurangan enzim laktase sehingga laktosa tidak terurai", "Kekurangan enzim amilase sehingga tidak dapat mencerna pati", "Kekurangan enzim pepsin sehingga protein tidak tercerna", "Kekurangan enzim lipase sehingga lemak tidak terurai", "Kekurangan enzim tripsin sehingga protein tidak tercerna"], benar: "Kekurangan enzim laktase sehingga laktosa tidak terurai" },
    34: { soal: "Amilase mengubah pati menjadi maltosa sebagai hasil antara pencernaan karbohidrat.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    35: { soal: "Enzim tripsin berfungsi menguraikan protein menjadi peptida di usus halus.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    36: { soal: "Enzim lipase berfungsi menguraikan protein menjadi asam amino.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    37: { soal: "Jika dalam usus halus ditemukan banyak asam lemak dan gliserol, maka enzim yang bekerja adalah…", opsi: ["Tripsin", "Amilase", "Pepsin", "Lipase", "Enterokinase"], benar: "Lipase" },
    38: { soal: "Jeonghan dan Mingyu mengamati bahwa setelah proses pencernaan di usus halus, zat makanan berubah menjadi glukosa. Berdasarkan hasil tersebut, enzim yang berperan dalam tahap akhir pencernaan karbohidrat adalah…", opsi: ["Pepsin", "Maltase", "Lipase", "Tripsin", "Renin"], benar: "Maltase" },
    39: { soal: "Perbedaan fungsi utama antara enzim pepsin di lambung dan tripsin di usus halus dapat dianalisis dari…", opsi: ["Jenis makanan yang dicerna sama tetapi hasilnya berbeda", "Tripsin hanya bekerja pada lemak", "Tempat kerja yang sama tetapi substrat berbeda", "Enzim pepsin bekerja lebih lambat dibanding tripsin", "Kondisi pH dan tahap pemecahan protein yang berbeda"], benar: "Kondisi pH dan tahap pemecahan protein yang berbeda" },
    40: { soal: "<br><br> <img src='soal40.jpg' width='200'> <br><br> Jika organ X pada gambar tidak berfungsi optimal, maka proses awal pencernaan protein akan terganggu. Analisislah pasangan enzim dan fungsi yang paling tepat terkait kondisi tersebut!", opsi: ["Pepsin-memecah protein menjadi pepton", "Amilase-memecah amilum menjadi maltosa", "Tripsin-memecah protein di usus halus", "Maltase-memecah maltosa menjadi glukosa", "Laktase-memecah laktosa menjadi glukosa"], benar: "Pepsin-memecah protein menjadi pepton" },
    41: { soal: "Seseorang beranggapan bahwa penyakit gastritis (radang lambung) hanya dipengaruhi oleh faktor keturunan atau genetik, tanpa mempertimbangkan pengaruh pola makan, stres, maupun kebiasaan hidup sehari-hari seperti konsumsi makanan pedas dan tidak teratur. Pernyataan: Gastritis hanya disebabkan oleh faktor genetik.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    42: { soal: "<br><br> <img src='soal42.jpg' width='200'> <br><br> Gambar menunjukkan adanya batu empedu yang menyumbat saluran empedu dan bermuara di dekat pankreas. Kondisi ini berpotensi mengganggu proses pencernaan di usus halus. Berdasarkan kasus tersebut, manakah pernyataan yang paling tepat untuk mengevaluasi dampak utama terhadap proses pencernaan?", opsi: ["Pencernaan protein di lambung terganggu karena enzim pepsin tidak aktif", "Penyerapan glukosa di usus besar menjadi terhambat", "Pencernaan	karbohidrat	di	mulut	tidak	dapat berlangsung", "Produksi empedu oleh hati akan berhenti sepenuhnya", "Pencernaan lemak di usus dua belas jari menjadi tidak optimal"], benar: "Pencernaan lemak di usus dua belas jari menjadi tidak optimal" },
    43: { soal: "Seorang pasien mengalami gangguan lambung kronis yang tidak kunjung sembuh dengan pengobatan biasa. Dokter menyarankan pemeriksaan menggunakan teknologi endoskopi untuk mengetahui kondisi organ secara langsung. Penilaian yang tepat adalah…", opsi: ["Tidak efektif karena invasi", "Hanya digunakan untuk pengobatan", "Efektif karena dapat melihat kondisi organ secara langsung", "Tidak memiliki kelebihan dibanding metode lain", "Berfungsi sebagai pencegahan utama"], benar: "Efektif karena dapat melihat kondisi organ secara langsung" },
    44: { soal: "Seorang anak memiliki kebiasaan langsung makan setelah bermain di luar tanpa mencuci tangan terlebih dahulu, sehingga memungkinkan kuman atau bakteri yang menempel pada tangan masuk ke dalam tubuh melalui makanan yang dikonsumsi. Pernyataan: Kebiasaan tidak mencuci tangan sebelum makan dapat meningkatkan risiko terjadinya diare.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    45: { soal: "Hemoroid (ambeien) dapat dicegah dengan kebiasaan terlalu sering duduk dalam waktu lama karena dianggap dapat mengurangi tekanan pada area perut.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    46: { soal: "“Obesitas di Indonesia telah meningkat pesat dan menjadi masalah kesehatan serius, dengan lebih dari 30% orang dewasa mengalami kelebihan berat badan. Kondisi ini dipengaruhi oleh perubahan pola makan ke makanan tinggi kalori, gaya hidup sedentari, serta faktor sosial ekonomi yang membatasi akses terhadap makanan bergizi.” Berdasarkan kutipan tersebut, manakah pernyataan yang paling tepat dalam mengevaluasi hubungan antara nutrisi makanan dengan risiko obesitas? ", opsi: ["Konsumsi karbohidrat olahan dan gula berlebih dapat meningkatkan risiko obesitas", "Konsumsi sayuran merupakan penyebab utama obesitas", "Pola makan seimbang menjadi faktor utama terjadinya obesitas", "Aktivitas fisik tinggi menyebabkan penumpukan lemak tubuh", "Konsumsi air putih berlebih meningkatkan risiko obesitas"], benar: "Konsumsi karbohidrat olahan dan gula berlebih dapat meningkatkan risiko obesitas" },
    47: { soal: "Perhatikan pernyataan berikut yang membahas dua gangguan pencernaan yang sering terjadi di masyarakat. Setelah mempertimbangkan faktor penyebab masing-masing gangguan tersebut, tentukan perbandingan yang paling tepat antara maag dan diare…", opsi: ["Maag disebabkan oleh infeksi bakteri, sedangkan diare terjadi karena faktor stres", "Maag dan diare sama-sama disebabkan oleh kekurangan asupan serat dalam makanan", "Kedua gangguan tersebut hanya disebabkan oleh infeksi virus", "Maag terjadi akibat produksi asam lambung berlebih, sedangkan diare disebabkan oleh infeksi atau konsumsi makanan yang tercemar", "Tidak terdapat perbedaan penyebab antara maag dan diare"], benar: "Maag terjadi akibat produksi asam lambung berlebih, sedangkan diare disebabkan oleh infeksi atau konsumsi makanan yang tercemar" },
    48: { soal: "<br><br> <img src='soal48.jpg' width='200'> <br><br> Gambar menunjukkan adanya luka pada dinding lambung (tukak lambung). Seorang pasien memiliki kebiasaan makan tidak teratur dan sering mengonsumsi makanan pedas serta mengalami nyeri pada ulu hati. Berdasarkan kondisi tersebut, tentukan dan berikan penilaian terhadap penyebab yang paling sesuai dengan gangguan yang dialami!", opsi: ["Konsumsi makanan berserat tinggi", "Kekurangan enzim lipase", "Infeksi bakteri Helicobacter pylori", "Kekurangan empedu", "Gangguan penyerapan air di usus besar"], benar: "Infeksi bakteri Helicobacter pylori" },
    49: { soal: "Xerostomia adalah gangguan berupa mulut kering yang disebabkan oleh produksi saliva yang berlebihan sehingga menyumbat tenggorokan.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    50: { soal: "Penderita GERD (Gastroesophageal Reflux Disease) disarankan untuk tidak langsung berbaring setelah makan untuk mencegah asam lambung naik ke kerongkongan.", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    51: { soal: "Perhatikan data gejala berikut pada seorang pasien: Mulut terasa kering, Produksi saliva menurun, Terjadi perubahan komposisi elektrolit dalam saliva, Terdapat pembengkakan pada kelenjar saliva. Berdasarkan data tersebut, rancanglah kesimpulan diagnosis yang paling tepat dengan mempertimbangkan keterkaitan antar gejala yang muncul!", opsi: ["Apendisitis", "Gastritis", "Hepatitis", "Parotitis", "Xerostomia"], benar: "Parotitis" },
    52: { soal: "Seorang pasien didiagnosis menderita kanker kolon stadium awal. Jika Anda diminta merancang sebuah protokol teknologi diagnostik rutin untuk masyarakat usia di atas 50 tahun demi mencegah keterlambatan penanganan, manakah kombinasi metode yang paling efektif dan efisien secara klinis?", opsi: ["Operasi pengangkatan sebagian usus besar (kolektomi) untuk semua orang lanjut usia.", "Penggantian seluruh asupan makanan dengan nutrisi parenteral (infus) seumur hidup.", "Skrining rutin melalui tes darah samar (FOBT) yang diikuti dengan kolonoskopi jika hasil positif.", "Penggunaan kapsul endoskopi setiap bulan tanpa melakukan perubahan pola diet.", "Pemberian antibiotik dosis tinggi secara preventif untuk membunuh semua bakteri usus."], benar: "Skrining rutin melalui tes darah samar (FOBT) yang diikuti dengan kolonoskopi jika hasil positif." },
    53: { soal: "Dalam kasus apendisitis (radang usus buntu) yang pecah (perforasi), risiko terbesar adalah peritonitis. Manakah rancangan tindakan medis darurat yang paling logis untuk mencegah kematian pasien?", opsi: ["Laparotomi untuk membersihkan rongga perut dari cairan infeksi disertai pemberian antibiotik intravena", "Diet tinggi serat segera setelah didiagnosis apendisitis akut", "Pemberian pencahar agar sisa makanan di usus segera keluar", "Kompres hangat pada bagian perut kanan bawah untuk mengurangi nyeri", "Melakukan pijat refleksi pada area perut untuk melancarkan sumbatan usus"], benar: "Laparotomi untuk membersihkan rongga perut dari cairan infeksi disertai pemberian antibiotik intravena" },
    54: { soal: "Pasien mengalami gejala nyeri perut kanan bawah yang hilang timbul disertai demam ringan. Dokter mempertimbangkan penggunaan USG dibandingkan CT-Scan. Benarkah USG menjadi pilihan utama untuk diagnosis awal apendisitis pada anak-anak?", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    55: { soal: "Perhatikan	gambar	usus	buntu	(apendisitis)	yang mengalami peradangann! <br><br> <img src='soal55.jpg' width='200'> <br><br> Jika Anda sebagai tenaga medis harus menentukan langkah terbaik untuk mencegah kerusakan sistem pencernaan yang lebih luas, keputusan manakah yang paling tepat berdasarkan analisis kondisi tersebut?", opsi: ["Memberikan obat penunda nyeri tanpa tindakan lanjutan", "Menyarankan pasien memperbanyak konsumsi serat tanpa pemeriksaan lanjutan", "Melakukan tindakan operasi segera untuk mencegah pecahnya usus buntu dan infeksi menyebar", "Menghentikan seluruh aktivitas pencernaan dengan puasa total", "Memberikan enzim pencernaan tambahan untuk membantu usus halus"], benar: "Melakukan tindakan operasi segera untuk mencegah pecahnya usus buntu dan infeksi menyebar" },
    56: { soal: " <br><br> <img src='soal56.jpg' width='200'> <br><br> Seorang pasien didiagnosis menderita penyakit Celiac dengan kondisi vili usus seperti pada gambar di atas. Pasien tersebut mengeluhkan kelelahan kronis dan penurunan berat badan drastis meskipun telah mengonsumsi makanan dalam jumlah banyak. Berdasarkan kondisi struktur tersebut, rumuskanlah langkah manajemen diet paling efektif yang harus disusun untuk memulihkan fungsi penyerapan nutrisi pada usus pasien tersebut...", opsi: ["Menyusun pola makan yang sepenuhnya bebas dari protein gluten untuk menghentikan reaksi imun dan membiarkan vili usus beregenerasi", "Meningkatkan konsumsi karbohidrat kompleks bertekstur kasar untuk menstimulasi penebalan dinding usus halus", "Mengonsumsi suplemen enzim lipase dan amilase dosis tinggi guna menggantikan fungsi vili usus dalam memecah sari makanan", "Melakukan diet tinggi serat dari gandum utuh secara bertahap agar vili usus terbiasa menyerap molekul yang kompleks", "Membatasi konsumsi lemak jenuh agar beban kerja empedu berkurang sehingga vili usus tidak meradang"], benar: "Menyusun pola makan yang sepenuhnya bebas dari protein gluten untuk menghentikan reaksi imun dan membiarkan vili usus beregenerasi" },
    57: { soal: "Dalam merancang produk suplemen untuk mencegah sembelit (konstipasi) jangka panjang, kombinasi serat larut dengan probiotik yang dilindungi menggunakan teknologi khusus dianggap lebih efektif dibandingkan hanya menggunakan serat saja.", opsi: ["BENAR", "SALAH"], benar: "SALAH" },
    58: { soal: "Seringkali masyarakat langsung mengonsumsi antibiotik saat mengalami diare parah. Benarkah pemberian antibiotik pada diare yang disebabkan oleh Rotavirus justru dapat memicu terjadinya dysbiosis (ketidakseimbangan bakteri usus)?", opsi: ["BENAR", "SALAH"], benar: "BENAR" },
    59: { soal: "Woozi rutin mengonsumsi yoghurt setiap hari dan terbukti jarang mengalami gangguan pencernaan seperti diare atau sembelit. Jika kamu diminta merancang strategi pola makan sehat berbasis produk fermentasi untuk menjaga kesehatan sistem pencernaan, manakah pernyataan yang paling tepat dijadikan dasar dalam penyusunan strategi tersebut?", opsi: ["Yoghurt mempercepat pengosongan lambung secara berlebihan", "Yoghurt mengandung bakteri baik yang membantu menjaga keseimbangan mikroflora usus", "Yoghurt menghentikan seluruh aktivitas bakteri dalam usus", "Yoghurt menggantikan fungsi usus besar", "Yoghurt meningkatkan produksi asam lambung secara ekstrem"], benar: "Yoghurt mengandung bakteri baik yang membantu menjaga keseimbangan mikroflora usus" },
    60: { soal: "Seungkwan mengalami diare dengan ciri feses encer dan frekuensi buang air besar meningkat, sedangkan Seokmin mengalami konstipasi dengan feses keras dan sulit dikeluarkan. Untuk membedakan kedua gangguan tersebut berdasarkan proses yang terjadi di usus besar, manakah pernyataan yang paling tepat dijadikan dasar penjelasan ilmiah?", opsi: ["Diare	terjadi	karena	penyerapan	air	berlebihan, konstipasi karena penyerapan air berkurang", "Diare	terjadi	karena	penyerapan	air	berkurang, konstipasi karena penyerapan air berlebihan", "Diare	dan	konstipasi	sama-sama	disebabkan penyerapan air yang berkurang", "Diare dan konstipasi disebabkan kerusakan dinding lambung", "Diare dan konstipasi tidak berkaitan dengan usus besar"], benar: "Diare	terjadi	karena	penyerapan	air	berkurang, konstipasi karena penyerapan air berlebihan" }
};
let currentQuiz = null;

// ==========================================
// RENDER & VISUAL GAME
// ==========================================
function mulaiGame() {
    acakUlarTangga(); 
    const count = parseInt(document.getElementById('jumlahPemain').value);
    players = [];
    
    for (let i = 0; i < count; i++) {
        let name = document.getElementById(`pName${i}`).value || `Pemain ${i+1}`;
        players.push({ id: i, name: name, pos: 1, color: tokenColors[i], score: { benar: 0, salah: 0 }, dom: null });
    }

    currentPlayerIndex = 0;
    renderBoard();
    updatePanelUI();
    goToScreen('screen-game-board');
    
    setTimeout(gambarVisualUlarTangga, 150); 
}

function renderBoard() {
    const boardDiv = document.getElementById('board');
    boardDiv.innerHTML = '';
    document.querySelectorAll('.konektor-ular-tangga').forEach(el => el.remove());

    boardLayout.forEach(num => {
        const sq = document.createElement('div');
        sq.className = 'square';
        sq.innerText = num;
        
        if (snakesAndLadders[num]) {
            if (snakesAndLadders[num] > num) sq.classList.add('tangga'); 
            else sq.classList.add('ular'); 
        }
        
        boardDiv.appendChild(sq);
        squareElements[num] = sq; 
    });

    players.forEach(p => {
        const t = document.createElement('div');
        t.className = 'token';
        t.style.backgroundColor = p.color;
        squareElements[1].appendChild(t);
        p.dom = t;
    });
}

function gambarVisualUlarTangga() {
    document.querySelectorAll('.konektor-ular-tangga').forEach(el => el.remove());
    const boardDiv = document.getElementById('board');

    for (let start in snakesAndLadders) {
        let end = snakesAndLadders[start];
        const startSq = squareElements[start];
        const endSq = squareElements[end];

        if (!startSq || !endSq) continue;

        const x1 = startSq.offsetLeft + startSq.offsetWidth / 2;
        const y1 = startSq.offsetTop + startSq.offsetHeight / 2;
        const x2 = endSq.offsetLeft + endSq.offsetWidth / 2;
        const y2 = endSq.offsetTop + endSq.offsetHeight / 2;

        const distance = Math.hypot(x2 - x1, y2 - y1);
        const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

        const img = document.createElement('img');
        img.className = 'konektor-ular-tangga';
        img.style.width = distance + 'px';
        img.style.height = '40px'; 
        img.style.left = x1 + 'px';
        img.style.top = (y1 - 20) + 'px'; 
        img.style.transform = `rotate(${angle}deg)`;

        //  if (parseInt(start) < parseInt(end)) {
        //     img.src = "tangga1.png";
        // } else {
        //     img.src = "cacing1.png";
        // }
        // boardDiv.appendChild(img);
    

        if (parseInt(start) < parseInt(end)) {
            img.src = "data:image/svg+xml;charset=UTF-8,%3Csvg viewBox='0 0 500 100' preserveAspectRatio='none' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='0' y='20' width='500' height='10' fill='%235D4037' rx='5'/%3E%3Crect x='0' y='70' width='500' height='10' fill='%235D4037' rx='5'/%3E%3Crect x='50' y='20' width='15' height='60' fill='%238D6E63' rx='3'/%3E%3Crect x='150' y='20' width='15' height='60' fill='%238D6E63' rx='3'/%3E%3Crect x='250' y='20' width='15' height='60' fill='%238D6E63' rx='3'/%3E%3Crect x='350' y='20' width='15' height='60' fill='%238D6E63' rx='3'/%3E%3Crect x='450' y='20' width='15' height='60' fill='%238D6E63' rx='3'/%3E%3C/svg%3E";
        } else {
            img.src = "data:image/svg+xml;charset=UTF-8,%3Csvg viewBox='0 0 500 100' preserveAspectRatio='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 40 50 Q 100 0 160 50 T 280 50 T 400 50 T 480 50' fill='none' stroke='%232E7D32' stroke-width='25' stroke-linecap='round'/%3E%3Cpath d='M 40 50 Q 100 0 160 50 T 280 50 T 400 50 T 480 50' fill='none' stroke='%234CAF50' stroke-width='15' stroke-linecap='round'/%3E%3Ccircle cx='40' cy='50' r='30' fill='%232E7D32'/%3E%3Ccircle cx='40' cy='50' r='22' fill='%234CAF50'/%3E%3Ccircle cx='30' cy='40' r='6' fill='white'/%3E%3Ccircle cx='30' cy='40' r='3' fill='black'/%3E%3Ccircle cx='50' cy='40' r='6' fill='white'/%3E%3Ccircle cx='50' cy='40' r='3' fill='black'/%3E%3Cpath d='M 10 50 L -10 45 L -5 50 L -10 55 Z' fill='red'/%3E%3C/svg%3E";
        }
        
        boardDiv.appendChild(img);
    } 
   
}

window.addEventListener('resize', () => {
    if (document.getElementById('screen-game-board').classList.contains('active')) {
        gambarVisualUlarTangga();
    }
});

function updatePanelUI() {
    document.getElementById('giliranText').innerText = `Giliran: ${players[currentPlayerIndex].name}`;
    document.getElementById('giliranText').style.color = players[currentPlayerIndex].color;
    const listContainer = document.getElementById('playerListUI');
    listContainer.innerHTML = '';
    
    players.forEach((p, idx) => {
        const div = document.createElement('div');
        div.className = `player-status ${idx === currentPlayerIndex ? 'active' : ''}`;
        div.innerHTML = `<span class="color-dot" style="width:12px; height:12px; background:${p.color}"></span> ${p.name} : Kotak ${p.pos}`;
        listContainer.appendChild(div);
    });
}

function movePlayerVisual(player, targetPos) {
    if (targetPos > 60) targetPos = 60;
    squareElements[targetPos].appendChild(player.dom);
    player.pos = targetPos;
}

async function moveStepByStep(player, startPos, endPos) {
    let step = startPos < endPos ? 1 : -1;
    let current = startPos;
    
    while (current !== endPos) {
        current += step;
        movePlayerVisual(player, current);
        await new Promise(resolve => setTimeout(resolve, 300)); 
    }
}

function rollDice() {
    document.getElementById('btnRoll').disabled = true;
    const diceDisplay = document.getElementById('diceValue');
    
    let rollInterval = setInterval(() => { diceDisplay.innerText = `🎲 ${Math.floor(Math.random() * 6) + 1}`; }, 100);

    setTimeout(() => {
        clearInterval(rollInterval);
        const dice = Math.floor(Math.random() * 6) + 1;
        diceDisplay.innerText = `🎲 ${dice}`;

        let currentP = players[currentPlayerIndex];
        pendingTargetPosition = currentP.pos + dice;

        if (pendingTargetPosition > 60) {
            tampilkanNotif("Terlalu Besar!", "Butuh angka pas untuk ke kotak 60.", gantiGiliran);
        } else { tampilkanPertanyaan(); }
    }, 1200); 
}

// ==========================================
// KUIS DAN EVALUASI JAWABAN
// ==========================================
function tampilkanPertanyaan() {
    // Ambil soal berdasarkan nomor kotak tujuan
    currentQuiz = bankSoal[pendingTargetPosition];

    // Berjaga-jaga jika ada kotak yang lupa diisi soalnya
    if (!currentQuiz) {
        currentQuiz = { 
            soal: "Soal untuk kotak ini belum dibuat.", 
            opsi: ["Opsi 1", "Opsi 2", "Opsi 3", "Opsi 4", "Opsi 5"], 
            benar: "Opsi 1" 
        };
    }

    document.getElementById('kuisText').innerHTML = `Kotak ${pendingTargetPosition}: ` + currentQuiz.soal;
    const optionsDiv = document.getElementById('kuisOptions');
    optionsDiv.innerHTML = '';

    // Tampilkan 5 Pilihan Ganda persis sesuai urutan yang diketik
    currentQuiz.opsi.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary';
        btn.innerText = opt;
        btn.onclick = () => cekJawaban(opt);
        optionsDiv.appendChild(btn);
    });

    document.getElementById('modal-kuis').classList.remove('hidden');
}

function cekJawaban(jawabanUser) {
    document.getElementById('modal-kuis').classList.add('hidden');
    let currentP = players[currentPlayerIndex];

    if (jawabanUser === currentQuiz.benar) {
        currentP.score.benar += 1;
        tampilkanNotif("BENAR!", `Jawaban tepat! Kamu maju ke kotak ${pendingTargetPosition}.`, async () => {
            await moveStepByStep(currentP, currentP.pos, pendingTargetPosition);
            
            if (snakesAndLadders[pendingTargetPosition]) {
                let akhir = snakesAndLadders[pendingTargetPosition];
                let pesan = akhir > pendingTargetPosition ? "MANTAP! Kamu NAIK TANGGA!" : "Aduh, kamu TURUN digigit ULAR!";
                
                tampilkanNotif("ULAR / TANGGA!", pesan, async () => {
                    await moveStepByStep(currentP, pendingTargetPosition, akhir);
                    cekMenang(akhir);
                });
            } else { cekMenang(pendingTargetPosition); }
        });
    } else {
        currentP.score.salah += 1;
        tampilkanNotif("SALAH!", `Yang benar adalah: ${currentQuiz.benar}. Kamu tetap di kotak ${currentP.pos}.`, gantiGiliran);
    }
}

function cekMenang(posisi) {
    if (posisi === 60) {
        tampilkanNotif("SELAMAT!", `${players[currentPlayerIndex].name} mencapai Finish!`, tampilkanSkorAkhir);
    } else { gantiGiliran(); }
}

function gantiGiliran() {
    currentPlayerIndex++;
    if (currentPlayerIndex >= players.length) currentPlayerIndex = 0; 
    updatePanelUI();
    document.getElementById('btnRoll').disabled = false;
    document.getElementById('diceValue').innerText = `🎲`;
}

// ==========================================
// MODAL & PAPAN KLASEMEN
// ==========================================
let notifCallback = null;
function tampilkanNotif(title, text, callback) {
    document.getElementById('notifTitle').innerText = title;
    document.getElementById('notifText').innerText = text;
    document.getElementById('modal-notif').classList.remove('hidden');
    notifCallback = callback;
}
function tutupNotif() {
    document.getElementById('modal-notif').classList.add('hidden');
    if (notifCallback) notifCallback();
}

function simpanKeKlasemen() {
    let klasemenLama = JSON.parse(localStorage.getItem('klasemenUlarTangga')) || [];
    players.forEach(p => { klasemenLama.push({ name: p.name, benar: p.score.benar, salah: p.score.salah }); });
    klasemenLama.sort((a, b) => b.benar - a.benar);
    localStorage.setItem('klasemenUlarTangga', JSON.stringify(klasemenLama));
}

function tampilkanSkorAkhir() {
    simpanKeKlasemen(); 
    const container = document.getElementById('scoreTableContainer');
    let tableHtml = `<table><tr><th>Pemain</th><th>Benar</th><th>Salah</th></tr>`;
    players.forEach(p => { tableHtml += `<tr><td>${p.name}</td><td>${p.score.benar}</td><td>${p.score.salah}</td></tr>`; });
    tableHtml += `</table>`;
    container.innerHTML = tableHtml;
    goToScreen('screen-skor');
}

function tampilkanKlasemen() {
    let klasemen = JSON.parse(localStorage.getItem('klasemenUlarTangga')) || [];
    let html = `<table><tr><th>Peringkat</th><th>Nama</th><th>Benar</th><th>Salah</th></tr>`;
    if (klasemen.length === 0) html += `<tr><td colspan="4">Belum ada data permainan.</td></tr>`;
    else klasemen.slice(0, 10).forEach((k, idx) => { html += `<tr><td>${idx + 1}</td><td>${k.name}</td><td>${k.benar}</td><td>${k.salah}</td></tr>`; });
    html += `</table>`;
    document.getElementById('klasemenTableContainer').innerHTML = html;
    goToScreen('screen-klasemen');
}
// Fungsi untuk mereset memori klasemen dengan Password
function resetKlasemen() {
    // Munculkan kotak untuk memasukkan password
    let password = prompt("Masukkan PIN untuk mereset klasemen:");
    
    // Cek apakah passwordnya benar (Ganti "unesa123" dengan password rahasiamu sendiri)
    if (password === "UNESA123") {
        let yakin = confirm("Password Benar! Apakah kamu yakin ingin menghapus semua data klasemen?");
        
        if (yakin) {
            localStorage.removeItem('klasemenUlarTangga');
            alert("Data klasemen berhasil direset!");
            tampilkanKlasemen(); // Refresh tabelnya
        }
    } else if (password !== null) {
        // Jika password salah dan siswa tidak membatalkan (cancel)
        alert("Password salah! Kamu tidak punya izin untuk mereset data.");
    }
}
// Fungsi untuk nyalakan/matikan musik background
function toggleMusic() {
    let music = document.getElementById("bgMusic");
    let btnMute = document.getElementById("btnMute");

    if (music.paused) {
        music.play();
        isMuted = false;
        btnMute.innerHTML = "🔊";
    } else {
        music.pause();
        isMuted = true;
        btnMute.innerHTML = "🔇";
    }
}