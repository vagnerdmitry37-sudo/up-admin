import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Editor, EditorInitEvent } from '@openng/optimus-ui/editor';
import { EditorPassThrough } from '@openng/optimus-ui/types/editor';
import { FormField, formFieldHost } from '../form-field';
import { Message } from '@openng/optimus-ui/message';

const HEADING_FORMAT = 'header';

@Component({
  selector: 'app-editor-field',
  imports: [ReactiveFormsModule, Editor, Message],
  hostDirectives: [formFieldHost],
  templateUrl: './editor-field.html',
  styleUrl: './editor-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorField {
  protected readonly field = inject(FormField);
  protected readonly formats = [HEADING_FORMAT];
  protected readonly passThrough: EditorPassThrough = {
    toolbar: { style: { paddingBottom: '0' } },
  };

  protected readonly labelEditor = ({ editor }: EditorInitEvent) => {
    const root = (editor as { root: HTMLElement }).root;
    root.setAttribute('aria-labelledby', this.field.labelId);
    root.setAttribute('aria-describedby', this.field.errorId);
  };
}
