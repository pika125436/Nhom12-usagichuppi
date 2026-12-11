require('dotenv').config();
const mongoose = require('mongoose');
const Flower = require('./models/Flower');

const watchesData = [
  {
    name: 'Đồng hồ nam dây kim loại chính hãng Casio MTP-V001D-7BUDF',
    price: 851000,
    category: 'Đồng Hồ Nam',
    stock: 15,
    keywords: ['casio', 'mtp-v001d', 'kim loại', 'dây kim loại', 'nam', 'chính hãng', 'men'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Đồng hồ nam thiết kế năng động, dễ quan sát giờ trong nhiều điều kiện ánh sáng và phù hợp sử dụng hằng ngày.',
    imageUrl: 'dong-ho-nam1.jpg',
    gallery: ['dong-ho-nam2.jpg', 'dong-ho-nam3.jpg'],
  },
  {
    name: 'Đồng hồ nam dây da Casio chính hãng Anh Khuê MTP-V001L-1BUDF',
    price: 747960,
    category: 'Đồng Hồ Nam',
    stock: 15,
    keywords: ['casio', 'anh khuê', 'mtp-v001l', 'dây da', 'nam', 'chính hãng', 'men'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Đồng hồ nam thiết kế năng động, dễ quan sát giờ trong nhiều điều kiện ánh sáng và phù hợp sử dụng hằng ngày.',
    imageUrl: 'dong-ho-nam4.jpg',
    gallery: ['dong-ho-nam5.jpg', 'dong-ho-nam6.jpg'],
  },
  {
    name: 'Đồng Hồ Vuông Đeo Tay Thể Thao Chống Thấm Nước Màu Macaron Phong Cách Hàn Quốc Cho Nam Và Nữ',
    price: 26000,
    category: 'Đồng Hồ Nữ',
    stock: 12,
    keywords: ['vuông', 'macaron', 'hàn quốc', 'thể thao', 'chống thấm nước', 'nữ', 'women'],
    note: 'Kiểu dáng gọn đẹp, dễ phối đồ',
    description:
      'Đồng hồ nữ kiểu dáng tinh tế, nhẹ nhàng, dễ phối với trang phục đi học, đi làm hoặc làm quà tặng.',
    imageUrl: 'dong-ho-nu1.jpg',
    gallery: ['dong-ho-nu2.jpg', 'dong-ho-nu3.jpg'],
  },
  {
    name: '【CRD】Đồng hồ nam dây đeo lưới thạch anh quy mô đầy màu sắc Đồng hồ đeo tay thông thường dành cho doanh nhân Đồng hồ đeo tay thời trang Analog',
    price: 350000,
    category: 'Bộ Đồng Hồ & Đồng Hồ Cặp',
    stock: 8,
    keywords: ['crd', 'dây lưới', 'thạch anh', 'analog', 'doanh nhân', 'cặp', 'đôi', 'couple', 'bộ'],
    note: 'Set 2 chiếc đồng bộ kiểu dáng',
    description:
      'Bộ đồng hồ cặp thiết kế hài hòa về phong cách, thích hợp làm quà kỷ niệm hoặc quà tặng đặc biệt.',
    imageUrl: 'dhc1.jpg',
    gallery: ['dhc2.jpg', 'dhc3.jpg'],
  },
  {
    name: '(4G/Video Call) Đồng Hồ Thông Minh Trẻ Em MT-TECH Y36 Bản 2024 Nghe Gọi, Định Vị. Lắp Sim Nghe Gọi, Chụp Ảnh',
    price: 615000,
    category: 'Đồng Hồ Trẻ Em',
    stock: 20,
    keywords: ['trẻ em', 'bé', 'kid', 'thông minh', 'smartwatch', 'mt-tech', 'y36', '4g', 'video call', 'định vị', 'lắp sim'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    description:
      'Mẫu đồng hồ thông minh trẻ em hỗ trợ nghe gọi, định vị, lắp sim và chụp ảnh tiện dụng.',
    imageUrl: 'kid1.jpg',
    gallery: ['kid2.jpg', 'kid3.jpg'],
  },
  {
    name: 'Dây Da Đồng Hồ Size 18mm 20mm 22mm Da Bò thật [Tặng Hộp Gỗ + Phụ Kiện]',
    price: 140000,
    category: 'Phụ Kiện Đồng Hồ',
    stock: 20,
    keywords: ['dây da', 'da bò', '18mm', '20mm', '22mm', 'hộp gỗ', 'phụ kiện', 'thay dây'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    description:
      'Dây da bò thật thay thế cho đồng hồ nhiều kích cỡ kèm hộp gỗ và dụng cụ hỗ trợ.',
    imageUrl: 'pk1.jpg',
    gallery: ['pk2.jpg', 'pk3.jpg'],
  },
  {
    name: 'Quà Tặng Handmade Bướm Bỏ Túi Đồng Hồ Trường Di Động Bướm Bỏ Túi Đồng Hồ Mùa Học Quà Tặng Mới Gu Mei',
    price: 256655,
    category: 'Khác',
    stock: 20,
    keywords: ['bỏ túi', 'quả quýt', 'handmade', 'bướm', 'quà tặng', 'gu mei', 'khác'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    description:
      'Đồng hồ bỏ túi thiết kế họa tiết bướm độc đáo, thích hợp làm quà tặng lưu niệm.',
    imageUrl: 'khac1.jpg',
    gallery: ['khac2.jpg', 'khac3.jpg'],
  },
  {
    name: 'Đồng hồ mặt số nhỏ tối giản Dây da thật Thi học Quà tặng trắng Đen Hồng dành cho nữ',
    price: 64559,
    category: 'Đồng Hồ Nữ',
    stock: 15,
    keywords: ['nữ', 'mặt nhỏ', 'tối giản', 'dây da', 'trắng', 'đen', 'hồng', 'women', 'lady'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Đồng hồ nữ mặt nhỏ phong cách tối giản, dây da mềm nhẹ, dễ phối trang phục đi học và đi làm.',
    imageUrl: 'nu4.jpg',
    gallery: ['nu5.jpg', 'nu6.jpg'],
  },
  {
    name: 'Đồng hồ thể thao LED thời trang Đồng hồ kỹ thuật số vuông Cặp đôi sinh viên Đồng hồ silicon Dây đeo WH0360-80',
    price: 57200,
    category: 'Bộ Đồng Hồ & Đồng Hồ Cặp',
    stock: 15,
    keywords: ['cặp', 'đôi', 'cặp đôi', 'sinh viên', 'led', 'kỹ thuật số', 'silicon', 'wh0360', 'thể thao'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Đồng hồ điện tử LED mặt vuông dây silicon trẻ trung, phù hợp cho học sinh, sinh viên và các cặp đôi.',
    imageUrl: 'cap4.jpg',
    gallery: ['cap5.jpg', 'cap6.jpg'],
  },
  {
    name: 'Đồng hồ điện tử thể thao NTR-D22 dành cho trẻ em Đồng hồ đeo tay kỹ thuật số nam và nữ',
    price: 81400,
    category: 'Đồng Hồ Trẻ Em',
    stock: 15,
    keywords: ['trẻ em', 'bé', 'kid', 'điện tử', 'thể thao', 'ntr-d22', 'kỹ thuật số'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Đồng hồ điện tử thể thao bền nhẹ, dễ xem giờ, phù hợp cho trẻ em năng động.',
    imageUrl: 'kid4.jpg',
    gallery: ['kid5.jpg', 'kid6.jpg'],
  },
  {
    name: 'Dây Đeo Silicon Thay Thế Cho Đồng Hồ Thông Minh Xiaomi Mi Band 5 Miband 5 6',
    price: 34100,
    category: 'Phụ Kiện Đồng Hồ',
    stock: 15,
    keywords: ['dây đeo', 'silicon', 'xiaomi', 'mi band 5', 'mi band 6', 'miband', 'phụ kiện', 'thay thế'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Dây đeo silicon thay thế ôm tay, thoáng khí, tương thích với Xiaomi Mi Band 5 và Mi Band 6.',
    imageUrl: 'pk4.jpg',
    gallery: ['pk5.jpg', 'pk6.jpg'],
  },
  {
    name: 'Vỏ đồng hồ e-ink 2 màn hình in 3D cao cấp (không kèm pin, mạch)',
    price: 45000,
    category: 'Khác',
    stock: 15,
    keywords: ['vỏ đồng hồ', 'e-ink', '2 màn hình', 'in 3d', 'linh kiện', 'khác'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    description:
      'Vỏ đồng hồ e-ink 2 màn hình chế tác in 3D sắc nét dành cho người thích lắp ráp và tùy biến.',
    imageUrl: 'khac4.jpg',
    gallery: ['khac5.jpg', 'khac6.jpg'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const item of watchesData) {
      await Flower.updateOne(
        { name: item.name },
        {
          $set: {
            name: item.name,
            price: Number(item.price),
            category: item.category || '',
            stock: Number(item.stock ?? 0),
            keywords: Array.isArray(item.keywords) ? item.keywords : [],
            note: item.note || '',
            description: item.description || '',
            imageUrl: item.imageUrl || '',
            gallery: Array.isArray(item.gallery) ? item.gallery : [],
          },
        },
        { upsert: true }
      );
    }

    console.log(`Đã đẩy/cập nhật ${watchesData.length} đồng hồ lên collection flowers.`);
  } catch (err) {
    console.error('Lỗi seed dữ liệu:', err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();