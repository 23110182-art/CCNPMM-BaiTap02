const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: process.env.MAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

/**
 * Gửi email OTP
 * @param {string} to - Email nhận
 * @param {string} otp - Mã OTP (6 ký tự)
 * @param {string} type - Loại OTP: 'register' hoặc 'reset'
 */
const sendOTPEmail = async (to, otp, type) => {
  try {
    const subject =
      type === "register"
        ? "Xác minh tài khoản Telegram Clone"
        : "Đặt lại mật khẩu Telegram Clone";

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
            .container { max-width: 500px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { text-align: center; color: #333; margin-bottom: 30px; }
            .otp-box { background-color: #f0f0f0; border: 2px dashed #007bff; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
            .otp-code { font-size: 48px; font-weight: bold; color: #007bff; letter-spacing: 10px; margin: 10px 0; }
            .expiry { color: #999; font-size: 12px; margin-top: 15px; }
            .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>${type === "register" ? "Xác minh tài khoản" : "Đặt lại mật khẩu"}</h2>
              <p>Telegram Clone</p>
            </div>
            <p>Xin chào,</p>
            <p>${
              type === "register"
                ? "Cảm ơn bạn đã đăng ký. Vui lòng sử dụng mã OTP bên dưới để xác minh tài khoản của bạn."
                : "Bạn đã yêu cầu đặt lại mật khẩu. Vui lòng sử dụng mã OTP bên dưới để tiếp tục."
            }</p>
            <div class="otp-box">
              <p>Mã OTP của bạn:</p>
              <div class="otp-code">${otp}</div>
              <p class="expiry">Mã này sẽ hết hạn sau 5 phút</p>
            </div>
            <p>Nếu bạn không yêu cầu này, vui lòng bỏ qua email này.</p>
            <div class="footer">
              <p>© 2025 Telegram Clone. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from:
        process.env.MAIL_FROM || "Telegram Clone <noreply@telegramclone.com>",
      to,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error("[Mailer error]", error.message);
    throw error;
  }
};

module.exports = {
  transporter,
  sendOTPEmail,
};
