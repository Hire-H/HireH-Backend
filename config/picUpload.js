import multer from "multer";

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/') //make sure the folder(uploads) exists else it won't store
    },
    filename: function(req, file, cb) {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }//the name of the file you are saving
});

export const picUpload = multer({storage, limits: {fileSize: 2 * 1024 * 1024}});//2megabyte