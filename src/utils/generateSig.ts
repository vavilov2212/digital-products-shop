import crypto from 'crypto';

export function generateSig(cmd: string, data: string, secretKey: string): string {
    const stringToSign = cmd + data + secretKey;
    return crypto.createHash('sha256').update(stringToSign).digest('hex');
}
