// ============================================================
// KONFIGURASI STORAGE
// ============================================================

const STORAGE_KEY = "bukuKasBendahara_transaksi";


// ============================================================
// DATA TRANSAKSI
// ============================================================

let transaksi = [];


// ============================================================
// SAAT HALAMAN SELESAI DIMUAT
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    loadData();

    setNowDateTime();

    updateSummaryUI();

    renderTransactions();


    // Event submit form
    document
        .getElementById("pemasukanForm")
        .addEventListener("submit", handleFormSubmit);


    // Event hapus semua
    document
        .getElementById("btn-hapus-semua")
        .addEventListener("click", deleteAllTransactions);

});


// ============================================================
// LOAD DATA DARI LOCAL STORAGE
// ============================================================

function loadData() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
        transaksi = [];
        return;
    }

    try {

        const parsedData = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {
            transaksi = parsedData;
        } else {
            transaksi = [];
        }

    } catch (error) {

        console.error(
            "Gagal membaca data transaksi:",
            error
        );

        transaksi = [];

    }

}


// ============================================================
// SAVE DATA KE LOCAL STORAGE
// ============================================================

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transaksi)
    );

}


// ============================================================
// FORMAT RUPIAH
// ============================================================

function formatRupiah(number) {

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(number);

}


// ============================================================
// FORMAT TANGGAL
// ============================================================

function formatTanggal(dateString) {

    if (!dateString) {
        return "-";
    }

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
        return "-";
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);

}


// ============================================================
// SET TANGGAL DAN WAKTU SEKARANG
// ============================================================

function setNowDateTime() {

    const input =
        document.getElementById("input-datetime");

    const now = new Date();

    // Menyesuaikan timezone lokal
    now.setMinutes(
        now.getMinutes() - now.getTimezoneOffset()
    );

    input.value =
        now.toISOString().slice(0, 16);

}


// ============================================================
// UPDATE RINGKASAN
// ============================================================

function updateSummaryUI() {

    const totalPendapatan =
        transaksi.reduce(
            (total, item) => total + Number(item.nominal),
            0
        );


    const jumlahTransaksi =
        transaksi.length;


    document.getElementById(
        "total-pendapatan"
    ).innerText = formatRupiah(totalPendapatan);


    document.getElementById(
        "total-transaksi"
    ).innerText =
        `${jumlahTransaksi} transaksi tercatat`;

}


// ============================================================
// HANDLE FORM SUBMIT
// ============================================================

function handleFormSubmit(event) {

    event.preventDefault();


    const pembeli =
        document
            .getElementById("input-pembeli")
            .value
            .trim();


    const nominal =
        parseFloat(
            document.getElementById("input-nominal").value
        );


    const datetime =
        document
            .getElementById("input-datetime")
            .value;


    const keterangan =
        document
            .getElementById("input-keterangan")
            .value
            .trim();


    // Validasi
    if (!pembeli) {

        showToast(
            "Nama pembeli harus diisi.",
            "error"
        );

        return;
    }


    if (
        isNaN(nominal) ||
        nominal <= 0
    ) {

        showToast(
            "Nominal harus lebih dari Rp 0.",
            "error"
        );

        return;
    }


    if (!datetime) {

        showToast(
            "Tanggal dan waktu harus diisi.",
            "error"
        );

        return;
    }


    if (!keterangan) {

        showToast(
            "Keterangan harus diisi.",
            "error"
        );

        return;
    }


    // ========================================================
    // BUAT ID UNIK
    // ========================================================

    const newTransaction = {

        id:
            Date.now().toString() +
            Math.random()
                .toString(36)
                .substring(2, 9),

        pembeli: pembeli,

        nominal: nominal,

        datetime: datetime,

        keterangan: keterangan

    };


    // ========================================================
    // MASUKKAN TRANSAKSI
    // ========================================================

    transaksi.unshift(newTransaction);


    // ========================================================
    // SIMPAN PERMANEN
    // ========================================================

    saveData();


    // ========================================================
    // UPDATE TAMPILAN
    // ========================================================

    updateSummaryUI();

    renderTransactions();


    // ========================================================
    // RESET FORM
    // ========================================================

    document
        .getElementById("input-pembeli")
        .value = "";

    document
        .getElementById("input-nominal")
        .value = "";

    document
        .getElementById("input-keterangan")
        .value = "";


    setNowDateTime();


    // ========================================================
    // NOTIFIKASI
    // ========================================================

    showToast(
        `Pemasukan ${formatRupiah(nominal)} dari ${pembeli} berhasil disimpan!`,
        "success"
    );

}


// ============================================================
// RENDER TABEL TRANSAKSI
// ============================================================

function renderTransactions() {

    const tbody =
        document.getElementById("riwayat-body");


    const emptyState =
        document.getElementById("empty-state");


    tbody.innerHTML = "";


    // Jika tidak ada transaksi
    if (transaksi.length === 0) {

        emptyState.classList.remove("hidden");

        return;

    }


    emptyState.classList.add("hidden");


    transaksi.forEach(
        (item, index) => {

            const row =
                document.createElement("tr");


            row.className =
                "table-row";


            // =================================================
            // NOMOR
            // =================================================

            const noCell =
                document.createElement("td");

            noCell.className =
                "px-5 py-4 text-xs text-slate-500 font-medium";

            noCell.textContent =
                index + 1;


            // =================================================
            // PEMBELI
            // =================================================

            const pembeliCell =
                document.createElement("td");

            pembeliCell.className =
                "px-5 py-4";


            const pembeliWrapper =
                document.createElement("div");

            pembeliWrapper.className =
                "flex items-center gap-3";


            const avatar =
                document.createElement("div");

            avatar.className =
                "w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold flex-shrink-0";

            avatar.textContent =
                getInitials(item.pembeli);


            const pembeliText =
                document.createElement("div");


            const pembeliName =
                document.createElement("p");

            pembeliName.className =
                "text-xs font-semibold text-slate-800";

            pembeliName.textContent =
                item.pembeli;


            pembeliText.appendChild(
                pembeliName
            );


            pembeliWrapper.appendChild(
                avatar
            );

            pembeliWrapper.appendChild(
                pembeliText
            );


            pembeliCell.appendChild(
                pembeliWrapper
            );


            // =================================================
            // TANGGAL
            // =================================================

            const dateCell =
                document.createElement("td");

            dateCell.className =
                "px-5 py-4 text-xs text-slate-600 whitespace-nowrap";

            dateCell.textContent =
                formatTanggal(item.datetime);


            // =================================================
            // KETERANGAN
            // =================================================

            const descriptionCell =
                document.createElement("td");

            descriptionCell.className =
                "px-5 py-4 text-xs text-slate-600 max-w-xs";


            const description =
                document.createElement("div");

            description.className =
                "line-clamp-2";

            description.textContent =
                item.keterangan;


            descriptionCell.appendChild(
                description
            );


            // =================================================
            // NOMINAL
            // =================================================

            const nominalCell =
                document.createElement("td");

            nominalCell.className =
                "px-5 py-4 text-xs font-bold text-emerald-600 text-right whitespace-nowrap";

            nominalCell.textContent =
                formatRupiah(item.nominal);


            // =================================================
            // TOMBOL HAPUS
            // =================================================

            const actionCell =
                document.createElement("td");

            actionCell.className =
                "px-5 py-4 text-center";


            const deleteButton =
                document.createElement("button");

            deleteButton.type =
                "button";

            deleteButton.className =
                "w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-700 transition";

            deleteButton.title =
                "Hapus transaksi";

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash text-xs"></i>';


            deleteButton.addEventListener(
                "click",
                function () {
                    deleteTransaction(item.id);
                }
            );


            actionCell.appendChild(
                deleteButton
            );


            // =================================================
            // MASUKKAN SEMUA CELL KE ROW
            // =================================================

            row.appendChild(noCell);

            row.appendChild(pembeliCell);

            row.appendChild(dateCell);

            row.appendChild(descriptionCell);

            row.appendChild(nominalCell);

            row.appendChild(actionCell);


            // =================================================
            // MASUKKAN ROW KE TABLE
            // =================================================

            tbody.appendChild(row);

        }
    );

}


// ============================================================
// GET INITIALS
// ============================================================

function getInitials(name) {

    if (!name) {
        return "?";
    }


    const words =
        name
            .trim()
            .split(/\s+/);


    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();

}


// ============================================================
// HAPUS SATU TRANSAKSI
// ============================================================

function deleteTransaction(id) {

    const transaction =
        transaksi.find(
            item => item.id === id
        );


    if (!transaction) {
        return;
    }


    const confirmed =
        confirm(
            `Hapus transaksi dari "${transaction.pembeli}" sebesar ${formatRupiah(transaction.nominal)}?`
        );


    if (!confirmed) {
        return;
    }


    // Hapus dari array
    transaksi =
        transaksi.filter(
            item => item.id !== id
        );


    // Simpan perubahan
    saveData();


    // Update UI
    updateSummaryUI();

    renderTransactions();


    showToast(
        "Transaksi berhasil dihapus.",
        "success"
    );

}


// ============================================================
// HAPUS SEMUA TRANSAKSI
// ============================================================

function deleteAllTransactions() {

    if (transaksi.length === 0) {

        showToast(
            "Tidak ada transaksi yang dapat dihapus.",
            "error"
        );

        return;
    }


    const confirmed =
        confirm(
            "Apakah kamu yakin ingin menghapus SEMUA data transaksi?\n\nData yang dihapus tidak dapat dikembalikan."
        );


    if (!confirmed) {
        return;
    }


    transaksi = [];


    saveData();


    updateSummaryUI();

    renderTransactions();


    showToast(
        "Semua data transaksi berhasil dihapus.",
        "success"
    );

}


// ============================================================
// TOAST NOTIFICATION
// ============================================================

function showToast(
    message,
    type = "success"
) {

    const container =
        document.getElementById(
            "toast-container"
        );


    const toast =
        document.createElement("div");


    let bgClass =
        "bg-slate-900 text-white";

    let iconClass =
        "fa-circle-check text-emerald-400";


    if (type === "error") {

        bgClass =
            "bg-rose-900 text-white";

        iconClass =
            "fa-circle-exclamation text-rose-300";

    }


    toast.className =
        `${bgClass} px-4 py-3 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2.5 max-w-md toast-enter transition-all duration-300`;


    const icon =
        document.createElement("i");

    icon.className =
        `fa-solid ${iconClass} text-sm`;


    const text =
        document.createElement("span");

    text.textContent =
        message;


    toast.appendChild(icon);

    toast.appendChild(text);


    container.appendChild(toast);


    // Animasi masuk
    requestAnimationFrame(
        () => {

            toast.classList.remove(
                "toast-enter"
            );

            toast.classList.add(
                "toast-visible"
            );

        }
    );


    // Hilangkan setelah 3,5 detik
    setTimeout(
        () => {

            toast.classList.remove(
                "toast-visible"
            );

            toast.classList.add(
                "toast-exit"
            );


            setTimeout(
                () => {
                    toast.remove();
                },
                300
            );

        },
        3500
    );

}