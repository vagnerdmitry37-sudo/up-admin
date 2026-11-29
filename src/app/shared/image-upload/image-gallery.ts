import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Signal, computed, linkedSignal } from '@angular/core';
import { Image } from '@core/api/models';

export type GalleryImage = Pick<Image, 'id' | 'url' | 'fileName'> & { stagedFile?: File };

export interface ImageGallery {
  images: Signal<readonly GalleryImage[]>;
  saved: Signal<readonly GalleryImage[]>;
  stagedFiles: Signal<readonly File[]>;
  selection: Signal<readonly string[]>;
  changed: Signal<boolean>;
  stage: (files: readonly File[]) => void;
  move: (from: number, to: number) => readonly GalleryImage[];
  restore: (images: readonly GalleryImage[]) => void;
  toggle: (id: string) => void;
  remove: (ids: readonly string[]) => void;
  orderAfterUpload: (created: readonly Image[]) => string[];
  reset: (saved: readonly GalleryImage[]) => void;
  dispose: () => void;
}

export const savedIdsOf = (images: readonly GalleryImage[]) =>
  images.filter((image) => !image.stagedFile).map((image) => image.id);

const toggled = <T>(items: readonly T[], item: T): T[] =>
  items.includes(item) ? items.filter((candidate) => candidate !== item) : [...items, item];

export const imageGallery = (
  savedImages: () => readonly GalleryImage[] | undefined,
): ImageGallery => {
  const images = linkedSignal<readonly GalleryImage[]>(() => savedImages() ?? []);
  const selection = linkedSignal<readonly string[]>(() => {
    savedImages();
    return [];
  });
  const objectUrls = new Set<string>();
  let stagedCount = 0;

  const staged = computed(() => images().filter((image) => image.stagedFile));
  const saved = computed(() => images().filter((image) => !image.stagedFile));
  const stagedFiles = computed(() => staged().flatMap((image) => image.stagedFile ?? []));
  const changed = computed(() => staged().length > 0);

  const revokeUnused = () => {
    const shownUrls = new Set(images().map((image) => image.url));
    for (const url of objectUrls) {
      if (!shownUrls.has(url)) {
        URL.revokeObjectURL(url);
        objectUrls.delete(url);
      }
    }
  };

  const toStagedImage = (file: File): GalleryImage => {
    const url = URL.createObjectURL(file);
    objectUrls.add(url);
    stagedCount += 1;
    return { id: `staged-${stagedCount}`, url, fileName: file.name, stagedFile: file };
  };

  const stage = (files: readonly File[]) =>
    images.update((current) => [...current, ...files.map(toStagedImage)]);

  const move = (from: number, to: number) => {
    const previous = images();
    const moved = [...previous];
    moveItemInArray(moved, from, to);
    images.set(moved);
    return previous;
  };

  const restore = (previous: readonly GalleryImage[]) => images.set(previous);

  const toggle = (id: string) => selection.update((selected) => toggled(selected, id));

  const remove = (ids: readonly string[]) => {
    images.update((current) => current.filter((image) => !ids.includes(image.id)));
    selection.update((selected) => selected.filter((id) => !ids.includes(id)));
    revokeUnused();
  };

  const orderAfterUpload = (created: readonly Image[]) => {
    const stagedImages = staged();
    return images().flatMap((image) => {
      if (!image.stagedFile) {
        return [image.id];
      }
      const createdImage = created[stagedImages.indexOf(image)];
      return createdImage ? [createdImage.id] : [];
    });
  };

  const reset = (savedList: readonly GalleryImage[]) => {
    images.set(savedList);
    selection.set([]);
    revokeUnused();
  };

  const dispose = () => {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.clear();
  };

  return {
    images: images.asReadonly(),
    saved,
    stagedFiles,
    selection: selection.asReadonly(),
    changed,
    stage,
    move,
    restore,
    toggle,
    remove,
    orderAfterUpload,
    reset,
    dispose,
  };
};
