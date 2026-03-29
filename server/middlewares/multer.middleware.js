import multer from "multer";
import fs from "fs";

const uploadDir = "uploads";

// create uploads folder if not exists
if (!fs.existsSync(uploadDir)) {
fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({

destination: function (req, file, cb) {
cb(null, uploadDir);
},

filename: function (req, file, cb) {
const uniqueName = Date.now() + "-" + file.originalname;
cb(null, uniqueName);
}

});

const upload = multer({
storage: storage
});

export default upload;