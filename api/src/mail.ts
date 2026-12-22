import { createTransport } from 'nodemailer';

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

export type SendMail = (mail: Mail) => Promise<void>;

/** Development only: shows the message in the terminal instead of sending it. */
const printMail: SendMail = async ({ to, subject, text }) => {
  console.log(`\n----- E-mail para ${to} -----\n${subject}\n\n${text}\n-----\n`);
};

/** Sends through an SMTP server when there is a URL. Otherwise only prints the messages. */
export function createMailer(smtpUrl?: string, from = 'Quiz App <nao-responda@localhost>'): SendMail {
  if (!smtpUrl) {
    return printMail;
  }

  const transport = createTransport(smtpUrl, { from });
  return async (mail) => {
    await transport.sendMail(mail);
  };
}
