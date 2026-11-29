import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  afterRenderEffect,
  input,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@openng/optimus-ui/tabs';

export interface EntityTab<T> {
  id: string;
  label: string;
  entity: T | undefined;
  copyOf?: T;
}

export interface EntityTabContext<T> {
  $implicit: T | undefined;
  copyOf: T | undefined;
  tabId: string;
  shown: boolean;
}

@Component({
  selector: 'app-entity-tabs',
  imports: [NgTemplateOutlet, Tabs, TabList, Tab, TabPanels, TabPanel],
  templateUrl: './entity-tabs.html',
  styleUrl: './entity-tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityTabs<T> {
  readonly tabs = input.required<readonly EntityTab<T>[]>();
  readonly template = input.required<TemplateRef<EntityTabContext<T>>>();
  readonly shown = input<string>();
  readonly showTab = output<string>();

  private readonly tabList = viewChild.required(TabList);
  private readonly tabComponents = viewChildren(Tab);

  constructor() {
    afterRenderEffect(() => {
      this.moveActiveBarUnderShownTab();
      this.scrollShownTabIntoView();
      this.updateScrollButtons();
    });
  }

  private readonly moveActiveBarUnderShownTab = () => this.tabList().updateInkBar();

  private readonly scrollShownTabIntoView = () => {
    const shownTab = this.tabComponents().find((tab) => tab.active());
    shownTab?.scrollInView(shownTab.el.nativeElement);
  };

  private readonly updateScrollButtons = () => this.tabList().updateButtonState();

  protected readonly show = (id: string | number | undefined) => {
    if (id !== undefined) {
      this.showTab.emit(id.toString());
    }
  };
}
