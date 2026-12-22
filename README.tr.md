<div align="center">

<br>

<img src="docs/logo.svg" width="64" alt="PoseWear">

# PoseWear

**Çizim, fotoğrafçılık ve yapay zeka ile görsel oluşturma için görsel referans kitaplığı ve tarayıcı tabanlı yaratıcı stüdyo**

12 özenle seçilmiş kitaplık · 5.700+ referans · Çift dilli Çince ve İngilizce istemler · Hesap yok, abonelik yok.

[![Canlı demo](https://img.shields.io/badge/demo-posewear.pages.dev-ff2442?style=flat)](https://posewear.pages.dev/)
[![12 kitaplık](https://img.shields.io/badge/kitapl%C4%B1k-12%20%C2%B7%205.700%2B-111111?style=flat)](#bir-bak%C4%B1%C5%9Fta-on-iki-kitapl%C4%B1k)
[![GitHub sürümü](https://img.shields.io/github/v/release/atuizz/posewear?style=flat&color=111111)](CHANGELOG.md)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-111111?style=flat)](LICENSE)
[![GitHub yıldızları](https://img.shields.io/github/stars/atuizz/posewear?style=flat&color=111111)](https://github.com/atuizz/posewear/stargazers)

**[Canlı Site](https://posewear.pages.dev/)** · [Öne Çıkanlar](#%C3%B6ne-%C3%A7%C4%B1kanlar) · [Kitaplıklar](#bir-bak%C4%B1%C5%9Fta-on-iki-kitapl%C4%B1k) · [Oluşturma Modları](#g%C3%B6rsel-olu%C5%9Fturman%C4%B1n-%C3%BC%C3%A7-yolu) · [Yerelde Çalıştır](#yerelde-%C3%A7al%C4%B1%C5%9Ft%C4%B1r) · [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Tiếng Việt](README.vi.md) · [Değişiklik Günlüğü](CHANGELOG.md)

<br>

<img src="docs/banner.jpg" alt="Portre + poz + kıyafet = sonuç" width="900">

<sub>Bir PoseWear portresi, pozu ve kıyafetiyle oluşturulmuş örnek görsel. Kaynak görsel hakları ilgili yaratıcılarına aittir; aşağıdaki Kaynaklar ve Lisanslar bölümüne bakın.</sub>

</div>

> [!CAUTION]
> **Sahte sitelere dikkat edin**: Resmi erişim yalnızca [posewear.pages.dev](https://posewear.pages.dev/) ve bu depo üzerindendir — ücretsizdir, hesap veya ücretli plan yoktur. PoseWear'in Windows veya Android uygulaması yoktur ve hiçbir dosya paylaşım servisi üzerinden exe/apk olarak dağıtılmaz. Resmi olduğunu iddia eden, exe/apk indirmesi sunan ya da giriş/ödeme talep eden `posewear.cn` ve `posewear.art` gibi siteler taklittir — oralardan indirme yapmayın, giriş yapmayın, ödeme yapmayın veya API anahtarı girmeyin.

---

## Öne Çıkanlar

### Sonsuz Uzamsal Tuval Stüdyosu · Semantik Kablolar, Yapışkan Notlar ve Sanal Deneme

<p align="center">
  <img src="docs/studio-en.jpg" alt="Sürüklenebilir referans kartları, istem bağlantılı yapışkan notlar, semantik kablolar ve çıktı önizleme düğümüyle Sonsuz Uzamsal Tuval Stüdyosu" width="900">
</p>

Statik referans panosu artık **gerçek kaydırma ve yakınlaştırma destekli bir Sonsuz Uzamsal Tuval** — PureRef tarzı görsel moodboard'u canlı çoklu referanslı yapay zeka stüdyosuyla birleştiriyor:

- **Akıcı Kaydırma ve İmleç Odaklı Yakınlaştırma**: tekerlekle yakınlaştırma (`35%–240%`), boş alandan sürükleyerek kaydırma, `0` tuşuyla görünüme sığdırma, otomatik «Düzenle» ve tam ekran **Odak Tuval** modu
- **Sürüklenebilir ve Boyutlandırılabilir Kartlar**: portre, kıyafet, pozun yanı sıra ayrı **saç stili ve sahne** alanları (kitaplık seçimi ve yerel sürükle-bırak yükleme destekli); her kart gönderim sırasını (`1 / 2 / 3`) ve açıyı gösterir, 8px ızgaraya hizalanarak sürüklenir, köşe tutamacından boyutlandırılır ve hızlı işlem çubuğu (değiştir / açı / ayna / kaldır) sunar
- **İsteme Bağlı Sanat Yönetimi Notları**: boş tuvale çift tıklayın veya `+ Not` ile ışık, kadraj ve atmosfer notları ekleyin — `↳ İstem` açıkken notlarınız canlı olarak isteme eklenir ve otomatik bağlanır
- **Semantik Bézier Kablolar ve Canlı Çıktı Çerçevesi**: akıcı eğri kablolar tüm referansları seçili en-boy oranına göre değişen **Çıktı Çerçevesi**ne bağlar; üretilen görseller yan yana yineleme ve tek tıkla **Orijinal olarak kullan** için doğrudan tuvale sabitlenir
- **Stüdyo Tarifleri ve Çoklu Ekosistem Dışa Aktarımı**: tekrar kullanılan kombinasyonları adlandırılmış **Tarifler** olarak kaydedin (**Pozu koru** ile yalnızca karakter/kıyafet değiştirin & JSON yedekleyin); **12 stil**, **9 kamera çekimi**, **negatif istem**, **panoya PNG kopyalama** ve **Midjourney / SD·NovelAI / JSON** dışa aktarımı sunar

---

### Yan Yana Referans Karşılaştırma (2–4 Öğe) · 3 Ton Notan ve Silüet Kontrolü

<p align="center">
  <img src="docs/compare-en.jpg" alt="Eşzamanlı kompozisyon ızgarası, ayna, Notan, silüet ve satır içi açı değiştiricili 4'lü yan yana referans karşılaştırma stüdyosu" width="900">
</p>

<p align="center">
  <img src="docs/lightbox-en.jpg" alt="Canlı çizgi sanatı ve derinlik bölünmüş karşılaştırmalı ve kompozisyon ızgaralı sanatçı ışık kutusu stüdyosu" width="900">
</p>

Her poz, birebir aynı kamera açısından bir **çizgi eskizi** ve **eşleşen derinlik haritasıyla** gelir. Kartları yerinde çevirin, **2–4 referansı yan yana karşılaştırın** (toplu seçim, yüzen panel veya `⌘K` üzerinden) ya da ışık kutusunda inceleyin:

- **`Z` / Çift tıklama**: Kıvrımlar, eller ve perspektif ayrıntıları için sürüklenebilir 2× yakınlaştırma
- **`H` Ayna ve `G` Kompozisyon Izgarası**: Denge, simetri ve üçler kuralı / merkez eksen kılavuzları (karşılaştırmada tüm kartlarla eşzamanlı)
- **`B` Gri Ton / 3 Ton Notan ve Otomatik Renk Paleti**: Gri ton → 3 ton Notan değer blokları → Kapalı arasında geçiş yapın; renkli fotoğraflardan 5 gerçek `#HEX` örneği çıkarın (tek tıkla kopyalayın)
- **`U` Silüet Kontrolü**: Saf SVG filtresiyle silüet okunabilirliğini anında kontrol edin (harici görsellerde CORS sorunsuz, derinlik haritalarında otomatik ters)
- **`V` Bölünmüş Karşılaştırma**: Aynı açıdaki çizgi sanatı ile derinlik haritası arasında canlı perde sürükleyin

---

<table>
  <tr>
    <td width="33.3%" valign="top">
      <img src="docs/home-en.jpg" alt="Görsel renk örneği filtrelerine sahip kıyafet kitaplığı"><br>
      <b>Görsel Renk Örnekleri ve Çift Dilli İstemler</b><br>
      <sub>Kıyafetleri gerçek renk örneklerine göre filtreleyin; bir kartı veya seti kopyaladığınızda tam açıdaki herkese açık görsel bağlantıları da eklenir.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="docs/dark-en.jpg" alt="Koyu mod galeri ve yüzen çalışma alanı paneli"><br>
      <b>Koyu Tuval ve Yüzen Çalışma Alanı</b><br>
      <sub>Galeriden ayrılmadan referans toplayın, yan yana karşılaştırın, istemleri düzenleyin ve anında görsel oluşturun.</sub>
    </td>
    <td width="33.3%" valign="top">
      <img src="docs/mobile-en.jpg" alt="Mobilde dokunmatik gezinme ve kart çevirme"><br>
      <b>Dokunmatik ve Mobil İçin Tasarlandı</b><br>
      <sub>320px ekranlarda dahi taşmasız kompakt stüdyo ile poz çevirme, açı değiştirme ve geçmiş inceleme akıcı çalışır.</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%" valign="top">
      <b>Tam Ekran Hızlı Eskiz Stüdyosu</b><br>
      Mevcut filtrelenmiş galerinizden dikkat dağıtmayan zamanlayıcılı bir pratik oturumu başlatın: <code>30s / 60s / 2m / 5m</code> zamanlayıcılar, <code>5 / 10 / 20 / Sınırsız</code> desteler, isteğe bağlı uyarı sesi, ayna / ızgara / 3 ton Notan / silüet / derinlik araçları ve tıklanabilir oturum özeti.
    </td>
    <td width="50%" valign="top">
      <b>Referans İzlenebilirliğine Sahip Yerel Geçmiş</b><br>
      Oluşturulan çıktılar tarayıcınızın IndexedDB depolamasında kalır; mod filtreleri (Deneme / Oluşturma), istem/model arama, ışık kutusu içinde kullanılan tam referansların tıklanabilir küçük resimleri, tekli indirme ve toplu ZIP dışa aktarımı sunar.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Genel Komut Paleti (⌘K) ve Hızlı Seçici</b><br>
      12 kitaplık, sonsuz tuval araçları, Tarifler, Karşılaştırma, Eskiz Stüdyosu veya tema/dil değiştirmek için her yerden <code>⌘K</code> / <code>Ctrl+K</code> tuşlarına basın; seçici kategori etiketleri, yalnızca Favoriler ve sürükle-bırak yükleme sunar.
    </td>
    <td width="50%" valign="top">
      <b>5 Dilli Arayüz ve Hesapsız Gizlilik</b><br>
      Çince, İngilizce, Japonca, Vietnamca ve Türkçe arayüz desteği (istem dilinden bağımsız); favoriler, tarifler, tuval düzeni ve API anahtarları yalnızca tarayıcınızda saklanır.
    </td>
  </tr>
</table>

---

## Bir Bakışta On İki Kitaplık

| Grup | Kitaplıklar | Öğe | Öne Çıkanlar |
| :--- | :--- | :---: | :--- |
| **Hareket** | Pozlar · Derinlik pozları | `288` × 2 | Eşleştirilmiş çizgi eskizleri ve derinlik haritaları, çoklu açılar, kart içi çevirme, yan yana karşılaştırma ve bölünmüş perde |
| **İnsan** | Portreler · İfadeler · Saç stilleri | `1.499` / `95` / `122` | CC0 kurgusal portreler, ICT-FaceKit ifade yoğunluğu filtreleri, çok renkli saç stili varyantları |
| **Giyim** | Kıyafetler · Anime kıyafetleri · Tarihsel kıyafetler | `1.407` / `1.760` / `57` | Modern, anime ve dönem kıyafetlerini kapsayan görsel renk örnekleri ve parça filtreleri |
| **Ortam** | Sahneler · Aydınlatma · Aksesuarlar · Mobilya | `64` / `50` / `32` / `41` | Tam sahne kompozisyonu için çok açılı mekanlar, ışık kurulumları, aksesuarlar ve mobilyalar |

---

## Görsel Oluşturmanın Üç Yolu

| Mod | En Uygun Kullanım | Nasıl Çalışır |
| :--- | :--- | :--- |
| **Bulut API Anahtarı** | Hızlı kurulum, 2026 modelleri ve arka plan kuyruğu | OpenAI (varsayılan model `gpt-image-2.5-sunburst`, diğer seçenekler `gpt-image-2.5-flare` ve `gpt-image-2`), Gemini (`gemini-nano-banana-2.1` / `3.1`), Seedream `5.5 / 5.0` veya **6 özel aktarıcı ön ayarına** (OpenAI Images, xAI Grok, FLUX.2, Qwen-Image, Gemini Aktarıcı, Yerel Ağ Geçidi) Web Worker arka plan kuyruğuyla bağlanın. [Aktarıcı kılavuzu →](docs/image-relays.md) |
| **Yerel Motor** | Tam gizlilik ve sıfır API maliyeti | Makinenizdeki **ComfyUI** veya **stable-diffusion.cpp** (`sd-server`) sunucusuna bağlanın. img2img, **ControlNet Depth** ve **3 referanslı Qwen-Image-Edit** ComfyUI şablonlarıyla birlikte gelir. [Kurulum kılavuzu →](docs/local-engines.md) |
| **Yapay Zeka Ajanı (MCP)** | Codex / Claude içinde otomatik referans arama | Ajanınızın 12 kitaplıkta arama yapması, tam açıları seçmesi ve görsel bağlantılı özetler hazırlaması için salt okunur bir stdio MCP sunucusu ve referans seçme yeteneği içerir. [MCP kılavuzu →](mcp/README.md) |

```sh
# MCP sunucusunu bağlayın (Codex örneği)
codex mcp add posewear -- node "$PWD/mcp/server.mjs"
```

> Ardından şunu istemeniz yeterli: “İlkbahar kıyafetli, yandan oturan bir poz bul — istemi ve referans bağlantılarını ver.”

---

## Yerelde Çalıştır

**Node.js 22.12+** gerektirir — paketleyici yok, veritabanı yok:

```sh
git clone https://github.com/atuizz/posewear.git
cd posewear
npm ci
npm start
```

`http://127.0.0.1:8787/` adresini açın. Gezinme, favoriler ve kopyalama için hesap veya API anahtarı gerekmez; kataloglar ilk açılışta herkese açık siteden, görseller ise talep üzerine yüklenir.

- **Hesap yok**: kayıt yok, sunucu tarafında izleme yok
- **Tarayıcıda yerel durum**: favoriler, tarifler, tuval düzeni, ayarlar ve API anahtarları `localStorage` içinde; geçmiş IndexedDB içinde saklanır
- **Temiz kaldırma**: site verilerini temizlemek tüm yerel verileri anında siler

<details>
<summary><b>Klavye Kısayolları</b></summary>

| Tuş | İşlem |
| :---: | :--- |
| `⌘K` / `Ctrl+K` | Genel Komut Paleti'ni aç (kitaplıklar, sonsuz tuval, tarifler, karşılaştırma, eskiz) |
| `/` | Aramaya odaklan |
| `R` | Rastgele bir referans seç |
| `T` | Açık / koyu temayı değiştir (galeri ve ışık kutusunda çalışır) |
| `L` | Referans açıklama dilini değiştir (ZH / EN) |
| `1` – `9` | Kitaplıklar arasında geçiş yap |
| `←` `→` / `↑` `↓` | Işık kutusu: önceki / sonraki öğe, kamera açısını değiştir |
| `Z` / `H` / `G` / `B` / `U` / `V` | Işık kutusu / Karşılaştırma: 2× yakınlaştırma / ayna / ızgara / gri ton & 3 ton Notan / silüet / derinlik |
| `0` / `Space` + sürükle | Sonsuz Tuval: görünüme sığdır / kaydır (`Space` Eskiz Stüdyosu'nda duraklatır/devam ettirir) |
| `F` / `A` / `C` / `S` | Işık kutusu: favorilere ekle / sete ekle / istemi kopyala / bağlantıyı paylaş |
| `Esc` | Işık kutusunu, Karşılaştırma'yı, Tarifler'i, Eskiz'i, Komut Paleti'ni kapat veya Odak modundan çık |

</details>

---

## Geliştirme ve Testler

Tamamen statik mimari: **saf JS + Python derleme + Cloudflare Pages** (framework yok, bundler yok). Varlık kurulumu, derleme adımları ve dağıtım kontrolleri için [AGENTS.md](AGENTS.md) dosyasına bakın.

```sh
# Çevrimdışı regresyon paketi (14 paket — varlık arşivi olmadan doğrudan kaynak koddan çalışır)
npm run test:offline

# Tam site regresyon paketi (yerel önizleme veya staging derlemesine karşı)
npm test
```

Güncel sürüm **v1.6.0** (2026-12-03) · [Tam değişiklik günlüğü](CHANGELOG.md)

---

## Kaynaklar ve Lisanslar

Kod, arayüz metinleri ve derleme betikleri [MIT](LICENSE) lisansı altındadır. Kendi sunucunuzda barındırma, çatallama (fork), istemci olarak paketleme veya ticari işletme serbesttir — **tek bir koşulla: PoseWear adını kullanmayın, resmi projeyi taklit etmeyin ve kaynağa atıf yapın**.

Görsel hakları kod lisansından ayrıdır: aşağıdaki bazı üst galeriler ticari kullanımı veya yeniden dağıtımı kısıtlar. Herhangi bir ticari kullanım öncesinde hakları orijinal yaratıcılarla kendi sorumluluğunuzda netleştirin.

| Kitaplıklar | Kaynak ve Lisans |
| :--- | :--- |
| Pozlar, derinlik pozları, kıyafetler, anime kıyafetleri | ギア / [@giaaibusi](https://x.com/giaaibusi) — ticari kullanım veya yeniden dağıtım öncesinde yaratıcıyla iletişime geçin. [Eskizler](https://ai-pose-gallery.pages.dev/) · [Derinlik](https://ai-pose-depth-gallery.pages.dev/) · [Kıyafetler](https://ai-costume-gallery.pages.dev/) · [Anime kıyafetleri](https://ai-costume-anime-gallery.pages.dev/) |
| Portreler | @agi_aibusi tarafından oluşturulan kurgusal yapay zeka portreleri (CC0); lütfen değiştirilmeden toplu yeniden paylaşım yapmayın. [AI Portrait Gallery](https://ai-portrait-gallery.pages.dev/) |
| Saç stilleri ve seçili anime kıyafetleri | たき AI / CharaDB — etiketler CC0, görseller kaynaktan doğrudan yüklenir. [CharaDB](https://charadb-2fi.pages.dev/) |
| İfadeler | WaveSpeed AI Emotion Gallery; kafa modeli ICT-FaceKit (© USC Institute for Creative Technologies, MIT) |
| Tarihsel kıyafetler, sahneler, aydınlatma, aksesuarlar, mobilya | Shisei / wquguru (CC0 1.0) |

<div align="center">

<br>

<sub><a href="https://github.com/wzc520pyfm/gen-ai-pose-image">gen-ai-pose-image</a> ve <a href="https://github.com/paipiange/nvzhuang">nvzhuang</a> projelerinden ilham alınmıştır — teşekkürler.</sub>

</div>
