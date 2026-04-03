const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525, // ✅ dùng 2525 hoặc 587 đều ok
    secure: false,
    auth: {
        user: "8dca9d252df857",
        pass: "c9474c2fd4bb1e",
    },
    logger: true,
    debug: true
});

module.exports = {
    sendUserPassword: async function (to, password) {
        try {
            console.log("🚀 Đang gửi mail tới:", to);

            const info = await transporter.sendMail({
                from: '"Admin System" <test@mail.com>',
                to: to,
                subject: "Tài khoản mới của bạn",
                text: `Chào bạn,\n\nTài khoản của bạn đã được tạo.\nUsername: ${to}\nPassword: ${password}\n\nVui lòng đổi mật khẩu sau khi đăng nhập.`,
                html: `
                    <h3>Chào bạn 👋</h3>
                    <p>Tài khoản của bạn đã được tạo.</p>
                    <p><b>Username:</b> ${to}</p>
                    <p><b>Password:</b> ${password}</p>
                    <p>Vui lòng đổi mật khẩu sau khi đăng nhập.</p>
                `
            });

            console.log("✅ Mail sent:", info.messageId);

            return info;

        } catch (error) {
            console.error("❌ Lỗi gửi mail:", error);
            throw error;
        }
    }
};