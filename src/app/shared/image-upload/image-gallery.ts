import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Signal, computed, linkedSignal } from '@angular/core';
import { Image } from '@core/api/models';

export interface StagedImage {
  id: string;
  url: string;
  fileName: string;
  stagedFile: File;
}

export type GalleryImage = Image | StagedImage;

export const isStaged = (image: GalleryImage): image is StagedImage => 'stagedFile' in image;

export const isSaved = (image: GalleryImage): image is Image => !isStaged(image);

export interface ImageGallery {
  images: Signal<readonly GalleryImage[]>;
  stagedFiles: Signal<readonly File[]>;
  selection: Signal<readonly string[]>;
  stage: (files: readonly File[]) => void;
  move: (from: number, to: number) => readonly GalleryImage[];
  restore: (images: readonly GalleryImage[]) => void;
  toggle: (id: string) => void;
  remove: (ids: readonly string[]) => void;
  revokeUnused: () => void;
  dispose: () => void;
}

export const savedIdsOf = (images: readonly GalleryImage[]) =>
  images.filter(isSaved).map((image) => image.id);

const toggled = <T>(items: readonly T[], item: T): T[] =>
  items.includes(item) ? items.filter((candidate) => candidate !== item) : [...items, item];

export const imageGallery = (savedImages: () => readonly Image[] | undefined): ImageGallery => {
  const images = linkedSignal<readonly GalleryImage[]>(() => savedImages() ?? []);
  const selection = linkedSignal<readonly string[]>(() => {
    savedImages();
    return [];
  });
  const objectUrls = new Set<string>();
  let stagedCount = 0;

  const stagedFiles = computed(() =>
    images()
      .filter(isStaged)
      .map((image) => image.stagedFile),
  );

  const revokeUnused = () => {
    const shownUrls = new Set(images().map((image) => image.url));
    for (const url of objectUrls) {
      if (!shownUrls.has(url)) {
        URL.revokeObjectURL(url);
        objectUrls.delete(url);
      }
    }
  };

  const toStagedImage = (file: File): StagedImage => {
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
  };

  const dispose = () => {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.clear();
  };

  return {
    images: images.asReadonly(),
    stagedFiles,
    selection: selection.asReadonly(),
    stage,
    move,
    restore,
    toggle,
    remove,
    revokeUnused,
    dispose,
  };
};
