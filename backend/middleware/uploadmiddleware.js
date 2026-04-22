const multer = require('multer');
const fs = require('fs');
const path = require('path');

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        const dir = './uploads';
        if (!fs.existsSync(dir)) {

            fs.mkdirSync(dir);
        }

        cb(null, dir);
    },

    filename: (req, file, cb) => {

        cb(null, 'payment-' + Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {

    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } 
    
    else {
        cb(new Error('Not an image! Please upload an image.'), false);
    }
};

exports.upload = multer({ storage: storage, fileFilter: fileFilter });