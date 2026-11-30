import { Image } from '@core/api/models';
import { GalleryImage, isSaved, isStaged } from './image-gallery';

export interface ImageWriter {
  upload: (entityId: string, files: File[]) => Promise<Image[]>;
  delete: (imageIds: string[]) => Promise<unknown>;
  reorder: (entityId: string, imageIds: string[]) => Promise<Image[]>;
}

const orderAfterUpload = (images: readonly GalleryImage[], created: readonly Image[]) => {
  const staged = images.filter(isStaged);
  return images.flatMap((image) => {
    if (!isStaged(image)) {
      return [image.id];
    }
    const createdImage = created[staged.indexOf(image)];
    return createdImage ? [createdImage.id] : [];
  });
};

export const saveStagedImages = async (
  images: readonly GalleryImage[],
  entityId: string,
  writer: ImageWriter,
): Promise<Image[] | undefined> => {
  const stagedFiles = images.filter(isStaged).map((image) => image.stagedFile);
  if (stagedFiles.length === 0) {
    return undefined;
  }
  const savedBefore = images.filter(isSaved);
  const created = await writer.upload(entityId, stagedFiles);
  const uploaded = [...savedBefore, ...created];
  const order = orderAfterUpload(images, created);
  return order.join() === uploaded.map((image) => image.id).join()
    ? uploaded
    : writer.reorder(entityId, order);
};
