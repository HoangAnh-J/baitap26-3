var express = require("express");
var router = express.Router();
let path = require("path");
let excelJs = require("exceljs");
let crypto = require("crypto");

let userModel = require("../schemas/users");
let roleModel = require("../schemas/roles");
let userController = require("../controllers/users");

let { uploadExcel } = require('../utils/uploadHandler');
let { sendUserPassword } = require('../utils/mailHandler');

function generateRandomPassword() {
  let pwd = crypto.randomBytes(32)
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '');
  return pwd.slice(0, 16);
}

// ✅ API IMPORT CHUẨN
router.post('/import', uploadExcel.single('file'), async function (req, res) {
  try {
    if (!req.file) {
      return res.status(400).send({ message: 'Cần upload file Excel' });
    }

    let workbook = new excelJs.Workbook();
    let filePath = path.join(__dirname, '../uploads', req.file.filename);
    await workbook.xlsx.readFile(filePath);
    let worksheet = workbook.worksheets[0];

    let roleUser = await roleModel.findOne({ name: /user/i, isDeleted: false });
    if (!roleUser) {
      return res.status(400).send({ message: 'Role user không tồn tại' });
    }

    let results = [];

    for (let index = 2; index <= worksheet.rowCount; index++) {
      let row = worksheet.getRow(index);

      // ✅ FIX LỖI EMAIL OBJECT
      let usernameCell = row.getCell(1);
      let emailCell = row.getCell(2);

      let username = usernameCell.text || usernameCell.value || '';
      let email = emailCell.text || emailCell.value || '';

      username = String(username).trim();
      email = String(email).trim().toLowerCase();

      console.log(`📥 Row ${index}:`, username, email);

      // validate
      if (!username || !email) {
        results.push({ row: index, success: false, error: 'Thiếu dữ liệu' });
        continue;
      }

      // validate email format
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        results.push({ row: index, success: false, error: 'Email không hợp lệ' });
        continue;
      }

      // check trùng
      let existedUser = await userModel.findOne({
        $or: [{ username }, { email }],
        isDeleted: false
      });

      if (existedUser) {
        results.push({ row: index, success: false, error: 'Trùng user/email' });
        continue;
      }

      // tạo password
      let password = generateRandomPassword();

      // tạo user
      let newUser = await userController.CreateAnUser(
        username,
        password,
        email,
        roleUser._id
      );

      // gửi mail
      try {
        console.log("🚀 Gửi mail tới:", email);
        await sendUserPassword(email, password);
        console.log("✅ Gửi mail thành công");
      } catch (err) {
        console.error("❌ Lỗi gửi mail:", err);
      }

      results.push({
        row: index,
        success: true,
        user: { username, email }
      });
    }

    res.send(results);

  } catch (error) {
    console.error(error);
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;