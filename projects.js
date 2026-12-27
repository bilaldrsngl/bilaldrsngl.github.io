// What "Look inside" shows: a title, pictures and either
//   intro + more: a short description, and the detailed one behind the "Read more" button
//   points: a plain list
// Each `more` entry is [heading, ...items].
const galleries = {
  memosphere: {
    title: { en: 'MemoSphere Memory App', tr: 'MemoSphere Anı Uygulaması' }, folder: 'images/memosphere', count: 4, size: [810, 1710],
    intro: {
      en: 'A mobile app that keeps your photos and videos on a spinning 3D globe, sorted by city. You decide who sees each memory.',
      tr: 'Fotoğraf ve videolarını dönen bir 3D dünyada, şehir şehir saklayan mobil uygulama. Her anıyı kimin göreceğini sen seçersin.'
    },
    more: {
      en: [
        ['The globe', 'Photos pop up over their cities while the globe spins.', 'Tap a city to see its map and the memories there.', 'Explore shows the newest public memories, and search finds cities and people.'],
        ['Adding a memory', 'Add a photo or a video of up to 30 seconds with a date, a city and a note.', 'The nearest city is found on the phone, or you pick it from a city list that works offline.', 'The phone suggests tags from what it sees in the photo. You can remove any of them.', 'Without a connection, uploads wait in a queue and continue later.'],
        ['Shared worlds', 'Friends collect memories in one world, open to its members or to everyone.', 'Owners, admins and members have different permissions, and people join by invitation.', 'If you leave a world, you choose whether your memories stay.'],
        ['Social side', 'Likes, comments, follows and profiles.', 'You can tag people, but the tag only shows after they accept it.', 'Notifications can be switched on and off by type.', 'Anyone can block a person or report content.'],
        ['Privacy', 'A new memory is visible only to you until you change it.', 'Only the city is kept, never the exact place.', 'Location and device details are removed from the photo before upload.', 'An account can be deleted from the settings, together with its memories.'],
        ['How it is built', 'Flutter and Dart, with Riverpod for state and Firebase as the backend.', 'Automated tests cover the app and the database rules.', 'It runs in Turkish and English.', 'Still in development and not in the store yet. The screens show sample data.']
      ],
      tr: [
        ['Dönen dünya', 'Dünya dönerken fotoğraflar şehirlerinin üstünde açılır.', 'Şehre dokununca haritası ve oradaki anılar gelir.', 'Keşfet en yeni herkese açık anıları gösterir, arama şehirleri ve kişileri bulur.'],
        ['Anı ekleme', 'Fotoğraf ya da en fazla 30 saniyelik video; tarih, şehir ve notla eklenir.', 'En yakın şehir telefonda bulunur ya da internetsiz çalışan şehir listesinden seçilir.', 'Telefon, fotoğrafta gördüklerinden etiket önerir. İstemediğini kaldırırsın.', 'Bağlantı yoksa yüklemeler sırada bekler, sonra devam eder.'],
        ['Ortak dünyalar', 'Arkadaşlar anılarını tek bir dünyada toplar. Dünya üyelere ya da herkese açık olabilir.', 'Sahip, yönetici ve üyelerin yetkileri farklıdır, katılım davetle olur.', 'Dünyadan ayrılırken anılarının kalıp kalmayacağını seçersin.'],
        ['Sosyal taraf', 'Beğeni, yorum, takip ve profiller.', 'Kişi etiketlenebilir ama etiket, o kişi kabul edince görünür.', 'Bildirimler tür tür açılıp kapatılır.', 'Herkes bir kişiyi engelleyebilir ya da içeriği şikâyet edebilir.'],
        ['Gizlilik', 'Yeni anıyı, sen değiştirene kadar sadece sen görürsün.', 'Yalnızca şehir saklanır, tam konum asla.', 'Konum ve cihaz bilgileri yüklemeden önce fotoğraftan silinir.', 'Hesap, anılarıyla birlikte ayarlardan silinebilir.'],
        ['Nasıl yapıldı', 'Flutter ve Dart ile yazıldı. Durum yönetimi Riverpod, sunucu tarafı Firebase.', 'Otomatik testler uygulamayı ve veritabanı kurallarını denetler.', 'Türkçe ve İngilizce çalışır.', 'Hâlâ geliştiriliyor, henüz mağazada değil. Ekranlarda örnek veri var.']
      ]
    }
  },
  // The first four screens are from the till, the rest from the phone.
  marketkasa: {
    title: { en: 'Market Kasa Point of Sale', tr: 'Market Kasa Otomasyonu' }, folder: 'images/marketkasa', count: 8, size: (i) => (i < 4 ? [1700, 956] : [720, 1558]),
    intro: {
      en: 'A checkout program and a phone app I built for a grocery store and sold. The till makes the sale, and the owner follows it from the phone.',
      tr: 'Bir market için geliştirip sattığım kasa programı ve telefon uygulaması. Kasa satışı yapar, market sahibi telefondan takip eder.'
    },
    more: {
      en: [
        ['What the store asked for', 'Fast sales on a touchscreen with no keyboard.', "The day's revenue and profit on the phone.", 'Changing a price on the phone and using it at the till at once.', 'Selling without a stop when the internet drops.', 'No monthly fee. The cloud stays within the free quota.'],
        ['At the till', 'A scanned item drops into the cart. Bread, bags and other items without a barcode have quick keys.', 'One tap on cash or card closes the sale, and a double tap never makes a second one.', 'Carts can wait while the next customer goes ahead.', 'A wrong item or payment type on the last receipt can be corrected.', 'An unknown barcode is linked to a product or saved as a new one on the spot.', 'Price check and change calculator.'],
        ['Stock and products', 'Stock is tracked for the products in the store.', 'Products have categories, photos, and buying and selling prices.', 'On the phone, the camera scans a barcode to find or add a product.', 'Product photos can be taken, cropped, rotated and brightened on the phone.'],
        ['Reports', 'Revenue and profit by day, week, month or any date range.', 'Sales per cashier, busiest hours, best and worst sellers.', 'Category report, profit report and an end-of-day summary.', 'Reports export to Excel.'],
        ['Staff and safety', 'Everyone signs in with a PIN. Cashiers and managers have separate permissions, and only managers see profit.', 'A backup is saved every day and restores to a new PC from a single file.', "The cloud accepts only the store's own account."],
        ['How it is built', 'The till is JavaScript inside a C# / .NET program and keeps its data on the PC with IndexedDB.', 'The phone app is JavaScript and Java on Android, with ZXing for barcodes.', 'Firebase syncs the two. Offline records wait, and the latest change wins.', 'The installer is 0.6 MB and the Android app 0.3 MB.', '18 automatic checks run before every release, and the app was installed on two real phones.', 'The interface is in Turkish, and the screens show sample data.']
      ],
      tr: [
        ['Marketin istedikleri', 'Klavyesiz, dokunmatik kasada hızlı satış.', 'Günün cirosunu ve kârını telefondan görmek.', 'Fiyatı telefondan değiştirip kasada hemen kullanmak.', 'İnternet kesilince satışın durmaması.', 'Aylık ücret ödememek. Bulut, ücretsiz kotanın içinde kalır.'],
        ['Kasada', 'Okutulan ürün sepete düşer. Ekmek, poşet gibi barkodsuz ürünlerin hızlı tuşları vardır.', 'Nakit ya da karta tek dokunuş satışı bitirir, çift dokunma ikinci satış açmaz.', 'Sepet bekletilir, sıradaki müşteriye geçilir.', 'Son fişteki yanlış ürün ya da ödeme türü sonradan düzeltilir.', 'Tanınmayan barkod var olan ürüne bağlanır ya da ürün orada kaydedilir.', 'Fiyat sorma ve para üstü hesaplama.'],
        ['Stok ve ürünler', 'Marketteki ürünlerin stok takibi yapılır.', 'Ürünlerin kategorisi, fotoğrafı, alış ve satış fiyatı tutulur.', 'Telefonda kamerayla barkod okutup ürün bulunur ya da eklenir.', 'Ürün fotoğrafı telefonda çekilir, kırpılır, döndürülür ve parlaklığı ayarlanır.'],
        ['Raporlar', 'Gün, hafta, ay ya da seçilen tarih aralığı için ciro ve kâr.', 'Kasiyer satışları, en yoğun saatler, en çok ve en az satanlar.', 'Kategori raporu, kâr raporu ve gün sonu özeti.', 'Raporlar Excel’e aktarılır.'],
        ['Çalışanlar ve güvenlik', 'Herkes kendi şifresiyle girer. Kasiyer ve yöneticinin yetkileri ayrıdır, kârı sadece yöneticiler görür.', 'Her gün otomatik yedek alınır, yeni bilgisayara tek dosyayla geri yüklenir.', 'Bulut sadece marketin kendi hesabını kabul eder.'],
        ['Nasıl yapıldı', 'Kasa, C# / .NET programı içinde çalışan JavaScript ile yazıldı. Verisini IndexedDB ile bilgisayarda tutar.', 'Telefon uygulaması Android’de JavaScript ve Java ile çalışır, barkodu ZXing okur.', 'İkisini Firebase eşitler. İnternetsiz kayıtlar bekler, son yapılan değişiklik geçerli olur.', 'Kasa kurulum dosyası 0,6 MB, Android uygulaması 0,3 MB.', 'Her sürümden önce 18 otomatik kontrol çalışır. Uygulama iki gerçek telefona kuruldu.', 'Ekranlardaki veriler örnektir.']
      ]
    }
  },
  bebi: {
    title: { en: 'BeBi Event Ticketing', tr: 'BeBi Etkinlik Bilet Sistemi' }, folder: 'images/bebi', count: 8, size: [1600, 790],
    intro: {
      en: 'A website for finding events and buying tickets, with an admin panel behind it. I made it for the Web Programming course.',
      tr: 'Etkinlik bulup bilet alınan bir web sitesi ve arkasındaki yönetim paneli. Web Programlama dersi için yaptım.'
    },
    more: {
      en: [
        ['For visitors', 'Search events and filter them by category: sports, concerts, festivals, exhibitions, stand-up and theatre.', 'The event page shows the date, the place, the price and the tickets left.', 'A weather card shows the forecast for the event.', 'Tickets go into a cart, then to checkout. Payment is a demo, so no real money is taken.', 'Bought tickets are listed with their codes on the profile page.'],
        ['For managers', 'Add, edit and remove events with a picture, a price and a ticket limit.', 'New members wait until a manager approves them.', 'Publish announcements.'],
        ['Sales analysis', 'Totals for events, tickets, revenue and users.', 'Charts for categories, daily sales, monthly trend and what users prefer.', 'Lists of the best-selling events and the most active users.'],
        ['Security', 'Prepared statements block SQL injection.', 'Text from users is escaped before it is shown.', 'Passwords are stored hashed, and pages check the session and the role.'],
        ['How it is built', 'PHP and MySQL on the server, plain JavaScript, HTML and CSS in the browser, no framework.', 'Separate tables for users, categories, events, tickets and purchases, linked with foreign keys.', 'Charts use Chart.js, and the weather comes from the OpenWeatherMap API.', 'The layout adapts to phones.']
      ],
      tr: [
        ['Ziyaretçi için', 'Etkinlik arama ve kategoriye göre süzme: spor, konser, festival, sergi, stand-up ve tiyatro.', 'Etkinlik sayfasında tarih, yer, fiyat ve kalan bilet sayısı görünür.', 'Hava durumu kartı etkinliğin tahminini gösterir.', 'Biletler sepete, oradan ödemeye gider. Ödeme deneme amaçlıdır, gerçek para çekilmez.', 'Alınan biletler kodlarıyla profil sayfasında listelenir.'],
        ['Yönetici için', 'Etkinlikler görsel, fiyat ve bilet sınırıyla eklenir, düzenlenir ve silinir.', 'Yeni üyeler, yönetici onaylayana kadar bekler.', 'Duyuru yayınlanır.'],
        ['Satış analizi', 'Toplam etkinlik, bilet, gelir ve kullanıcı sayıları.', 'Kategori, günlük satış, aylık eğilim ve kullanıcı tercihi grafikleri.', 'En çok satan etkinlikler ve en aktif kullanıcılar listesi.'],
        ['Güvenlik', 'Hazırlanmış sorgular SQL enjeksiyonunu engeller.', 'Kullanıcıdan gelen metin gösterilmeden önce zararsız hâle getirilir.', 'Şifreler özetlenerek saklanır, sayfalar oturumu ve rolü denetler.'],
        ['Nasıl yapıldı', 'Sunucuda PHP ve MySQL, tarayıcıda saf JavaScript, HTML ve CSS. Hazır çatı kullanılmadı.', 'Kullanıcı, kategori, etkinlik, bilet ve satın alma tabloları yabancı anahtarlarla bağlı.', 'Grafikler Chart.js ile, hava durumu OpenWeatherMap API ile gelir.', 'Tasarım telefona uyum sağlar.']
      ]
    }
  },
  cinegalaxy: {
    title: { en: 'CineGalaxy Cinema System', tr: 'CineGalaxy Sinema Otomasyonu' }, folder: 'images/cinegalaxy', count: 9, size: [1600, 783],
    intro: {
      en: 'A cinema system that covers everything from picking a film to the sales report. I made it for the Database Management Systems course.',
      tr: 'Film seçmekten satış raporuna kadar bir sinemanın işlerini yürüten sistem. Veritabanı Yönetim Sistemleri dersi için yaptım.'
    },
    more: {
      en: [
        ['Buying a ticket', 'Films now showing and coming soon are on the home page.', 'Pick the film, the city and cinema, then the day and session.', 'Choose full or student tickets and add snacks from the buffet.', 'Pick seats on the hall plan, where taken, free and double seats have their own colors.', 'Bought tickets are listed with hall, session and seat numbers.'],
        ['Admin panel', 'Manages films, sessions, cinemas, cities and users.', 'Shows totals and the most watched films.'],
        ['For the cinema owner', 'A separate panel with ticket and buffet income.', 'Charts for best-selling films, daily sales, occupancy by city and sales by cinema.', 'Reports list the best-selling snacks and the busiest cinemas.'],
        ['The database', 'Films, halls, sessions, tickets and users are modeled from ER diagrams, with one-to-many and many-to-many relations.', 'The schema is normalized to keep data from repeating.', 'Transactions and concurrency control stop the same seat being sold twice.', 'Joins and grouping calculate revenue and seat occupancy.'],
        ['How it is built', 'SQL and PHP on the server, JavaScript, HTML and CSS in the browser.']
      ],
      tr: [
        ['Bilet alma', 'Vizyondaki ve yakında gelecek filmler ana sayfadadır.', 'Film, şehir ve sinema, sonra gün ve seans seçilir.', 'Tam ya da öğrenci bileti alınır, büfeden ürün eklenir.', 'Koltuk salon planından seçilir. Dolu, boş ve ikili koltukların renkleri ayrıdır.', 'Alınan biletler salon, seans ve koltuk numaralarıyla listelenir.'],
        ['Yönetim paneli', 'Film, seans, sinema, şehir ve kullanıcılar yönetilir.', 'Toplamlar ve en çok izlenen filmler görünür.'],
        ['Firma sahibi için', 'Bilet ve büfe gelirini gösteren ayrı bir panel.', 'En çok satan filmler, günlük satış, şehre göre doluluk ve sinema bazlı satış grafikleri.', 'Raporlarda en çok satan büfe ürünleri ve en yoğun sinemalar listelenir.'],
        ['Veritabanı', 'Film, salon, seans, bilet ve kullanıcılar ER diyagramlarından, bire çok ve çoka çok ilişkilerle modellendi.', 'Şema, veri tekrarını önlemek için normalize edildi.', 'Transaction ve eşzamanlılık kontrolü aynı koltuğun iki kez satılmasını önler.', 'Join ve gruplama sorguları geliri ve salon doluluğunu hesaplar.'],
        ['Nasıl yapıldı', 'Sunucuda SQL ve PHP, tarayıcıda JavaScript, HTML ve CSS.']
      ]
    }
  },
  certificate: {
    title: { en: 'Youthpass certificate', tr: 'Youthpass sertifikası' }, folder: 'images/certificate', count: 2, size: [1140, 1600],
    points: {
      en: ['Host: H2O - Associação de Jovens de Arrouquelas, Portugal.', '1 July to 30 August 2025, issued 7 September 2025.', 'Verification ID: CXSG-CY7G-9D4L-9T7U'],
      tr: ['Ev sahibi: H2O - Associação de Jovens de Arrouquelas, Portekiz.', '1 Temmuz - 30 Ağustos 2025, veriliş tarihi 7 Eylül 2025.', 'Doğrulama kodu: CXSG-CY7G-9D4L-9T7U']
    }
  }
};
