import type { NextFunction, Request, Response } from 'express';

// Posé par l'API elle-même : ce que le client envoie sous ce nom est écrasé.
export const CLIENT_IP_HEADER = 'x-rayway-client-ip';

export function setClientIpHeader(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.headers[CLIENT_IP_HEADER] = req.ip;
  next();
}
