const sendMail = async (to: string, subject: string, html: string) => {
  console.log("Sending email to", to, "with subject", subject);
  console.log("Email HTML:", html);
  // In development, emails are logged to console instead of being sent
};

export default sendMail;
