import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { Editor, EditorInitEvent } from '@openng/optimus-ui/editor';
import { EditorPassThrough } from '@openng/optimus-ui/types/editor';
import { FormField, formFieldHost } from '../form-field';
import { Message } from '@openng/optimus-ui/message';

const HEADING_FORMAT = 'header';

@Component({
  selector: 'app-editor-field',
  imports: [TranslocoPipe, ReactiveFormsModule, Editor, Message],
  hostDirectives: [formFieldHost],
  templateUrl: './editor-field.html',
  styleUrl: './editor-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorField {
  field = inject(FormField);
  formats = [HEADING_FORMAT];
  passThrough: EditorPassThrough = {
    toolbar: { style: { paddingBottom: '0' } },
  };

  labelEditor = ({ editor }: EditorInitEvent) => {
    const root = (editor as { root: HTMLElement }).root;
    root.setAttribute('aria-labelledby', this.field.labelId);
    root.setAttribute('aria-describedby', this.field.errorId);
  };
}
