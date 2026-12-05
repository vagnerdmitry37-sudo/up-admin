import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { Avatar } from '@openng/optimus-ui/avatar';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { TableModule } from '@openng/optimus-ui/table';
import { AvatarPassThrough } from '@openng/optimus-ui/types/avatar';
import { TableLazyLoadEvent, TableRowReorderEvent } from '@openng/optimus-ui/types/table';

const ROW_HEIGHT = 49;
const SKELETON_ROW_COUNT = 5;

const skeletonRows: undefined[] = Array.from({ length: SKELETON_ROW_COUNT }, () => undefined);

interface TextColumn<T> {
  header: string;
  value: (row: T) => string | number;
  icon?: (row: T) => string;
  align?: 'start' | 'end';
  image?: undefined;
}

interface ImageColumn<T> {
  header: string;
  image: (row: T) => string | null;
}

export type TableColumn<T> = TextColumn<T> | ImageColumn<T>;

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
  imports: [Avatar, NgTemplateOutlet, SkeletonModule, TableModule],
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
  readonly rows = input.required<(T | undefined)[]>();
  readonly columns = input.required<TableColumn<T>[]>();
  readonly dataKey = input('id');
  readonly lazy = input(false);
  readonly loading = input(false);
  readonly reorderable = input(false);
  readonly selection = model<T | undefined>();
  readonly lazyLoad = output<TableRange>();
  readonly rowMoved = output<TableRowMove<T>>();

  protected readonly shownRows = computed(() =>
    this.loading() && this.rows().length === 0 ? skeletonRows : this.rows(),
  );
  protected readonly rowHeight = ROW_HEIGHT;
  protected readonly missingImageIcon = OpenngIcons.IMAGE;
  protected readonly brokenImageUrls = signal<ReadonlySet<string>>(new Set());
  protected readonly thumbnailPassThrough: AvatarPassThrough = {
    image: {
      alt: '',
      loading: 'lazy',
      decoding: 'async',
      style: { objectFit: 'cover', borderRadius: 'inherit' },
    },
  };
  protected readonly footerTemplate = contentChild<TemplateRef<unknown>>('footer');
  protected readonly fixedTableLayout = { 'table-layout': 'fixed', width: '100%' };
  protected readonly contentHeight = computed(() => {
    const headerAndFooterRows = this.footerTemplate() ? 2 : 1;
    return (this.shownRows().length + headerAndFooterRows) * ROW_HEIGHT;
  });
  protected readonly markImageBroken = (imageUrl: string) =>
    this.brokenImageUrls.update((urls) => new Set(urls).add(imageUrl));
  protected readonly trackRow = (index: number, row: T | undefined) => row ?? index;

  protected loadRange({ first, rows }: TableLazyLoadEvent) {
    if (rows) {
      this.lazyLoad.emit({ first: first ?? 0, rows });
    }
  }

  protected emitRowMove({ dragIndex, dropIndex }: TableRowReorderEvent) {
    if (dragIndex === undefined || dropIndex === undefined || dragIndex === dropIndex) {
      return;
    }
    const rows = this.rows();
    const row = rows[dropIndex];
    const target = rows[dragIndex < dropIndex ? dropIndex - 1 : dropIndex + 1];
    if (row && target) {
      this.rowMoved.emit({ row, target });
    }
  }
}
