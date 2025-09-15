import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class ImageService {
  private readonly uploadsDir = path.join(process.cwd(), 'uploads', 'avatars');

  constructor() {
    this.ensureUploadsDirExists();
  }

  private async ensureUploadsDirExists() {
    try {
      await fs.access(this.uploadsDir);
    } catch {
      await fs.mkdir(this.uploadsDir, { recursive: true });
    }
  }

  async processAvatar(file: Express.Multer.File, userId: string): Promise<string | null> {
    if (!file) {
      return null;
    }

    const processedBuffer = await sharp(file.buffer)
      .resize(512, 512, { 
        fit: 'cover',
        position: 'center' 
      })
      .jpeg({ quality: 90 })
      .toBuffer();

    const base64String = `data:image/jpeg;base64,${processedBuffer.toString('base64')}`;
    return base64String;
  }

  async deleteAvatar(avatarPath: string): Promise<void> {
    // Plus besoin de supprimer des fichiers puisque l'avatar est en base64 en BDD
    // Cette méthode est conservée pour la compatibilité
    return;
  }
}