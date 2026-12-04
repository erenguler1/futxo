# ⚽ XOX Football

**XOX Football**, klasik 3x3 XOX (Tic-Tac-Toe) mekaniğini futbol bilgisiyle birleştiren, **10.189 oyunculuk** hibrit veri tabanına sahip bir web ve PWA (Progressive Web App) oyunudur.

Oyuncular, satır ve sütun kesişimlerindeki kulüp, milli takım veya teknik direktör kriterlerini sağlayan doğru futbolcuyu bularak kendi işaretlerini tahtaya yerleştirir ve 3'lü seri yapmaya çalışır.

🔗 **Canlı Demo:** [Buraya Vercel linkini ekle]

---

## ✨ Öne Çıkan Özellikler

* **10.189+ Oyunculuk Hibrit Veri Seti:** 28 kulüp, milli takımlar ve 11 teknik direktörün kariyer dönemlerini kapsayan kapsamlı oyuncu havuzu.
* **Akıllı Arama Normalizasyonu:** Türkçe karakter (`ı, İ, ş, ğ, ü, ö, ç`) ve Avrupa aksanlarını (`ć, č, š, đ, é, ñ`) otomatik normalize ederek yazım farklarına takılmadan hızlı arama sağlar.
* **PWA (Progressive Web App) Desteği:** Service Worker önbellekleme (`sw.js`) ve mobil uygulama manifestosu sayesinde telefonun ana ekranına eklenerek native uygulama deneyimiyle oynanabilir.
* **Dinamik Tahta & Kriter Matrisi:** Her oyunda kesişimleri doğrulanmış kulüp, milli takım ve teknik direktör kombinasyonları.

---

## 🛠️ Teknoloji Yığını

* **Frontend:** React, Vite, JavaScript (ES6+), CSS
* **Veri İşleme (Data Pipeline):** Python 3 (Wikidata + Kaggle hibrit birleştirme ve temizleme)
* **PWA & Deployment:** Service Worker, Web App Manifest, Vercel

---

## 📊 Veri Pipeline Mimarisi (`scripts/build_players_hybrid.py`)

Oyuncu verileri statik bir listeden değil, iki farklı kaynağı birleştiren özel bir Python pipeline'ı ile üretilir:

1. **Hibrit Kaynak Birleştirme:** Wikidata kariyer kayıtları ile Kaggle maç/görünüm verileri (`players.csv`, `appearances.csv`) birleştirilir.
2. **Token Tabanlı Tekilleştirme (Deduplication):** Tam ad / kısa ad farkları (*Brahim Díaz* ↔ *Brahim Abdelkader Díaz*) ve Asya tipi soyad-önce yazımları (*Kim Min-jae* ↔ *Min-jae Kim*) ortak kulüp kontrolüyle tek kayda indirgenir.
3. **Menajer Matrisi:** Teknik direktörlerin kulüp ve milli takım görev dönemleri, oyuncuların o kulüplerdeki aktif yıllarıyla kesiştirilerek otomatik eşleştirilir.
4. **Milli Takım Doğrulaması:** Çift vatandaşlık çakışmalarını önlemek için Wikidata A Milli Takım kayıtları önceliklendirilir, eksik kayıtlarda kontrollü vatandaşlık yedeği uygulanır.

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerelde çalıştırmak için:

```bash
# Depoyu klonla
git clone [https://github.com/erenguler1/xox-football.git](https://github.com/erenguler1/xox-football.git)
cd xox-football

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
