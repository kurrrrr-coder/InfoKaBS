
/* =========================================
   INFOKABS - MAIN JAVASCRIPT
========================================= */


/* =========================================
   1. TANGGAL OTOMATIS
========================================= */

const today = new Date();

const dateFormat = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

const formattedDate = dateFormat.format(today);

// Header homepage atau artikel
const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = formattedDate;
}

// Tanggal headline homepage
const headlineDate = document.getElementById("headlineDate");

if (headlineDate) {
    headlineDate.textContent = formattedDate;
}




/* =========================================
   2. SEARCH DAN FILTER KATEGORI BERITA
========================================= */

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const newsCards = document.querySelectorAll(".news-card");

const urlParams = new URLSearchParams(window.location.search);

let activeNewsCategory = urlParams.get("category") || "all";

// Fungsi gabungan pencarian dan filter
function applyNewsFilters() {

    const keyword = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const allCards = document.querySelectorAll("#newsGrid .news-card");

    allCards.forEach(card => {

        const titleElement = card.querySelector("h2, h3, h4");
        const categoryElement = card.querySelector(".news-category");

        const title = titleElement
            ? titleElement.textContent.toLowerCase()
            : "";

        const category = categoryElement
            ? categoryElement.textContent.trim().toLowerCase()
            : "";

        const categoryMatch =
            activeNewsCategory === "all" ||
            category === activeNewsCategory.toLowerCase();

        const searchMatch =
            title.includes(keyword) ||
            category.includes(keyword);

        card.style.display =
            categoryMatch && searchMatch ? "" : "none";
    });
}

// Terapkan kategori dari URL
if (!window.location.pathname.includes("artikel.html")) {

    const activeButton = document.querySelector(
        `.navbar a[data-category="${activeNewsCategory}"]`
    );

    document.querySelectorAll(".navbar a[data-category]")
        .forEach(item => item.classList.remove("active"));

    if (activeNewsCategory !== "all" && activeButton) {
        activeButton.classList.add("active");
    }

    const sectionHeading = document.querySelector(
        ".latest-news .section-title h2"
    );

    if (sectionHeading) {
        sectionHeading.textContent =
            activeNewsCategory === "all"
                ? "Berita Terbaru"
                : "Berita " + (
                    activeButton
                        ? activeButton.textContent.trim()
                        : activeNewsCategory
                );
    }

    applyNewsFilters();
}

// Pencarian
if (searchBtn) {
    searchBtn.addEventListener("click", applyNewsFilters);
}

if (searchInput) {

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            applyNewsFilters();
        }
    });

    searchInput.addEventListener("input", applyNewsFilters);
}

// Navigasi kategori
const categoryButtons = document.querySelectorAll(
    ".navbar a[data-category]"
);

categoryButtons.forEach(button => {

    button.addEventListener("click", function (event) {

        const category = button.dataset.category;

        if (
            window.location.pathname.includes("artikel.html") ||
            window.location.pathname.includes("populer.html")
        ) {
            event.preventDefault();

            window.location.href =
                category === "all"
                    ? "index.html"
                    : "index.html?category=" +
                    encodeURIComponent(category);

            return;
        }

        event.preventDefault();

        activeNewsCategory = category;

        categoryButtons.forEach(item => {
            item.classList.remove("active");
        });

        if (category !== "all") {
            button.classList.add("active");
        }

        applyNewsFilters();

        const sectionHeading = document.querySelector(
            ".latest-news .section-title h2"
        );

        if (sectionHeading) {
            sectionHeading.textContent =
                category === "all"
                    ? "Berita Terbaru"
                    : "Berita " + button.textContent.trim();
        }
    });
});


/* =========================================
   3. NAVIGASI KARTU BERITA
========================================= */

newsCards.forEach((card) => {
    card.style.cursor = "pointer";

    card.addEventListener("click", function (event) {

        // Jangan ganggu link yang ada di dalam kartu
        if (event.target.closest("a")) return;

        const titleElement = card.querySelector("h2, h3, h4");
        const imageElement = card.querySelector("img");
        const descriptionElement = card.querySelector("p");
        const categoryElement = card.querySelector(".news-category");

        const title = titleElement
            ? titleElement.textContent.trim()
            : "Berita InfoKaBS";

        const image = imageElement
            ? imageElement.src
            : "";

        const description = descriptionElement
            ? descriptionElement.textContent.trim()
            : "";

        const category = categoryElement
            ? categoryElement.textContent.trim()
            : "Berita";

        // Kirim data berita ke halaman artikel
        const params = new URLSearchParams();

        params.set("judul", title);
        params.set("gambar", image);
        params.set("deskripsi", description);
        params.set("kategori", category);

        window.location.href =
            "artikel.html?" + params.toString();
    });
});


/* =========================================
   HITUNG VIEWS + RIWAYAT KUNJUNGAN
========================================= */

function countArticleView() {
    const params = new URLSearchParams(window.location.search);
    const articleId = params.get("id");
    const articleTitle = params.get("judul");

    let viewKey = "";

    if (articleId) {
        viewKey = "admin-" + articleId;
    } else if (articleTitle) {
        viewKey = "legacy-" + articleTitle.toLowerCase();
    }

    if (!viewKey) return;

    // Simpan total views
    let views = {};

    try {
        views = JSON.parse(
            localStorage.getItem("infokabs_views")
        ) || {};
    } catch (error) {
        views = {};
    }

    views[viewKey] = (views[viewKey] || 0) + 1;

    localStorage.setItem(
        "infokabs_views",
        JSON.stringify(views)
    );

    // Simpan riwayat kunjungan beserta tanggal
    let logs = [];

    try {
        logs = JSON.parse(
            localStorage.getItem("infokabs_view_logs")
        ) || [];
    } catch (error) {
        logs = [];
    }

    logs.push({
        key: viewKey,
        date: new Date().toISOString()
    });

    localStorage.setItem(
        "infokabs_view_logs",
        JSON.stringify(logs)
    );
}


// Jalankan hanya di halaman artikel
if (window.location.pathname.includes("artikel.html")) {
    countArticleView();
}
/* =========================================
   4. TAMPILKAN DATA DI HALAMAN ARTIKEL
========================================= */

/* =================================
   DETAIL ARTIKEL INFOKABS
================================= */

const articleParams = new URLSearchParams(
    window.location.search
);

const articleId = articleParams.get("id");

// Elemen HTML artikel
const articleTitle = document.querySelector(".article-title");
const articleImage = document.querySelector(".article-image img");
const articleSubtitle = document.querySelector(".article-subtitle");
const articleCategory = document.querySelector(".article-category a");
const articleBody = document.querySelector(".article-body");
const articleMeta = document.querySelector(".article-meta");

// Format tanggal
function formatArticleDate(date) {
    if (!date) return "-";

    return date;
}

// Tampilkan isi artikel
function displayArticleContent(content) {
    if (!articleBody) return;

    articleBody.innerHTML = "";

    const paragraphs = (content || "")
        .split(/\n+/)
        .filter(paragraph => paragraph.trim() !== "");

    paragraphs.forEach((paragraph, index) => {
        const p = document.createElement("p");

        if (index === 0) {
            p.className = "article-lead";
        }

        p.textContent = paragraph.trim();
        articleBody.appendChild(p);
    });
}

// Tampilkan berita dari Admin berdasarkan ID
function loadAdminArticle(id) {
    let news = [];

    try {
        news = JSON.parse(
            localStorage.getItem("infokabs_news")
        ) || [];
    } catch (error) {
        console.error("Gagal membaca berita:", error);
    }

    const article = news.find(
        item => String(item.id) === String(id)
    );

    if (!article || article.status !== "published") {
        document.querySelector(".article-layout").innerHTML = `
            <div class="article-not-found">
                <h2>Berita tidak ditemukan</h2>
                <p>Berita mungkin sudah dihapus atau belum dipublikasikan.</p>
                <a href="index.html">Kembali ke Beranda</a>
            </div>
        `;
        return;
    }

    // Judul
    if (articleTitle) {
        articleTitle.textContent = article.title;
        document.title = article.title + " - InfoKaBS";
    }

    // Kategori
    if (articleCategory) {
        articleCategory.textContent = article.category || "Berita";
    }

    // Deskripsi
    if (articleSubtitle) {
        articleSubtitle.textContent = article.description || "";
    }

    // Gambar
    if (articleImage) {
        if (article.image) {
            articleImage.src = article.image;
            articleImage.alt = article.title;
        } else {
            articleImage.style.display = "none";
        }
    }

    // Isi berita
    displayArticleContent(article.content);

    // Penulis dan tanggal
    if (articleMeta) {
        const metaItems = articleMeta.querySelectorAll("span");

        if (metaItems[0]) {
            metaItems[0].textContent =
                "✍️ " + (article.author || "Redaksi InfoKaBS");
        }

        if (metaItems[1]) {
            metaItems[1].textContent =
                "📅 " + formatArticleDate(article.date);
        }
    }
    // Tampilkan berita terkait
    renderRelatedNews(article);
}

// =========================================
// BERITA TERKAIT OTOMATIS
// =========================================


function renderRelatedNews(currentArticle) {
    const container = document.getElementById("relatedNewsList");

    if (!container) return;

    let news = [];

    try {
        news = JSON.parse(
            localStorage.getItem("infokabs_news")
        ) || [];
    } catch (error) {
        console.error("Gagal membaca berita:", error);
    }

    // Ambil berita yang sudah dipublikasikan
    const publishedNews = news.filter(item =>
        item.status === "published" &&
        String(item.id) !== String(currentArticle.id)
    );

    // Prioritaskan kategori yang sama
    let relatedNews = publishedNews.filter(item =>
        (item.category || "").trim().toLowerCase() ===
        (currentArticle.category || "").trim().toLowerCase()
    );

    // Jika kategori sama tidak ditemukan,
    // tampilkan berita dari kategori lain
    if (relatedNews.length === 0) {
        relatedNews = publishedNews;
    }

    // Maksimal 3 berita
    relatedNews = relatedNews.slice(0, 3);

    container.innerHTML = "";

    if (relatedNews.length === 0) {
        container.textContent = "Belum ada berita lainnya.";
        return;
    }

    relatedNews.forEach(item => {
        const card = document.createElement("div");
        card.className = "related-card";

        const link = document.createElement("a");
        link.href = "artikel.html?id=" + encodeURIComponent(item.id);
        link.className = "related-link";

        const image = document.createElement("img");
        image.src = item.image || "asset/default-news.jpg";
        image.alt = item.title || "Berita terkait";
        image.loading = "lazy";

        const heading = document.createElement("h3");
        heading.textContent = item.title || "Berita tanpa judul";

        link.appendChild(image);
        link.appendChild(heading);
        card.appendChild(link);

        container.appendChild(card);
    });
}


// Dukungan parameter artikel lama
function loadLegacyArticle() {
    const title = articleParams.get("judul");
    const image = articleParams.get("gambar");
    const description = articleParams.get("deskripsi");
    const category = articleParams.get("kategori");

    if (!title) return;

    if (articleTitle) {
        articleTitle.textContent = title;
        document.title = title + " - InfoKaBS";
    }

    if (articleImage && image) {
        articleImage.src = image;
        articleImage.alt = title;
    }

    if (articleSubtitle) {
        articleSubtitle.textContent = description || "";
    }

    if (articleCategory) {
        articleCategory.textContent = category || "Berita";
    }
}

// Jalankan sesuai jenis URL
if (articleId) {
    loadAdminArticle(articleId);
} else {
    loadLegacyArticle();
}



/* =========================================
   5. SHARE BERITA
========================================= */

// Elemen tombol share
const shareWhatsApp = document.querySelector(".share-wa");
const shareFacebook = document.querySelector(".share-fb");
const shareCopy = document.querySelector(".share-copy");

// Link halaman artikel saat ini
const currentArticleURL = window.location.href;

// Judul artikel
const currentArticleTitle = articleTitle
    ? articleTitle.textContent.trim()
    : "Berita InfoKaBS";

// Gabungan judul dan link
const shareText =
    currentArticleTitle + "\n" + currentArticleURL;


/* --- WHATSAPP --- */

if (shareWhatsApp) {
    const whatsappURL =
        "https://api.whatsapp.com/send?text=" +
        encodeURIComponent(shareText);

    shareWhatsApp.href = whatsappURL;
    shareWhatsApp.target = "_blank";
    shareWhatsApp.rel = "noopener noreferrer";
}


/* --- FACEBOOK --- */

if (shareFacebook) {
    const facebookURL =
        "https://www.facebook.com/sharer/sharer.php?u=" +
        encodeURIComponent(currentArticleURL);

    shareFacebook.href = facebookURL;
    shareFacebook.target = "_blank";
    shareFacebook.rel = "noopener noreferrer";
}


/* --- SALIN LINK --- */

if (shareCopy) {

    shareCopy.addEventListener("click", async function (event) {
        event.preventDefault();

        try {

            // Metode clipboard modern
            await navigator.clipboard.writeText(currentArticleURL);

            shareCopy.textContent = "Link Tersalin!";

        } catch (error) {

            // Fallback jika clipboard tidak tersedia
            prompt(
                "Salin link berita berikut:",
                currentArticleURL
            );

        }

        // Kembalikan tulisan tombol
        setTimeout(function () {
            shareCopy.textContent = "Salin Link";
        }, 2000);
    });
}


/* =========================================
   6. CONSOLE INFO
========================================= */

console.log("InfoKaBS berhasil dimuat 🚀");

/* =========================================
   7. ADMIN PANEL - MANAJEMEN BERITA
========================================= */
const adminNewsKey = "infokabs_news";

const newsForm = document.getElementById("newsForm");
const saveDraftBtn = document.getElementById("saveDraftBtn");
const adminNewsList = document.getElementById("adminNewsList");

const newsImageInput = document.getElementById("newsImage");
const imagePreview = document.getElementById("imagePreview");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const removeImageBtn = document.getElementById("removeImageBtn");

let uploadedImageData = "";
let editingNewsId = null;

// TOMBOL BATAL EDIT
const cancelEditBtn = document.createElement("button");
cancelEditBtn.type = "button";
cancelEditBtn.textContent = "Batal Edit";
cancelEditBtn.className = "admin-cancel-btn";
cancelEditBtn.style.display = "none";

if (saveDraftBtn && saveDraftBtn.parentNode) {
    saveDraftBtn.insertAdjacentElement("afterend", cancelEditBtn);
}

// RESET FORM
function resetNewsForm() {
    editingNewsId = null;
    uploadedImageData = "";

    if (newsForm) newsForm.reset();
    if (newsImageInput) newsImageInput.value = "";

    if (imagePreview) imagePreview.src = "";

    if (imagePreviewContainer) {
        imagePreviewContainer.classList.remove("show");
    }

    const authorInput = document.getElementById("newsAuthor");

    if (authorInput) {
        authorInput.value = "Redaksi InfoKaBS";
    }

    cancelEditBtn.style.display = "none";

    const submitBtn = newsForm?.querySelector('[type="submit"]');

    if (submitBtn) {
        submitBtn.textContent = "Publikasikan";
    }
}

// BATAL EDIT
cancelEditBtn.addEventListener("click", function () {
    resetNewsForm();
    renderAdminNews();
});

/* --- AMBIL DATA BERITA --- */

function getAdminNews() {
    try {
        return JSON.parse(localStorage.getItem(adminNewsKey)) || [];
    } catch (error) {
        console.error("Gagal membaca data berita:", error);
        return [];
    }
}


// ===============================
// BERITA UTAMA DINAMIS
// ===============================

function renderHeadline() {

    const headlineLink = document.getElementById("headlineLink");
    const headlineImage = document.getElementById("headlineImage");
    const headlineCategory = document.getElementById("headlineCategory");
    const headlineTitle = document.getElementById("headlineTitle");
    const headlineDate = document.getElementById("headlineDate");

    if (!headlineLink || !headlineImage || !headlineCategory || !headlineTitle) {
        return;
    }

    const news = getAdminNews();

    const publishedNews = news
        .filter(item => item.status === "published")
        .sort((a, b) => Number(b.id) - Number(a.id));

    // Jika belum ada berita yang diterbitkan
    if (publishedNews.length === 0) {
        headlineLink.href = "#";
        return;
    }

    // Ambil berita terbaru
    const headline = publishedNews[0];

    headlineLink.href = `artikel.html?id=${headline.id}`;
    if (headline.image) {
        headlineImage.src = headline.image;
    }
    headlineImage.alt = headline.title;
    headlineCategory.textContent = headline.category;
    headlineTitle.textContent = headline.title;

    if (headlineDate) {
        headlineDate.textContent = headline.date || "";
    }
}


// SIMPAN DATA BERITA
function saveAdminNews(news) {
    localStorage.setItem(adminNewsKey, JSON.stringify(news));
}

/* --- KOMPRES GAMBAR --- */

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function () {
            const image = new Image();

            image.onload = function () {
                const maxWidth = 1200;

                const scale = Math.min(
                    1,
                    maxWidth / image.width
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                const compressedImage = canvas.toDataURL(
                    "image/jpeg",
                    0.75
                );

                resolve(compressedImage);
            };

            image.onerror = function () {
                reject(new Error("Gambar gagal dibaca."));
            };

            image.src = reader.result;
        };

        reader.onerror = function () {
            reject(new Error("File gagal dibaca."));
        };

        reader.readAsDataURL(file);
    });
}

/* --- PREVIEW UPLOAD --- */

if (newsImageInput) {
    newsImageInput.addEventListener("change", async function () {
        const file = newsImageInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar!");
            newsImageInput.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Ukuran gambar maksimal 5 MB!");
            newsImageInput.value = "";
            return;
        }

        try {
            uploadedImageData = await compressImage(file);

            if (imagePreview) {
                imagePreview.src = uploadedImageData;
            }

            if (imagePreviewContainer) {
                imagePreviewContainer.classList.add("show");
            }

        } catch (error) {
            alert("Gagal memproses gambar.");
            console.error(error);
        }
    });
}

/* --- HAPUS GAMBAR --- */

if (removeImageBtn) {
    removeImageBtn.addEventListener("click", function () {
        uploadedImageData = "";

        if (newsImageInput) newsImageInput.value = "";
        if (imagePreview) imagePreview.src = "";

        if (imagePreviewContainer) {
            imagePreviewContainer.classList.remove("show");
        }
    });
}
/* --- STATISTIK ADMIN --- */

function updateAdminStats() {

    const news = getAdminNews();

    const totalElement = document.getElementById("totalNews");
    const publishedElement = document.getElementById("publishedNews");
    const draftElement = document.getElementById("draftNews");
    const archivedElement = document.getElementById("archivedNews");
    const viewsElement = document.getElementById("totalViews");

    // TOTAL BERITA
    if (totalElement) {
        totalElement.textContent = news.length;
    }

    // BERITA PUBLISHED
    if (publishedElement) {
        publishedElement.textContent =
            news.filter(item => item.status === "published").length;
    }

    // BERITA DRAFT
    if (draftElement) {
        draftElement.textContent =
            news.filter(item => item.status === "draft").length;
    }

    // BERITA ARSIP
    if (archivedElement) {
        archivedElement.textContent =
            news.filter(item => item.status === "archived").length;
    }

    // TOTAL VIEWS
    if (viewsElement) {

        let views = {};

        try {
            views = JSON.parse(
                localStorage.getItem("infokabs_views")
            ) || {};
        } catch (error) {
            views = {};
        }

        const totalViews = Object.values(views).reduce(
            (total, count) => total + (Number(count) || 0),
            0
        );

        viewsElement.textContent =
            totalViews.toLocaleString("id-ID");
    }
}




/* --- FITUR EDIT BERITA --- */

function editNews(newsId) {
    const item = getAdminNews().find(
        news => String(news.id) === String(newsId)
    );

    if (!item) {
        alert("Berita tidak ditemukan!");
        return;
    }

    editingNewsId = item.id;

    document.getElementById("newsTitle").value = item.title || "";
    document.getElementById("newsCategory").value = item.category || "";
    document.getElementById("newsAuthor").value =
        item.author || "Redaksi InfoKaBS";
    document.getElementById("newsDescription").value =
        item.description || "";
    document.getElementById("newsContent").value = item.content || "";

    // Pertahankan gambar lama
    uploadedImageData = item.image || "";

    if (uploadedImageData) {
        if (imagePreview) {
            imagePreview.src = uploadedImageData;
        }

        if (imagePreviewContainer) {
            imagePreviewContainer.classList.add("show");
        }
    } else {
        if (imagePreview) imagePreview.src = "";

        if (imagePreviewContainer) {
            imagePreviewContainer.classList.remove("show");
        }
    }

    if (newsImageInput) {
        newsImageInput.value = "";
    }

    cancelEditBtn.style.display = "inline-block";

    const submitBtn = newsForm?.querySelector('[type="submit"]');

    if (submitBtn) {
        submitBtn.textContent = "Simpan Perubahan";
    }

    newsForm?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

/* --- RENDER DAFTAR BERITA --- */


function renderAdminNews() {
    if (!adminNewsList) return;

    // Ambil kata pencarian
    const searchInput = document.getElementById("adminNewsSearch");
    const keyword = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    // Filter berita arsip dan pencarian judul
    const news = getAdminNews().filter(item =>
        item.status !== "archived" &&
        (item.title || "").toLowerCase().includes(keyword)
    );

    adminNewsList.innerHTML = "";

    if (news.length === 0) {
        adminNewsList.innerHTML = `
            <div class="admin-empty">
                <span>📰</span>
                <p>${keyword
                ? "Berita tidak ditemukan."
                : "Belum ada berita."
            }</p>
            </div>
        `;

        updateAdminStats();
        return;
    }

    news.slice().reverse().forEach(item => {
        const newsItem = document.createElement("div");
        newsItem.className = "admin-news-item";

        // Thumbnail
        const image = document.createElement("img");
        image.src = item.image || "";
        image.alt = item.title || "Gambar berita";

        if (!item.image) {
            image.style.display = "none";
        }

        // Informasi berita
        const info = document.createElement("div");
        info.className = "admin-news-info";

        const title = document.createElement("h3");
        title.textContent = item.title || "(Tanpa judul)";

        const details = document.createElement("p");
        details.textContent =
            `${item.category || "-"} • ${item.author || "-"} • ${item.date || "-"}`;

        const status = document.createElement("span");

        status.className = "admin-status " +
            (item.status === "published"
                ? "status-published"
                : "status-draft");

        status.textContent =
            item.status === "published" ? "Published" : "Draft";

        info.appendChild(title);
        info.appendChild(details);
        info.appendChild(status);

        // Tombol Edit dan Hapus
        const actions = document.createElement("div");
        actions.className = "admin-news-actions";

        // Edit
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "admin-edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editNews(item.id);
        });

        // Arsipkan
        const archiveButton = document.createElement("button");
        archiveButton.type = "button";
        archiveButton.className = "admin-edit-btn";
        archiveButton.textContent = "Arsipkan";

        archiveButton.addEventListener("click", function () {
            archiveNews(item.id);
        });

        // Hapus
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "admin-delete-btn";
        deleteButton.textContent = "Hapus";

        deleteButton.addEventListener("click", function () {
            showDeleteConfirmation(item);
        });

        actions.appendChild(editButton);

        if (item.status === "published") {
            actions.appendChild(archiveButton);
        }

        actions.appendChild(deleteButton);

        newsItem.appendChild(image);
        newsItem.appendChild(info);
        newsItem.appendChild(actions);

        adminNewsList.appendChild(newsItem);
    });

    updateAdminStats();
}

// Pencarian berita Admin
const adminNewsSearchInput =
    document.getElementById("adminNewsSearch");

if (adminNewsSearchInput) {
    adminNewsSearchInput.addEventListener(
        "input",
        renderAdminNews
    );
}

// Arsipkan berita
function archiveNews(id) {
    const news = getAdminNews();

    const updatedNews = news.map(item => {
        if (String(item.id) === String(id)) {
            return {
                ...item,
                status: "archived"
            };
        }

        return item;
    });

    saveAdminNews(updatedNews);

    renderAdminNews();
    renderAdminArchive();
    updateAdminStats();
}

// Tampilkan daftar berita arsip
function renderAdminArchive() {
    const archiveList = document.getElementById("adminArchiveList");

    if (!archiveList) return;

    const archivedNews = getAdminNews().filter(
        item => item.status === "archived"
    );

    archiveList.innerHTML = "";

    if (archivedNews.length === 0) {
        archiveList.innerHTML = `
            <div class="admin-empty">
                <span>🗄️</span>
                <p>Belum ada berita yang diarsipkan.</p>
            </div>
        `;
        return;
    }

    archivedNews.slice().reverse().forEach(item => {
        const newsItem = document.createElement("div");
        newsItem.className = "admin-news-item";

        const info = document.createElement("div");
        info.className = "admin-news-info";

        const title = document.createElement("h3");
        title.textContent = item.title || "(Tanpa judul)";

        const details = document.createElement("p");
        details.textContent =
            `${item.category || "-"} • ${item.author || "-"} • ${item.date || "-"}`;

        const status = document.createElement("span");
        status.className = "admin-status";
        status.textContent = "Arsip";

        info.appendChild(title);
        info.appendChild(details);
        info.appendChild(status);

        const actions = document.createElement("div");
        actions.className = "admin-news-actions";

        const restoreButton = document.createElement("button");
        restoreButton.type = "button";
        restoreButton.className = "admin-edit-btn";
        restoreButton.textContent = "Pulihkan";

        restoreButton.addEventListener("click", function () {
            restoreArchivedNews(item.id);
        });

        actions.appendChild(restoreButton);

        newsItem.appendChild(info);
        newsItem.appendChild(actions);

        archiveList.appendChild(newsItem);
    });
}

// Pulihkan berita dari arsip
function restoreArchivedNews(id) {
    const news = getAdminNews();

    const updatedNews = news.map(item => {
        if (String(item.id) === String(id)) {
            return {
                ...item,
                status: "published"
            };
        }

        return item;
    });

    saveAdminNews(updatedNews);

    renderAdminNews();
    renderAdminArchive();
    updateAdminStats();
}


/* =========================================
   KONFIRMASI HAPUS BERITA
========================================= */

function showDeleteConfirmation(item) {
    const modal = document.getElementById("deleteNewsModal");
    const titleElement = document.getElementById("deleteNewsTitle");
    const confirmButton = document.getElementById("confirmDeleteBtn");
    const cancelButton = document.getElementById("cancelDeleteBtn");

    if (!modal || !titleElement || !confirmButton || !cancelButton) {
        alert("Modal konfirmasi belum tersedia!");
        return;
    }

    titleElement.textContent = item.title || "(Tanpa judul)";
    modal.style.display = "flex";

    confirmButton.onclick = function () {
        const updatedNews = getAdminNews().filter(
            newsItem => String(newsItem.id) !== String(item.id)
        );

        try {
            saveAdminNews(updatedNews);

            if (String(editingNewsId) === String(item.id)) {
                resetNewsForm();
            }

            modal.style.display = "none";
            renderAdminNews();

        } catch (error) {
            alert("Berita gagal dihapus!");
            console.error(error);
        }
    };

    cancelButton.onclick = function () {
        modal.style.display = "none";
    };
}


/* --- SIMPAN DAN UPDATE BERITA --- */

function createNews(requestedStatus) {
    const title = document.getElementById("newsTitle").value.trim();
    const category = document.getElementById("newsCategory").value;
    const author = document.getElementById("newsAuthor").value.trim();
    const description = document.getElementById("newsDescription").value.trim();
    const content = document.getElementById("newsContent").value.trim();

    if (!title || !category || !description || !content) {
        alert("Mohon lengkapi semua kolom berita!");
        return;
    }

    const news = getAdminNews();
    const now = new Date();

    const formattedDate = new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(now);

    try {
        if (editingNewsId !== null) {
            // UPDATE BERITA LAMA
            const index = news.findIndex(
                item => String(item.id) === String(editingNewsId)
            );

            if (index === -1) {
                alert("Berita yang ingin diedit tidak ditemukan!");
                return;
            }

            const oldNews = news[index];

            news[index] = {
                ...oldNews,
                title,
                category,
                author: author || "Redaksi InfoKaBS",
                description,
                content,
                image: uploadedImageData || oldNews.image || "",
                status: requestedStatus,
                date: oldNews.date || formattedDate,
                updatedAt: now.toISOString()
            };

            saveAdminNews(news);

            alert(
                requestedStatus === "published"
                    ? "Berita berhasil diperbarui dan dipublikasikan!"
                    : "Berita berhasil diperbarui sebagai draft!"
            );

        } else {
            // BUAT BERITA BARU
            const newNews = {
                id: Date.now().toString(),
                title,
                category,
                author: author || "Redaksi InfoKaBS",
                description,
                content,
                image: uploadedImageData,
                status: requestedStatus,
                date: formattedDate,
                createdAt: now.toISOString()
            };

            news.push(newNews);
            saveAdminNews(news);

            alert(
                requestedStatus === "published"
                    ? "Berita berhasil dipublikasikan!"
                    : "Berita berhasil disimpan sebagai draft!"
            );
        }

        resetNewsForm();
        renderAdminNews();

        // Perbarui berita di homepage jika fungsi tersedia
        if (typeof renderPublishedNews === "function") {
            // Jalankan saat homepage dibuka
            renderPublishedNews();
            renderHeadline();
        }

    } catch (error) {
        console.error("Gagal menyimpan berita:", error);
        alert("Gagal menyimpan berita. Coba lagi!");
    }
}

/* --- TOMBOL PUBLISH --- */

if (newsForm) {
    newsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        createNews("published");
    });
}

/* --- TOMBOL SIMPAN DRAFT --- */

if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", function () {
        createNews("draft");
    });
}


/* =========================================
   PREVIEW BERITA
========================================= */

const previewNewsBtn = document.getElementById("previewNewsBtn");
const newsPreviewModal = document.getElementById("newsPreviewModal");
const newsPreviewResult = document.getElementById("newsPreviewResult");
const closePreviewBtn = document.getElementById("closePreviewBtn");

function escapePreviewText(text) {
    return String(text || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

if (previewNewsBtn) {
    previewNewsBtn.addEventListener("click", function () {

        const title = document.getElementById("newsTitle").value.trim();
        const category = document.getElementById("newsCategory").value;
        const author = document.getElementById("newsAuthor").value.trim();
        const description = document.getElementById("newsDescription").value.trim();
        const content = document.getElementById("newsContent").value.trim();

        if (!title || !category || !description || !content) {
            alert("Lengkapi judul, kategori, deskripsi, dan isi berita terlebih dahulu!");
            return;
        }

        const imagePreview = document.getElementById("imagePreview");

        const image =
            uploadedImageData ||
            (imagePreview && imagePreview.src ? imagePreview.src : "");

        const safeImage = image.startsWith("data:image/")
            ? image
            : "";

        newsPreviewResult.innerHTML = `
            <article class="preview-article">

                ${safeImage
                ? `<img class="preview-article-image"
                            src="${safeImage}" alt="Foto berita">`
                : `<div class="preview-no-image">InfoKaBS</div>`
            }

                <div class="preview-article-body">

                    <span class="news-category">
                        ${escapePreviewText(category)}
                    </span>

                    <h1>${escapePreviewText(title)}</h1>

                    <div class="preview-article-meta">
                        Oleh ${escapePreviewText(author || "Redaksi InfoKaBS")}
                        · Preview
                    </div>

                    <p class="preview-description">
                        ${escapePreviewText(description)}
                    </p>

                    <div class="preview-article-content">
                        ${escapePreviewText(content)}
                    </div>

                </div>

            </article>
        `;

        newsPreviewModal.style.display = "flex";
        document.body.style.overflow = "hidden";
    });
}

function closeNewsPreview() {
    newsPreviewModal.style.display = "none";
    document.body.style.overflow = "";
}

if (closePreviewBtn) {
    closePreviewBtn.addEventListener("click", closeNewsPreview);
}

// Tutup preview dengan tombol Escape
document.addEventListener("keydown", function (event) {
    if (
        event.key === "Escape" &&
        newsPreviewModal &&
        newsPreviewModal.style.display === "flex"
    ) {
        closeNewsPreview();
    }
});

if (newsPreviewModal) {
    newsPreviewModal.addEventListener("click", function (event) {
        if (event.target === newsPreviewModal) {
            closeNewsPreview();
        }
    });
}


/* --- TAMPILKAN DATA SAAT ADMIN DIBUKA --- */

renderAdminNews();
renderAdminArchive();

/* =========================================
   8. TAMPILKAN BERITA ADMIN DI HOMEPAGE
========================================= */

function renderPublishedNews() {
    const newsGrid = document.getElementById("newsGrid");

    // Jalankan hanya di halaman homepage
    if (!newsGrid) return;

    const publishedNews = getAdminNews().filter(
        item => item.status === "published"
    );

    publishedNews.reverse().forEach(item => {

        const card = document.createElement("article");
        card.className = "news-card";
        card.style.cursor = "pointer";

        // Gambar berita
        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.title;
            card.appendChild(image);
        }

        // Konten berita
        const content = document.createElement("div");
        content.className = "news-card-content";

        const category = document.createElement("span");
        category.className = "news-category";
        category.textContent = item.category || "Berita";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const date = document.createElement("p");
        date.className = "news-date";
        date.textContent = item.date || "";

        content.appendChild(category);
        content.appendChild(title);
        content.appendChild(date);

        card.appendChild(content);

        // Buka halaman detail artikel
        card.addEventListener("click", function () {
            window.location.href =
                "artikel.html?id=" + encodeURIComponent(item.id);
        });

        // Berita terbaru tampil paling atas
        newsGrid.prepend(card);
    });
}

// Jalankan saat homepage dibuka
renderPublishedNews();
/* =========================================
   RENDER BERITA TERPOPULER
========================================= */

function renderPopularNews() {
    const popularContainer = document.getElementById("popularNewsList");

    if (!popularContainer) return;

    // Ambil data views
    let views = {};

    try {
        views = JSON.parse(localStorage.getItem("infokabs_views")) || {};
    } catch (error) {
        views = {};
    }

    // Ambil berita yang sudah dipublikasikan
    const publishedNews = getAdminNews()
        .filter(news => news.status === "published")
        .map(news => ({
            ...news,
            totalViews: views["admin-" + news.id] || 0
        }));

    // Urutkan dari views terbanyak
    publishedNews.sort((a, b) => b.totalViews - a.totalViews);

    // Tampilkan maksimal 5 berita
    const popularNews = publishedNews.slice(0, 5);

    if (popularNews.length === 0) {
        popularContainer.innerHTML = `
            <p class="popular-empty">
                Belum ada berita populer.
            </p>
        `;
        return;
    }

    popularContainer.innerHTML = popularNews.map((news, index) => `
        <div class="popular-item"
             onclick="window.location.href='artikel.html?id=${encodeURIComponent(news.id)}'">

            <span class="popular-number">${index + 1}</span>

            <div>
                <h3>${news.title}</h3>
                <p>${news.totalViews} kali dibaca</p>
            </div>

        </div>
    `).join("");
}

// Jalankan daftar berita populer
renderPopularNews();

/* =========================================
   HALAMAN BERITA TERPOPULER
========================================= */

function renderPopularPage() {
    const container = document.getElementById("popularPageList");

    if (!container) return;

    let views = {};

    try {
        views = JSON.parse(localStorage.getItem("infokabs_views")) || {};
    } catch (error) {
        views = {};
    }

    const news = getAdminNews()
        .filter(item => item.status === "published")
        .map(item => ({
            ...item,
            totalViews: views["admin-" + item.id] || 0
        }));

    news.sort((a, b) => b.totalViews - a.totalViews);

    if (news.length === 0) {
        container.innerHTML = `
            <p class="popular-empty">
                Belum ada berita yang dipublikasikan.
            </p>
        `;
        return;
    }

    container.innerHTML = news.map((item, index) => `
        <article class="popular-page-item">

            <div class="popular-page-number">
                ${index + 1}
            </div>

            <a class="popular-page-image"
               href="artikel.html?id=${encodeURIComponent(item.id)}">

                ${item.image
            ? `<img src="${item.image}" alt="${item.title}">`
            : `<div class="popular-no-image">InfoKaBS</div>`
        }

            </a>

            <div class="popular-page-content">

                <span class="news-category">
                    ${item.category}
                </span>

                <h3>
                    <a href="artikel.html?id=${encodeURIComponent(item.id)}">
                        ${item.title}
                    </a>
                </h3>

                <p>${item.description || ""}</p>

                <small>
    👁️ ${item.totalViews.toLocaleString("id-ID")} kali dibaca
</small>

            </div>

        </article>
    `).join("");
}

// Jalankan halaman populer
renderPopularPage();


/* =========================================
   TRENDING NEWS TOP 3
   FILTER HARI INI, 7 HARI, 30 HARI
========================================= */

function renderTrendingNews(period = "today") {
    const container = document.getElementById("trendingNews");

    if (!container) return;

    // Ambil riwayat kunjungan
    let logs = [];

    try {
        logs = JSON.parse(
            localStorage.getItem("infokabs_view_logs")
        ) || [];
    } catch (error) {
        logs = [];
    }

    const now = new Date();
    let startDate = new Date(now);

    // Tentukan periode
    if (period === "today") {
        startDate.setHours(0, 0, 0, 0);
    } else if (period === "week") {
        startDate.setDate(startDate.getDate() - 7);
    } else if (period === "month") {
        startDate.setDate(startDate.getDate() - 30);
    }

    // Hitung views berdasarkan periode
    const viewCounts = {};

    logs.forEach(log => {
        const visitDate = new Date(log.date);

        if (
            !isNaN(visitDate.getTime()) &&
            visitDate >= startDate &&
            visitDate <= now
        ) {
            viewCounts[log.key] =
                (viewCounts[log.key] || 0) + 1;
        }
    });

    // Ambil berita yang sudah dipublikasikan
    const news = getAdminNews()
        .filter(item => item.status === "published")
        .map(item => ({
            ...item,
            totalViews: viewCounts["admin-" + item.id] || 0
        }))
        .filter(item => item.totalViews > 0);

    // Urutkan berdasarkan jumlah views
    news.sort((a, b) => b.totalViews - a.totalViews);

    // Ambil 3 berita teratas
    const topNews = news.slice(0, 3);

    // Jika belum ada berita trending
    if (topNews.length === 0) {
        container.innerHTML = `
            <p class="popular-empty">
                Belum ada berita trending pada periode ini.
            </p>
        `;
        return;
    }

    // Berita utama
    const mainNews = topNews[0];

    // Berita pendamping
    const sideNews = topNews.slice(1);

    // Template berita pendamping
    function createNewsCard(item, number) {
        return `
            <article class="trending-side-card">

                <a class="trending-side-image"
                   href="artikel.html?id=${encodeURIComponent(item.id)}">

                    ${item.image
                ? `<img src="${item.image}" alt="${item.title}">`
                : `<div class="trending-no-image">InfoKaBS</div>`
            }

                    <span>#${number}</span>
                </a>

                <div class="trending-side-content">

                    <span class="news-category">
                        ${item.category}
                    </span>

                    <h3>
                        <a href="artikel.html?id=${encodeURIComponent(item.id)}">
                            ${item.title}
                        </a>
                    </h3>

                    <small>
                        👁 ${item.totalViews} kali dibaca
                    </small>

                </div>

            </article>
        `;
    }

    // Tampilkan Trending TOP 3
    container.innerHTML = `
        <div class="trending-layout">

           
<!-- TRENDING UTAMA -->
<article class="trending-card">

    <a class="trending-image"
       href="artikel.html?id=${encodeURIComponent(mainNews.id)}">

        ${mainNews.image
            ? `<img src="${mainNews.image}" alt="${mainNews.title}">`
            : `<div class="trending-no-image">InfoKaBS</div>`
        }

        <span class="trending-label">
            🔥 TRENDING #1
        </span>

    </a>

    <div class="trending-content">

        <span class="news-category">
            ${mainNews.category}
        </span>

        <h2>
            <a href="artikel.html?id=${encodeURIComponent(mainNews.id)}">
                ${mainNews.title}
            </a>
        </h2>

        <p>
            ${mainNews.description || ""}
        </p>

        <div class="trending-meta">

            <span>
                👁 ${mainNews.totalViews} kali dibaca
            </span>

            <a href="artikel.html?id=${encodeURIComponent(mainNews.id)}">
                Baca Selengkapnya →
            </a>

        </div>

    </div>

</article>


            <!-- TRENDING PENDAMPING -->
            ${sideNews.length > 0
            ? `
                        <div class="trending-side-list">
                            ${sideNews.map((item, index) =>
                createNewsCard(item, index + 2)
            ).join("")}
                        </div>
                    `
            : ""
        }

        </div>
    `;
}


/* =========================================
   FILTER PERIODE TRENDING
========================================= */

const trendingButtons = document.querySelectorAll(
    ".trending-filters button"
);

trendingButtons.forEach(button => {

    button.addEventListener("click", function () {

        // Hapus status aktif dari semua tombol
        trendingButtons.forEach(item => {
            item.classList.remove("active");
        });

        // Aktifkan tombol yang dipilih
        button.classList.add("active");

        // Render ulang berdasarkan periode
        renderTrendingNews(button.dataset.period);

    });

});


/* =========================================
   TAMPILKAN TRENDING SAAT HOMEPAGE DIBUKA
========================================= */

renderTrendingNews("today");

/* =========================================
   GRAFIK STATISTIK PENGUNJUNG
========================================= */

function renderVisitorChart(period = 7) {

    const canvas = document.getElementById("visitorChart");
    const totalElement = document.getElementById("chartTotalViews");

    if (!canvas || !totalElement) return;

    let logs = [];

    try {
        logs = JSON.parse(
            localStorage.getItem("infokabs_view_logs")
        ) || [];
    } catch (error) {
        logs = [];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = [];

    for (let i = period - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        dates.push(date);
    }

    const counts = dates.map(date => {
        return logs.filter(log => {
            const visitDate = new Date(log.date);

            return (
                !isNaN(visitDate.getTime()) &&
                visitDate.getFullYear() === date.getFullYear() &&
                visitDate.getMonth() === date.getMonth() &&
                visitDate.getDate() === date.getDate()
            );
        }).length;
    });

    const total = counts.reduce((sum, value) => sum + value, 0);

    totalElement.textContent = total.toLocaleString("id-ID");

    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const padding = {
        top: 20,
        right: 20,
        bottom: 40,
        left: 40
    };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxValue = Math.max(5, Math.ceil(Math.max(...counts) / 5) * 5);

    // GARIS GRID
    ctx.font = "11px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
        const y = padding.top + chartHeight * i / 4;
        const value = Math.round(maxValue - maxValue * i / 4);

        ctx.beginPath();
        ctx.strokeStyle = "#e8edf3";
        ctx.lineWidth = 1;
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        ctx.fillStyle = "#888";
        ctx.fillText(value, padding.left - 10, y);
    }

    const points = counts.map((value, index) => ({
        x: padding.left + (period === 1 ? 0 :
            chartWidth * index / (period - 1)),
        y: padding.top + chartHeight -
            (value / maxValue) * chartHeight
    }));

    // AREA GRAFIK
    ctx.beginPath();
    ctx.moveTo(points[0].x, padding.top + chartHeight);

    points.forEach(point => {
        ctx.lineTo(point.x, point.y);
    });

    ctx.lineTo(points[points.length - 1].x, padding.top + chartHeight);
    ctx.closePath();

    ctx.fillStyle = "rgba(23, 105, 232, 0.10)";
    ctx.fill();

    // GARIS GRAFIK
    ctx.beginPath();

    points.forEach((point, index) => {
        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    });

    ctx.strokeStyle = "#1769e8";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    // TITIK DAN LABEL TANGGAL
    points.forEach((point, index) => {

        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#1769e8";
        ctx.fill();

        if (period === 7 || index % 5 === 0 || index === period - 1) {
            const label = dates[index].toLocaleDateString(
                "id-ID",
                { day: "numeric", month: "short" }
            );

            ctx.fillStyle = "#777";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.font = "10px Arial";
            ctx.fillText(
                label,
                point.x,
                height - padding.bottom + 12
            );
        }
    });
}


/* FILTER GRAFIK */

document.querySelectorAll("[data-chart-period]").forEach(button => {

    button.addEventListener("click", function () {

        document.querySelectorAll("[data-chart-period]").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        renderVisitorChart(Number(this.dataset.chartPeriod));
    });

});

// TAMPILKAN GRAFIK AWAL
renderVisitorChart(7);

// SESUAIKAN UKURAN SAAT WINDOW BERUBAH
window.addEventListener("resize", () => {
    const activeButton = document.querySelector(
        "[data-chart-period].active"
    );

    renderVisitorChart(
        activeButton
            ? Number(activeButton.dataset.chartPeriod)
            : 7
    );
});
