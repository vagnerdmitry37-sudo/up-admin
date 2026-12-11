import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { AppMessageService } from '@core/app-message.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { translateText } from '@core/interface-language/translate';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { Avatar } from '@openng/optimus-ui/avatar';
import { startWith, switchMap } from 'rxjs';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

@Component({
  selector: 'app-user-photo',
  imports: [TranslocoPipe, Avatar],
  templateUrl: './user-photo.html',
  styleUrl: './user-photo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPhoto {
  control = input.required<FormControl<File | null>>();
  savedUrl = input<string | null>();

  private appMessageService = inject(AppMessageService);

  placeholderIcon = OpenngIcons.USER;

  private file = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
  );
  private previewUrl = signal<string | undefined>(undefined);
  url = computed(() => this.previewUrl() ?? this.savedUrl());

  constructor() {
    effect((onCleanup) => {
      const file = this.file();
      if (!file) return;
      const previewUrl = URL.createObjectURL(file);
      this.previewUrl.set(previewUrl);
      onCleanup(() => {
        URL.revokeObjectURL(previewUrl);
        this.previewUrl.set(undefined);
      });
    });
  }

  choose(fileInput: HTMLInputElement): void {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      this.appMessageService.error(
        'images.photoNotAdded',
        translateText('images.photoTooLarge', { name: file.name }),
      );
      return;
    }
    this.control().setValue(file);
  }
}
