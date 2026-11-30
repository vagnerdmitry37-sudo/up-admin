import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { AppMessageService } from '@core/app-message.service';
import { FormControl } from '@angular/forms';
import { Image } from '@core/api/models';
import { FileUpload } from '@openng/optimus-ui/fileupload';
import { ActionService } from '@shared/actions/action.service';
import { AppMotion } from '@shared/motion/motion';
import { GalleryImage, imageGallery, isStaged, savedIdsOf } from './image-gallery';
import { ImageWriter } from './image-writer';

interface FileRejection {
  text: string;
}

const MEGABYTE = 1024 * 1024;
const MAX_FILES = 10;
const MAX_FILE_BYTES = 10 * MEGABYTE;

@Component({
  selector: 'app-image-upload',
  imports: [FileUpload, AppMotion, CdkDropList, CdkDrag, CdkDragHandle],
  templateUrl: './image-upload.html',
  styleUrl: './image-upload.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUpload {
  readonly entityId = input<string>();
  readonly savedImages = input<Image[]>();
  readonly writer = input.required<ImageWriter>();
  readonly control = input.required<FormControl<readonly GalleryImage[]>>();
  readonly active = input(true);

  private readonly appMessageService = inject(AppMessageService);
  private readonly fileUpload = viewChild(FileUpload);

  protected readonly gallery = imageGallery(this.savedImages);
  protected readonly maxFileBytes = MAX_FILE_BYTES;

  constructor() {
    inject(DestroyRef).onDestroy(this.gallery.dispose);
    effect(() => {
      const control = this.control();
      const images = this.gallery.images();
      untracked(() => {
        control.setValue(images.some(isStaged) ? images : []);
        this.gallery.revokeUnused();
      });
    });
    inject(ActionService).register(() =>
      this.active() && this.gallery.selection().length > 0
        ? {
            delete: {
              run: this.deleteSelected,
              request: { entity: 'image', operation: 'delete' },
            },
          }
        : {},
    );
  }

  protected readonly isSelected = (image: GalleryImage) =>
    this.gallery.selection().includes(image.id);

  protected readonly openFilePicker = () => this.fileUpload()?.choose();

  protected readonly keepsUploadCardLast = (index: number) => index < this.gallery.images().length;

  protected stage(files: File[]): void {
    const accepted = [...files];
    const fileUpload = this.fileUpload();
    for (const rejection of (fileUpload?.msgs ?? []) as FileRejection[]) {
      this.showUploadError(rejection.text.trim());
    }
    fileUpload?.clear();
    if (accepted.length === 0) {
      return;
    }
    if (this.gallery.stagedFiles().length + accepted.length > MAX_FILES) {
      this.showUploadError(`Add up to ${MAX_FILES} images before saving.`);
      return;
    }
    this.gallery.stage(accepted);
  }

  protected async reorder({ previousIndex, currentIndex }: CdkDragDrop<unknown>): Promise<void> {
    const previous = this.gallery.move(previousIndex, currentIndex);
    const entityId = this.entityId();
    const savedOrder = savedIdsOf(this.gallery.images());
    if (!entityId || savedOrder.join() === savedIdsOf(previous).join()) {
      return;
    }
    try {
      await this.writer().reorder(entityId, savedOrder);
    } catch (error) {
      this.gallery.restore(previous);
      throw error;
    }
  }

  private readonly deleteSelected = async () => {
    const selected = this.gallery.selection();
    const savedIds = savedIdsOf(this.gallery.images()).filter((id) => selected.includes(id));
    if (savedIds.length > 0) {
      await this.writer().delete(savedIds);
    }
    this.gallery.remove(selected);
  };

  private readonly showUploadError = (detail: string) =>
    this.appMessageService.error('Image not added', detail);
}
