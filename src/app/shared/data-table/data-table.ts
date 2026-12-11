import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChild,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextKey } from '@core/interface-language/interface-texts';
import { Avatar } from '@openng/optimus-ui/avatar';
import { Badge } from '@openng/optimus-ui/badge';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { RadioButton } from '@openng/optimus-ui/radiobutton';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { TableModule } from '@openng/optimus-ui/table';
import { AvatarPassThrough } from '@openng/optimus-ui/types/avatar';
import { BadgeSeverity } from '@openng/optimus-ui/types/badge';
import { TableLazyLoadEvent, TableRowReorderEvent } from '@openng/optimus-ui/types/table';

const ROW_HEIGHT = 49;
const SKELETON_ROW_COUNT = 5;
const SCROLLER_RESIZE_DELAY_MS = 1;

const skeletonRows: undefined[] = Array.from({ length: SKELETON_ROW_COUNT }, () => undefined);

interface TextColumn<T> {
  header: TextKey;
  value: (row: T) => string | number;
  icon?: (row: T) => string;
  badge?: (row: T) => BadgeSeverity;
  align?: 'start' | 'end';
  image?: undefined;
  radio?: undefined;
}

interface ImageColumn<T> {
  header: TextKey;
  image: (row: T) => string | null;
  radio?: undefined;
}

interface RadioColumn<T> {
  header: TextKey;
  radio: { control: FormControl<string>; value: (row: T) => string };
  image?: undefined;
}

export type TableColumn<T> = TextColumn<T> | ImageColumn<T> | RadioColumn<T>;

export interface TableRowMove<T> {
  row: T;
  target: T;
}

export interface TableRange {
  first: number;
  rows: number;
}

@Component({
  selector: 'app-data-table',
  imports: [
    TranslocoPipe,
    ReactiveFormsModule,
    Avatar,
    Badge,
    NgTemplateOutlet,
    RadioButton,
    SkeletonModule,
    TableModule,
  ],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lazy]': 'lazy()',
    '[attr.aria-busy]': 'loading()',
    '[style.height.px]': 'lazy() ? contentHeight() : null',
  },
})
export class DataTable<T extends object> {
  rows = input.required<(T | undefined)[]>();
  columns = input.required<TableColumn<T>[]>();
  dataKey = input('id');
  lazy = input(false);
  loading = input(false);
  reorderable = input(false);
  multiple = input(false);
  selection = model<T[]>([]);
  lazyLoad = output<TableRange>();
  rowMoved = output<TableRowMove<T>>();

  constructor() {
    afterRenderEffect((onCleanup) => {
      const height = this.rowsHeight();
      if (height === this.contentHeight()) return;
      const timer = setTimeout(() => this.contentHeight.set(height), SCROLLER_RESIZE_DELAY_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  shownRows = computed(() =>
    this.loading() && this.rows().length === 0 ? skeletonRows : this.rows(),
  );
  rowHeight = ROW_HEIGHT;
  missingImageIcon = OpenngIcons.IMAGE;
  brokenImageUrls = signal<ReadonlySet<string>>(new Set());
  thumbnailPassThrough: AvatarPassThrough = {
    image: {
      alt: '',
      loading: 'lazy',
      decoding: 'async',
      style: { objectFit: 'cover', borderRadius: 'inherit' },
    },
  };
  footerTemplate = contentChild<TemplateRef<unknown>>('footer');
  fixedTableLayout = { 'table-layout': 'fixed', width: '100%' };
  private rowsHeight = computed(() => {
    const headerAndFooterRows = this.footerTemplate() ? 2 : 1;
    return (this.shownRows().length + headerAndFooterRows) * ROW_HEIGHT;
  });
  contentHeight = linkedSignal<number, number>({
    source: this.rowsHeight,
    computation: (height, previous) =>
      previous && height < previous.value ? previous.value : height,
  });
  markImageBroken = (imageUrl: string) =>
    this.brokenImageUrls.update((urls) => new Set(urls).add(imageUrl));
  trackRow = (index: number, row: T | undefined) => row ?? index;
  tableSelection = computed(() => (this.multiple() ? this.selection() : this.selection()[0]));
  select = (selected: T | T[] | null | undefined) =>
    this.selection.set(Array.isArray(selected) ? selected : selected ? [selected] : []);

  loadRange({ first, rows }: TableLazyLoadEvent) {
    if (rows) {
      this.lazyLoad.emit({ first: first ?? 0, rows });
    }
  }

  emitRowMove({ dragIndex, dropIndex }: TableRowReorderEvent) {
    if (dragIndex === undefined || dropIndex === undefined || dragIndex === dropIndex) return;
    const rows = this.rows();
    const row = rows[dropIndex];
    const target = rows[dragIndex < dropIndex ? dropIndex - 1 : dropIndex + 1];
    if (row && target) {
      this.rowMoved.emit({ row, target });
    }
  }
}
