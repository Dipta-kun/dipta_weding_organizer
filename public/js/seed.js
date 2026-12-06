import { Store } from './store.js';

const IMG = 'https://images.unsplash.com/';

const SEED_VERSION = 5; // bump this to force re-seed

export function seedData() {
  if (Store.get('seedVersion') === SEED_VERSION) return;

  // If data already exists (synced from Supabase or previously loaded), preserve it!
  const existing = Store.getAll('services');
  if (existing && existing.length > 0) {
    Store.set('seedVersion', SEED_VERSION);
    return;
  }

  // Clear old data for re-seed
  ['services','packages','portfolio','testimonials','inquiries','chats','admin','company','seeded','seedVersion'].forEach(k => Store.clear(k));

  // Services
  Store.set('services', [
    { id: 's1', title: 'Wedding Planning', icon: 'clipboard-list', image: IMG+'photo-1519741497674-611481863552?w=800&h=600&fit=crop', description: 'Perencanaan pernikahan lengkap dari konsep hingga eksekusi. Tim kami memastikan setiap detail sempurna untuk hari istimewa Anda.', shortDesc: 'Perencanaan pernikahan dari A-Z', createdAt: '2024-01-01' },
    { id: 's2', title: 'Decoration & Styling', icon: 'palette', image: IMG+'photo-1478146059778-26028b07395a?w=800&h=600&fit=crop', description: 'Dekorasi dan styling venue sesuai tema impian Anda. Dari rustic hingga glamour, kami ciptakan suasana tak terlupakan.', shortDesc: 'Dekorasi venue impian Anda', createdAt: '2024-01-01' },
    { id: 's3', title: 'Photography & Video', icon: 'camera', image: IMG+'photo-1606216794074-735e91aa2c92?w=800&h=600&fit=crop', description: 'Dokumentasi profesional untuk mengabadikan setiap momen berharga. Foto dan video sinematik berkualitas tinggi.', shortDesc: 'Dokumentasi foto & video sinematik', createdAt: '2024-01-01' },
    { id: 's4', title: 'Catering & Culinary', icon: 'utensils-crossed', image: IMG+'photo-1555244162-803834f70033?w=800&h=600&fit=crop', description: 'Layanan katering premium dengan menu yang dapat disesuaikan. Dari hidangan lokal hingga internasional.', shortDesc: 'Katering premium & custom menu', createdAt: '2024-01-01' },
    { id: 's5', title: 'Entertainment & Music', icon: 'music', image: IMG+'photo-1470225620780-dba8ba36b745?w=800&h=600&fit=crop', description: 'Hiburan dan musik live untuk membuat pesta pernikahan semakin meriah. Band, DJ, dan MC profesional.', shortDesc: 'Live music, DJ & MC profesional', createdAt: '2024-01-01' },
    { id: 's6', title: 'Bridal & Makeup', icon: 'sparkles', image: IMG+'photo-1487412720507-e7ab37603c6f?w=800&h=600&fit=crop', description: 'Layanan bridal dan makeup profesional untuk penampilan terbaik di hari pernikahan Anda.', shortDesc: 'Makeup & bridal styling', createdAt: '2024-01-01' }
  ]);

  // Packages
  Store.set('packages', [
    { id: 'p1', name: 'Silver', price: 25000000, priceLabel: 'Rp 25.000.000', popular: false, features: ['Wedding Planning Basic','Dekorasi Standard','Dokumentasi Foto (500 foto)','Katering 100 pax','MC Profesional','Makeup Pengantin'], createdAt: '2024-01-01' },
    { id: 'p2', name: 'Gold', price: 50000000, priceLabel: 'Rp 50.000.000', popular: true, features: ['Wedding Planning Full','Dekorasi Premium','Dokumentasi Foto + Video','Katering 300 pax','Live Band + MC','Makeup Pengantin + Keluarga','Undangan Digital','Pre-wedding Photoshoot'], createdAt: '2024-01-01' },
    { id: 'p3', name: 'Platinum', price: 100000000, priceLabel: 'Rp 100.000.000', popular: false, features: ['Wedding Planning Exclusive','Dekorasi Luxury Custom','Dokumentasi Foto + Video Cinematic','Katering 500 pax + Fine Dining','Live Orchestra + MC','Full Bridal Package','Undangan Digital Premium','Pre-wedding + Engagement','Honeymoon Planning','Dedicated Coordinator'], createdAt: '2024-01-01' }
  ]);

  // Portfolio
  const cats = ['wedding','prewedding','engagement','reception'];
  const portfolioImages = [
    { title:'Andika & Sari', cat:'wedding', img:'photo-1519741497674-611481863552' },
    { title:'Budi & Citra', cat:'prewedding', img:'photo-1529636798458-92182e662485' },
    { title:'Dimas & Eka', cat:'engagement', img:'photo-1522673607200-164d1b3ce551' },
    { title:'Fajar & Gita', cat:'reception', img:'photo-1464366400600-7168b8af9bc3' },
    { title:'Hadi & Indah', cat:'wedding', img:'photo-1511285560929-80b456fea0bc' },
    { title:'Joko & Kartika', cat:'prewedding', img:'photo-1544078751-58fee2d8a03b' },
    { title:'Liam & Maya', cat:'wedding', img:'photo-1507003211169-0a1dd7228f2d' },
    { title:'Nanda & Olivia', cat:'engagement', img:'photo-1583939003579-730e3918a45a' },
    { title:'Putra & Rina', cat:'reception', img:'photo-1519225421980-715cb0215aed' },
    { title:'Surya & Tina', cat:'wedding', img:'photo-1550005809-91ad75fb315f' },
    { title:'Umar & Vina', cat:'prewedding', img:'photo-1460978812857-470ed1c77af0' },
    { title:'Wahyu & Xena', cat:'reception', img:'photo-1478146059778-26028b07395a' }
  ];
  Store.set('portfolio', portfolioImages.map((p,i) => ({
    id: 'pf'+(i+1), title: p.title, category: p.cat,
    image: IMG+p.img+'?w=800&h=600&fit=crop',
    images: [IMG+p.img+'?w=1200&h=800&fit=crop'],
    description: `Pernikahan ${p.title} - momen indah yang tak terlupakan.`,
    date: '2024-0'+(i%9+1)+'-15', createdAt: '2024-01-01'
  })));

  // Testimonials
  Store.set('testimonials', [
    { id:'t1', name:'Andika & Sari', avatar:'AS', rating:5, text:'Dipta membuat hari pernikahan kami menjadi sempurna! Setiap detail diperhatikan dengan sangat baik. Terima kasih Dipta!', package:'Gold', status:'approved', date:'2024-06-15', createdAt:'2024-06-20' },
    { id:'t2', name:'Budi & Citra', avatar:'BC', rating:5, text:'Pelayanan luar biasa dari awal hingga akhir. Tim Dipta sangat profesional dan ramah. Highly recommended!', package:'Platinum', status:'approved', date:'2024-05-20', createdAt:'2024-05-25' },
    { id:'t3', name:'Dimas & Eka', avatar:'DE', rating:4, text:'Dekorasi dan setup venue sangat cantik, melebihi ekspektasi kami. Foto-foto hasilnya juga memukau!', package:'Gold', status:'approved', date:'2024-04-10', createdAt:'2024-04-15' },
    { id:'t4', name:'Fajar & Gita', avatar:'FG', rating:5, text:'Semua tamu memuji dekorasi dan suasana pernikahan kami. Dipta memang yang terbaik di bidangnya.', package:'Silver', status:'approved', date:'2024-03-25', createdAt:'2024-03-30' },
    { id:'t5', name:'Hadi & Indah', avatar:'HI', rating:4, text:'Koordinasi acara berjalan sangat lancar. MC dan band live-nya juga keren banget. Terima kasih Dipta!', package:'Gold', status:'approved', date:'2024-02-14', createdAt:'2024-02-20' },
    { id:'t6', name:'Joko & Kartika', avatar:'JK', rating:5, text:'Paket Platinum benar-benar worth it! Dari pre-wedding sampai resepsi, semuanya top notch. Best decision ever!', package:'Platinum', status:'approved', date:'2024-01-20', createdAt:'2024-01-25' },
    { id:'t7', name:'Liam & Maya', avatar:'LM', rating:5, text:'Merencanakan pernikahan dengan Dipta terasa mudah dan menyenangkan. Mereka mengerti visi kami dengan sempurna.', package:'Gold', status:'approved', date:'2023-12-10', createdAt:'2023-12-15' },
    { id:'t8', name:'Nanda & Olivia', avatar:'NO', rating:4, text:'Makanannya enak banget dan pelayanan cateringnya sangat profesional. Semua tamu puas!', package:'Silver', status:'approved', date:'2023-11-05', createdAt:'2023-11-10' }
  ]);

  // Inquiries
  Store.set('inquiries', [
    { id:'inq1', name:'Rina Susanti', email:'rina@email.com', phone:'081234567890', weddingDate:'2025-08-15', package:'Gold', message:'Saya tertarik dengan paket Gold. Bisa minta detail lebih lanjut?', read:false, createdAt:'2024-07-01T10:30:00' },
    { id:'inq2', name:'Ahmad Hidayat', email:'ahmad@email.com', phone:'085678901234', weddingDate:'2025-06-20', package:'Platinum', message:'Apakah bisa custom dekorasi untuk paket Platinum?', read:true, createdAt:'2024-06-28T14:15:00' },
    { id:'inq3', name:'Dewi Lestari', email:'dewi@email.com', phone:'087890123456', weddingDate:'2025-10-01', package:'Silver', message:'Saya ingin booking paket Silver untuk bulan Oktober.', read:false, createdAt:'2024-07-05T09:00:00' }
  ]);

  // Chat sessions
  Store.set('chats', [
    { id:'ch1', userId:'u1', userName:'Rina Susanti', messages:[
      { sender:'user', text:'Halo, saya ingin tanya tentang paket Gold', time:'2024-07-01T10:35:00', read:true },
      { sender:'admin', text:'Halo Kak Rina! Terima kasih sudah menghubungi Dipta. Untuk paket Gold harganya Rp 50 juta. Ada yang ingin ditanyakan?', time:'2024-07-01T10:37:00', read:true },
      { sender:'user', text:'Apakah bisa tambah dokumentasi drone?', time:'2024-07-01T10:40:00', read:false }
    ], createdAt:'2024-07-01T10:35:00' }
  ]);

  // Admin
  Store.set('admin', { name:'Admin Dipta', email:'Afrieljr16@gmail.com', password:'admin123' });

  // Company info
  Store.set('company', {
    name: 'Dipta',
    tagline: 'Crafting Your Perfect Wedding Story',
    description: 'Dipta adalah wedding organizer profesional yang telah membantu ratusan pasangan mewujudkan pernikahan impian mereka sejak 2018.',
    phone: '082327374646',
    whatsapp: '6282327374646',
    email: 'Afrieljr16@gmail.com',
    instagram: 'Dipta_lynx',
    address: 'Jl. Kamal Raya No.18, RT.6/RW.3, Cengkareng Tim., Kecamatan Cengkareng, Kota Jakarta Barat, DKI Jakarta 11730',
    hours: 'Senin - Sabtu, 09:00 - 18:00 WIB',
    founded: '2018',
    vision: 'Menjadi wedding organizer terkemuka di Indonesia yang menghadirkan pengalaman pernikahan tak terlupakan bagi setiap pasangan.',
    mission: ['Memberikan layanan pernikahan berkualitas premium dengan sentuhan personal.','Mengutamakan kepuasan klien melalui komunikasi dan koordinasi yang excellent.','Berinovasi dalam desain dan konsep pernikahan sesuai tren terkini.','Membangun tim profesional yang passionate dan berdedikasi tinggi.'],
    team: [
      { name:'Diana Putri', role:'Founder & CEO', bio:'10+ tahun di industri wedding. Visioner di balik setiap konsep Dipta.', avatar:'DP' },
      { name:'Reza Mahendra', role:'Creative Director', bio:'Ahli dekorasi dengan sentuhan artistik. Setiap venue adalah kanvasnya.', avatar:'RM' },
      { name:'Sarah Amelia', role:'Lead Planner', bio:'Detail-oriented planner yang memastikan setiap momen berjalan sempurna.', avatar:'SA' },
      { name:'Kevin Wijaya', role:'Head of Photography', bio:'Fotografer award-winning yang pandai menangkap emosi autentik.', avatar:'KW' }
    ],
    whatsappTemplate: `Halo Kak 👋\nTerima kasih sudah menghubungi kami.\nBerikut format pemesanan Wedding Organizer agar kami bisa membantu lebih cepat 😊\n\n📌 Data Pemesanan WO\n\n1. Nama Lengkap :\n2. Tanggal Acara :\n3. Lokasi Acara :\n4. Konsep Pernikahan : (Indoor/Outdoor/Adat/Modern dll)\n5. Jumlah Tamu :\n6. Paket yang diminati :\n7. Budget Pernikahan :\n8. Kebutuhan tambahan :\n   - Dekorasi\n   - Makeup / MUA\n   - Catering\n   - Dokumentasi\n   - Entertainment\n   - MC\n   - Dll\n\nSetelah data dikirim, tim kami akan segera membantu konsultasi dan memberikan penawaran terbaik 💍✨\n\nTerima kasih 🙏🏻`
  });

  Store.set('seedVersion', SEED_VERSION);
}
