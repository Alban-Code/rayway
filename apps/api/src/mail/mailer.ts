import { Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { env } from '../common/env.js';

export type Mail = { to: string; subject: string; text: string };

const logger = new Logger('Mail');

// SMTP : n'importe quel service d'envoi transactionnel convient, seule la configuration change.
const transport = env.mail && nodemailer.createTransport(env.mail.url);

// Rend la main tout de suite : un envoi raté se lit dans les journaux, jamais dans la réponse de l'API.
export function sendMail(mail: Mail): void {
  if (!transport) {
    logger.log(
      `SMTP_URL absent, e-mail non envoyé à ${mail.to} : ${mail.subject}\n${mail.text}`,
    );
    return;
  }
  transport
    .sendMail({ from: env.mail!.from, ...mail })
    .catch((error: unknown) => {
      logger.error(`Envoi « ${mail.subject} » impossible : ${String(error)}`);
    });
}
