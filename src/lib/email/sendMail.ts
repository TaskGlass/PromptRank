const sendMail = async (to: string, subject: string, html: string) => {
  console.log("📧 sendMail called:");
  console.log("   To:", to);
  console.log("   Subject:", subject);
  console.log("   HTML length:", html.length);
  console.log("📧 END sendMail");
  // In development, emails are logged to console instead of being sent
  return Promise.resolve();
};

export default sendMail;
