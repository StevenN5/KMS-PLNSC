const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ===================== SETUP UPLOAD DIR =====================

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Created upload directory:', uploadDir);
}

// ===================== ALLOWED TYPES =====================

const allowedMimeTypes = {
  // Documents
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
  'application/rtf': '.rtf',
  'text/rtf': '.rtf',

  // Spreadsheets
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'text/csv': '.csv',
  'application/csv': '.csv',

  // Presentations
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',

  // Images
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
  'image/webp': '.webp',
};

const allowedExtensions = [
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.rtf',
  '.xls',
  '.xlsx',
  '.csv',
  '.ppt',
  '.pptx',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.bmp',
  '.webp',
];

// ===================== MULTER STORAGE =====================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    try {
      const originalName = path.parse(file.originalname).name;

      const cleanName = originalName
        .replace(/[^a-zA-Z0-9\s_-]/g, '_')
        .replace(/\s+/g, '_');

      let fileExtension = path.extname(file.originalname).toLowerCase();

      if (!allowedMimeTypes[file.mimetype]) {
        return cb(new Error(`Jenis file ${file.mimetype} tidak diizinkan.`), false);
      }

      const expectedExtension = allowedMimeTypes[file.mimetype];

      if (fileExtension !== expectedExtension) {
        console.warn(
          `⚠️ File extension mismatch: ${fileExtension} vs ${expectedExtension}. Using ${expectedExtension}`,
        );
        fileExtension = expectedExtension;
      }

      if (!allowedExtensions.includes(fileExtension)) {
        return cb(new Error(`Ekstensi file ${fileExtension} tidak diizinkan.`), false);
      }

      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 10);

      const safeFilename = `plnsc_doc_${cleanName}_${timestamp}_${randomString}${fileExtension}`;

      console.log(`📄 File upload prepared: ${safeFilename} (original: ${file.originalname})`);

      cb(null, safeFilename);
    } catch (error) {
      cb(new Error(`Error processing filename: ${error.message}`), false);
    }
  },
});

// ===================== FILE FILTER =====================

const fileFilter = (req, file, cb) => {
  try {
    const fileExtension = path.extname(file.originalname).toLowerCase();

    console.log(`🔍 Validating file: ${file.originalname}`);
    console.log(`📋 MIME type: ${file.mimetype}, Extension: ${fileExtension}`);

    if (!allowedMimeTypes[file.mimetype]) {
      console.error(`❌ MIME type rejected: ${file.mimetype}`);
      return cb(
        new Error(
          'Jenis file ${file.mimetype} tidak didukung. Hanya file dokumen, spreadsheet, presentasi, dan gambar yang diperbolehkan.',
        ),
        false,
      );
    }

    if (!allowedExtensions.includes(fileExtension)) {
      console.error(`❌ File extension rejected: ${fileExtension}`);
      return cb(
        new Error(
          `Ekstensi file ${fileExtension} tidak didukung. Ekstensi yang diizinkan: ${allowedExtensions.join(
            ', ',
          )}`,
        ),
        false,
      );
    }

    const expectedExtension = allowedMimeTypes[file.mimetype];

    if (fileExtension !== expectedExtension) {
      console.warn(`⚠️ MIME type and extension mismatch: ${file.mimetype} vs ${fileExtension}`);
    }

    console.log(`✅ File validation passed: ${file.originalname}`);
    cb(null, true);
  } catch (error) {
    console.error('❌ File filter error:', error);
    cb(new Error(`Error validating file: ${error.message}`), false);
  }
};

// ===================== MULTER INSTANCE =====================

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 1,
  },
});

// ===================== ERROR HANDLER =====================

const handleMulterError = (error, req, res, next) => {
  if (!error) return next();

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File terlalu besar. Ukuran maksimal file adalah 50MB.',
      });
    }

    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Field file tidak sesuai atau terlalu banyak file yang diupload.',
      });
    }

    return res.status(400).json({
      success: false,
      message: `Upload error: ${error.message}`,
    });
  }

  return res.status(400).json({
    success: false,
    message: error.message || 'Upload error',
  });
};

// ===================== HELPERS =====================

// Untuk route upload single file: field name = 'document'
const uploadSingle = (fieldName = 'document') => [upload.single(fieldName), handleMulterError];

// Utility: hapus file fisik berdasarkan filename di DB
const deleteFile = (filename) => {
  try {
    if (!filename) return false;
    const filePath = path.join(uploadDir, filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️ File deleted: ${filename}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

module.exports = {
  upload,
  uploadSingle,
  handleMulterError,
  deleteFile,
  allowedMimeTypes,
  allowedExtensions,
};