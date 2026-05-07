// ================================================
// Struktur Data
// ================================================
let dataProyek        = [];
let filterProyekAktif = "All";
let sudahLogin        = false;

const ADMIN_USER = "test";
const ADMIN_PASS = "test123";

const proyekAwal = [
    { id: 1, nama: "Flower Blossom Wedding Website", gambar: "https://i.ibb.co/tSP93nr/m-daffa-project-1.png",  kategori: "Web",    deskripsi: "Membuat website pernikahan dengan tampilan elegan" },
    { id: 2, nama: "Garden Bloom Wedding Website",   gambar: "https://i.ibb.co/HpMzR0jL/m-daffa-project-2.png", kategori: "Mobile", deskripsi: "Membuat website pernikahan dengan tema summer garden" },
    { id: 3, nama: "IoT Running Text Arduino",       gambar: "https://i.ibb.co/KjBRQq8s/m-daffa-project-3.png", kategori: "IoT",    deskripsi: "Running text berbasis Arduino ESP8266" },
];

// ================================================
// Load data saat halaman pertama dibuka
// ================================================
document.addEventListener("DOMContentLoaded", (e) => {
    const tersimpan = localStorage.getItem("porto_proyek");
    dataProyek = tersimpan ? JSON.parse(tersimpan) : proyekAwal;
    if (!tersimpan) localStorage.setItem("porto_proyek", JSON.stringify(proyekAwal));
    tampilkanProyek(dataProyek);

    // Setup hamburger toggle
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const navLinks     = document.getElementById("navLinks");
    const navOverlay   = document.getElementById("navOverlay");

    hamburgerBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.contains("open");
        if (isOpen) {
            tutupMenu();
        } else {
            bukaMenu();
        }
    });

    navOverlay.addEventListener("click", () => {
        tutupMenu();
    });
});

// ================================================
// Fungsi Buka / Tutup Menu Mobile
// ================================================
function bukaMenu() {
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const navLinks     = document.getElementById("navLinks");
    const navOverlay   = document.getElementById("navOverlay");

    hamburgerBtn.classList.add("open");
    navLinks.classList.add("open");
    navOverlay.classList.add("active");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden"; // cegah scroll saat menu terbuka
}

function tutupMenu() {
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const navLinks     = document.getElementById("navLinks");
    const navOverlay   = document.getElementById("navOverlay");

    hamburgerBtn.classList.remove("open");
    navLinks.classList.remove("open");
    navOverlay.classList.remove("active");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
}

// ================================================
// Wrapper untuk Admin Dashboard + tutup menu
// ================================================
function bukaAdminDanTutupMenu() {
    tutupMenu();
    bukaAdmin();
}

// ================================================
// Event Listener Form Login
// ================================================
document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const user = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value.trim();

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        sudahLogin = true;
        document.getElementById("loginOverlay").style.display   = "none";
        document.getElementById("adminDashboard").style.display = "block";
        document.getElementById("loginForm").reset();
        document.getElementById("loginError").style.display     = "none";
        document.getElementById("adminDashboard").scrollIntoView({ behavior: "smooth" });
        filterProyek(filterProyekAktif);
    } else {
        document.getElementById("loginError").style.display = "block";
    }
});

// ================================================
// Event Listener Form Tambah Proyek
// ================================================
document.getElementById("proyekForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const nama   = document.getElementById("inputNama").value.trim();
    const gambar = document.getElementById("inputGambar").value.trim();

    if (!nama || !gambar) {
        tampilAlert("Nama dan URL gambar wajib diisi!", "error");
        return;
    }
    if (!gambar.startsWith("https://")) {
        tampilAlert("URL gambar harus diawali https://", "error");
        return;
    }

    const hanyaAngka = /^\d+$/.test(nama);
if (hanyaAngka) {
    tampilAlert("Nama proyek tidak boleh berupa angka!", "error");
    return;
}

    const proyekBaru = {
        id        : Date.now(),
        nama      : nama,
        gambar    : gambar,
        kategori  : document.getElementById("inputKategori").value,
        deskripsi : document.getElementById("inputDeskripsi").value.trim() || "Tidak ada deskripsi.",
    };

    dataProyek.push(proyekBaru);
    simpanKeStorage();
    tampilAlert("Proyek berhasil dipublikasikan!", "sukses");
    document.getElementById("proyekForm").reset();
    filterProyek(filterProyekAktif);
});

// ================================================
// Render kartu proyek
// ================================================
function tampilkanProyek(dataArr) {
    const list = document.getElementById("proyekList");
    list.innerHTML = "";

    if (dataArr.length === 0) {
        list.innerHTML = `<p class="kosong">Belum ada proyek.</p>`;
        return;
    }

    dataArr.forEach((proyek) => {
        const tombolAdmin = sudahLogin ? `
            <div class="card-actions">
                <button class="btn-hapus" onclick="hapusProyek(${proyek.id})">Hapus</button>
            </div>
        ` : "";

        list.innerHTML += `
            <div class="card">
                <img src="${proyek.gambar}" alt="${proyek.nama}"
                     onerror="this.src='https://via.placeholder.com/400x250?text=Tidak+Ada'">
                <div class="card-body">
                    <p class="card-kat">${proyek.kategori}</p>
                    <h3>${proyek.nama}</h3>
                    <p>${proyek.deskripsi}</p>
                    ${tombolAdmin}
                </div>
            </div>
        `;
    });
}

// ================================================
// Filter Logic
// ================================================
function filterProyek(kategori) {
    filterProyekAktif = kategori;
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.kat === kategori);
    });
    const hasil = kategori === "All"
        ? dataProyek
        : dataProyek.filter(p => p.kategori === kategori);
    tampilkanProyek(hasil);
}

// ================================================
// Hapus Proyek
// ================================================
function hapusProyek(id) {
    if (!confirm("Yakin ingin menghapus proyek ini?")) return;
    dataProyek = dataProyek.filter(p => p.id !== id);
    simpanKeStorage();
    tampilAlert("Proyek berhasil dihapus.", "sukses");
    filterProyek(filterProyekAktif);
}

// ================================================
// Fungsi Login / Logout
// ================================================
function bukaAdmin() {
    if (sudahLogin) {
        document.getElementById("adminDashboard").scrollIntoView({ behavior: "smooth" });
    } else {
        document.getElementById("loginOverlay").style.display = "flex";
    }
}

function tutupLogin() {
    document.getElementById("loginOverlay").style.display = "none";
    document.getElementById("loginForm").reset();
    document.getElementById("loginError").style.display = "none";
}

function logout() {
    sudahLogin = false;
    document.getElementById("adminDashboard").style.display = "none";
    filterProyek(filterProyekAktif);
    tampilAlert("Berhasil logout.", "sukses");
}

// ================================================
// Simpan ke localStorage
// ================================================
function simpanKeStorage() {
    localStorage.setItem("porto_proyek", JSON.stringify(dataProyek));
}

// ================================================
// Helper alert 3 detik
// ================================================
function tampilAlert(pesan, tipe) {
    const box = document.getElementById("alertBox");
    box.textContent   = pesan;
    box.className     = `alert ${tipe}`;
    box.style.display = "block";
    setTimeout(() => { box.style.display = "none"; }, 3000);
}
