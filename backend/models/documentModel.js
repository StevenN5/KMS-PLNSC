const mongoose = require('mongoose');

const documentSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Judul dokumen harus diisi'],
      trim: true,
      maxlength: [200, 'Judul tidak boleh lebih dari 200 karakter'],
    },

    description: {
      type: String,
      required: [true, 'Deskripsi dokumen harus diisi'],
      trim: true,
      maxlength: [1000, 'Deskripsi tidak boleh lebih dari 1000 karakter'],
    },

    filename: {
      type: String,
      required: [true, 'Nama file harus ada'],
    },

    originalFilename: {
      type: String,
      required: [true, 'Nama file asli harus ada'],
    },

    filePath: {
      type: String,
      required: [true, 'Path file harus ada'],
    },

    fileType: {
      type: String,
      required: [true, 'Tipe file harus diidentifikasi'],
    },

    fileSize: {
      type: Number,
      required: [true, 'Ukuran file harus ada'],
    },

    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Kategori harus dipilih'],
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    // --- STATISTICS & STATUS ---
    downloadCount: {
      type: Number,
      default: 0,
    },

    viewCount: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // ⭐️⭐️⭐️ NEW FEATURE — Can User Download File?
    canDownload: {
      type: Boolean,
      default: true, // DEFAULT boleh download
    },
    // ⭐️⭐️⭐️ END NEW FEATURE

    // --- AI / TEXT PROCESSING (opsional) ---
    textContent: {
      type: String,
      default: '',
    },

    embedding: {
      type: [Number],
    },

    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },

    lastProcessedAt: {
      type: Date,
    },

    wordCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

/**
 * Indexes untuk performa query
 */
documentSchema.index({ uploader: 1, createdAt: -1 });
documentSchema.index({ category: 1 });
documentSchema.index({ tags: 1 });
documentSchema.index({ isActive: 1 });
documentSchema.index({ processingStatus: 1 });
documentSchema.index({ createdAt: -1 });
documentSchema.index({ title: 'text', description: 'text', textContent: 'text' });

/**
 * Virtual: format ukuran file (B / KB / MB)
 */
documentSchema.virtual('formattedFileSize').get(function formattedFileSize() {
  if (this.fileSize === undefined || this.fileSize === null) return 'Unknown';

  if (this.fileSize < 1024) {
    return `${this.fileSize} B`;
  }

  if (this.fileSize < 1024 * 1024) {
    return `${(this.fileSize / 1024).toFixed(2)} KB`;
  }

  return `${(this.fileSize / (1024 * 1024)).toFixed(2)} MB`;
});

/**
 * Virtual: teks status processing
 */
documentSchema.virtual('statusText').get(function statusText() {
  const statusMap = {
    pending: 'Menunggu',
    processing: 'Sedang Diproses',
    completed: 'Selesai',
    failed: 'Gagal',
  };

  return statusMap[this.processingStatus] || 'Tidak Diketahui';
});

/**
 * Virtual: ekstensi file
 */
documentSchema.virtual('fileExtension').get(function fileExtension() {
  if (!this.originalFilename) return '';
  const parts = this.originalFilename.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
});

/**
 * Method: increment view
 */
documentSchema.methods.incrementViewCount = function incrementViewCount() {
  this.viewCount += 1;
  return this.save();
};

/**
 * Method: increment download
 */
documentSchema.methods.incrementDownloadCount = function incrementDownloadCount() {
  this.downloadCount += 1;
  return this.save();
};

/**
 * Method: processing status
 */
documentSchema.methods.updateProcessingStatus = function updateProcessingStatus(
  status,
  textContent = null,
  embedding = null,
) {
  this.processingStatus = status;
  this.lastProcessedAt = new Date();

  if (typeof textContent === 'string') {
    this.textContent = textContent;
    this.wordCount = textContent.split(/\s+/).filter(Boolean).length;
  }

  if (Array.isArray(embedding)) {
    this.embedding = embedding;
  }

  return this.save();
};

/**
 * Statics
 */
documentSchema.statics.findActive = function findActive() {
  return this.find({ isActive: true });
};

documentSchema.statics.findByCategory = function findByCategory(categoryId) {
  return this.find({ category: categoryId, isActive: true });
};

documentSchema.statics.findProcessedDocuments = function findProcessedDocuments() {
  return this.find({
    processingStatus: 'completed',
    isActive: true,
    textContent: { $ne: '', $exists: true },
  });
};

documentSchema.pre('save', function preSave(next) {
  if (this.title) this.title = this.title.trim();
  if (this.description) this.description = this.description.trim();
  next();
});

const Document = mongoose.model('Document', documentSchema);
module.exports = Document;
