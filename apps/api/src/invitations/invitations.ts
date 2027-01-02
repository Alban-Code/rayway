import { MAX_EMAIL } from '../common/limits.js';
import type { PrismaClient } from '../generated/prisma/client.js';

// La liste des adresses autorisées à créer un compte quand l'inscription est sur invitation.

const USAGE = 'Usage : invite add|remove <adresse>, ou invite list';

// La casse et les espaces autour d'une adresse ne comptent pas : elle est gardée et cherchée ainsi.
const normalizeEmail = (address: string) => address.trim().toLowerCase();

export async function isInvited(
  prisma: PrismaClient,
  address: string,
): Promise<boolean> {
  const email = normalizeEmail(address);
  return (await prisma.invitation.findUnique({ where: { email } })) !== null;
}

// Rend faux quand l'adresse n'était pas invitée.
export async function removeInvitation(
  prisma: PrismaClient,
  address: string,
): Promise<boolean> {
  const email = normalizeEmail(address);
  const { count } = await prisma.invitation.deleteMany({ where: { email } });
  return count > 0;
}

async function add(prisma: PrismaClient, email: string): Promise<string> {
  // Une faute de frappe inviterait une adresse qui ne pourra jamais s'inscrire.
  if (email.length > MAX_EMAIL || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`Adresse e-mail invalide : ${email}`);
  }
  await prisma.invitation.upsert({
    where: { email },
    create: { email },
    update: {},
  });
  return `${email} est invitée`;
}

async function remove(prisma: PrismaClient, email: string): Promise<string> {
  return (await removeInvitation(prisma, email))
    ? `${email} n’est plus invitée`
    : `${email} n’était pas invitée`;
}

async function list(prisma: PrismaClient): Promise<string> {
  const invitations = await prisma.invitation.findMany({
    orderBy: { email: 'asc' },
  });
  return (
    invitations.map(({ email }) => email).join('\n') || 'Aucune adresse invitée'
  );
}

// La commande `invite` (entrée : run.ts). Rend le texte à afficher.
export async function runInviteCommand(
  prisma: PrismaClient,
  [action, ...addresses]: string[],
): Promise<string> {
  if (action === 'list' && addresses.length === 0) return list(prisma);
  if (addresses.length === 1) {
    const email = normalizeEmail(addresses[0]);
    if (action === 'add') return add(prisma, email);
    if (action === 'remove') return remove(prisma, email);
  }
  throw new Error(USAGE);
}
