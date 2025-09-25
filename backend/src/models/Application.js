const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        submittedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

applicationSchema.index({
    fullName: 'text',
    phone: 'text',
    description: 'text',
});

module.exports = mongoose.model('Application', applicationSchema);
