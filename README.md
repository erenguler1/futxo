# ⚽ XOX Football

**XOX Football**, klasik 3x3 XOX (Tic-Tac-Toe) mekaniğini futbol bilgisiyle birleştiren, **10.189 oyunculuk** hibrit veri tabanına sahip bir web ve PWA (Progressive Web App) oyunudur.

Oyuncular, satır ve sütun kesişimlerindeki kulüp, milli takım veya teknik direktör kriterlerini sağlayan doğru futbolcuyu bularak kendi işaretlerini tahtaya yerleştirir ve 3'lü seri yapmaya çalışır.

🔗 **Canlı Demo:** [https://xox-football-game.vercel.app/]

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
```
## 📸 Ekran Görüntüleri
<img width="1019" height="869" alt="image" src="https://github.com/user-attachments/assets/30be0942-f182-4eac-a06f-291b0db38e1c" />

<img width="1091" height="898" alt="image" src="https://github.com/user-attachments/assets/d41e2300-5753-423e-9236-6121362800aa" />

<img width="1021" height="866" alt="Ekran görüntüsü 2026-12-04 232306" src="https://github.com/user-attachments/assets/76bbe17d-0d9f-4867-b630-76345c6b50dc" />

<img width="1067" height="900" alt="Ekran görüntüsü 2026-12-04 232616" src="https://github.com/user-attachments/assets/7f4f7c94-04d6-4917-b5d7-f09ad417bdf1" />

<img width="1111" height="891" alt="Ekran görüntüsü 2026-12-04 232756" src="https://github.com/user-attachments/assets/af108463-6367-4be4-9dd5-2645d479f9e4" />

<img width="1094" height="896" alt="Ekran görüntüsü 2026-12-04 232817" src="https://github.com/user-attachments/assets/c87e56a0-c9b2-41b7-88a0-6791c8e6154f" />




## 📄 Lisans
Bu proje kişisel ve eğitim amaçlı geliştirilmiştir. Kulüp ve futbolcu verileri açık veri kaynaklarından derlenmiştir.
