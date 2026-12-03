/**
 * Copyright (c) Cisco Systems, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { action } from "storybook/actions";
import { Args, Meta, StoryObj } from "@storybook/web-components";
import { html } from "lit";
import {
  CardAlert as CardAlertComponent,
  CardAlertDetailImpact,
  CardAlertSeverity,
  CardAlertStatus
} from "./CardAlert";

const defaultDetails: CardAlertComponent.DetailRow[] = [
  { label: "Volume:", value: "+22%", subvalue: "(+18 interactions)", impact: CardAlertDetailImpact.NEGATIVE },
  { label: "AHT:", value: "+14%", subvalue: "(+48s)", impact: CardAlertDetailImpact.NEGATIVE },
  { label: "Staffing gap:", value: "-2 agents", impact: CardAlertDetailImpact.NEGATIVE }
];

const defaultArgs: Args = {
  severity: CardAlertSeverity.MEDIUM,
  category: "Deficit",
  secondaryChip: "Reforecast",
  timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
  status: CardAlertStatus.CONFIGURED,
  statusTooltipPrimary: "All actions are ready to publish",
  statusTooltipSecondary: "Configured at 1:03 PM",
  title: "Avg SL expected to drop 15% below target at 3 PM",
  queueName: "Credit Card servicing (Calls)",
  details: defaultDetails,
  insight: "",
  detailsHeading: "11:00–11:15 AM actual vs plan",
  primaryActionLabel: "Hide details",
  primaryActionDropdown: true,
  showDismissButton: true,
  expanded: true
};

const renderCard = (args: Args) => {
  return html`
    <md-card-alert
      severity=${args.severity}
      category=${args.category}
      secondaryChip=${args.secondaryChip}
      timestamp=${args.timestamp}
      status=${args.status}
      .statusTooltipPrimary=${args.statusTooltipPrimary}
      .statusTooltipSecondary=${args.statusTooltipSecondary}
      title=${args.title}
      queueName=${args.queueName}
      .details=${args.details}
      insight=${args.insight}
      detailsHeading=${args.detailsHeading}
      primaryActionLabel=${args.primaryActionLabel}
      ?primaryActionDropdown=${args.primaryActionDropdown}
      .showDismissButton=${args.showDismissButton}
      ?expanded=${args.expanded}
      @primary-action-clicked=${() => action("primary-action-clicked")()}
      @dismiss-clicked=${() => action("dismiss-clicked")()}
    >
    </md-card-alert>
  `;
};

const render = (args: Args) => {
  return html`
    <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start;">${renderCard(args)}</div>
  `;
};

export const CardAlert: StoryObj = {
  args: defaultArgs,
  render
};

const meta: Meta = {
  title: "Components/Card Alert",
  component: "md-card-alert",
  argTypes: {
    severity: { control: "select", options: Object.values(CardAlertSeverity) },
    category: { control: "text" },
    secondaryChip: { control: "text" },
    timestamp: { control: "text" },
    status: { control: "select", options: Object.values(CardAlertStatus) },
    statusTooltipPrimary: { control: "text" },
    statusTooltipSecondary: { control: "text" },
    title: { control: "text" },
    queueName: { control: "text" },
    detailsHeading: { control: "text" },
    insight: { control: "text" },
    primaryActionLabel: { control: "text" },
    primaryActionDropdown: { control: "boolean" },
    showDismissButton: { control: "boolean" },
    expanded: { control: "boolean" }
  },
  parameters: {
    a11y: {
      element: "md-card-alert"
    }
  }
};

export default meta;
