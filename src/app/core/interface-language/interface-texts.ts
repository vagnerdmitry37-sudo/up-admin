import { Translation } from '@openng/optimus-ui/api';
import type { texts } from './english';

export type InterfaceTexts = typeof texts;

type TextKeysOf<T> = {
  [Key in keyof T & string]: T[Key] extends string ? Key : `${Key}.${TextKeysOf<T[Key]>}`;
}[keyof T & string];

export type TextKey = TextKeysOf<InterfaceTexts>;

export type ComponentTexts = Required<
  Pick<
    Translation,
    | 'dayNames'
    | 'dayNamesShort'
    | 'dayNamesMin'
    | 'monthNames'
    | 'monthNamesShort'
    | 'dateFormat'
    | 'firstDayOfWeek'
    | 'today'
    | 'clear'
    | 'weekHeader'
    | 'chooseYear'
    | 'chooseMonth'
    | 'chooseDate'
    | 'prevYear'
    | 'nextYear'
    | 'prevMonth'
    | 'nextMonth'
    | 'prevDecade'
    | 'nextDecade'
    | 'prevHour'
    | 'nextHour'
    | 'prevMinute'
    | 'nextMinute'
    | 'emptyMessage'
    | 'emptyFilterMessage'
    | 'emptySearchMessage'
    | 'searchMessage'
    | 'selectionMessage'
    | 'emptySelectionMessage'
  >
>;
