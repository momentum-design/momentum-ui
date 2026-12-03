/**
 * Copyright (c) Cisco Systems, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { Placement, PlacementType, StrategyType } from "../popover/Popover.types";
import { FocusMixin, ResizeMixin } from "@/mixins";
import { customElementWithCheck } from "@/mixins/CustomElementCheck";
import { debounce } from "@/utils/helpers";
import reset from "@/wc_scss/reset.scss";
import { html, LitElement, PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import styles from "./scss/module.scss";
import { TooltipInteraction } from "./TooltipInteraction";

export const tooltipPlacement = Placement;

export const tooltipStrategy = ["fixed", "absolute"] as const;
export type TooltipEvent = {
  placement: Tooltip.Placement;
  reference: HTMLElement;
  popper: HTMLElement;
  slotContent?: Element[] | null;
};

export namespace Tooltip {
  export type Placement = PlacementType;
  export type Strategy = StrategyType;

  @customElementWithCheck("md-tooltip")
  export class ELEMENT extends ResizeMixin(FocusMixin(LitElement)) {
    @property({ type: String }) message = "";
    @property({ type: String, reflect: true }) placement: Tooltip.Placement = "auto";
    @property({ type: Boolean, reflect: true }) disabled = false;
    @property({ type: Boolean, reflect: true }) opened = false;
    @property({ type: Boolean, reflect: true, attribute: "slot-to-tooltip" }) slotToTooltip = false;
    @property({ type: Boolean }) multiline = false;

    @query(".md-tooltip__popper") popper!: HTMLDivElement;
    @query(".md-tooltip__reference") reference!: HTMLDivElement;

    private slotContent: Element[] | null = null;
    private readonly interaction = new TooltipInteraction({
      reference: () => this.reference,
      isOpen: () => this.opened,
      open: () => this.notifyTooltipCreate(),
      close: () => this.notifyTooltipDestroy()
    });

    /** @internal The theme owns the portaled surface; interaction stays with the tooltip. */
    setTooltipSurface(surface: HTMLElement) {
      this.interaction.setSurface(surface);
    }

    private hasMessage() {
      return this.message && this.message.trim().length > 0;
    }

    private hasSlotContent() {
      return this.slotContent && this.slotContent.length > 0;
    }

    private get hasTooltipContent() {
      return this.hasMessage() || this.hasSlotContent();
    }

    connectedCallback() {
      super.connectedCallback();
      this.interaction.connect();
    }

    disconnectedCallback(): void {
      this.notifyTooltipDisconnected();

      super.disconnectedCallback();
      this.interaction.disconnect();
    }

    protected handleResize(contentRect: DOMRect) {
      super.handleResize?.(contentRect);

      debounce(() => {
        if (this.slotToTooltip) {
          this.disabled = this.reference && !this.isContentTruncated(this.reference);
        }
      }, 100)();
    }

    protected handleFocusIn(event: Event) {
      if (super.handleFocusIn) {
        super.handleFocusIn(event);
      }
      this.interaction.handleFocusIn();
    }

    protected handleFocusOut(event: Event) {
      if (super.handleFocusOut) {
        super.handleFocusOut(event);
      }
      this.interaction.handleFocusOut(event);
    }

    private openTooltip() {
      this.dispatchEvent(
        new CustomEvent<TooltipEvent>("tooltip-create", {
          bubbles: true,
          composed: true,
          detail: {
            placement: this.placement,
            reference: this.reference,
            popper: this.popper,
            ...(!this.message && { slotContent: this.slotContent })
          }
        })
      );
    }

    private notifyTooltipDisconnected() {
      document.dispatchEvent(
        new CustomEvent("tooltip-disconnected", {
          bubbles: true,
          composed: true,
          detail: { reference: this.reference }
        })
      );
    }

    private closeTooltip() {
      this.dispatchEvent(
        new CustomEvent<TooltipEvent>("tooltip-destroy", {
          bubbles: true,
          composed: true,
          detail: {
            placement: this.placement,
            reference: this.reference,
            popper: this.popper
          }
        })
      );
    }

    private changeMessage() {
      this.dispatchEvent(
        new CustomEvent<TooltipEvent>("tooltip-message", {
          bubbles: true,
          composed: true,
          detail: {
            placement: this.placement,
            reference: this.reference,
            popper: this.popper
          }
        })
      );
    }

    private changeSlotContent(slotContent: Element[]) {
      this.dispatchEvent(
        new CustomEvent<TooltipEvent>("tooltip-slot", {
          bubbles: true,
          composed: true,
          detail: {
            placement: this.placement,
            reference: this.reference,
            popper: this.popper,
            slotContent
          }
        })
      );
    }

    notifyTooltipCreate() {
      if (!this.disabled && this.hasTooltipContent) {
        this.opened = true;
      }
    }

    notifyTooltipDestroy() {
      this.interaction.reset();
      if (!this.disabled) {
        this.opened = false;
      }
    }

    handleKeyDown(event: KeyboardEvent) {
      this.interaction.handleKeyDown(event);
    }

    handleSlotContentChange(event: Event) {
      const slot = event.target as HTMLSlotElement;
      if (slot) {
        const slotContent = slot.assignedElements({ flatten: true });
        if (slotContent.length) {
          if (this.slotContent) {
            this.changeSlotContent(slotContent);
          }
          this.slotContent = slotContent;
        }
      }
    }

    protected updated(changedProperties: PropertyValues) {
      super.updated(changedProperties);
      if (changedProperties.has("opened")) {
        if (this.opened) {
          this.openTooltip();
        } else {
          this.interaction.reset();
          this.closeTooltip();
        }
      }
      if (changedProperties.has("message")) {
        this.changeMessage();
      }

      if (changedProperties.has("disabled")) {
        if (this.opened) {
          this.opened = false;
        }
      }
    }

    handleSlotChanged(event: Event) {
      const slot = event.target as HTMLSlotElement;
      if (this.slotToTooltip && slot) {
        const slotContent = slot.assignedNodes({ flatten: true });
        const contentText = slotContent
          .map((el) => el.textContent)
          .join(" ")
          .trim();

        this.message = contentText;
        this.disabled = this.reference && !this.isContentTruncated(this.reference);
      }
    }

    private isContentTruncated(element: HTMLElement): boolean {
      return element.scrollWidth > element.clientWidth;
    }

    private get tooltipClassMap() {
      return {
        "md-tooltip--disabled": this.disabled
      };
    }

    render() {
      return html`
        <div class="md-tooltip ${classMap(this.tooltipClassMap)}">
          <div
            class="md-tooltip__popper ${classMap({ "md-tooltip__popper--multiline": this.multiline })}"
            role="tooltip"
            part="tooltip-popper"
          >
            <div id="md-tooltip__content" class="md-tooltip__content" part="tooltip-content">
              ${this.message ||
              html` <slot name="tooltip-content" @slotchange=${this.handleSlotContentChange}></slot> `}
            </div>
            <div id="arrow" class="md-tooltip__arrow" data-popper-arrow></div>
          </div>
          <div
            class="md-tooltip__reference"
            part="tooltip_reference"
            @mouseenter=${this.interaction.handleReferenceEnter}
            @mouseleave=${this.interaction.handleReferenceLeave}
            @focusin=${(event: Event) => this.handleFocusIn(event)}
            @focusout=${(event: Event) => this.handleFocusOut(event)}
            @keydown=${(event: KeyboardEvent) => this.handleKeyDown(event)}
            aria-describedby="md-tooltip__content"
          >
            <slot @slotchange=${this.handleSlotChanged}></slot>
          </div>
        </div>
      `;
    }

    static get styles() {
      return [reset, styles];
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "md-tooltip": Tooltip.ELEMENT;
  }
}
