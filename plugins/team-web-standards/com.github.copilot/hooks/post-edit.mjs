#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// postToolUse entry point. Adds quick-check findings to the tool result; never blocks.

import { readHookEvent, respond } from './hook-io.mjs';
import { evaluatePostToolUse } from './policy.mjs';

readHookEvent()
  .then((event) => respond(evaluatePostToolUse(event)))
  .catch(() => respond({}));
