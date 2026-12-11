const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Thư viện xử lý file hệ thống
const crypto = require('crypto');
const User = require('./models/User');
const Review = require('./models/Review');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. TỰ ĐỘNG TẠO THƯ MỤC UPLOADS NẾU CHƯA CÓ
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
console.log("👉 THƯ MỤC LƯU ẢNH THỰC TẾ LÀ:", uploadDir);

// 2. CẤU HÌNH NƠI LƯU ẢNH
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const extension = file.mimetype === 'image/png' ? 'png' : 'jpg';
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}.${extension}`;
    cb(null, uniqueName);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype?.startsWith('image/')) {
      cb(new Error('Chỉ được gửi file ảnh'));
      return;
    }
    cb(null, true);
  }
});

// 3. CHO PHÉP TRUY CẬP ẢNH QUA TRÌNH DUYỆT WEB
app.use('/uploads', express.static(uploadDir));

// Xóa file cũ an toàn trong thư mục uploads (không làm sập request nếu đang bị khóa hoặc rỗng)
const safeUnlinkUpload = async (fileUrlOrPath) => {
  if (!fileUrlOrPath) return;

  try {
    const cleanStr = String(fileUrlOrPath).trim();
    if (!cleanStr) return;

    const withoutQuery = cleanStr.split('?')[0];
    const fileName = path.basename(withoutQuery);
    if (!fileName || fileName === '.' || fileName === '..') return;

    const targetPath = path.resolve(uploadDir, fileName);
    const resolvedUploadDir = path.resolve(uploadDir);

    if (!targetPath.startsWith(resolvedUploadDir + path.sep)) return;
    if (!fs.existsSync(targetPath)) return;

    await fs.promises.unlink(targetPath);
  } catch (err) {
    console.warn('Bỏ qua lỗi xóa file cũ:', err.message);
  }
};

// Kết nối MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Đã kết nối database flower_shop_24NT01053 trên Atlas!'))
  .catch(err => console.log('Lỗi kết nối:', err));

const FlowerSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  category: String,
  imageUrl: String
});

const Flower = mongoose.model('Flower', FlowerSchema, 'flowers');

// Middleware xác thực người dùng
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role || 'customer',
  avatarUrl: user.avatarUrl || '',
  createdAt: user.createdAt,
});

const getBearerToken = (req) => {
  const authorization = req.headers.authorization || '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
};

const requireUser = async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Bạn cần đăng nhập.' });

  const user = await User.findOne({ tokenHash: hashToken(token) });
  if (!user) return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ.' });
  req.authUser = user;
  next();
};

const hashAuthToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const requireUserBeforeFlowers = async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Bạn cần đăng nhập.' });

  const user = await User.findOne({ tokenHash: hashAuthToken(token) });
  if (!user) return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ.' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Chỉ tài khoản quản trị viên mới được quản lý hoa.' });
  req.authUser = user;
  next();
};

// API LẤY DANH SÁCH HOA
app.get('/api/watches', async (req, res) => {
  try {
    const flowers = await Flower.find();
    res.json(flowers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API THÊM HOA MỚI (Có nhận file ảnh)
app.post('/api/watches', requireUserBeforeFlowers, upload.single('image'), async (req, res) => {
  try {
    const { name, price, stock, category } = req.body;

    let finalImageUrl = '';
    if (req.file) {
      finalImageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const newFlower = new Flower({
      name,
      price,
      stock,
      category,
      imageUrl: finalImageUrl
    });

    const savedFlower = await newFlower.save();
    res.status(201).json({
      message: 'Thêm hoa thành công!',
      data: savedFlower
    });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi khi thêm hoa: ' + error.message });
  }
});

// API ĐÁNH GIÁ & BÌNH LUẬN THEO TỪNG LOẠI HOA
app.get('/api/reviews/flower/:flowerId', async (req, res) => {
  try {
    const reviews = await Review.find({ flowerId: req.params.flowerId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    console.error('❌ GET /api/reviews/flower lỗi:', error);
    res.status(500).json({ message: 'Lỗi khi lấy đánh giá: ' + error.message });
  }
});

app.post('/api/reviews', requireUser, async (req, res) => {
  try {
    console.log('📩 POST /api/reviews từ user:', String(req.authUser._id), req.body);
    const { flowerId, rating, comment } = req.body;
    const cleanComment = String(comment || '').trim();
    const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (!flowerId || !cleanComment) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ sản phẩm và nội dung đánh giá.' });
    }

    const created = await Review.create({
      flowerId,
      userId: String(req.authUser._id),
      userName: req.authUser.name || 'Khách hàng',
      rating: numericRating,
      comment: cleanComment,
    });

    console.log('✅ Đã lưu review mới vào MongoDB:', created._id);
    res.status(201).json(created);
  } catch (error) {
    console.error('❌ POST /api/reviews lỗi:', error);
    res.status(400).json({ message: 'Lỗi khi gửi đánh giá: ' + error.message });
  }
});

app.patch('/api/reviews/:id', requireUser, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Không tìm thấy đánh giá.' });
    }

    if (String(review.userId) !== String(req.authUser._id)) {
      return res.status(403).json({ message: 'Bạn chỉ có thể sửa bình luận của chính mình.' });
    }

    if (req.body.rating !== undefined) {
      review.rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
    }
    if (req.body.comment !== undefined) {
      const cleanComment = String(req.body.comment).trim();
      if (!cleanComment) {
        return res.status(400).json({ message: 'Nội dung bình luận không được để trống.' });
      }
      review.comment = cleanComment;
    }

    await review.save();
    console.log('✏️ Đã cập nhật review:', review._id);
    res.json(review);
  } catch (error) {
    console.error('❌ PATCH /api/reviews lỗi:', error);
    res.status(400).json({ message: 'Lỗi khi cập nhật đánh giá: ' + error.message });
  }
});

app.delete('/api/reviews/:id', requireUser, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Không tìm thấy đánh giá.' });
    }

    if (String(review.userId) !== String(req.authUser._id)) {
      return res.status(403).json({ message: 'Bạn chỉ có thể xóa bình luận của chính mình.' });
    }

    await review.deleteOne();
    console.log('🗑️ Đã xóa review:', req.params.id);
    res.json({ message: 'Đã xóa đánh giá.' });
  } catch (error) {
    console.error('❌ DELETE /api/reviews lỗi:', error);
    res.status(400).json({ message: 'Lỗi khi xóa đánh giá: ' + error.message });
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError || error.message?.toLowerCase().includes('image') || error.code === 'ENOENT') {
    console.error('Lỗi upload:', error);
    return res.status(400).json({ message: 'Không thể lưu ảnh: ' + error.message });
  }
  next(error);
});

// API TÀI KHOẢN NGƯỜI DÙNG
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập họ tên, email và mật khẩu.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email này đã được đăng ký.' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
    });

    const token = crypto.randomBytes(32).toString('hex');
    user.tokenHash = hashToken(token);

    const adminEmails = String(process.env.ADMIN_EMAILS || 'nghia@gmail.com')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    user.role = adminEmails.includes(user.email) ? 'admin' : 'customer';

    await user.save();

    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    res.status(400).json({ message: 'Không thể đăng ký: ' + error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.tokenHash = hashToken(token);

    const adminEmails = String(process.env.ADMIN_EMAILS || 'nghia@gmail.com')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const expectedRole = adminEmails.includes(email) ? 'admin' : 'customer';
    if (user.role !== expectedRole) {
      user.role = expectedRole;
    }

    await user.save();

    res.json({ token, user: publicUser(user) });
  } catch (error) {
    res.status(400).json({ message: 'Không thể đăng nhập: ' + error.message });
  }
});

app.get('/api/auth/me', requireUser, (req, res) => {
  res.json({ user: publicUser(req.authUser) });
});

app.patch('/api/auth/me', requireUser, async (req, res) => {
  try {
    if (typeof req.body.name === 'string') req.authUser.name = req.body.name.trim();
    if (typeof req.body.phone === 'string') req.authUser.phone = req.body.phone.trim();

    if (!req.authUser.name) {
      return res.status(400).json({ message: 'Họ tên không được để trống.' });
    }

    await req.authUser.save();
    res.json({ user: publicUser(req.authUser) });
  } catch (error) {
    res.status(400).json({ message: 'Không thể cập nhật tài khoản: ' + error.message });
  }
});

app.post('/api/auth/logout', requireUser, async (req, res) => {
  req.authUser.tokenHash = null;
  await req.authUser.save();
  res.json({ message: 'Đã đăng xuất.' });
});

// API SỬA HOA (Có bảo vệ đăng nhập)
app.patch('/api/watches/:id', requireUserBeforeFlowers, upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category } = req.body;

  try {
    const flower = await Flower.findById(id);
    if (!flower) {
      return res.status(404).json({ message: 'Không tìm thấy hoa.' });
    }

    if (name !== undefined) flower.name = name;
    if (price !== undefined) flower.price = price;
    if (stock !== undefined) flower.stock = stock;
    if (category !== undefined) flower.category = category;

    if (req.file) {
      await safeUnlinkUpload(flower.imageUrl);
      flower.imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    await flower.save();
    res.json({ message: 'Cập nhật hoa thành công!', data: flower });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi khi cập nhật hoa: ' + error.message });
  }
});

// API XÓA HOA (Có bảo vệ đăng nhập)
app.delete('/api/watches/:id', requireUserBeforeFlowers, async (req, res) => {
  const { id } = req.params;

  try {
    const flower = await Flower.findById(id);
    if (!flower) {
      return res.status(404).json({ message: 'Không tìm thấy hoa.' });
    }

    await safeUnlinkUpload(flower.imageUrl);
    await Flower.findByIdAndDelete(id);
    res.json({ message: 'Xóa hoa thành công!' });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi khi xóa hoa: ' + error.message });
  }
});

// API CẬP NHẬT ẢNH ĐẠI DIỆN CHO TÀI KHOẢN ĐÃ ĐĂNG NHẬP
app.patch('/api/auth/me/avatar', requireUser, upload.single('avatar'), async (req, res) => {
  try {
    if (req.file) {
      await safeUnlinkUpload(req.authUser.avatarUrl);
      req.authUser.avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    await req.authUser.save();
    res.json({ message: 'Cập nhật ảnh đại diện thành công!', user: publicUser(req.authUser) });
  } catch (error) {
    res.status(400).json({ message: 'Lỗi khi cập nhật ảnh đại diện: ' + error.message });
  }
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Server API đang chạy tại cổng 3000...');
});

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `pbkdf2:100000:${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  const parts = String(storedHash).split(':');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;

  const iterations = Number(parts[1]);
  const expected = Buffer.from(parts[3], 'hex');
  const actual = crypto.pbkdf2Sync(password, parts[2], iterations, expected.length, 'sha512');
  return crypto.timingSafeEqual(expected, actual);
};