/**
 * Generates an HTML template for the reset password email
 * @param {string} resetLink - The link to reset the password
 * @param {string} userName - The name of the user
 * @returns {string} - The HTML template for the email
 */
const resetPasswordTemplate = (resetLink: string, userName: string) => `
<!DOCTYPE html>
<html>
  <body style="font-family:Segoe UI, Tahoma, sans-serif; background-color:#eef2f7; padding:20px;">
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table width="600" style="background:#fff; padding:25px; border-radius:10px;">
            <tr>
              <td style="text-align:center;">
                <img src="https://img.icons8.com/color/96/000000/lock-2.png" alt="lock" />
                <h2 style="color:#34495e;">Reset Your HRMS Password</h2>
                <p style="color:#555; font-size:15px;">
                  Hello <b>${userName}</b>,<br/>
                  For security reasons, please set a new password for your HRMS account.
                </p>
                <a href="${resetLink}" style="background:#3F51B5; color:#fff; padding:12px 28px; border-radius:5px; text-decoration:none; font-weight:bold;">
                  Set New Password
                </a>
                <p style="font-size:13px; color:#999; margin-top:15px;">
                  This request will expire in 30 minutes.<br/>If you didn’t request this, no further action is needed.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export { resetPasswordTemplate };
